import React, { useState, useEffect, useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import Layout from "../components/Layout";
import {
  Search,
  Filter,
  Download,
  Trash2,
  ExternalLink,
  Circle,
  Loader2,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  Sparkles,
  Zap,
  Calendar,
  User,
  Globe2,
  X,
} from "lucide-react";
import { cn, Button } from "../components/ui";
import { transcribeService, auditService } from "../utils/api";
import { useAuth } from "../context/AuthContext";

const StatusBadge = ({ type, label }) => {
  const styles = {
    "Lead Inquiry": "bg-primary/10 text-primary border-primary/20",
    "CG-Student": "bg-accent/10 text-accent border-accent/20",
    Sponsorship: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    "General Support":
      "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    Positive: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    Neutral: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    Frustrated: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    Angry: "bg-red-500/10 text-red-500 border-red-500/20",
  };

  return (
    <span
      className={cn(
        "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight border whitespace-nowrap",
        styles[type] || styles[label] || "bg-muted text-muted-foreground border-border",
      )}
    >
      {label}
    </span>
  );
};

const RecordRow = ({ record, history, onDelete, onView }) => (
  <tr
    onClick={() => onView(record.job_id || record.id)}
    className="group hover:bg-muted/50 transition-all border-b border-border cursor-pointer text-foreground"
  >
    <td className="py-5 px-8 first:rounded-l-2xl">
      <div className="flex flex-col">
        <span className="text-sm font-bold group-hover:text-primary transition-colors">
          {record.customer_name || record.customer || "Unknown Entity"}
        </span>
        <span className="text-[10px] mt-1 font-medium text-muted-foreground opacity-60 truncate max-w-[12rem]">
          {record.filename}
        </span>
        {history && (
            <div className="mt-2 flex items-center gap-1.5 px-2 py-1 bg-purple-500/10 border border-purple-500/20 rounded-md w-fit">
               <CheckCircle2 className="w-3 h-3 text-purple-500" />
               <span className="text-[8px] font-black uppercase tracking-widest text-purple-600 dark:text-purple-400">
                  Audited by {history.auditor_name}
               </span>
            </div>
        )}
      </div>
    </td>
    <td className="py-5 px-6 hidden md:table-cell">
      <span className="text-xs font-semibold text-muted-foreground">
        {record.counselor_name || record.counselor || "Drive-Auto"}
      </span>
    </td>
    <td className="py-5 px-6 hidden lg:table-cell">
      <div className="flex items-center gap-2">
        <Calendar className="w-3.5 h-3.5 text-muted-foreground/40" />
        <span className="text-xs font-semibold text-muted-foreground">
          {record.date
            ? new Date(record.date).toLocaleDateString()
            : "N/A"}
        </span>
      </div>
    </td>
    <td className="py-5 px-6">
      <div className="flex gap-2 flex-wrap">
        <StatusBadge
          type={record.call_category || record.category}
          label={record.call_category || record.category || "General"}
        />
        <StatusBadge
          type={record.sentiment}
          label={record.sentiment || "Neutral"}
        />
      </div>
    </td>
    <td className="py-5 px-6 hidden xl:table-cell">
      <div className="flex flex-col items-center">
        {record.willing_to_join && (
          <span
            className={cn(
              "text-[10px] font-bold uppercase px-3 py-1 rounded-full border",
              record.willing_to_join === "Ready to Enroll" || record.willing_to_join === "Yes"
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                : record.willing_to_join === "Not Interested" || record.willing_to_join === "No"
                  ? "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20"
                  : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
            )}
          >
            {record.willing_to_join}
          </span>
        )}
      </div>
    </td>
    <td className="py-5 px-8 text-right last:rounded-r-2xl">
      <div className="flex justify-end gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onView(record.job_id || record.id);
          }}
          className="h-9 w-9 flex items-center justify-center rounded-xl bg-card border border-border text-muted-foreground hover:text-primary transition-all shadow-sm active:scale-95"
        >
          <ExternalLink className="w-4 h-4" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(record.job_id || record.id);
          }}
          className="h-9 w-9 flex items-center justify-center rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 hover:bg-red-500/20 transition-all shadow-sm active:scale-95"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </td>
  </tr>
);

