import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { AppLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useCreateSession, useUploadDocument, useStartSession } from "@workspace/api-client-react";
import { Camera, CheckCircle2, ChevronRight, FileText, Mic, School } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const SCHOOL_TYPES = [
  { id: '과학고', title: '과학고', desc: '수학·과학 심층 면접' },
  { id: '자사고', title: '자사고', desc: '자기주도학습 공통·개별 면접' },
  { id: '외고·국제고', title: '외고·국제고', desc: '글로벌 역량 및 인성 면접' }
];

export default function Setup() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(1);
  const [schoolType, setSchoolType] = useState<string | null>(null);
  const [selfIntro, setSelfIntro] = useState("");
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const [permissionsGranted, setPermissionsGranted] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [interviewMode, setInterviewMode] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);

  const createSession = useCreateSession();
  const uploadDocument = useUploadDocument();
  const startSession = useStartSession();

  useEffect(() => {
    if (videoRef.current && mediaStream) {
      videoRef.current.srcObject = mediaStream;
    }
  }, [mediaStream, step]);

  const requestPermissions = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setMediaStream(stream);
      setPermissionsGranted(true);
      toast.success("카메라 및 마이크 권한이 허용되었습니다.");
    } catch (err) {
      console.error(err);
      toast.error("권한 허용에 실패했습니다. 브라우저 설정을 확인해주세요.");
    }
  };

  const handleStart = async () => {
    if (!schoolType) return;
    
    try {
      // 1. Create Session
      const session = await createSession.mutateAsync({
        data: { schoolType, questionCount: 5 }
      });

      // 2. Upload Document if exists
      if (selfIntro.trim().length > 0) {
        await uploadDocument.mutateAsync({
          id: session.id,
          data: { text: selfIntro }
        });
      }

      // 3. Start Session & Reveal Mode
      const startedSession = await startSession.mutateAsync({ id: session.id });
      
      setInterviewMode(startedSession.interviewMode);
      setIsRevealing(true);
      
      // Dramatic reveal animation delay
      setTimeout(() => {
        if (mediaStream) {
          mediaStream.getTracks().forEach(track => track.stop());
        }
        setLocation(`/session/${session.id}`);
      }, 3000);

    } catch (err) {
      toast.error("면접 세션을 생성하는데 실패했습니다.");
      console.error(err);
    }
  };

  if (isRevealing) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-background text-foreground fixed inset-0 z-50">
        <div className="flex flex-col items-center justify-center animate-in zoom-in duration-1000">
          <div className="text-sm font-mono tracking-[0.5em] text-muted-foreground mb-8">모의 면접 모드 배정 완료</div>
          <div className="text-6xl md:text-8xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-foreground to-foreground/50 animate-pulse">
            {interviewMode}
          </div>
          <div className="mt-8 text-muted-foreground animate-pulse">
            잠시 후 면접이 시작됩니다...
          </div>
        </div>
      </div>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto py-8">
        <div className="mb-12">
          <div className="flex items-center justify-between mb-2">
            {[1, 2, 3].map((s) => (
              <div 
                key={s} 
                className={cn(
                  "flex-1 h-2 rounded-full mx-1 transition-all duration-500",
                  s <= step ? "bg-primary" : "bg-secondary"
                )}
              />
            ))}
          </div>
          <div className="flex justify-between px-1 text-xs font-medium text-muted-foreground uppercase tracking-widest">
            <span className={cn(step >= 1 && "text-foreground")}>학교 선택</span>
            <span className={cn(step >= 2 && "text-foreground")}>자소서 입력</span>
            <span className={cn(step >= 3 && "text-foreground")}>환경 설정</span>
          </div>
        </div>

        <div className="min-h-[400px]">
          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-right-8 duration-500">
              <h2 className="text-2xl font-bold mb-2">지원하는 학교 유형을 선택하세요</h2>
              <p className="text-muted-foreground mb-8">각 학교 유형에 맞는 질문 세트가 준비되어 있습니다.</p>
              
              <div className="grid gap-4 md:grid-cols-3">
                {SCHOOL_TYPES.map((type) => (
                  <Card 
                    key={type.id}
                    className={cn(
                      "cursor-pointer border-2 transition-all duration-200 hover:border-primary/50",
                      schoolType === type.id ? "border-primary bg-primary/5" : "border-border/50 bg-card/50"
                    )}
                    onClick={() => setSchoolType(type.id)}
                    data-testid={`card-school-${type.id}`}
                  >
                    <CardContent className="p-6 flex flex-col items-center text-center h-full">
                      <School className="w-12 h-12 mb-4 text-muted-foreground" />
                      <h3 className="font-bold text-lg mb-2">{type.title}</h3>
                      <p className="text-sm text-muted-foreground">{type.desc}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="mt-12 flex justify-end">
                <Button 
                  size="lg" 
                  disabled={!schoolType} 
                  onClick={() => setStep(2)}
                  data-testid="btn-next-step-1"
                >
                  다음 단계 <ChevronRight className="ml-2 w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-in fade-in slide-in-from-right-8 duration-500">
              <h2 className="text-2xl font-bold mb-2">자기소개서 입력 (선택)</h2>
              <p className="text-muted-foreground mb-8">자기소개서를 입력하면 AI가 이를 바탕으로 개인화된 꼬리질문을 생성합니다.</p>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm font-medium">
                  <span className="flex items-center gap-2"><FileText className="w-4 h-4" /> 자기소개서 내용</span>
                  <span className="text-muted-foreground font-mono">{selfIntro.length} 자</span>
                </div>
                <Textarea 
                  value={selfIntro}
                  onChange={(e) => setSelfIntro(e.target.value)}
                  placeholder="여기에 자기소개서 내용을 붙여넣으세요..."
                  className="min-h-[300px] resize-none font-mono text-sm leading-relaxed bg-background"
                  data-testid="textarea-self-intro"
                />
              </div>

              <div className="mt-12 flex justify-between">
                <Button variant="outline" size="lg" onClick={() => setStep(1)} data-testid="btn-prev-step-2">
                  이전
                </Button>
                <Button size="lg" onClick={() => setStep(3)} data-testid="btn-next-step-2">
                  다음 단계 <ChevronRight className="ml-2 w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-in fade-in slide-in-from-right-8 duration-500">
              <h2 className="text-2xl font-bold mb-2">환경 설정 및 권한 허용</h2>
              <p className="text-muted-foreground mb-8">실제 면접과 동일한 환경을 위해 카메라와 마이크 권한이 필요합니다.</p>
              
              <div className="grid md:grid-cols-2 gap-8">
                <Card className="overflow-hidden border-border/50 bg-black aspect-video relative flex items-center justify-center">
                  {mediaStream ? (
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      playsInline 
                      muted 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center text-muted-foreground p-6 text-center">
                      <Camera className="w-12 h-12 mb-4 opacity-50" />
                      <p className="text-sm">카메라 권한을 허용하면<br/>미리보기가 표시됩니다.</p>
                    </div>
                  )}
                  
                  {permissionsGranted && (
                    <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-sm text-green-400 px-3 py-1.5 rounded-md text-xs font-mono font-medium flex items-center gap-2 border border-green-500/30">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      SYSTEM READY
                    </div>
                  )}
                </Card>

                <div className="flex flex-col justify-center space-y-6">
                  {!permissionsGranted ? (
                    <div className="space-y-4">
                      <div className="p-4 rounded-lg border border-border bg-card/50">
                        <div className="flex items-center gap-3 mb-2 font-medium">
                          <Camera className="w-5 h-5 text-primary" /> 카메라 접근
                        </div>
                        <p className="text-sm text-muted-foreground">자세와 시선 처리를 녹화하여 피드백에 활용합니다.</p>
                      </div>
                      <div className="p-4 rounded-lg border border-border bg-card/50">
                        <div className="flex items-center gap-3 mb-2 font-medium">
                          <Mic className="w-5 h-5 text-primary" /> 마이크 접근
                        </div>
                        <p className="text-sm text-muted-foreground">답변을 음성 인식하여 텍스트로 변환하고 분석합니다.</p>
                      </div>
                      <Button 
                        size="lg" 
                        className="w-full mt-4" 
                        onClick={requestPermissions}
                        data-testid="btn-request-permissions"
                      >
                        권한 허용하기
                      </Button>
                    </div>
                  ) : (
                    <div className="p-6 rounded-lg border border-green-500/30 bg-green-500/5 text-center space-y-4 animate-in fade-in">
                      <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto" />
                      <div>
                        <h3 className="font-bold text-lg text-foreground">준비 완료</h3>
                        <p className="text-sm text-muted-foreground mt-1">모든 시스템이 정상적으로 연결되었습니다.</p>
                      </div>
                      <p className="text-xs text-muted-foreground bg-background/80 p-3 rounded border border-border mt-4 text-left font-mono">
                        &gt; 시작 버튼을 누르면 무작위로 면접 모드(압박/유한)가 배정되며 즉시 실전 면접이 시작됩니다. 마음의 준비를 하세요.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-12 flex justify-between">
                <Button variant="outline" size="lg" onClick={() => setStep(2)} data-testid="btn-prev-step-3" disabled={createSession.isPending || startSession.isPending}>
                  이전
                </Button>
                <Button 
                  size="lg" 
                  disabled={!permissionsGranted || createSession.isPending || startSession.isPending} 
                  onClick={handleStart}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90 px-8"
                  data-testid="btn-start-session"
                >
                  {createSession.isPending || startSession.isPending ? '설정 중...' : '실전 면접 시작'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}