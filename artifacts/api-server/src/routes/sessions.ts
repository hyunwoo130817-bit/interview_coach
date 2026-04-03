import { Router, type IRouter } from "express";
import { eq, desc, sql, inArray } from "drizzle-orm";
import { db, sessionsTable, sessionQuestionsTable, answersTable, questionBankTable } from "@workspace/db";
import {
  CreateSessionBody,
  GetSessionParams,
  DeleteSessionParams,
  StartSessionParams,
  CompleteSessionParams,
  UploadDocumentParams,
  UploadDocumentBody,
  GetSessionQuestionsParams,
  SpeakQuestionBody,
} from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";
import { textToSpeech } from "@workspace/integrations-openai-ai-server/audio";

const router: IRouter = Router();

function buildSessionResponse(session: typeof sessionsTable.$inferSelect) {
  return {
    id: session.id,
    schoolType: session.schoolType,
    interviewMode: session.interviewMode,
    timeLimitMinutes: session.timeLimitMinutes,
    status: session.status,
    totalQuestions: session.totalQuestions,
    answeredCount: session.answeredCount,
    selfIntroText: session.selfIntroText,
    overallFeedback: session.overallFeedback,
    overallScore: session.overallScore,
    createdAt: session.createdAt.toISOString(),
    updatedAt: session.updatedAt.toISOString(),
  };
}

async function buildQuestionWithAnswer(q: typeof sessionQuestionsTable.$inferSelect) {
  const [answer] = await db
    .select()
    .from(answersTable)
    .where(eq(answersTable.questionId, q.id))
    .limit(1);
  return {
    id: q.id,
    sessionId: q.sessionId,
    text: q.text,
    category: q.category,
    difficulty: q.difficulty,
    orderIndex: q.orderIndex,
    isPersonalized: q.isPersonalized,
    followupText: q.followupText,
    answer: answer
      ? {
          id: answer.id,
          questionId: answer.questionId,
          transcription: answer.transcription,
          feedback: answer.feedback,
          score: answer.score,
          createdAt: answer.createdAt.toISOString(),
        }
      : null,
    createdAt: q.createdAt.toISOString(),
  };
}

router.get("/sessions", async (_req, res): Promise<void> => {
  const sessions = await db
    .select()
    .from(sessionsTable)
    .orderBy(desc(sessionsTable.createdAt));

  res.json(sessions.map(buildSessionResponse));
});

router.post("/sessions", async (req, res): Promise<void> => {
  const parsed = CreateSessionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [session] = await db
    .insert(sessionsTable)
    .values({
      schoolType: parsed.data.schoolType,
      status: "setup",
      totalQuestions: 0,
      answeredCount: 0,
    })
    .returning();

  res.status(201).json(buildSessionResponse(session));
});

router.get("/sessions/:id", async (req, res): Promise<void> => {
  const params = GetSessionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [session] = await db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.id, params.data.id));

  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  const questions = await db
    .select()
    .from(sessionQuestionsTable)
    .where(eq(sessionQuestionsTable.sessionId, session.id))
    .orderBy(sessionQuestionsTable.orderIndex);

  const questionsWithAnswers = await Promise.all(questions.map(buildQuestionWithAnswer));

  res.json({
    ...buildSessionResponse(session),
    questions: questionsWithAnswers,
  });
});

router.delete("/sessions/:id", async (req, res): Promise<void> => {
  const params = DeleteSessionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const questions = await db
    .select({ id: sessionQuestionsTable.id })
    .from(sessionQuestionsTable)
    .where(eq(sessionQuestionsTable.sessionId, params.data.id));

  if (questions.length > 0) {
    const questionIds = questions.map((q) => q.id);
    await db.delete(answersTable).where(inArray(answersTable.questionId, questionIds));
  }

  await db.delete(sessionQuestionsTable).where(eq(sessionQuestionsTable.sessionId, params.data.id));

  const [deleted] = await db
    .delete(sessionsTable)
    .where(eq(sessionsTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  res.sendStatus(204);
});

router.post("/sessions/:id/start", async (req, res): Promise<void> => {
  const params = StartSessionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [session] = await db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.id, params.data.id));

  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  const modes = ["압박 면접", "유한 면접"];
  const interviewMode = modes[Math.floor(Math.random() * modes.length)];
  const timeLimitMinutes = interviewMode === "유한 면접" ? 15 : null;

  const bankQuestions = await db
    .select()
    .from(questionBankTable)
    .where(
      sql`${questionBankTable.schoolType} = ${session.schoolType} OR ${questionBankTable.schoolType} = '공통'`
    );

  const shuffled = bankQuestions.sort(() => Math.random() - 0.5);
  const usedIds = new Set<number>();
  const selectedQuestions: typeof bankQuestions = [];

  for (const q of shuffled) {
    if (!usedIds.has(q.id) && selectedQuestions.length < 10) {
      usedIds.add(q.id);
      selectedQuestions.push(q);
    }
  }

  const existingQuestions = await db
    .select()
    .from(sessionQuestionsTable)
    .where(eq(sessionQuestionsTable.sessionId, session.id));

  const personalizedQuestions = existingQuestions.filter((q) => q.isPersonalized);

  const allQuestions = [...personalizedQuestions, ...selectedQuestions.map((q, i) => ({
    sessionId: session.id,
    bankQuestionId: q.id,
    text: q.text,
    category: q.category,
    difficulty: q.difficulty,
    orderIndex: personalizedQuestions.length + i,
    isPersonalized: false,
    followupText: null as string | null,
  }))];

  if (personalizedQuestions.length === 0) {
    await db.insert(sessionQuestionsTable).values(
      selectedQuestions.map((q, i) => ({
        sessionId: session.id,
        bankQuestionId: q.id,
        text: q.text,
        category: q.category,
        difficulty: q.difficulty,
        orderIndex: i,
        isPersonalized: false,
      }))
    );
  }

  const [updated] = await db
    .update(sessionsTable)
    .set({
      interviewMode,
      timeLimitMinutes,
      status: "in_progress",
      totalQuestions: allQuestions.length,
    })
    .where(eq(sessionsTable.id, params.data.id))
    .returning();

  const questions = await db
    .select()
    .from(sessionQuestionsTable)
    .where(eq(sessionQuestionsTable.sessionId, session.id))
    .orderBy(sessionQuestionsTable.orderIndex);

  const questionsWithAnswers = await Promise.all(questions.map(buildQuestionWithAnswer));

  res.json({
    ...buildSessionResponse(updated),
    questions: questionsWithAnswers,
  });
});

