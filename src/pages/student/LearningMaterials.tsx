import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  ExternalLink,
  Download,
  RefreshCw,
  AlertCircle,
  Calendar,
  Layers,
  Eye,
  Sparkles,
  X,
  FolderOpen,
} from "lucide-react";
import GlowButton from "@/components/GlowButton";
import { API, apiFetch } from "@/lib/api";
import { toast } from "sonner";

interface MaterialItem {
  id: string;
  classroom_id?: string;
  title: string;
  filename: string;
  file_path?: string;
  file_url?: string;
  download_url?: string;
  doc_type?: string;
  pages?: number;
  chunks?: number;
  created_at: string;
}

const LearningMaterials = () => {
  const navigate = useNavigate();
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewingPdf, setViewingPdf] = useState<MaterialItem | null>(null);

  const fetchMaterials = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch("/materials/");
      setMaterials(res.materials || []);
    } catch (err: any) {
      console.error("Failed to fetch learning materials:", err);
      const msg = err?.message || "Failed to load learning materials.";
      setError(msg);
      toast.error("Could not load learning materials");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  const getFileUrl = (m: MaterialItem) => `${API}${m.file_url || `/materials/${m.id}/file`}`;
  const getDownloadUrl = (m: MaterialItem) => `${API}${m.download_url || `/materials/${m.id}/file?download=true`}`;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight">Learning Materials</h1>
            <span className="px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-xs text-primary font-medium">
              {materials.length}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Course PDFs, lecture slides, and study documents uploaded by your faculty
          </p>
        </div>

        <div className="flex items-center gap-2">
          <GlowButton
            variant="secondary"
            onClick={() => navigate("/student/explainer")}
            className="text-xs"
          >
            <Sparkles className="w-3.5 h-3.5" /> PDF AI Explainer
          </GlowButton>
          <button
            onClick={fetchMaterials}
            className="p-2.5 rounded-xl bg-muted/40 border border-border hover:bg-muted/60 text-muted-foreground hover:text-foreground transition-colors"
            title="Refresh learning materials"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-primary" : ""}`} />
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 flex items-center justify-between gap-3 text-destructive text-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchMaterials}
            className="font-semibold underline hover:opacity-80"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="glass p-5 rounded-2xl border border-border animate-pulse space-y-3">
              <div className="flex justify-between items-center">
                <div className="h-4 w-48 bg-muted/60 rounded" />
                <div className="h-4 w-24 bg-muted/40 rounded" />
              </div>
              <div className="h-3 w-2/3 bg-muted/30 rounded" />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && materials.length === 0 && (
        <div className="glass-strong p-12 rounded-2xl border border-border text-center max-w-md mx-auto my-8">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-4 text-primary">
            <FolderOpen className="w-7 h-7" />
          </div>
          <h3 className="font-display font-semibold text-base mb-1">No Learning Materials Yet</h3>
          <p className="text-xs text-muted-foreground leading-relaxed mb-6">
            When faculty uploads PDFs or study notes, they will appear here automatically.
          </p>
          <GlowButton
            variant="secondary"
            onClick={fetchMaterials}
            className="mx-auto text-xs"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Materials
          </GlowButton>
        </div>
      )}

      {/* Materials List */}
      {!loading && !error && materials.length > 0 && (
        <div className="grid gap-4">
          <AnimatePresence>
            {materials.map((m, index) => {
              const formattedDate = new Date(m.created_at).toLocaleString(undefined, {
                dateStyle: "medium",
                timeStyle: "short",
              });

              return (
                <motion.div
                  key={m.id || index}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04, duration: 0.25 }}
                  className="glass p-5 rounded-2xl border border-border hover:border-primary/40 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-primary/15 border border-primary/20 flex items-center justify-center text-primary shrink-0 mt-0.5">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-display font-semibold text-base text-foreground leading-snug">
                        {m.title}
                      </h2>
                      <p className="text-xs text-muted-foreground font-mono mt-0.5 truncate">
                        {m.filename}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-primary/80" />
                          {formattedDate}
                        </span>
                        {typeof m.pages === "number" && m.pages > 0 && (
                          <span className="flex items-center gap-1">
                            <Layers className="w-3.5 h-3.5 text-primary/80" />
                            {m.pages} {m.pages === 1 ? "page" : "pages"}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded bg-muted/50 text-[10px] uppercase font-bold text-foreground">
                          {m.doc_type || "PDF"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0 w-full md:w-auto justify-end">
                    <GlowButton
                      variant="primary"
                      type="button"
                      onClick={() => setViewingPdf(m)}
                      className="text-xs py-2 px-3.5"
                    >
                      <Eye className="w-3.5 h-3.5" /> View PDF
                    </GlowButton>
                    <a
                      href={getFileUrl(m)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-muted/50 hover:bg-muted border border-border text-xs font-medium text-foreground transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-primary" /> Open
                    </a>
                    <a
                      href={getDownloadUrl(m)}
                      download={m.filename}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-muted/50 hover:bg-muted border border-border text-xs font-medium text-foreground transition-colors"
                      title="Download PDF"
                    >
                      <Download className="w-3.5 h-3.5 text-primary" /> Download
                    </a>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* In-Browser PDF Viewer Modal */}
      <AnimatePresence>
        {viewingPdf && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="glass-strong rounded-2xl border border-border shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden"
            >
              <div className="px-5 py-3.5 border-b border-border flex items-center justify-between gap-3 bg-muted/30">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-5 h-5 text-primary shrink-0" />
                  <div className="min-w-0">
                    <h3 className="font-display font-semibold text-sm truncate">{viewingPdf.title}</h3>
                    <p className="text-[11px] text-muted-foreground font-mono truncate">{viewingPdf.filename}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setViewingPdf(null);
                      navigate("/student/explainer");
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/15 hover:bg-primary/25 text-primary text-xs font-medium transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Explain with AI
                  </button>
                  <a
                    href={getFileUrl(viewingPdf)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted hover:bg-muted/80 text-xs font-medium text-foreground transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> New Tab
                  </a>
                  <a
                    href={getDownloadUrl(viewingPdf)}
                    download={viewingPdf.filename}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted hover:bg-muted/80 text-xs font-medium text-foreground transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </a>
                  <button
                    type="button"
                    onClick={() => setViewingPdf(null)}
                    className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                    title="Close PDF Viewer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 bg-background">
                <iframe
                  src={getFileUrl(viewingPdf)}
                  title={viewingPdf.title}
                  className="w-full h-full border-0"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LearningMaterials;
