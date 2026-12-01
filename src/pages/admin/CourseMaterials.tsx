import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  FileCheck,
  Layers,
  AlertCircle,
  ExternalLink,
  X,
  Upload,
} from "lucide-react";
import GlowButton from "@/components/GlowButton";
import { API, apiFetch, uploadWithProgress } from "@/lib/api";
import { toast } from "sonner";

const CourseMaterials = () => {
  const [materials, setMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [lastUploadedStats, setLastUploadedStats] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchMaterials = async () => {
    try {
      const res = await apiFetch("/materials/");
      setMaterials(res.materials || []);
    } catch (e: any) {
      console.warn("Failed to fetch materials:", e);
      toast.error(e?.message || "Failed to load uploaded PDFs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  const handleFileSelect = (file: File) => {
    setStatusMessage(null);
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      const msg = "Please select a valid PDF document (.pdf)";
      setStatusMessage({ type: "error", text: msg });
      toast.error(msg);
      return;
    }
    setSelectedFile(file);
  };

  const handleUploadClick = async () => {
    if (!selectedFile) {
      const msg = "Please select a PDF file from your computer first.";
      setStatusMessage({ type: "error", text: msg });
      toast.error(msg);
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setStatusMessage(null);
    setLastUploadedStats(null);

    const formData = new FormData();
    formData.append("file", selectedFile);
    if (title.trim()) {
      formData.append("title", title.trim());
    }

    try {
      const res = await uploadWithProgress("/materials/upload", formData, (pct) => {
        setUploadProgress(pct);
      });

      if (res.success && res.material) {
        const successText = `"${res.material.title}" uploaded and made available to all students.`;
        setStatusMessage({ type: "success", text: successText });
        toast.success("PDF uploaded and indexed successfully!");
        setLastUploadedStats(res.stats || null);
        setSelectedFile(null);
        setTitle("");
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
        await fetchMaterials();
      } else {
        throw new Error(res.detail || "Upload did not complete.");
      }
    } catch (err: any) {
      const errMsg = err?.message || "Failed to upload PDF";
      setStatusMessage({ type: "error", text: errMsg });
      toast.error(errMsg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Course Materials & PDF
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Upload PDF documents directly for all students. Uploaded files appear immediately in Student Learning Materials and PDF AI Explainer.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Upload Zone */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass p-6 rounded-2xl space-y-4">
            <h2 className="font-display font-semibold text-base flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-primary" /> Upload PDF Document
            </h2>

            {/* Optional Document Title */}
            <div className="space-y-1.5">
              <label htmlFor="pdf-title-input" className="text-xs font-medium text-muted-foreground block">
                Document Title (Optional)
              </label>
              <input
                id="pdf-title-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Week 3 Lecture Notes"
                disabled={uploading}
                className="w-full px-3.5 py-2.5 rounded-xl bg-muted/50 border border-border text-xs text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary transition-all"
              />
            </div>

            {/* File Selector */}
            <div
              onClick={() => !uploading && fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (uploading) return;
                const file = e.dataTransfer.files?.[0];
                if (file) handleFileSelect(file);
              }}
              className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                uploading
                  ? "border-primary bg-primary/5 cursor-not-allowed"
                  : selectedFile
                  ? "border-primary/70 bg-primary/5"
                  : "border-border hover:border-primary/60 hover:bg-muted/20"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                disabled={uploading}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileSelect(f);
                }}
              />

              {uploading ? (
                <div className="space-y-3 py-3">
                  <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-xs font-semibold text-primary">
                    {uploadProgress < 100
                      ? `Uploading PDF (${uploadProgress}%)...`
                      : "Extracting & Indexing PDF..."}
                  </p>
                  <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-200"
                      style={{ width: `${Math.max(uploadProgress, 10)}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Saving file and running OCR, chunking & ChromaDB indexing.
                  </p>
                </div>
              ) : selectedFile ? (
                <div className="space-y-2 py-2">
                  <div className="w-11 h-11 rounded-2xl bg-primary/15 text-primary flex items-center justify-center mx-auto">
                    <FileText className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-semibold text-foreground break-all">
                    {selectedFile.name}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {(selectedFile.size / 1024).toFixed(1)} KB • Ready to upload
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-destructive mt-1"
                  >
                    <X className="w-3 h-3" /> Change file
                  </button>
                </div>
              ) : (
                <div className="space-y-2 py-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center mx-auto mb-3">
                    <FileText className="w-6 h-6" />
                  </div>
                  <p className="text-xs font-semibold text-foreground">
                    Click to select or drop PDF here
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Supports digital PDFs, scanned notes, and textbook chapters.
                  </p>
                </div>
              )}
            </div>

            {/* Explicit Upload Button */}
            <GlowButton
              variant="primary"
              type="button"
              onClick={handleUploadClick}
              disabled={!selectedFile || uploading}
              className="w-full justify-center"
            >
              <Upload className="w-4 h-4" />
              {uploading ? "Uploading..." : "Upload"}
            </GlowButton>

            {/* Success / Error Feedback */}
            <AnimatePresence>
              {statusMessage && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`p-3.5 rounded-xl border text-xs flex items-start gap-2 ${
                    statusMessage.type === "success"
                      ? "bg-green-500/10 border-green-500/20 text-green-400"
                      : "bg-destructive/10 border-destructive/20 text-destructive"
                  }`}
                >
                  {statusMessage.type === "success" ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{statusMessage.text}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Uploaded stats highlight */}
            <AnimatePresence>
              {lastUploadedStats && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-xs space-y-2"
                >
                  <div className="flex items-center gap-1.5 font-semibold text-green-500">
                    <CheckCircle2 className="w-4 h-4" /> Ready in ChromaDB
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-muted-foreground">
                    <div>Pages: <strong className="text-foreground">{lastUploadedStats.pages}</strong></div>
                    <div>Chunks: <strong className="text-foreground">{lastUploadedStats.chunks}</strong></div>
                    <div>Mode: <strong className="text-foreground uppercase">{lastUploadedStats.type}</strong></div>
                    <div>Figures: <strong className="text-foreground">{lastUploadedStats.figures_detected}</strong></div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Existing Materials List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass p-6 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-primary" />
                <h2 className="font-display font-semibold text-base">Uploaded Course PDFs</h2>
              </div>
              <span className="text-xs px-2 py-0.5 rounded-full bg-primary/15 text-primary font-bold">
                {materials.length} {materials.length === 1 ? "File" : "Files"}
              </span>
            </div>

            {loading ? (
              <div className="text-center py-12 text-xs text-muted-foreground animate-pulse">
                Loading uploaded PDFs...
              </div>
            ) : materials.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-border rounded-xl">
                <FileText className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                <h3 className="font-medium text-sm">No Documents Uploaded Yet</h3>
                <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                  Select any PDF on the left and click Upload to share it with all students immediately.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {materials.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 rounded-xl bg-muted/30 border border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0 mt-0.5">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm leading-snug">{m.title}</h3>
                        <p className="text-xs text-muted-foreground/80 font-mono mt-0.5">
                          {m.filename}
                        </p>
                        <div className="flex items-center gap-3 mt-1.5 text-[11px] text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Layers className="w-3 h-3 text-primary" /> {m.pages} pages ({m.chunks} chunks)
                          </span>
                          <span className="px-1.5 py-0.2 rounded bg-muted/50 text-[10px] uppercase font-bold text-foreground">
                            {m.doc_type || "pdf"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1 text-[11px] text-green-500 font-medium bg-green-500/10 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" /> Available to Students
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-muted-foreground/60">
                          {new Date(m.created_at).toLocaleDateString()}
                        </span>
                        <a
                          href={`${API}${m.file_url || `/materials/${m.id}/file`}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                        >
                          Open <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseMaterials;
