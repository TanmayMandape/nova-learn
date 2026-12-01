import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Mic,
  MicOff,
  Radio,
  CheckCircle2,
  BookOpen,
  GraduationCap,
  Clock,
  Sparkles,
  AlertTriangle,
  RotateCcw,
  Volume2,
  FileText,
  Save,
  Info,
  Check,
} from "lucide-react";
import GlowButton from "@/components/GlowButton";
import { useState, useRef, useEffect, useCallback } from "react";
import { apiFetch } from "@/lib/api";
import { getActiveClassroom, ClassroomInfo } from "@/lib/auth";
import { toast } from "sonner";

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

// Helper to detect supported browser audio MIME types for MediaRecorder
export function getSupportedAudioMimeType(): string {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") {
    return "";
  }
  const mimeTypes = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
    "audio/ogg",
    "audio/mp4",
    "audio/aac",
  ];
  for (const type of mimeTypes) {
    if (MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return "";
}

// Format duration in seconds to MM:SS or HH:MM:SS
export function formatDuration(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) {
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

const LectureRecording = () => {
  const [activeClass, setActiveClass] = useState<ClassroomInfo | null>(getActiveClassroom());
  const [isRecording, setIsRecording] = useState(false);
  const [duration, setDuration] = useState(0);
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState(activeClass?.subject || "Computer Science");
  const [transcript, setTranscript] = useState("");
  const [notes, setNotes] = useState("");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [supportedMimeType, setSupportedMimeType] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [speechWarning, setSpeechWarning] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState<number>(0);

  // References to preserve state across async events and re-renders
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<any>(null);
  const isRecordingRef = useRef<boolean>(false);
  const isRecognizingRef = useRef<boolean>(false);
  const accumulatedTranscriptRef = useRef<string>("");
  const transcriptRef = useRef<string>("");
  const restartTimeoutRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<number | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const navigate = useNavigate();

  // Listen to classroom changes from global store
  useEffect(() => {
    const handleClassChange = (e: any) => {
      setActiveClass(e.detail);
      if (e.detail?.subject) {
        setDepartment(e.detail.subject);
      }
    };
    window.addEventListener("classroomChanged", handleClassChange);
    return () => window.removeEventListener("classroomChanged", handleClassChange);
  }, []);

  // Update department when activeClass changes
  useEffect(() => {
    if (activeClass?.subject) {
      setDepartment(activeClass.subject);
    }
  }, [activeClass]);

  // Check supported MIME type on mount
  useEffect(() => {
    const mime = getSupportedAudioMimeType();
    setSupportedMimeType(mime);
  }, []);

  // Cleanup all audio streams, recognition, timer, and object URLs on unmount
  useEffect(() => {
    return () => {
      isRecordingRef.current = false;
      isRecognizingRef.current = false;
      if (restartTimeoutRef.current) {
        clearTimeout(restartTimeoutRef.current);
      }
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        audioContextRef.current.close().catch(() => {});
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        try {
          mediaRecorderRef.current.stop();
        } catch {}
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
    };
  }, []);

  // Start speech recognition instance
  const startSpeechRecognition = useCallback(() => {
    const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      const msg = "Web Speech API is not supported in this browser. Lecture audio will still be recorded.";
      setSpeechWarning(msg);
      return;
    }

    try {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
        recognitionRef.current = null;
      }

      const recognition = new SpeechRecognitionClass();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-IN";
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        isRecognizingRef.current = true;
      };

      recognition.onresult = (event: any) => {
        let interimSegment = "";
        let finalSegment = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const item = event.results[i];
          const text = item[0]?.transcript || "";
          if (item.isFinal) {
            finalSegment += text + " ";
          } else {
            interimSegment += text;
          }
        }

        if (finalSegment) {
          accumulatedTranscriptRef.current = (accumulatedTranscriptRef.current + " " + finalSegment)
            .replace(/\s+/g, " ")
            .trim();
        }

        const currentFull = interimSegment
          ? (accumulatedTranscriptRef.current ? `${accumulatedTranscriptRef.current} ${interimSegment}` : interimSegment)
          : accumulatedTranscriptRef.current;

        setTranscript(currentFull);
        transcriptRef.current = currentFull;
      };

      recognition.onerror = (event: any) => {
        const error = event.error;
        if (error === "no-speech" || error === "aborted") {
          return;
        }

        console.warn("Speech recognition error:", error);
        if (error === "not-allowed" || error === "service-not-allowed") {
          const msg = "Microphone access denied for Speech Recognition service.";
          setSpeechWarning(msg);
          toast.error(msg);
        } else if (error === "network") {
          const msg = "Web Speech API network error: Chrome could not connect to recognition service. Audio recording remains active.";
          setSpeechWarning(msg);
          toast.warning(msg);
        } else if (error === "audio-capture") {
          const msg = "Audio capture error for Speech Recognition. Microphone audio is still recording.";
          setSpeechWarning(msg);
          toast.warning(msg);
        } else {
          setSpeechWarning(`Speech recognition notice: ${error}`);
        }
      };

      recognition.onend = () => {
        isRecognizingRef.current = false;

        // If recording is still active, restart speech recognition automatically
        if (isRecordingRef.current) {
          if (restartTimeoutRef.current) {
            clearTimeout(restartTimeoutRef.current);
          }
          restartTimeoutRef.current = window.setTimeout(() => {
            if (isRecordingRef.current && !isRecognizingRef.current) {
              startSpeechRecognition();
            }
          }, 200);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      console.warn("Could not start SpeechRecognition:", err);
      setSpeechWarning("Live speech transcription could not be started. Audio recording is still active.");
    }
  }, []);

  // Stop speech recognition
  const stopSpeechRecognition = useCallback(() => {
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
      restartTimeoutRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
    isRecognizingRef.current = false;
  }, []);

  // Start recording audio and live transcription
  const startRecording = async () => {
    setMicError(null);
    setSpeechWarning(null);

    // 1. Verify browser support for mediaDevices
    if (
      typeof window === "undefined" ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== "function"
    ) {
      const msg = "Audio recording is not supported in this browser or context. Please use a modern browser (e.g. Chrome) on localhost or HTTPS.";
      setMicError(msg);
      toast.error(msg);
      return;
    }

    // 2. Verify MediaRecorder support
    if (typeof MediaRecorder === "undefined") {
      const msg = "MediaRecorder is not supported in this browser. Please use Chrome, Edge, or Firefox.";
      setMicError(msg);
      toast.error(msg);
      return;
    }

    // 3. Clear previous recording data and revoke any old object URL
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setAudioUrl(null);
    setAudioBlob(null);
    setTranscript("");
    setNotes("");
    setIsSaved(false);
    accumulatedTranscriptRef.current = "";
    transcriptRef.current = "";
    audioChunksRef.current = [];
    setDuration(0);

    // 4. Request microphone permission
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err: any) {
      let friendlyError = "Could not access microphone.";
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        friendlyError = "Microphone access was denied. Please allow microphone permissions in your browser settings to record lectures.";
      } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
        friendlyError = "No microphone found. Please connect an audio input device and try again.";
      } else if (err.name === "NotReadableError" || err.name === "TrackStartError") {
        friendlyError = "Microphone is already in use by another application or could not be accessed.";
      } else if (err.name === "OverconstrainedError") {
        friendlyError = "Requested microphone audio settings are not supported by your hardware.";
      } else if (err.message) {
        friendlyError = err.message;
      }
      setMicError(friendlyError);
      toast.error(friendlyError);
      return;
    }

    // 5. Verify microphone stream
    const audioTracks = stream.getAudioTracks();
    if (!audioTracks || audioTracks.length === 0) {
      const msg = "No active audio tracks found on the microphone stream.";
      setMicError(msg);
      toast.error(msg);
      stream.getTracks().forEach((t) => t.stop());
      return;
    }

    mediaStreamRef.current = stream;

    // 6. Initialize Web Audio API Analyser for real-time waveform feedback
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const audioCtx = new AudioCtx();
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        const source = audioCtx.createMediaStreamSource(stream);
        source.connect(analyser);
        audioContextRef.current = audioCtx;
        analyserRef.current = analyser;

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const updateAudioMeter = () => {
          if (!isRecordingRef.current) return;
          analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const avg = sum / dataArray.length;
          setAudioLevel(avg);
          animFrameRef.current = requestAnimationFrame(updateAudioMeter);
        };
        animFrameRef.current = requestAnimationFrame(updateAudioMeter);
      }
    } catch (e) {
      console.warn("AudioContext setup warning:", e);
    }

    // 7. Initialize MediaRecorder with supported MIME type
    try {
      const mime = getSupportedAudioMimeType();
      setSupportedMimeType(mime);
      const recorderOptions = mime ? { mimeType: mime } : undefined;
      const mediaRecorder = new MediaRecorder(stream, recorderOptions);

      mediaRecorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const chunks = audioChunksRef.current;
        if (chunks.length > 0) {
          const mimeType = mediaRecorder.mimeType || mime || "audio/webm";
          const blob = new Blob(chunks, { type: mimeType });
          const url = URL.createObjectURL(blob);
          audioUrlRef.current = url;
          setAudioBlob(blob);
          setAudioUrl(url);
        } else {
          toast.warning("No audio data was captured during the recording.");
        }
      };

      mediaRecorder.onerror = (e: any) => {
        console.error("MediaRecorder error:", e);
        toast.error("Audio recording error occurred.");
      };

      mediaRecorderRef.current = mediaRecorder;
      // Timeslice for periodic chunk collection
      mediaRecorder.start(1000);
    } catch (recErr: any) {
      console.error("Failed to initialize MediaRecorder:", recErr);
      const msg = `Failed to start audio recording: ${recErr.message || "Unknown error"}`;
      setMicError(msg);
      toast.error(msg);
      stream.getTracks().forEach((t) => t.stop());
      return;
    }

    // 8. Mark recording state TRUE before starting speech recognition
    isRecordingRef.current = true;
    setIsRecording(true);

    // 9. Start Speech Recognition
    startSpeechRecognition();

    // 10. Start continuous timer
    timerIntervalRef.current = window.setInterval(() => {
      setDuration((prev) => prev + 1);
    }, 1000);

    toast.info("Recording started. Speak into your microphone.", { duration: 3000 });
  };

  // Stop recording audio and speech recognition
  const stopRecording = () => {
    isRecordingRef.current = false;
    setIsRecording(false);

    // Stop timer
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    // Stop visualizer
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setAudioLevel(0);

    // Stop Speech Recognition
    stopSpeechRecognition();

    // Stop MediaRecorder
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {
        console.warn("Error stopping mediaRecorder:", e);
      }
    }

    // Stop all microphone tracks to release hardware
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    // Preserve the recorded transcript without clearing
    const preservedTranscript = (transcriptRef.current || transcript).trim();
    setTranscript(preservedTranscript);
    accumulatedTranscriptRef.current = preservedTranscript;

    toast.success("Recording stopped. Review audio and transcript before saving.");
  };

  // Save lecture to backend and generate AI notes
  const saveLecture = async () => {
    const finalTranscript = transcript.trim();
    if (!finalTranscript || finalTranscript.length < 10) {
      toast.error("Please provide or speak a lecture transcript (at least 10 characters) before generating notes.");
      return;
    }

    setLoading(true);
    try {
      const lectureTitle =
        title.trim() ||
        `Lecture: ${department.trim() || activeClass?.name || "Topic"} — ${new Date().toLocaleDateString()}`;

      const savedLecture = await apiFetch("/lectures/", {
        method: "POST",
        body: JSON.stringify({
          title: lectureTitle,
          transcript: finalTranscript,
          classroom_id: activeClass?.id || null,
          department: department.trim() || activeClass?.subject || "Computer Science",
        }),
      });

      if (savedLecture && (savedLecture.summary || savedLecture.notes)) {
        setNotes(savedLecture.summary || savedLecture.notes);
        setIsSaved(true);
        toast.success("Lecture recorded & AI notes generated!");
      } else {
        throw new Error("No notes were generated by the AI service.");
      }
    } catch (e: any) {
      console.error("Save error:", e);
      toast.error("Could not generate AI notes: " + (e.message || "Request failed"));
    } finally {
      setLoading(false);
    }
  };

  // Reset state to record another lecture
  const recordAgain = () => {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setTranscript("");
    setNotes("");
    setTitle("");
    setAudioUrl(null);
    setAudioBlob(null);
    setIsSaved(false);
    setDuration(0);
    setMicError(null);
    setSpeechWarning(null);
    accumulatedTranscriptRef.current = "";
    transcriptRef.current = "";
    audioChunksRef.current = [];
  };

  const hasRecorded = !isRecording && (audioUrl !== null || transcript.trim().length > 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-2">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Lecture Recording</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Capture live microphone audio with real-time speech-to-text and AI notes generation.
          </p>
        </div>
        {activeClass && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/20 text-xs text-primary font-medium">
            <GraduationCap className="w-4 h-4" />
            <span>Target: {activeClass.name}</span>
          </div>
        )}
      </div>

      {/* Warning/Error Banners */}
      <AnimatePresence>
        {micError && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="p-4 rounded-xl bg-destructive/15 border border-destructive/30 text-destructive text-sm flex items-start gap-3"
          >
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Microphone Error</p>
              <p className="text-xs text-destructive/90 mt-0.5">{micError}</p>
            </div>
          </motion.div>
        )}

        {speechWarning && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="p-4 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-500 text-sm flex items-start gap-3"
          >
            <Info className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Live Transcription Notice</p>
              <p className="text-xs text-amber-500/90 mt-0.5">{speechWarning}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Recording Card */}
      <div className="glass-strong p-8 rounded-2xl max-w-3xl mx-auto border border-border shadow-xl">
        {/* Lecture Meta Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div className="text-left">
            <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
              Lecture Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Relational Algebra & SQL Basics"
              className="w-full px-4 py-2.5 rounded-xl bg-muted/40 border border-border text-sm text-foreground focus:outline-none focus:border-primary/50 transition-all placeholder:text-muted-foreground/40 font-medium"
              disabled={isRecording || loading || isSaved}
            />
          </div>
          <div className="text-left">
            <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
              Subject / Department
            </label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="e.g. Computer Science"
              className="w-full px-4 py-2.5 rounded-xl bg-muted/40 border border-border text-sm text-foreground focus:outline-none focus:border-primary/50 transition-all placeholder:text-muted-foreground/40 font-medium"
              disabled={isRecording || loading || isSaved}
            />
          </div>
        </div>

        {/* Real-time Waveform Animation */}
        <div className="flex items-center justify-center gap-1.5 h-16 mb-4">
          {Array.from({ length: 28 }).map((_, i) => {
            const dynamicMultiplier = 1 + (audioLevel / 255) * 3;
            return (
              <motion.div
                key={i}
                className={`w-1 rounded-full transition-colors ${
                  isRecording ? "bg-primary" : "bg-muted-foreground/20"
                }`}
                animate={
                  isRecording
                    ? {
                        height: [
                          8,
                          Math.min(52, (Math.sin(i * 0.4) * 16 + 24) * dynamicMultiplier),
                          8,
                        ],
                      }
                    : { height: 8 }
                }
                transition={
                  isRecording
                    ? {
                        duration: 0.35 + (i % 5) * 0.08,
                        repeat: Infinity,
                        repeatType: "reverse",
                        delay: (i % 7) * 0.04,
                      }
                    : {}
                }
                style={{ height: 8 }}
              />
            );
          })}
        </div>

        {/* Status Badge & Continuous Timer */}
        <div className="mb-6 flex flex-col items-center justify-center gap-2">
          {isRecording ? (
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-destructive/15 text-destructive text-xs font-semibold animate-pulse border border-destructive/20">
                <Radio className="w-3.5 h-3.5" /> Recording Live Audio
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted border border-border text-xs font-mono font-medium text-foreground">
                <Clock className="w-3.5 h-3.5 text-primary" /> {formatDuration(duration)}
              </span>
            </div>
          ) : loading ? (
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/15 text-primary text-xs font-semibold border border-primary/20">
              <Sparkles className="w-3.5 h-3.5 animate-spin" /> Generating Structured AI Notes...
            </span>
          ) : isSaved ? (
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-green-500/15 text-green-500 text-xs font-semibold border border-green-500/20">
              <CheckCircle2 className="w-3.5 h-3.5" /> Lecture Saved & Notes Generated
            </span>
          ) : hasRecorded ? (
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 text-amber-500 text-xs font-semibold border border-amber-500/20">
                <Check className="w-3.5 h-3.5" /> Recording Finished ({formatDuration(duration)})
              </span>
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">
              Click the microphone button to start recording lecture audio and live speech
            </span>
          )}
        </div>

        {/* Big Record / Stop Button */}
        {!isSaved && (
          <div className="flex justify-center mb-6">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={isRecording ? stopRecording : startRecording}
              disabled={loading}
              title={isRecording ? "Stop Recording" : "Start Recording"}
              className={`w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-xl ${
                isRecording
                  ? "bg-destructive text-white glow-rose animate-pulse"
                  : "bg-primary text-primary-foreground glow-btn"
              } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              {isRecording ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
            </motion.button>
          </div>
        )}

        {/* Audio Playback Preview Section */}
        {audioUrl && (
          <div className="text-left mt-6 p-4 rounded-xl bg-muted/30 border border-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-primary" /> Audio Recording Playback ({formatDuration(duration)})
              </span>
              <span className="text-[11px] text-muted-foreground font-mono">
                {supportedMimeType || "audio/webm"} (Local preview)
              </span>
            </div>
            <audio controls src={audioUrl} className="w-full mt-2 focus:outline-none" />
            <p className="text-[11px] text-muted-foreground mt-2 italic">
              Listen to your recorded audio above to verify clarity before saving.
            </p>
          </div>
        )}

        {/* Live / Editable Transcript Textarea Section */}
        <div className="text-left mt-6 pt-6 border-t border-border">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-primary" />
              Lecture Transcript {isRecording ? "(Live Transcription Active)" : "(Review & Edit)"}
            </h3>
            {isRecording && (
              <span className="text-[11px] text-primary animate-pulse font-medium flex items-center gap-1">
                <Radio className="w-3 h-3" /> Listening...
              </span>
            )}
          </div>

          <div className="space-y-2">
            <textarea
              value={transcript}
              onChange={(e) => {
                setTranscript(e.target.value);
                accumulatedTranscriptRef.current = e.target.value;
                transcriptRef.current = e.target.value;
              }}
              disabled={loading || isSaved}
              rows={6}
              placeholder={
                isRecording
                  ? "Speak into your microphone. Your words will appear live here in real-time..."
                  : "Lecture transcript will appear here while speaking. You can also type or edit lecture notes before saving..."
              }
              className="w-full p-4 rounded-xl bg-muted/30 border border-border text-xs text-foreground leading-relaxed focus:outline-none focus:border-primary/50 resize-y transition-all font-sans"
            />
            <p className="text-[11px] text-muted-foreground">
              {isRecording
                ? "Live speech is transcribed continuously. You can see words update live as you speak."
                : "You can review, edit, fix speech recognition errors, or add lecture points directly into the transcript above before generating AI notes."}
            </p>
          </div>
        </div>

        {/* Post-Recording Action Buttons */}
        {hasRecorded && !isSaved && (
          <div className="flex flex-wrap items-center justify-center gap-3 mt-8 pt-6 border-t border-border">
            <GlowButton
              onClick={saveLecture}
              disabled={loading || !transcript.trim()}
              className="gap-2"
            >
              <Save className="w-4 h-4" />
              {loading ? "Generating Notes..." : "Save Lecture & Generate Notes"}
            </GlowButton>
            <GlowButton variant="secondary" onClick={recordAgain} disabled={loading} className="gap-2">
              <RotateCcw className="w-4 h-4" /> Discard & Record Again
            </GlowButton>
          </div>
        )}

        {/* Saved Action Buttons */}
        {isSaved && (
          <div className="flex justify-center gap-3 mt-6">
            <GlowButton variant="secondary" onClick={recordAgain} className="gap-2">
              <RotateCcw className="w-4 h-4" /> Record Another Lecture
            </GlowButton>
          </div>
        )}

        {/* Generated AI Notes Section */}
        {notes && (
          <div className="text-left mt-8 pt-6 border-t border-border">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-primary mb-3 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" /> AI Generated Lecture Notes
            </h3>
            <div className="p-5 rounded-xl bg-primary/5 border border-primary/20 text-xs leading-relaxed text-foreground whitespace-pre-line shadow-inner">
              {notes}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LectureRecording;