const CallRecordsPage = () => {
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [claims, setClaims] = useState({});
  const [history, setHistory] = useState([]);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Detail View State
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [activeLang, setActiveLang] = useState("english");

  // Virtual Transcript
  const transcriptScrollRef = useRef(null);

  const transcriptBlocks =
    detail?.transcript_english
      ? detail.transcript_english.split("\n\n").filter(Boolean)
      : [];
  const teluguBlocks =
    (detail?.transcript_telugu || detail?.transcript_source)
      ? (detail.transcript_telugu || detail.transcript_source).split("\n\n").filter(Boolean)
      : [];
  const odiaBlocks =
    detail?.transcript_odia
      ? detail.transcript_odia.split("\n\n").filter(Boolean)
      : [];

  const activeBlocks =
    activeLang === "english"
      ? transcriptBlocks
      : activeLang === "odia"
        ? odiaBlocks
        : teluguBlocks;

  const rowVirtualizer = useVirtualizer({
    count: activeBlocks.length,
    getScrollElement: () => transcriptScrollRef.current,
    estimateSize: () => 80,
  });

  // Derived Metrics
  const totalPages = Math.ceil(records.length / itemsPerPage);
  const currentItems = records.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const { user, isAdmin } = useAuth();

  const fetchRecords = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [recordsRes, historyRes] = await Promise.all([
        transcribeService.getRecords(),
        auditService.getHistory().catch(() => ({ data: [] }))
      ]);
      let allRecords = Array.isArray(recordsRes.data) ? recordsRes.data : recordsRes.data.records || [];
      
      // AUTHORITY FILTER: Members only see their own signatures
      if (!isAdmin && user?.name) {
        allRecords = allRecords.filter(
          (r) =>
            (r.counselor_name || r.counselor || "").toLowerCase() === user.name.toLowerCase()
        );
      }
      
      setRecords(allRecords);
      setHistory(Array.isArray(historyRes.data) ? historyRes.data : []);
      setCurrentPage(1); // Reset on refresh
    } catch (err) {
      setError("Failed to stream records from master index.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchRecords();
  }, [user, isAdmin]);

  // Polling for claims so Admin can see actively locked records
  useEffect(() => {
    let interval;
    const fetchClaims = async () => {
      try {
        const { data } = await auditService.getClaims();
        setClaims(data);
      } catch (err) {
         // ignore
      }
    };
    if (isAdmin) {
      fetchClaims();
      interval = setInterval(fetchClaims, 3000);
    }
    return () => clearInterval(interval);
  }, [isAdmin]);

  const handleDelete = async (id) => {
    if (
      !window.confirm("Permanent deletion initialized. Proceed with removal?")
    )
      return;
    try {
      await transcribeService.deleteRecord(id);
      const newRecords = records.filter((r) => (r.job_id || r.id) !== id);
      setRecords(newRecords);
      // Adjust page if current page becomes empty
      const newTotalPages = Math.ceil(newRecords.length / itemsPerPage);
      if (currentPage > newTotalPages && newTotalPages > 0) {
        setCurrentPage(newTotalPages);
      }
      if (selectedId === id) {
        setSelectedId(null);
        setDetail(null);
      }
    } catch (err) {
      alert("Deletion protocol failed.");
    }
  };

  const handleViewDetail = async (jobId) => {
    setSelectedId(jobId);
    setDetail(null);
    setDetailLoading(true);
    try {
      const { data } = await transcribeService.getRecordDetail(jobId);

      // Fallback: try to get transcripts from status endpoint if missing
      if (!data.transcript_english || !data.transcript_telugu || !data.transcript_odia) {
        try {
          const statusRes = await transcribeService.getStatus(jobId);
          const statusData = statusRes.data;
          if (statusData?.result) {
            if (!data.transcript_english && statusData.result.english) {
              data.transcript_english = statusData.result.english;
            }
            if (!data.transcript_telugu && statusData.result.telugu) {
              data.transcript_telugu = statusData.result.telugu;
            }
            if (!data.transcript_telugu && statusData.result.source) {
              data.transcript_telugu = statusData.result.source;
            }
            if (!data.transcript_odia && statusData.result.odia) {
              data.transcript_odia = statusData.result.odia;
            }
          }
        } catch (e) {
          // Ignore temp status errors
        }
      }

      setDetail(data);

      // Smart trilingual default
      if (data.transcript_english) {
        setActiveLang("english");
      } else if (data.transcript_telugu || data.transcript_source) {
        setActiveLang("telugu");
      } else {
        setActiveLang("english");
      }
    } catch (e) {
      console.error("Failed to load record detail", e);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleBack = () => {
    setSelectedId(null);
    setDetail(null);
  };

  // CSV Export (from old frontend)
  const handleExport = () => {
    const rows = [
      ["Date", "Counselor", "Customer", "Category", "Sentiment", "Intent"],
      ...records.map((r) => [
        r.date,
        r.counselor_name,
        r.customer_name,
        r.call_category,
        r.sentiment,
        r.willing_to_join || "",
      ]),
    ];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" }),
    );
    a.download = "call_records.csv";
    a.click();
  };

  // ─── DETAIL VIEW ─────────────────────────────────────────────
  if (selectedId) {
    const detailContent = (
      <div className="flex flex-col gap-8 pb-20 animate-fade-in">
        {/* Back Button */}
        <div className="flex items-center gap-4">
          <button
            onClick={handleBack}
            className="flex items-center justify-center h-12 w-12 rounded-2xl bg-card border border-border text-muted-foreground hover:text-primary hover:border-primary/30 transition-all shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex flex-col">
            <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight uppercase">
              {detail?.customer_name || "Loading Entity..."}
            </h2>
            <p className="text-[10px] font-bold text-muted-foreground opacity-60 uppercase tracking-widest mt-1">
              Deep analysis • AI generated insights protocol
            </p>
          </div>
        </div>

        {detailLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 opacity-40 min-h-[30rem]">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <p className="text-[10px] font-black uppercase tracking-[0.2em] animate-pulse">
              Decoding Neural Analysis...
            </p>
          </div>
        ) : detail ? (
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_1.2fr] gap-8">
            {/* AI Analysis Cards Container */}
            <div className="flex flex-col gap-6">
              <div className="bg-card border border-border rounded-[2.5rem] overflow-hidden shadow-xl relative group/analysis">
                {/* Header */}
                <div className="flex items-center gap-4 px-8 py-6 border-b border-border bg-muted/20 relative z-10">
                  <div className="h-10 w-10 rounded-xl flex items-center justify-center bg-primary/10 border border-primary/20 text-primary">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-foreground uppercase tracking-tight">
                      Intelligence Summary
                    </span>
                    <span className="text-[9px] font-bold text-muted-foreground opacity-60 uppercase tracking-widest">
                      Gemini Neural Engine • Auto-synthesized
                    </span>
                  </div>
                </div>

                <div className="p-8 relative z-10 space-y-8">
                  {/* Summary */}
                  <div className="p-6 rounded-2xl bg-muted/30 border border-border italic text-sm text-foreground leading-relaxed">
                    {detail.summary || "No summary generated for this record."}
                  </div>

                  {/* Metadata Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-5 rounded-2xl bg-muted/20 border border-border flex flex-col gap-2">
                      <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Classification</span>
                      <StatusBadge type={detail.call_category} label={detail.call_category || "General"} />
                    </div>
                    <div className="p-5 rounded-2xl bg-muted/20 border border-border flex flex-col gap-2">
                        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Sentiment</span>
                        <StatusBadge type={detail.sentiment} label={detail.sentiment || "Neutral"} />
                    </div>
                  </div>

                   <div className="p-6 rounded-2xl bg-muted/20 border border-border flex flex-col gap-3">
                      <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Enrollment Intent Signal</span>
                      <div className={cn(
                        "text-sm font-bold py-2.5 px-4 rounded-xl border text-center",
                        detail.willing_to_join === "Ready to Enroll" || detail.willing_to_join === "Yes"
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                          : detail.willing_to_join === "Not Interested" || detail.willing_to_join === "No"
                            ? "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20"
                            : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
                      )}>
                        {detail.willing_to_join || "N/A"}
                      </div>
                  </div>
                </div>
              </div>

               {/* Key Points & Actions */}
               <div className="bg-card border border-border rounded-[2.5rem] p-8 shadow-xl space-y-8">
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] flex items-center gap-2">
                       <Sparkles className="w-4 h-4 text-primary" /> Key Discussion Points
                    </h4>
                    <div className="space-y-2.5">
                       {detail.key_points?.map((p, i) => (
                         <div key={i} className="flex gap-3 text-xs text-foreground group">
                            <span className="h-1.5 w-1.5 rounded-full bg-primary/40 mt-1.5 shrink-0 group-hover:bg-primary transition-colors" />
                            <span className="leading-relaxed">{p}</span>
                         </div>
                       ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] flex items-center gap-2">
                       <Zap className="w-4 h-4 text-accent" /> Action Items
                    </h4>
                    <div className="space-y-2">
                       {detail.action_items?.map((p, i) => (
                         <div key={i} className="p-3 rounded-xl bg-accent/5 border border-accent/20 text-[11px] text-foreground font-medium flex gap-2.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                            {p}
                         </div>
                       ))}
                    </div>
                  </div>
               </div>
            </div>

            {/* Transcript Viewer Column */}
            <div className="bg-card border border-border rounded-[2.5rem] shadow-xl flex flex-col overflow-hidden group/transcript relative xl:max-w-4xl w-full h-full">
               {/* Background Blobs */}
               <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover/transcript:opacity-100 transition-opacity duration-1000 pointer-events-none" />

               {/* Header */}
               <div className="p-6 border-b border-border flex flex-col sm:flex-row items-center justify-between bg-muted/20 shrink-0 gap-4 relative z-10">
                  <div className="flex items-center gap-3">
                     <div className="flex gap-1.5 px-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/40" />
                        <div className="w-2.5 h-2.5 rounded-full bg-amber-500/40" />
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/40" />
                     </div>
                     <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-2">Monitor Output</span>
                  </div>

                  <div className="flex gap-1.5 bg-muted p-1 rounded-xl border border-border">
                    {[
                      { id: "english", label: "English" },
                      { id: "telugu", label: "Telugu" },
                      { id: "odia", label: "Odia" },
                    ].map((lang) => (
                      <button
                        key={lang.id}
                        onClick={() => setActiveLang(lang.id)}
                        className={cn(
                          "px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all",
                          activeLang === lang.id
                            ? "bg-card text-foreground shadow-sm ring-1 ring-border"
                            : "text-muted-foreground hover:text-foreground hover:bg-card/50",
                        )}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>
               </div>

               {/* Body */}
               <div
                  ref={transcriptScrollRef}
                  className="flex-1 overflow-y-auto custom-scrollbar p-6 min-h-[400px] max-h-[850px] relative z-10"
                >
                  {activeBlocks.length > 0 ? (
                    <div
                      style={{
                        height: `${rowVirtualizer.getTotalSize()}px`,
                        width: "100%",
                        position: "relative",
                      }}
                    >
                      {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                        const text = activeBlocks[virtualRow.index];
                        if (!text) return null;
                        return (
                          <div
                            key={virtualRow.index}
                            ref={rowVirtualizer.measureElement}
                            data-index={virtualRow.index}
                            className="absolute top-0 left-0 w-full py-4 px-4 whitespace-pre-wrap text-[13px] leading-relaxed text-foreground/90 border-b border-border/50 font-mono tracking-tight"
                            style={{
                              transform: `translateY(${virtualRow.start}px)`,
                            }}
                          >
                            {text}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-30 gap-6 py-20">
                      <FileText className="w-16 h-16 text-muted-foreground" />
                      <div className="flex flex-col gap-2">
                        <p className="font-bold uppercase tracking-widest italic text-muted-foreground">
                          No transcript stream available
                        </p>
                      </div>
                    </div>
                  )}
               </div>

               {/* Footer */}
               <div className="p-4 bg-muted/20 border-t border-border flex items-center justify-between opacity-50 relative z-10">
                  <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest italic">
                    Rendered via Virtualized Node Stream
                  </span>
                  <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest">{activeBlocks.length} Segments</span>
               </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 text-red-500/60 p-12 text-center min-h-[20rem]">
            <AlertCircle className="w-12 h-12" />
            <h3 className="text-sm font-black uppercase tracking-widest">
              Failed to load record details
            </h3>
          </div>
        )}
      </div>
    );

    return (
      <Layout childrenBySection={detailContent} title="Communication Intelligence" />
    );
  }

  // ─── LIST VIEW ───────────────────────────────────────────────
  const content = (
    <div className="flex flex-col gap-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex gap-4">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-6 h-11 bg-card border border-border rounded-xl text-muted-foreground hover:text-primary transition-all shadow-sm group font-bold text-xs uppercase tracking-widest"
          >
            <Download className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="flex items-center gap-4 bg-card p-1.5 pl-4 rounded-2xl border border-border shadow-sm">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">
            {isLoading
              ? "Syncing Registry..."
              : `${records.length} Records Found`}
          </span>
          <button
            onClick={fetchRecords}
            className="h-9 w-9 rounded-xl bg-muted hover:bg-primary/10 flex items-center justify-center text-muted-foreground hover:text-primary transition-all border border-transparent hover:border-primary/20"
          >
            <Loader2
              className={cn("w-4 h-4", isLoading && "animate-spin")}
            />
          </button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col min-h-[500px]">
        {isLoading ? (
          <div className="overflow-x-auto custom-scrollbar flex-1">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="bg-muted text-muted-foreground border-b border-border">
                  <th className="py-5 px-8 text-[10px] font-bold uppercase tracking-widest">Customer Entity</th>
                  <th className="py-5 px-6 text-[10px] font-bold uppercase tracking-widest hidden md:table-cell">Personnel</th>
                  <th className="py-5 px-6 text-[10px] font-bold uppercase tracking-widest hidden lg:table-cell">Registry Date</th>
                  <th className="py-5 px-6 text-[10px] font-bold uppercase tracking-widest">Classification</th>
                  <th className="py-5 px-6 text-[10px] font-bold uppercase tracking-widest text-center hidden xl:table-cell">Intent Signal</th>
                  <th className="py-5 px-8 text-[10px] font-bold uppercase tracking-widest text-right">Operations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {[...Array(6)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-5 px-8 flex flex-col gap-2">
                       <div className="h-4 w-32 bg-muted rounded" />
                       <div className="h-3 w-48 bg-muted/50 rounded" />
                    </td>
                    <td className="py-5 px-6 hidden md:table-cell">
                      <div className="h-4 w-24 bg-muted rounded" />
                    </td>
                    <td className="py-5 px-6 hidden lg:table-cell">
                      <div className="h-4 w-20 bg-muted rounded" />
                    </td>
                    <td className="py-5 px-6">
                       <div className="flex gap-2">
                          <div className="h-6 w-20 bg-muted rounded-full" />
                          <div className="h-6 w-16 bg-muted rounded-full" />
                       </div>
                    </td>
                    <td className="py-5 px-6 hidden xl:table-cell">
                       <div className="flex justify-center">
                          <div className="h-6 w-24 bg-muted rounded-full" />
                       </div>
                    </td>
                    <td className="py-5 px-8 text-right">
                       <div className="flex justify-end gap-2">
                          <div className="h-9 w-9 bg-muted rounded-xl" />
                          <div className="h-9 w-9 bg-muted rounded-xl" />
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 text-red-500/60 p-12 text-center">
            <AlertCircle className="w-12 h-12" />
            <h3 className="text-sm font-black uppercase tracking-widest">
              {error}
            </h3>
            <button
              onClick={fetchRecords}
              className="px-6 py-2 bg-red-500/10 border border-red-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-500/20 transition-all"
            >
              Retry Protocol
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar flex-1">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="bg-muted text-muted-foreground border-b border-border">
                  <th className="py-5 px-8 text-[10px] font-bold uppercase tracking-widest">Customer Entity</th>
                  <th className="py-5 px-6 text-[10px] font-bold uppercase tracking-widest hidden md:table-cell">Personnel</th>
                  <th className="py-5 px-6 text-[10px] font-bold uppercase tracking-widest hidden lg:table-cell">Registry Date</th>
                  <th className="py-5 px-6 text-[10px] font-bold uppercase tracking-widest">Classification</th>
                  <th className="py-5 px-6 text-[10px] font-bold uppercase tracking-widest text-center hidden xl:table-cell">Intent Signal</th>
                  <th className="py-5 px-8 text-[10px] font-bold uppercase tracking-widest text-right">Operations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {currentItems.length > 0 ? (
                  currentItems.map((record) => {
                    const claim = claims[record.job_id || record.id];
                    return (
                      <RecordRow
                        key={record.job_id || record.id}
                        record={{
                          ...record,
                          // Add a fake tag to the customer name if claimed (simple UI trick without rewriting RecordRow entirely)
                          customer_name: claim ? `${record.customer_name || record.customer || "Unknown"} (🔒 ${claim.auditor_name})` : record.customer_name || record.customer
                        }}
                        history={history.find(h => h.job_id === (record.job_id || record.id))}
                        onDelete={handleDelete}
                        onView={handleViewDetail}
                      />
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan="6"
                      className="py-40 text-center text-muted-foreground/30 text-[10px] font-bold uppercase tracking-[0.4em] italic"
                    >
                      No Registry entries detected
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="p-6 border-t border-border bg-muted/10 flex flex-col sm:flex-row justify-between items-center gap-6 relative z-10">
           <div className="flex items-center gap-3">
              <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest">
                Entry {Math.min((currentPage - 1) * itemsPerPage + 1, records.length)} - {Math.min(currentPage * itemsPerPage, records.length)} of {records.length}
              </span>
           </div>

           {/* Pagination Controls */}
           {!isLoading && !error && records.length > itemsPerPage && (
              <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 sm:gap-3 w-full sm:w-auto">
                 <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => prev - 1)}
                    className="h-8 px-4 rounded-lg bg-card border border-border text-[9px] font-bold uppercase tracking-widest hover:text-primary disabled:opacity-30 disabled:pointer-events-none transition-all"
                 >
                    Prev
                 </button>
                 <div className="flex flex-wrap items-center justify-center gap-1.5">
                    {[...Array(totalPages)].map((_, i) => (
                       <button
                          key={i}
                          onClick={() => setCurrentPage(i + 1)}
                          className={cn(
                             "h-8 w-8 rounded-lg text-[9px] font-bold flex items-center justify-center transition-all",
                             currentPage === (i + 1)
                                ? "bg-primary text-white shadow-lg shadow-primary/20"
                                : "bg-card border border-border text-muted-foreground hover:text-primary"
                          )}
                       >
                          {i + 1}
                       </button>
                    ))}
                 </div>
                 <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(prev => prev + 1)}
                    className="h-8 px-4 rounded-lg bg-card border border-border text-[9px] font-bold uppercase tracking-widest hover:text-primary disabled:opacity-30 disabled:pointer-events-none transition-all"
                 >
                    Next
                 </button>
              </div>
           )}
        </div>
      </div>
    </div>
  );

  return <Layout childrenBySection={content} title="Call Intelligence Index" />;
};

export default CallRecordsPage;
