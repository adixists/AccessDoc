import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CustomCursor } from "./components/CustomCursor";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { HowItWorks } from "./components/HowItWorks";
import { Features } from "./components/Features";
import { UploadZone } from "./components/UploadZone";
import { AudioPlayer } from "./components/AudioPlayer";
import { Stats } from "./components/Stats";
import { Footer } from "./components/Footer";
import { api } from "../lib/api";
import { FileText, Clock, Trash2 } from "lucide-react";

// Shared document state — flows from UploadZone → AudioPlayer
export interface ReadyDocument {
  id: string;
  audioUrl: string;
  totalDurationMs: number;
  sections: Array<{
    id: string;
    order_index: number;
    raw_text: string;
    section_type: string;
    tone: string;
    start_time_ms: number;
    end_time_ms: number;
  }>;
  original_filename: string;
}

interface DocListItem {
  id: string;
  original_filename: string;
  file_type: string;
  status: string;
  progress: number;
  total_duration_ms: number;
  created_at: string;
}

export default function App() {
  const [readyDocument, setReadyDocument] = useState<ReadyDocument | null>(null);
  const [scrollToPlayer, setScrollToPlayer] = useState(false);
  const [recentDocs, setRecentDocs] = useState<DocListItem[]>([]);
  const [loadingDocId, setLoadingDocId] = useState<string | null>(null);

  // Fetch recent documents from backend
  const refreshRecentDocs = async () => {
    try {
      const docs = await api.listDocuments();
      setRecentDocs(docs.filter((d: DocListItem) => d.status === "ready"));
    } catch {
      // Backend might not be ready yet
    }
  };

  useEffect(() => {
    refreshRecentDocs();
  }, []);

  useEffect(() => {
    document.body.style.background = "#0A0A0F";
    document.body.style.overflowX = "hidden";
    document.documentElement.style.scrollBehavior = "smooth";
    return () => {
      document.body.style.background = "";
      document.body.style.overflowX = "";
    };
  }, []);

  // When a real document is ready, scroll to the AudioPlayer
  useEffect(() => {
    if (readyDocument && scrollToPlayer) {
      setTimeout(() => {
        document.getElementById("audio-player-section")?.scrollIntoView({ behavior: "smooth" });
      }, 400);
      setScrollToPlayer(false);
    }
  }, [readyDocument, scrollToPlayer]);

  const handleDocumentReady = (doc: ReadyDocument) => {
    setReadyDocument(doc);
    setScrollToPlayer(true);
    refreshRecentDocs(); // Refresh list after new upload
  };

  const handleLoadRecent = async (docId: string) => {
    setLoadingDocId(docId);
    try {
      const doc = await api.getDocument(docId);
      const ready: ReadyDocument = {
        id: doc.id,
        audioUrl: `/api/audio/${doc.id}/stream`,
        totalDurationMs: doc.total_duration_ms,
        sections: doc.sections,
        original_filename: doc.original_filename,
      };
      setReadyDocument(ready);
      setScrollToPlayer(true);
    } catch (e) {
      console.error("Failed to load document:", e);
    } finally {
      setLoadingDocId(null);
    }
  };

  const handleDeleteDoc = async (e: React.MouseEvent, docId: string) => {
    e.stopPropagation();
    try {
      await fetch(`/api/documents/${docId}`, { method: "DELETE" });
      setRecentDocs((prev) => prev.filter((d) => d.id !== docId));
      if (readyDocument?.id === docId) setReadyDocument(null);
    } catch (e) {
      console.error("Delete failed:", e);
    }
  };

  return (
    <div
      className="min-h-screen w-full"
      style={{
        background: "#0A0A0F",
        fontFamily: "Inter, sans-serif",
        cursor: "none",
      }}
    >
      {/* Custom cursor — desktop only */}
      <div className="hidden md:block">
        <CustomCursor />
      </div>

      <Navbar />
      <Hero onUploadClick={() => {
        document.getElementById("upload-section")?.scrollIntoView({ behavior: "smooth" });
        setTimeout(() => document.getElementById("file-upload")?.click(), 600);
      }} />
      <div id="how-it-works-section"><HowItWorks /></div>
      <div id="features-section"><Features /></div>

      {/* Upload Zone — passes ready document up */}
      <div id="upload-section">
        <UploadZone onDocumentReady={handleDocumentReady} />
      </div>

      {/* Recent Documents Panel */}
      <AnimatePresence>
        {recentDocs.length > 0 && (
          <motion.section
            key="recent"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="px-4 py-12"
            style={{ background: "#0D0D15" }}
          >
            <div className="max-w-3xl mx-auto">
              <div className="flex items-center gap-2 mb-5">
                <Clock size={14} style={{ color: "rgba(240,240,255,0.3)" }} />
                <span style={{ fontFamily: "Inter, sans-serif", color: "rgba(240,240,255,0.3)", fontSize: "12px", fontWeight: 500, letterSpacing: "0.08em" }}>RECENT DOCUMENTS</span>
              </div>
              <div className="flex flex-col gap-2">
                {recentDocs.slice(0, 5).map((doc) => (
                  <motion.div
                    key={doc.id}
                    whileHover={{ scale: 1.01, borderColor: "rgba(124,58,237,0.5)" }}
                    onClick={() => handleLoadRecent(doc.id)}
                    className="flex items-center gap-4 px-5 py-3.5 rounded-2xl cursor-pointer"
                    style={{
                      background: readyDocument?.id === doc.id ? "rgba(124,58,237,0.1)" : "rgba(255,255,255,0.03)",
                      border: readyDocument?.id === doc.id ? "1px solid rgba(124,58,237,0.4)" : "1px solid rgba(255,255,255,0.07)",
                      transition: "all 0.2s ease",
                    }}
                  >
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: "rgba(124,58,237,0.12)", border: "1px solid rgba(124,58,237,0.2)" }}>
                      <FileText size={16} style={{ color: "#7C3AED" }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div style={{ fontFamily: "Space Grotesk, sans-serif", color: "#F0F0FF", fontSize: "14px", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {doc.original_filename}
                      </div>
                      <div style={{ fontFamily: "Inter, sans-serif", color: "rgba(240,240,255,0.3)", fontSize: "12px" }}>
                        {Math.floor(doc.total_duration_ms / 60000)}m {Math.floor((doc.total_duration_ms % 60000) / 1000)}s · {new Date(doc.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    {loadingDocId === doc.id ? (
                      <div style={{ color: "#7C3AED", fontSize: "12px", fontFamily: "Inter, sans-serif" }}>Loading...</div>
                    ) : readyDocument?.id === doc.id ? (
                      <div className="w-2 h-2 rounded-full" style={{ background: "#10B981", boxShadow: "0 0 8px #10B981" }} />
                    ) : null}
                    <motion.button
                      whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}
                      onClick={(e) => handleDeleteDoc(e, doc.id)}
                      style={{ color: "rgba(240,240,255,0.2)", background: "none", border: "none", cursor: "pointer", padding: "4px" }}
                      aria-label={`Delete ${doc.original_filename}`}>
                      <Trash2 size={14} />
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Audio Player — receives real doc or uses demo mode */}
      <div id="audio-player-section">
        <AudioPlayer document={readyDocument} />
      </div>

      {/* Real document ready banner */}
      <AnimatePresence>
        {readyDocument && (
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 60 }}
            className="fixed bottom-6 left-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-full"
            style={{
              transform: "translateX(-50%)",
              background: "rgba(16,185,129,0.15)",
              border: "1px solid rgba(16,185,129,0.4)",
              backdropFilter: "blur(20px)",
              boxShadow: "0 0 30px rgba(16,185,129,0.2)",
            }}
          >
            <motion.div
              className="w-2 h-2 rounded-full"
              style={{ background: "#10B981" }}
              animate={{ scale: [1, 1.5, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <span
              style={{
                fontFamily: "Space Grotesk, sans-serif",
                color: "#10B981",
                fontSize: "14px",
                fontWeight: 600,
              }}
            >
              {readyDocument.original_filename} — Audio ready!
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <div id="stats-section"><Stats /></div>
      <Footer />
    </div>
  );
}
