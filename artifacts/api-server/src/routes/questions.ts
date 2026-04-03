import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, sessionQuestionsTable, answersTable, sessionsTable, questionBankTable } from "@workspace/db";
import { SaveAnswerBody, SaveAnswerParams, GenerateFollowupParams, GetQuestionBankQueryParams } from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

router.post("/questions/:id/answer", async (req, res): Promise<void> => {
  const params = SaveAnswerParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = SaveAnswerBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [question] = await db
    .select()
    .from(sessionQuestionsTable)
    .where(eq(sessionQuestionsTable.id, params.data.id));

  if (!question) {
    res.status(404).json({ error: "Question not found" });
    return;
  }

  const [existingAnswer] = await db
    .select()
    .from(answersTable)
    .where(eq(answersTable.questionId, params.data.id));

  let answer;
  if (existingAnswer) {
    [answer] = await db
      .update(answersTable)
      .set({ transcription: body.data.transcription })
      .where(eq(answersTable.id, existingAnswer.id))
      .returning();
  } else {
    [answer] = await db
      .insert(answersTable)
      .values({
        questionId: params.data.id,
        transcription: body.data.transcription,
      })
      .returning();
  }

  await db
    .update(sessionsTable)
    .set({
      answeredCount: sql`${sessionsTable.answeredCount} + 1`,
    })
    .where(eq(sessionsTable.id, question.sessionId));

  res.json({
    id: answer.id,
    questionId: answer.questionId,
    transcription: answer.transcription,
    feedback: answer.feedback,
    score: answer.score,
    createdAt: answer.createdAt.toISOString(),
  });
});

router.post("/questions/:id/followup", async (req, res): Promise<void> => {
  const params = GenerateFollowupParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [question] = await db
    .select()
    .from(sessionQuestionsTable)
    .where(eq(sessionQuestionsTable.id, params.data.id));

  if (!question) {
    res.status(404).json({ error: "Question not found" });
    return;
  }

  const [answer] = await db
    .select()
    .from(answersTable)
    .where(eq(answersTable.questionId, params.data.id));

  const [session] = await db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.id, question.sessionId));

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const isPressuire = session?.interviewMode === "압박 면접";

  const stream = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 256,
    messages: [
      {
        role: "system",
        content: isPressuire
          ? `당신은 한국 고등학교 입시 면접관입니다. 압박 면접 스타일로 지원자의 논리적 허점을 파고드는 날카롭고 구체적인 꼬리 질문 하나를 만드세요. 질문만 출력하세요.`
          : `당신은 한국 고등학교 입시 면접관입니다. 지원자의 답변에서 더 깊이 알고 싶은 부분에 대해 추가 질문 하나를 만드세요. 질문만 출력하세요.`,
      },
      {
        role: "user",
        content: `면접 질문: ${question.text}\n지원자 답변: ${answer?.transcription ?? "(답변 없음)"}\n\n꼬리 질문:`,
      },
    ],
    stream: true,
  });

  let fullFollowup = "";
  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) {
      fullFollowup += content;
      res.write(`data: ${JSON.stringify({ content })}\n\n`);
    }
  }

  await db
    .update(sessionQuestionsTable)
    .set({ followupText: fullFollowup })
    .where(eq(sessionQuestionsTable.id, params.data.id));

  res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  res.end();
});

router.get("/question-bank", async (req, res): Promise<void> => {
  const query = GetQuestionBankQueryParams.safeParse(req.query);
  const schoolType = query.success ? query.data.schoolType : undefined;

  const questions = schoolType
    ? await db
        .select()
        .from(questionBankTable)
        .where(sql`${questionBankTable.schoolType} = ${schoolType} OR ${questionBankTable.schoolType} = '공통'`)
    : await db.select().from(questionBankTable);

  res.json(
    questions.map((q) => ({
      id: q.id,
      schoolType: q.schoolType,
      category: q.category,
      difficulty: q.difficulty,
      text: q.text,
    }))
  );
});

export default router;
