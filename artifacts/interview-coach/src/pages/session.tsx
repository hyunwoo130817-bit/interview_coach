import { useState, useEffect, useRef } from "react";
import { useParams, useLocation } from "wouter";
import { 
  useGetSession, 
  useGetSessionQuestions, 
  useSpeakQuestion, 
  useSaveAnswer, 
  useCompleteSession 
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { Mic, Square, AlertCircle, Clock, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function Session() {
  const params = useParams();
  const sessionId = parseInt(params.id || "0");
  const [, setLocation] = useLocation();

  const { data: session } = useGetSession(sessionId);
  const { data: questions } = useGetSessionQuestions(sessionId);
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<'playing_question' | 'recording_answer' | 'playing_followup' | 'recording_followup' | 'submitting'>('playing_question');
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const [timeLeft, setTimeLimit] = useState<number>(0);
  const [followupText, setFollowupText] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  
  const { isRecording, transcript, interimTranscript, startRecording, stopRecording, resetTranscript } = useSpeechRecognition();
  
  const speakQuestion = useSpeakQuestion();
  const saveAnswer = useSaveAnswer();
  const completeSession = useCompleteSession();

  // Load camera
  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: true, audio: false })
      .then(stream => {
        setMediaStream(stream);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch(console.error);

    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Timer logic for 유한 면접
  useEffect(() => {
    if (session?.interviewMode === '유한 면접' && session.timeLimitMinutes) {
      setTimeLimit(session.timeLimitMinutes * 60);
    }
  }, [session]);

  useEffect(() => {
    if (timeLeft > 0 && session?.interviewMode === '유한 면접') {
      timerRef.current = window.setInterval(() => {
        setTimeLimit((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft <= 0 && session?.interviewMode === '유한 면접' && timerRef.current) {
      clearInterval(timerRef.current);
      handleComplete(); // Auto complete when time runs out
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timeLeft, session]);

  const currentQuestion = questions?.[currentIndex];

  const playAudio = async (base64Audio: string) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }
    
    const binaryString = window.atob(base64Audio);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    const audioBuffer = await audioContextRef.current.decodeAudioData(bytes.buffer);
    const source = audioContextRef.current.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContextRef.current.destination);
    
    return new Promise<void>((resolve) => {
      source.onended = () => resolve();
      source.start();
    });
  };

  // Flow control
  useEffect(() => {
    if (!currentQuestion) return;

    const playQuestionAudio = async () => {
      try {
        setPhase('playing_question');
        const res = await speakQuestion.mutateAsync({ 
          id: sessionId, 
          data: { text: currentQuestion.text } 
        });
        await playAudio(res.audio);
        
        // Auto start recording after question plays
        setPhase('recording_answer');
        resetTranscript();
        startRecording();
      } catch (err) {
        console.error("Failed to play audio", err);
        // Fallback to recording anyway
        setPhase('recording_answer');
        resetTranscript();
        startRecording();
      }
    };

    if (phase === 'playing_question') {
      playQuestionAudio();
    }
  }, [currentIndex, currentQuestion]);

  const fetchFollowup = async (questionId: number) => {
    try {
      const response = await fetch(`/api/questions/${questionId}/followup`, {
        method: 'POST'
      });
      
      if (!response.ok) throw new Error('Failed to fetch followup');
      if (!response.body) throw new Error('No readable stream');
      
      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let text = '';
      
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6);
            if (dataStr === '[DONE]') break;
            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.content) {
                text += parsed.content;
                setFollowupText(text);
              }
            } catch (e) {
              console.error('Error parsing SSE json', e);
            }
          }
        }
      }
      
      return text;
    } catch (error) {
      console.error("Error fetching followup", error);
      return null;
    }
  };

  const handleNextPhase = async () => {
    if (!currentQuestion) return;

    if (phase === 'recording_answer') {
      stopRecording();
      setPhase('submitting');
      
      try {
        await saveAnswer.mutateAsync({
          id: currentQuestion.id,
          data: { transcription: transcript || "(답변을 인식하지 못했습니다)" }
        });

        // Fetch follow up
        setFollowupText('');
        const followup = await fetchFollowup(currentQuestion.id);
        
        if (followup) {
          setPhase('playing_followup');
          try {
            const res = await speakQuestion.mutateAsync({ 
              id: sessionId, 
              data: { text: followup } 
            });
            await playAudio(res.audio);
          } catch (e) {
            console.error("Failed to play followup audio", e);
          }
          
          setPhase('recording_followup');
          resetTranscript();
          startRecording();
        } else {
          // No followup, move to next question
          moveToNextQuestion();
        }
      } catch (err) {
        console.error(err);
        toast.error("답변 저장 중 오류가 발생했습니다.");
        moveToNextQuestion();
      }
    } else if (phase === 'recording_followup') {
      stopRecording();
      setPhase('submitting');
      
      try {
        await saveAnswer.mutateAsync({
          id: currentQuestion.id,
          data: { transcription: (transcript ? `[꼬리질문 답변] ${transcript}` : "(답변을 인식하지 못했습니다)") }
        });
      } catch (err) {
        console.error(err);
      }
      moveToNextQuestion();
    }
  };

  const moveToNextQuestion = () => {
    setFollowupText(null);
    if (questions && currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setPhase('playing_question');
    } else {
      handleComplete();
    }
  };

  const handleComplete = async () => {
    try {
      if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
      }
      await completeSession.mutateAsync({ id: sessionId });
      setLocation(`/results/${sessionId}`);
    } catch (err) {
      console.error(err);
      toast.error("세션 종료 중 오류가 발생했습니다.");
    }
  };

  if (!session || !questions) {
    return <div className="min-h-[100dvh] bg-background flex items-center justify-center">Loading...</div>;
  }

  const progress = ((currentIndex) / questions.length) * 100;
  
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col fixed inset-0 overflow-hidden dark">
      {/* Header */}
      <header className="h-16 border-b border-border/50 px-6 flex items-center justify-between bg-card z-10 shrink-0">
        <div className="flex items-center gap-4">
          <div className="font-bold tracking-tight text-lg">면접 코치</div>
          <div className="h-4 w-px bg-border"></div>
          <div className="text-sm font-mono text-muted-foreground">{session.interviewMode}</div>
          {session.interviewMode === '유한 면접' && (
            <div className="flex items-center gap-2 text-sm font-mono bg-secondary/50 px-3 py-1 rounded text-primary">
              <Clock className="w-4 h-4" /> {formatTime(timeLeft)}
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-6">
          <div className="text-sm font-medium">
            질문 {currentIndex + 1} / {questions.length}
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" data-testid="btn-exit-session">면접 종료</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>면접을 종료하시겠습니까?</AlertDialogTitle>
                <AlertDialogDescription>
                  현재까지의 진행 상황이 저장되며 결과 페이지로 이동합니다.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>취소</AlertDialogCancel>
                <AlertDialogAction onClick={handleComplete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  종료하기
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </header>

      <Progress value={progress} className="h-1 rounded-none bg-secondary/20 shrink-0" />

      {/* Main Content */}
      <main className="flex-1 relative flex flex-col">
        {/* Camera feed inset */}
        <div className="absolute top-6 right-6 w-64 aspect-video bg-black rounded-lg overflow-hidden border-2 border-border shadow-2xl z-20">
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted 
            className="w-full h-full object-cover transform -scale-x-100"
          />
          {isRecording && (
            <div className="absolute top-2 right-2 flex items-center gap-2 bg-black/60 px-2 py-1 rounded text-xs font-mono">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              REC
            </div>
          )}
        </div>

        <div className="flex-1 flex flex-col items-center justify-center max-w-4xl mx-auto w-full px-6 gap-8">
          
          {/* Question Display */}
          <div className="w-full space-y-6 text-center">
            {phase === 'playing_question' && (
              <div className="flex flex-col items-center gap-4 animate-pulse">
                <Volume2 className="w-12 h-12 text-primary opacity-80" />
                <div className="text-sm font-mono text-muted-foreground">질문 음성 출력 중...</div>
              </div>
            )}
            
            <h2 className="text-3xl md:text-4xl font-bold leading-tight tracking-tight">
              {currentQuestion?.text}
            </h2>

            {followupText && (
              <div className="mt-8 p-6 bg-secondary/30 border border-primary/20 rounded-xl text-left animate-in fade-in slide-in-from-top-4">
                <div className="text-xs font-bold text-primary mb-2 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" /> 꼬리질문
                </div>
                <div className="text-xl font-medium leading-relaxed">
                  {followupText}
                </div>
              </div>
            )}
          </div>

          {/* Transcript Display */}
          <div className="w-full min-h-[120px] p-6 bg-card/40 border border-border/50 rounded-xl">
            {(phase === 'recording_answer' || phase === 'recording_followup') ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs font-mono text-red-400 mb-2">
                  <Mic className="w-4 h-4 animate-pulse" /> 사용자 답변 인식 중
                </div>
                <p className="text-lg leading-relaxed text-foreground/90 font-medium min-h-[2.5rem]">
                  {transcript}
                  <span className="text-muted-foreground">{interimTranscript}</span>
                  <span className="w-2 h-5 bg-foreground inline-block align-middle ml-1 animate-pulse" />
                </p>
              </div>
            ) : phase === 'submitting' ? (
              <div className="flex items-center justify-center h-full text-muted-foreground font-mono text-sm animate-pulse">
                답변 처리 중...
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                질문을 듣고 있습니다...
              </div>
            )}
          </div>

        </div>

        {/* Controls */}
        <div className="h-32 border-t border-border/50 bg-card/80 backdrop-blur shrink-0 flex items-center justify-center gap-4">
          <Button 
            size="lg" 
            className="w-64 h-16 text-lg font-bold shadow-xl border border-primary/20"
            disabled={phase !== 'recording_answer' && phase !== 'recording_followup'}
            onClick={handleNextPhase}
            data-testid="btn-complete-answer"
          >
            {phase === 'recording_answer' || phase === 'recording_followup' ? (
              <>
                <Square className="w-5 h-5 mr-2 fill-current" /> 답변 완료
              </>
            ) : (
              "대기 중..."
            )}
          </Button>
        </div>
      </main>
    </div>
  );
}