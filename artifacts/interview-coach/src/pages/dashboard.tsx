import { Link } from "wouter";
import { useGetDashboardSummary } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { BarChart, BookOpen, Clock, GraduationCap, History, Play, Target, Trophy } from "lucide-react";

export default function Dashboard() {
  const { data: summary, isLoading } = useGetDashboardSummary();

  return (
    <AppLayout>
      <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">대시보드</h1>
            <p className="text-muted-foreground mt-1">면접 진행 현황과 통계를 확인하세요.</p>
          </div>
          <Link href="/setup">
            <Button size="lg" className="font-semibold px-8" data-testid="btn-start-new-interview">
              새 면접 시작 <Play className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </section>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <Card key={i} className="border-border/50 bg-card/50">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <Skeleton className="h-4 w-[100px]" />
                  <Skeleton className="h-4 w-4 rounded-full" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-[60px]" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : summary ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="border-border/50 bg-card/50 backdrop-blur">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium">총 세션</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="stat-total-sessions">{summary.totalSessions}</div>
              </CardContent>
            </Card>
            <Card className="border-border/50 bg-card/50 backdrop-blur">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium">완료한 세션</CardTitle>
                <Trophy className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary" data-testid="stat-completed-sessions">{summary.completedSessions}</div>
              </CardContent>
            </Card>
            <Card className="border-border/50 bg-card/50 backdrop-blur">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium">평균 점수</CardTitle>
                <BarChart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="stat-avg-score">
                  {summary.averageScore !== null ? `${summary.averageScore.toFixed(1)}점` : '-'}
                </div>
              </CardContent>
            </Card>
            <Card className="border-border/50 bg-card/50 backdrop-blur">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium">답변한 질문 수</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="stat-total-questions">{summary.totalQuestionsAnswered}</div>
              </CardContent>
            </Card>
          </div>
        ) : null}

        <div className="grid gap-6 md:grid-cols-7">
          <Card className="md:col-span-3 border-border/50 bg-card/50 backdrop-blur">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <GraduationCap className="w-5 h-5" /> 학교 유형별 분석
              </CardTitle>
              <CardDescription>진행한 면접의 학교 유형별 통계</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : summary?.schoolTypeBreakdown?.length ? (
                <div className="space-y-6">
                  {summary.schoolTypeBreakdown.map((stat, i) => (
                    <div key={i} className="flex flex-col gap-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{stat.schoolType}</span>
                        <span className="text-muted-foreground">{stat.count}회 진행 (평균 {stat.averageScore ? stat.averageScore.toFixed(1) : '-'}점)</span>
                      </div>
                      <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary" 
                          style={{ width: `${Math.min(100, Math.max(0, stat.averageScore || 0))}%` }} 
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  데이터가 없습니다.
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="md:col-span-4 border-border/50 bg-card/50 backdrop-blur">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <History className="w-5 h-5" /> 최근 세션
              </CardTitle>
              <CardDescription>가장 최근에 진행한 모의 면접 기록</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : summary?.recentSessions?.length ? (
                <div className="space-y-4">
                  {summary.recentSessions.map((session) => (
                    <Link key={session.id} href={session.status === 'completed' ? `/results/${session.id}` : `/session/${session.id}`}>
                      <div 
                        className="flex items-center justify-between p-4 rounded-lg border border-border bg-card hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer group"
                        data-testid={`link-session-${session.id}`}
                      >
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{session.schoolType}</span>
                            {session.interviewMode && (
                              <span className="text-xs px-2 py-0.5 bg-secondary text-secondary-foreground rounded-full">
                                {session.interviewMode}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            {format(new Date(session.createdAt), "PPP a", { locale: ko })}
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            {session.status === 'completed' ? (
                              <>
                                <div className="text-sm font-semibold">{session.overallScore ? `${session.overallScore}점` : '채점 중'}</div>
                                <div className="text-xs text-muted-foreground">완료됨</div>
                              </>
                            ) : (
                              <>
                                <div className="text-sm font-semibold text-primary">진행 중</div>
                                <div className="text-xs text-muted-foreground">{session.answeredCount}/{session.totalQuestions}</div>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground text-sm border border-dashed rounded-lg">
                  최근 기록이 없습니다.<br />새 면접을 시작하여 실전 감각을 키워보세요.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}