router.post("/sessions/:id/complete", async (req, res): Promise<void> => {
  const params = CompleteSessionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [updated] = await db
    .update(sessionsTable)
    .set({ status: "completed" })
    .where(eq(sessionsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  res.json(buildSessionResponse(updated));
});

router.post("/sessions/:id/upload-document", async (req, res): Promise<void> => {
  const params = UploadDocumentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UploadDocumentBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [session] = await db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.id, params.data.id));

  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  await db
    .update(sessionsTable)
    .set({ selfIntroText: body.data.text })
    .where(eq(sessionsTable.id, params.data.id));

  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 1024,
    messages: [
      {
        role: "system",
        content: `당신은 한국 고등학교 입시 면접 전문가입니다. 지원자의 자기소개서를 분석하여 면접에서 나올 수 있는 개인화된 꼬리 질문을 생성하세요. 반드시 JSON 배열 형식으로만 응답하세요.`,
      },
      {
        role: "user",
        content: `다음은 ${session.schoolType}에 지원하는 학생의 자기소개서입니다:\n\n${body.data.text}\n\n이 자기소개서를 바탕으로 면접에서 나올 수 있는 개인화된 질문 3개를 JSON 배열로 생성해주세요. 형식: [{"text": "질문 내용", "category": "카테고리"}]`,
      },
    ],
  });

  let personalizedQuestions: { text: string; category: string }[] = [];
  try {
    const content = completion.choices[0]?.message?.content ?? "[]";
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      personalizedQuestions = JSON.parse(jsonMatch[0]);
    }
  } catch {
    personalizedQuestions = [];
  }

  await db.delete(sessionQuestionsTable).where(
    sql`${sessionQuestionsTable.sessionId} = ${params.data.id} AND ${sessionQuestionsTable.isPersonalized} = true`
  );

  if (personalizedQuestions.length > 0) {
    await db.insert(sessionQuestionsTable).values(
      personalizedQuestions.map((q, i) => ({
        sessionId: params.data.id,
        text: q.text,
        category: q.category || "개인화",
        difficulty: "medium",
        orderIndex: -(personalizedQuestions.length - i),
        isPersonalized: true,
      }))
    );
  }

  res.json({
    personalizedQuestions: personalizedQuestions.length,
    message: `자기소개서 분석 완료. ${personalizedQuestions.length}개의 개인화 질문이 추가되었습니다.`,
  });
});

router.get("/sessions/:id/questions", async (req, res): Promise<void> => {
  const params = GetSessionQuestionsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const questions = await db
    .select()
    .from(sessionQuestionsTable)
    .where(eq(sessionQuestionsTable.sessionId, params.data.id))
    .orderBy(sessionQuestionsTable.orderIndex);

  const questionsWithAnswers = await Promise.all(questions.map(buildQuestionWithAnswer));
  res.json(questionsWithAnswers);
});

router.post("/sessions/:id/tts", async (req, res): Promise<void> => {
  const body = SpeakQuestionBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const audioBuffer = await textToSpeech(body.data.text, "onyx");
  res.json({ audio: audioBuffer.toString("base64") });
});

