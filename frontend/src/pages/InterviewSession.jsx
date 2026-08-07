import { useEffect, useRef, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import Icon from "../components/stitch/Icon";
import AnimatedBackground from "../components/ui/AnimatedBackground";

const ROLES = {
  "fullstack-developer": "Full-Stack Developer",
  "frontend-developer": "Frontend Developer",
  "backend-developer": "Backend Developer",
  "ai-engineer": "AI/ML Engineer",
  "mobile-developer": "Mobile App Developer",
  "devops-engineer": "DevOps Engineer",
  "data-scientist": "Data Scientist",
  "cybersecurity-engineer": "Cybersecurity Engineer",
};

export default function InterviewSession() {
  const { role } = useParams();
  const navigate = useNavigate();
  const roleLabel = ROLES[role] || role;

  const wsRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const messagesEndRef = useRef(null);

  const [wsStatus, setWsStatus] = useState("connecting");
  const [micOn, setMicOn] = useState(false);
  const [camOn, setCamOn] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(5);
  const [answer, setAnswer] = useState("");
  const [messages, setMessages] = useState([]);
  const [summary, setSummary] = useState(null);
  const [waitingForAI, setWaitingForAI] = useState(false);
  const [error, setError] = useState("");
  const [camError, setCamError] = useState("");

  const [aiAudioEnabled, setAiAudioEnabled] = useState(true);
  const aiAudioRef = useRef(true);
  const [isDictating, setIsDictating] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    aiAudioRef.current = aiAudioEnabled;
  }, [aiAudioEnabled]);

  const speakText = useCallback((text) => {
    if (!aiAudioRef.current || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  }, []);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.onresult = (event) => {
        let currentTranscript = "";
        for (let i = 0; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setAnswer(currentTranscript);
      };
      recognition.onerror = (e) => {
        console.error("Speech recognition error:", e.error);
        setIsDictating(false);
      };
      recognition.onend = () => setIsDictating(false);
      recognitionRef.current = recognition;
    }
    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, []);

  const toggleDictation = () => {
    if (!recognitionRef.current) return;
    if (isDictating) {
      recognitionRef.current.stop();
      setIsDictating(false);
    } else {
      recognitionRef.current.start();
      setIsDictating(true);
    }
  };

  const startCamera = useCallback(async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = s;
      if (videoRef.current) videoRef.current.srcObject = s;
      setMicOn(true);
    } catch {
      setCamError("Camera/mic access denied. You can still answer via text.");
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [startCamera]);

  const toggleMic = () => {
    if (streamRef.current) {
      const track = streamRef.current.getAudioTracks()[0];
      if (track) { track.enabled = !track.enabled; setMicOn(track.enabled); }
    }
  };

  const toggleCam = () => {
    if (streamRef.current) {
      const track = streamRef.current.getVideoTracks()[0];
      if (track) { track.enabled = !track.enabled; setCamOn(track.enabled); }
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // WebSocket connection for Q&A
  useEffect(() => {
    const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";
    const wsUrl = apiUrl.replace(/^http/, "ws") + "/interview";
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setWsStatus("connected");
      ws.send(JSON.stringify({ type: "start", role }));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        switch (data.type) {
          case "connected":
            break;
          case "question":
            setWaitingForAI(false);
            setCurrentQuestion(data.content);
            setQuestionNumber(data.questionNumber);
            setTotalQuestions(data.total);
            setMessages((prev) => [...prev, { type: "ai", text: data.content, qNum: data.questionNumber }]);
            speakText(data.content);
            break;
          case "next-question":
            setWaitingForAI(false);
            if (data.feedback) {
              setMessages((prev) => [...prev, { type: "feedback", text: data.feedback }]);
              const qMatch = data.feedback.match(/QUESTION:\s*(.+)/);
              const nextQ = qMatch ? qMatch[1].trim() : null;
              if (nextQ) {
                setCurrentQuestion(nextQ);
              } else {
                setCurrentQuestion(data.feedback);
              }
              speakText(data.feedback);
            }
            setQuestionNumber(data.questionNumber);
            setAnswer("");
            break;
          case "summary":
            setWaitingForAI(false);
            setSummary(data.content);
            setMessages((prev) => [...prev, { type: "summary", text: data.content }]);
            speakText(data.content);
            break;
          case "error":
            setWaitingForAI(false);
            setError(data.content);
            break;
        }
      } catch {}
    };

    ws.onclose = () => setWsStatus("disconnected");
    ws.onerror = () => {
      setWsStatus("error");
      setError("Connection failed. Is the server running?");
    };

    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, [role]);

  const sendAnswer = () => {
    if (!answer.trim() || waitingForAI || !currentQuestion) return;
    setMessages((prev) => [...prev, { type: "user", text: answer }]);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({ type: "answer", content: answer.trim(), question: currentQuestion })
      );
    }
    setAnswer("");
    setCurrentQuestion(null);
    setWaitingForAI(true);
  };

  const endInterview = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "end" }));
    }
  };

  const statusColor = wsStatus === "connected" ? "bg-green-500" : wsStatus === "connecting" ? "bg-yellow-500" : "bg-red-500";
  const statusLabel = wsStatus === "connected" ? "Connected" : wsStatus === "connecting" ? "Connecting..." : "Disconnected";

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-background text-on-background antialiased">
      <AnimatedBackground />

      <header className="relative z-10 flex items-center justify-between border-b border-outline-variant bg-surface-container px-6 py-3">
        <div className="flex items-center gap-3">
          <button onClick={() => { endInterview(); navigate("/interview"); }} className="rounded p-1 hover:bg-surface-container-high">
            <Icon name="arrow_back" />
          </button>
          <div>
            <h1 className="font-headline-sm">{roleLabel}</h1>
            <p className="flex items-center gap-1.5 font-body-sm text-on-surface-variant">
              <span className={`inline-block h-2 w-2 rounded-full ${statusColor}`} />
              {statusLabel}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              setAiAudioEnabled(!aiAudioEnabled);
              if (aiAudioEnabled) window.speechSynthesis?.cancel();
            }}
            className={`flex items-center gap-2 rounded-full px-3 py-1.5 font-body-sm transition-colors ${
              aiAudioEnabled ? "bg-primary/10 text-primary" : "bg-surface-variant text-on-surface-variant"
            }`}
          >
            <Icon name={aiAudioEnabled ? "volume_up" : "volume_off"} size={18} />
            <span className="hidden sm:inline">{aiAudioEnabled ? "AI Voice On" : "AI Voice Off"}</span>
          </button>
          {summary ? null : (
            <>
              <span className="font-body-sm text-on-surface-variant">
                {questionNumber || 0} / {totalQuestions}
              </span>
              <button onClick={endInterview} className="rounded-lg bg-error px-4 py-2 font-medium text-on-error hover:bg-error/90">
                End Interview
              </button>
            </>
          )}
        </div>
      </header>

      <div className="relative z-10 flex flex-1 overflow-hidden">
        <div className="flex w-full flex-col border-r border-outline-variant lg:w-[45%]">
          <div className="relative flex-1 bg-black">
            {camError ? (
              <div className="flex h-full items-center justify-center p-6 text-center text-on-surface-variant">
                <div>
                  <Icon name="videocam_off" className="mx-auto mb-2 text-4xl" />
                  <p className="font-body-sm">{camError}</p>
                </div>
              </div>
            ) : (
              <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover" />
            )}
            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-3">
              <button
                onClick={toggleMic}
                className={`flex items-center gap-2 rounded-full px-4 py-2 font-body-sm transition-colors ${
                  micOn ? "bg-surface text-on-surface" : "bg-error text-on-error"
                }`}
              >
                <Icon name={micOn ? "mic" : "mic_off"} size={18} />
                {micOn ? "Mic On" : "Mic Off"}
              </button>
              <button
                onClick={toggleCam}
                className={`flex items-center gap-2 rounded-full px-4 py-2 font-body-sm transition-colors ${
                  camOn ? "bg-surface text-on-surface" : "bg-error text-on-error"
                }`}
              >
                <Icon name={camOn ? "videocam" : "videocam_off"} size={18} />
                {camOn ? "Cam On" : "Cam Off"}
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-1 flex-col bg-surface">
          <div className="flex-1 space-y-4 overflow-y-auto p-6">
            {messages.length === 0 && !waitingForAI && (
              <div className="flex h-full items-center justify-center">
                <p className="font-body-lg text-on-surface-variant">Connecting to interview server...</p>
              </div>
            )}
            <AnimatePresence initial={false}>
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                    m.type === "user"
                      ? "ml-auto rounded-br-md bg-primary text-on-primary"
                      : m.type === "feedback"
                      ? "mr-auto rounded-bl-md border border-outline-variant bg-surface-container-high font-body-sm text-on-surface-variant"
                      : m.type === "summary"
                      ? "mr-auto rounded-bl-md border border-primary/30 bg-primary/5"
                      : "mr-auto rounded-bl-md bg-surface-container-high"
                  }`}
                >
                  {m.type === "ai" && (
                    <p className="mb-1 font-label-caps text-primary">Question {m.qNum}</p>
                  )}
                  {m.type === "feedback" && (
                    <p className="mb-1 font-label-caps text-warning">AI Feedback</p>
                  )}
                  {m.type === "summary" && (
                    <p className="mb-1 font-label-caps text-primary">Interview Summary</p>
                  )}
                  <p className="whitespace-pre-wrap font-body-md">{m.text}</p>
                </motion.div>
              ))}
            </AnimatePresence>

            {waitingForAI && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mr-auto max-w-[85%] rounded-2xl rounded-bl-md bg-surface-container-high px-4 py-3">
                <div className="flex items-center gap-2 font-body-sm text-on-surface-variant">
                  <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-primary" />
                  AI is thinking...
                </div>
              </motion.div>
            )}

            {summary && (
              <div className="flex justify-center pt-4">
                <button
                  onClick={() => navigate("/interview")}
                  className="rounded-lg bg-primary px-6 py-3 font-medium text-on-primary hover:bg-primary-fixed-dim"
                >
                  Back to Roles
                </button>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {!summary && (
            <div className="border-t border-outline-variant p-4">
              <div className="flex items-end gap-3">
                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendAnswer();
                    }
                  }}
                  placeholder={
                    currentQuestion
                      ? "Type your answer... (Enter to send, Shift+Enter for new line)"
                      : waitingForAI
                      ? "Waiting for AI response..."
                      : ""
                  }
                  rows={2}
                  disabled={waitingForAI || (!currentQuestion && messages.length > 0)}
                  className="max-h-32 w-full resize-none rounded-xl border border-outline-variant bg-surface-container-high px-4 py-3 font-body-md outline-none transition-colors focus:border-primary disabled:opacity-50"
                />
                {recognitionRef.current && (
                  <button
                    onClick={toggleDictation}
                    disabled={waitingForAI || (!currentQuestion && messages.length > 0)}
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors disabled:opacity-40 ${
                      isDictating ? "bg-error text-on-error animate-pulse" : "bg-surface-container-highest text-on-surface hover:bg-surface-variant"
                    }`}
                    title="Dictate Answer"
                  >
                    <Icon name="mic" size={20} />
                  </button>
                )}
                <button
                  onClick={sendAnswer}
                  disabled={!answer.trim() || waitingForAI || !currentQuestion}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-on-primary transition-colors hover:bg-primary-fixed-dim disabled:opacity-40"
                >
                  <Icon name="send" size={20} />
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="absolute bottom-20 left-6 right-6 z-20 rounded-lg bg-error/10 p-4 text-error">
              <p className="font-body-sm">{error}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
