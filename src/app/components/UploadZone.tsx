import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence, useInView } from "motion/react";
import {
  Upload, FileText, CheckCircle, Loader,
  Cpu, Mic, Sparkles, ChevronRight, Play, AlertCircle,
} from "lucide-react";
import { api } from "../../lib/api";
import type { ReadyDocument } from "../App";

const PIPELINE_STAGES = [
  { id: "parse", label: "Parsing Document", icon: FileText, color: "#7C3AED" },
  { id: "analyze", label: "Analyzing Sections", icon: Cpu, color: "#9D50E8" },
  { id: "classify", label: "Classifying Context", icon: Sparkles, color: "#06B6D4" },
  { id: "generate", label: "Generating Voice", icon: Mic, color: "#10B981" },
  { id: "ready", label: "Audio Ready!", icon: CheckCircle, color: "#10B981" },
];

const FILE_TYPE_BADGES = [
  { label: "PDF", color: "#EF4444" },
  { label: "DOCX", color: "#3B82F6" },
  { label: "XLSX", color: "#10B981" },
  { label: "PPTX", color: "#F59E0B" },
  { label: "TXT", color: "#8B5CF6" },
  { label: "IMG", color: "#06B6D4" },
];

// Map backend status string → active stage index
const STATUS_TO_STAGE: Record<string, number> = {
  uploaded: 0,
  processing: 1,
  classifying: 2,
  generating: 3,
  stitching: 3,
  ready: 4,
  failed: -1,
};

interface Props {
  onDocumentReady: (doc: ReadyDocument) => void;
}

