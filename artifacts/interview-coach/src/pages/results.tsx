import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import { useGetSession, useGetSessionFeedback } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ArrowLeft, CheckCircle2, ChevronLeft, MessageSquare, Target } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Results() {
  const params = useParams();
  const sessionId = parseInt(params.id || "0");

  const { data: session, isLoading: sessionLoading } = useGetSession(sessionId);
  const { data: cachedFeedback, isLoading: feedbackLoading } = useGetSessionFeedback(sessionId);
  
  const [streamingFeedback, setStreamingFeedback] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    // If session is completed but has no overallScore, trigger the SSE feedback generation
    if (session?.status === 'completed' && !session.overallScore && !cachedFeedback && !isGenerating) {
      setIsGenerating(true);
      generateFeedback();
    } else if (cachedFeedback) {
      setStreamingFeedback(cachedFeedback);
    }
  }, [session, cachedFeedback]);

  const generateFeedback = async () => {
    try {
      const response = await fetch(`/api/sessions/${sessionId}/feedback`, {
        method: 'POST'
      });
      
      if (!response.ok) throw new Error('Failed to generate feedback');
      if (!response.body) throw new Error('No readable stream');
      
      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      
      let currentData = {
        overallFeedback: '',
        overallScore: null,
        questionFeedbacks: []
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6);
            if (dataStr === '[DONE]') {
              setIsGenerating(false);
              break;
            }
            try {
              const parsed = JSON.parse(dataStr);
              setStreamingFeedback(parsed);
            } catch (e) {
              console.error('Error parsing SSE json', e);
            }
          }
        }
      }
    } catch (error) {
      console.error("Error generating feedback", error);
      setIsGenerating(false);
    }
  };

  const isLoading = sessionLoading || feedbackLoading || isGenerating;
  const feedbackData = streamingFeedback || cachedFeedback;

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="outline" size="icon" data-testid="btn-back-to-dash">
              <ChevronLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">면접 분석 결과</h1>
            <p className="text-muted-foreground mt-1">
              {session?.schoolType} {session?.interviewMode && `· ${session.interviewMode}`}
            </p>
          </div>
        </div>

        {/* Overall Score Card */}
        <Card className="border-2 border-primary/20 bg-card overflow-hidden relative">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Target className="w-48 h-48" />
          </div>
          <CardContent className="p-8 relative z-10">
            <div className="grid md:grid-cols-3 gap-8 items-center">
              <div className="flex flex-col items-center justify-center text-center p-6 bg-background/50 rounded-2xl border border-border/50">
                <div className="text-sm font-medium text-muted-foreground mb-2 tracking-widest uppercase">종합 점수</div>
                {isLoading && !feedbackData?.overallScore ? (
                  <Skeleton className="w-24 h-16 mb-2" />
                ) : (
                  <div className="text-6xl font-black tracking-tighter text-primary" data-testid="text-overall-score">
                    {feedbackData?.overallScore || 0}<span className="text-3xl text-muted-foreground">점</span>
                  </div>
                )}
              </div>
              <div className="md:col-span-2 space-y-4">
                <h3 className="font-bold text-xl flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-primary" /> 종합 평가
                </h3>
                {isLoading && !feedbackData?.overallFeedback ? (
                  <div className="space-y-2">
                    <Skeleton className="w-full h-4" />
                    <Skeleton className="w-[90%] h-4" />
                    <Skeleton className="w-[95%] h-4" />
                    <Skeleton className="w-[80%] h-4" />
                  </div>
                ) : (
                  <p className="text-foreground/90 leading-relaxed" data-testid="text-overall-feedback">
                    {feedbackData?.overallFeedback}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Feedback per Question */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold tracking-tight">질문별 상세 피드백</h2>
          
          {isLoading && (!feedbackData?.questionFeedbacks || feedbackData.questionFeedbacks.length === 0) ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="w-full h-24 rounded-lg" />
              ))}
            </div>
          ) : (
            <Accordion type="multiple" className="space-y-4" defaultValue={feedbackData?.questionFeedbacks?.map((_: any, i: number) => `item-${i}`)}>
              {feedbackData?.questionFeedbacks?.map((q: any, i: number) => (
                <AccordionItem key={i} value={`item-${i}`} className="border rounded-lg bg-card overflow-hidden">
                  <AccordionTrigger className="px-6 hover:bg-muted/50 data-[state=open]:bg-muted/50 transition-colors">
                    <div className="flex items-center justify-between w-full pr-6 gap-4 text-left">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm font-mono text-primary font-medium">Question {i + 1}</span>
                        <span className="font-semibold text-lg line-clamp-1">{q.questionText}</span>
                      </div>
                      <div className="shrink-0 flex items-center justify-center w-12 h-12 rounded-full bg-background border font-bold text-lg">
                        {q.score || '-'}
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-6 pb-6 pt-4 border-t border-border/50 bg-background/50">
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground uppercase tracking-widest">
                          <MessageSquare className="w-4 h-4" /> 내 답변
                        </div>
                        <div className="p-4 bg-card border border-border/50 rounded-lg text-foreground/90 leading-relaxed font-medium">
                          {q.transcription || "답변을 기록하지 못했습니다."}
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm font-bold text-primary uppercase tracking-widest">
                          <Target className="w-4 h-4" /> AI 피드백
                        </div>
                        <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg text-foreground/90 leading-relaxed">
                          {q.feedback || "피드백을 생성 중입니다..."}
                        </div>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </div>

        <div className="pt-8 flex justify-center">
          <Link href="/">
            <Button size="lg" className="px-8 font-semibold" data-testid="btn-finish-review">
              <ArrowLeft className="w-4 h-4 mr-2" /> 대시보드로 돌아가기
            </Button>
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}