router.post("/sessions/:id/feedback", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const sessionId = parseInt(raw, 10);

  const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, sessionId));
  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  const questions = await db
    .select()
    .from(sessionQuestionsTable)
    .where(eq(sessionQuestionsTable.sessionId, sessionId))
    .orderBy(sessionQuestionsTable.orderIndex);

  const questionsWithAnswers = await Promise.all(questions.map(buildQuestionWithAnswer));

  const answeredQA = questionsWithAnswers.filter((q) => q.answer?.transcription);

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let totalScore = 0;
  let scoredCount = 0;
  const questionFeedbacks: { questionId: number; feedback: string; score: number }[] = [];

  for (const q of answeredQA) {
    const feedbackStream = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 512,
      messages: [
        {
          role: "system",
          content: `당신은 한국 고등학교 입시 면접 평가 전문가입니다. 학생의 답변을 평가하고 구체적인 피드백을 제공하세요. 반드시 JSON 형식으로만 응답하세요. 형식: {"feedback": "피드백 내용", "score": 점수(1-10)}`,
        },
        {
          role: "user",
          content: `학교 유형: ${session.schoolType}\n면접 질문: ${q.text}\n학생 답변: ${q.answer?.transcription ?? ""}\n\n위 답변에 대해 평가해주세요.`,
        },
      ],
      stream: false,
    });

    let feedback = "";
    let score = 5;
    try {
      const content = feedbackStream.choices[0]?.message?.content ?? "{}";
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        feedback = parsed.feedback ?? "";
        score = Math.min(10, Math.max(1, parseInt(parsed.score ?? "5", 10)));
      }
    } catch {
      feedback = "답변을 분석하는 중 오류가 발생했습니다.";
      score = 5;
    }

    await db
      .update(answersTable)
      .set({ feedback, score })
      .where(eq(answersTable.id, q.answer!.id));

    totalScore += score;
    scoredCount++;
    questionFeedbacks.push({ questionId: q.id, feedback, score });

    res.write(
      `data: ${JSON.stringify({ type: "question_feedback", questionId: q.id, feedback, score })}\n\n`
    );
  }

  const overallScore = scoredCount > 0 ? Math.round(totalScore / scoredCount) : 0;

  const overallStream = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 512,
    messages: [
      {
        role: "system",
        content: `당신은 한국 고등학교 입시 면접 전문가입니다. 학생의 전체 면접 성과에 대해 종합적인 피드백을 한국어로 제공하세요.`,
      },
      {
        role: "user",
        content: `학교 유형: ${session.schoolType}\n면접 유형: ${session.interviewMode}\n평균 점수: ${overallScore}/10\n\n답변한 질문 수: ${answeredQA.length}개\n\n종합 피드백을 제공해주세요.`,
      },
    ],
    stream: false,
  });

  const overallFeedback = overallStream.choices[0]?.message?.content ?? "";

  await db
    .update(sessionsTable)
    .set({ overallFeedback, overallScore, status: "completed", answeredCount: answeredQA.length })
    .where(eq(sessionsTable.id, sessionId));

  res.write(`data: ${JSON.stringify({ type: "overall_feedback", feedback: overallFeedback, score: overallScore, done: true })}\n\n`);
  res.end();
});

router.get("/sessions/:id/feedback-result", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const sessionId = parseInt(raw, 10);

  const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, sessionId));
  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  const questions = await db
    .select()
    .from(sessionQuestionsTable)
    .where(eq(sessionQuestionsTable.sessionId, sessionId))
    .orderBy(sessionQuestionsTable.orderIndex);

  const questionsWithAnswers = await Promise.all(questions.map(buildQuestionWithAnswer));

  res.json({
    overallFeedback: session.overallFeedback,
    overallScore: session.overallScore,
    questionFeedbacks: questionsWithAnswers.map((q) => ({
      questionId: q.id,
      questionText: q.text,
      transcription: q.answer?.transcription ?? null,
      feedback: q.answer?.feedback ?? null,
      score: q.answer?.score ?? null,
    })),
  });
});

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const sessions = await db
    .select()
    .from(sessionsTable)
    .orderBy(desc(sessionsTable.createdAt));

  const totalSessions = sessions.length;
  const completedSessions = sessions.filter((s) => s.status === "completed").length;
  const totalQuestionsAnswered = sessions.reduce((sum, s) => sum + s.answeredCount, 0);

  const scoredSessions = sessions.filter((s) => s.overallScore != null);
  const averageScore =
    scoredSessions.length > 0
      ? scoredSessions.reduce((sum, s) => sum + (s.overallScore ?? 0), 0) / scoredSessions.length
      : null;

  const recentSessions = sessions.slice(0, 5).map(buildSessionResponse);

  const schoolTypeMap = new Map<string, { count: number; totalScore: number; scoredCount: number }>();
  for (const s of sessions) {
    const existing = schoolTypeMap.get(s.schoolType) ?? { count: 0, totalScore: 0, scoredCount: 0 };
    existing.count++;
    if (s.overallScore != null) {
      existing.totalScore += s.overallScore;
      existing.scoredCount++;
    }
    schoolTypeMap.set(s.schoolType, existing);
  }

  const schoolTypeBreakdown = Array.from(schoolTypeMap.entries()).map(([schoolType, data]) => ({
    schoolType,
    count: data.count,
    averageScore: data.scoredCount > 0 ? data.totalScore / data.scoredCount : null,
  }));

  res.json({
    totalSessions,
    completedSessions,
    totalQuestionsAnswered,
    averageScore,
    recentSessions,
    schoolTypeBreakdown,
  });
});

export default router;