export function UploadZone({ onDocumentReady }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<{ name: string; size: string } | null>(null);
  const [stage, setStage] = useState(-1);
  const [completedStages, setCompletedStages] = useState<number[]>([]);
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);
  const pollingRef = useRef<number | null>(null);

  const stopPolling = () => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  };

  const pollStatus = useCallback((documentId: string) => {
    stopPolling();
    pollingRef.current = window.setInterval(async () => {
      try {
        const status = await api.getStatus(documentId);
        const stageIdx = STATUS_TO_STAGE[status.status] ?? 0;

        if (status.status === "failed") {
          stopPolling();
          setError(status.status_message || "Processing failed. Please try again.");
          setStage(-1);
          return;
        }

        setStatusMsg(status.status_message);
        setStage(stageIdx);
        setCompletedStages(Array.from({ length: stageIdx }, (_, i) => i));

        if (status.status === "ready") {
          stopPolling();
          setIsDone(true);

          // Fetch full document with sections
          try {
            const doc = await api.getDocument(documentId);
            onDocumentReady({
              id: doc.id,
              audioUrl: `/api/audio/${doc.id}/stream`,
              totalDurationMs: doc.total_duration_ms,
              sections: doc.sections,
              original_filename: doc.original_filename,
            });
          } catch (e) {
            console.error("Failed to fetch document details:", e);
          }
        }
      } catch (e) {
        console.error("Status poll error:", e);
      }
    }, 1500);
  }, [onDocumentReady]);

  useEffect(() => () => stopPolling(), []);

  const startUpload = useCallback(async (uploadFile: File) => {
    const sizeMB = (uploadFile.size / 1024 / 1024).toFixed(1) + " MB";
    setFile({ name: uploadFile.name, size: sizeMB });
    setStage(0);
    setCompletedStages([]);
    setError(null);
    setIsDone(false);
    setStatusMsg("Uploading...");

    try {
      const result = await api.uploadDocument(uploadFile);
      setStatusMsg(result.status_message || "Processing started...");
      pollStatus(result.id);
    } catch (err: any) {
      setError(err.message || "Upload failed. Is the backend running on port 8000?");
      setStage(-1);
      setFile(null);
    }
  }, [pollStatus]);

  // Demo mode: sample file triggers mock pipeline (no backend)
  const handleSampleDemo = useCallback(() => {
    setFile({ name: "sample_accessibility_report.pdf", size: "1.2 MB" });
    setError(null);
    setIsDone(false);
    setCompletedStages([]);
    setStage(0);

    const runStage = (i: number) => {
      if (i >= PIPELINE_STAGES.length - 1) {
        setStage(PIPELINE_STAGES.length - 1);
        setCompletedStages(PIPELINE_STAGES.map((_, idx) => idx));
        setIsDone(true);
        return;
      }
      setStage(i);
      setStatusMsg(PIPELINE_STAGES[i].label + "...");
      const delays = [1400, 1600, 1200, 1500];
      setTimeout(() => {
        setCompletedStages((prev) => [...prev, i]);
        runStage(i + 1);
      }, delays[i] || 1400);
    };
    runStage(0);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) startUpload(f);
  }, [startUpload]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) startUpload(f);
    e.target.value = "";
  }, [startUpload]);

  const reset = () => {
    stopPolling();
    setFile(null);
    setStage(-1);
    setCompletedStages([]);
    setError(null);
    setIsDone(false);
    setStatusMsg("");
  };

  const isProcessing = stage >= 0 && !isDone;

  return (
    <section
      ref={ref}
      className="relative py-32 px-4 overflow-hidden"
      style={{ background: "#0D0D15" }}
    >
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: "linear-gradient(90deg, transparent, rgba(124,58,237,0.5), rgba(6,182,212,0.5), transparent)" }} />
      <div className="absolute pointer-events-none"
        style={{ width: "600px", height: "600px", background: "radial-gradient(circle, rgba(6,182,212,0.09) 0%, transparent 70%)", filter: "blur(80px)", top: "50%", left: "50%", transform: "translate(-50%,-50%)" }} />

      <div className="max-w-3xl mx-auto relative z-10">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }}
          className="flex flex-col items-center text-center mb-12">
          <div className="px-4 py-1.5 rounded-full mb-6"
            style={{ background: "rgba(6,182,212,0.1)", border: "1px solid rgba(6,182,212,0.2)" }}>
            <span style={{ fontFamily: "Inter, sans-serif", color: "#06B6D4", fontSize: "12px", fontWeight: 500, letterSpacing: "0.1em" }}>LIVE DEMO</span>
          </div>
          <h2 style={{ fontFamily: "'Clash Display', Syne, sans-serif", fontWeight: 700, fontSize: "clamp(32px, 5vw, 52px)", letterSpacing: "-0.01em", color: "#F0F0FF", lineHeight: 1.1 }}>
            Try It{" "}
            <span style={{ background: "linear-gradient(135deg, #7C3AED, #06B6D4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Right Now</span>
          </h2>
          <p style={{ fontFamily: "Inter, sans-serif", color: "rgba(240,240,255,0.4)", fontSize: "16px", marginTop: "12px" }}>
            Drop any document and watch the AI pipeline process it.
          </p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7, delay: 0.15 }}>
          <AnimatePresence mode="wait">
            {!file ? (
              /* ── Drop Zone ── */
              <motion.div key="upload" initial={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
                <motion.label
                  htmlFor="file-upload"
                  onDragEnter={(e) => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  animate={{ background: dragging ? "rgba(124,58,237,0.14)" : "rgba(15,15,25,0.65)", borderColor: dragging ? "rgba(124,58,237,0.8)" : "rgba(124,58,237,0.28)", boxShadow: dragging ? "0 0 60px rgba(124,58,237,0.3), inset 0 0 50px rgba(124,58,237,0.1)" : "0 0 0 transparent" }}
                  transition={{ duration: 0.25 }}
                  className="block cursor-pointer rounded-3xl p-12 text-center relative overflow-hidden"
                  style={{ border: "2px dashed rgba(124,58,237,0.28)", backdropFilter: "blur(10px)" }}
                  aria-label="Upload a document file"
                >
                  <motion.div className="absolute inset-0 rounded-3xl pointer-events-none"
                    animate={{ boxShadow: ["inset 0 0 0px rgba(124,58,237,0)", "inset 0 0 40px rgba(124,58,237,0.1)", "inset 0 0 0px rgba(124,58,237,0)"] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }} />
                  <input id="file-upload" type="file" className="hidden"
                    accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.tiff,.bmp,.xlsx,.xls,.pptx,.ppt" onChange={handleFileInput} />

                  <motion.div animate={dragging ? { scale: 1.1 } : { scale: 1 }} transition={{ duration: 0.3 }} className="flex flex-col items-center gap-5">
                    <motion.div className="w-20 h-20 rounded-2xl flex items-center justify-center"
                      style={{ background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.35)" }}
                      animate={{ y: [0, -8, 0], boxShadow: ["0 0 20px rgba(124,58,237,0.2)", "0 0 40px rgba(124,58,237,0.4)", "0 0 20px rgba(124,58,237,0.2)"] }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}>
                      <Upload size={32} style={{ color: "#7C3AED" }} />
                    </motion.div>
                    <div>
                      <p style={{ fontFamily: "Space Grotesk, sans-serif", color: "#F0F0FF", fontSize: "20px", fontWeight: 600, marginBottom: "8px" }}>
                        {dragging ? "Drop it here!" : "Drag & drop your document"}
                      </p>
                      <div className="flex items-center justify-center gap-2 flex-wrap mb-3">
                        {FILE_TYPE_BADGES.map((ft) => (
                          <span key={ft.label} className="px-2 py-0.5 rounded text-xs font-medium"
                            style={{ background: `${ft.color}18`, border: `1px solid ${ft.color}35`, color: ft.color, fontFamily: "Inter, sans-serif" }}>
                            {ft.label}
                          </span>
                        ))}
                      </div>
                      <p style={{ fontFamily: "Inter, sans-serif", color: "rgba(240,240,255,0.4)", fontSize: "14px" }}>
                        or <span style={{ color: "#7C3AED", textDecoration: "underline" }}>browse files</span>
                      </p>
                    </div>
                  </motion.div>
                </motion.label>

                <div className="flex justify-center mt-4">
                  <motion.button onClick={handleSampleDemo}
                    whileHover={{ scale: 1.04, boxShadow: "0 0 20px rgba(6,182,212,0.25)" }} whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm"
                    style={{ background: "rgba(6,182,212,0.08)", border: "1px solid rgba(6,182,212,0.25)", color: "#06B6D4", fontFamily: "Space Grotesk, sans-serif", fontWeight: 600, cursor: "pointer" }}>
                    <Play size={14} />Try with demo file
                  </motion.button>
                </div>

                {/* Error display */}
                {error && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex items-center gap-3 px-4 py-3 rounded-2xl"
                    style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)" }}>
                    <AlertCircle size={16} style={{ color: "#EF4444", flexShrink: 0 }} />
                    <span style={{ fontFamily: "Inter, sans-serif", color: "#EF4444", fontSize: "14px" }}>{error}</span>
                  </motion.div>
                )}
              </motion.div>
            ) : (
              /* ── Processing card ── */
              <motion.div key="processing" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                className="rounded-3xl p-8 relative overflow-hidden"
                style={{ background: "rgba(15,15,25,0.75)", border: "1px solid rgba(124,58,237,0.22)", backdropFilter: "blur(20px)" }}>
                <div className="absolute top-0 left-0 right-0 h-px"
                  style={{ background: isDone ? "linear-gradient(90deg, transparent, #10B981, transparent)" : "linear-gradient(90deg, transparent, #7C3AED, #06B6D4, transparent)", transition: "background 0.8s ease" }} />

                {/* File info */}
                <div className="flex items-center gap-4 mb-8 pb-6" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.25)" }}>
                    <FileText size={20} style={{ color: "#7C3AED" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div style={{ fontFamily: "Space Grotesk, sans-serif", color: "#F0F0FF", fontSize: "15px", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {file.name}
                    </div>
                    <div style={{ fontFamily: "Inter, sans-serif", color: "rgba(240,240,255,0.35)", fontSize: "13px" }}>{file.size}</div>
                  </div>
                  {isDone && (
                    <button onClick={reset} className="px-3 py-1.5 rounded-full text-xs"
                      style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(240,240,255,0.5)", fontFamily: "Inter, sans-serif", cursor: "pointer" }}>
                      Upload another
                    </button>
                  )}
                </div>

                {/* Status message */}
                {statusMsg && !isDone && (
                  <div className="mb-4 text-center">
                    <span style={{ fontFamily: "Inter, sans-serif", color: "rgba(240,240,255,0.4)", fontSize: "13px" }}>{statusMsg}</span>
                  </div>
                )}

                {/* Pipeline stages */}
                <div className="space-y-3">
                  {PIPELINE_STAGES.map((s, i) => {
                    const StageIcon = s.icon;
                    const isActive = stage === i && !isDone;
                    const isDoneStage = completedStages.includes(i) || (isDone && i < PIPELINE_STAGES.length);
                    const isPending = stage < i && !isDone;
                    return (
                      <motion.div key={s.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: isPending ? 0.3 : 1, x: 0 }} transition={{ duration: 0.4, delay: i * 0.08 }}
                        className="flex items-center gap-4 px-4 py-3 rounded-xl"
                        style={{ background: isActive ? `${s.color}12` : isDoneStage ? "rgba(16,185,129,0.07)" : "transparent", border: isActive ? `1px solid ${s.color}30` : "1px solid transparent", transition: "all 0.3s ease" }}>
                        <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                          style={{ background: isDoneStage ? "rgba(16,185,129,0.15)" : isActive ? `${s.color}18` : "rgba(255,255,255,0.04)" }}>
                          {isActive ? (
                            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}>
                              <Loader size={16} style={{ color: s.color }} />
                            </motion.div>
                          ) : isDoneStage ? (
                            <CheckCircle size={16} style={{ color: "#10B981" }} />
                          ) : (
                            <StageIcon size={16} style={{ color: "rgba(240,240,255,0.25)" }} />
                          )}
                        </div>
                        <span style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "14px", fontWeight: isActive ? 600 : 400, color: isActive ? s.color : isDoneStage ? "#10B981" : "rgba(240,240,255,0.3)", transition: "color 0.3s ease" }}>
                          {s.label}
                        </span>
                        {isActive && (
                          <div className="ml-auto w-24 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
                            <motion.div className="h-full rounded-full" initial={{ width: "0%" }} animate={{ width: "100%" }}
                              transition={{ duration: 1.5, ease: "easeInOut", repeat: Infinity }}
                              style={{ background: s.color, boxShadow: `0 0 6px ${s.color}` }} />
                          </div>
                        )}
                        {isDoneStage && !isActive && (
                          <ChevronRight size={14} className="ml-auto" style={{ color: "rgba(16,185,129,0.5)" }} />
                        )}
                      </motion.div>
                    );
                  })}
                </div>

                {/* Done CTA */}
                <AnimatePresence>
                  {isDone && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mt-8 text-center">
                      <p style={{ fontFamily: "Inter, sans-serif", color: "rgba(240,240,255,0.45)", fontSize: "14px", marginBottom: "16px" }}>
                        Your document has been narrated. Scroll down to the audio player ↓
                      </p>
                      <motion.button
                        onClick={() => document.getElementById("audio-player-section")?.scrollIntoView({ behavior: "smooth" })}
                        whileHover={{ scale: 1.05, boxShadow: "0 0 40px rgba(124,58,237,0.6)" }} whileTap={{ scale: 0.97 }}
                        className="flex items-center gap-2 px-6 py-3 rounded-full mx-auto"
                        aria-label="Go to audio player"
                        style={{ background: "linear-gradient(135deg, #7C3AED, #06B6D4)", color: "#F0F0FF", fontFamily: "Space Grotesk, sans-serif", fontWeight: 600, fontSize: "15px", boxShadow: "0 0 30px rgba(124,58,237,0.45)", cursor: "pointer", border: "none" }}>
                        <Mic size={16} />Listen Now
                      </motion.button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
