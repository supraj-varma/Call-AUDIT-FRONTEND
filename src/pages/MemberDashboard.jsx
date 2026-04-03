import React, { useState, useEffect, useMemo, useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";
import {
  Phone,
  BarChart3,
  Search,
  Target,
  Activity,
  TrendingUp,
  Award,
  FileText,
  Clock,
  MessageCircle,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Zap,
  Calendar,
  User,
  Loader2,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { cn, Button } from "../components/ui";
import { transcribeService } from "../utils/api";

const StatusBadge = ({ label, type }) => {
  const styles = {
    Positive: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    Neutral: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    Frustrated: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    Angry: "bg-red-500/10 text-red-500 border-red-500/20",
  };

  return (
    <span
      className={cn(
        "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight border whitespace-nowrap",
        type === "cat"
          ? "bg-primary/10 text-primary border-primary/20"
          : styles[label] || "bg-muted text-muted-foreground border-border",
      )}
    >
      {label}
    </span>
  );
};

const MemberDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");

  // Detail View State
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [activeLang, setActiveLang] = useState("source");
  const transcriptScrollRef = useRef(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await transcribeService.getRecords();
      const allRecords = Array.isArray(data) ? data : data.records || [];
      // Filter for current member ONLY
      const myRecords = allRecords.filter(
        (r) =>
          r.counselor_name &&
          r.counselor_name.toLowerCase() === user?.name?.toLowerCase(),
      );
      setRecords(myRecords);
    } catch (err) {
      console.error("Failed to load records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.name) fetchData();
  }, [user]);

  const stats = useMemo(() => {
    const sentimentMap = { Positive: 0, Neutral: 0, Frustrated: 0, Angry: 0 };
    let enrolled = 0;

    records.forEach((r) => {
      if (r.sentiment && sentimentMap.hasOwnProperty(r.sentiment)) {
        sentimentMap[r.sentiment]++;
      }
      if (
        r.willing_to_join === "Ready to Enroll" ||
        r.willing_to_join === "Yes"
      )
        enrolled++;
    });

    return {
      total: records.length,
      enrolled,
      successRate: records.length
        ? Math.round((enrolled / records.length) * 100)
        : 0,
      sentiment: Object.entries(sentimentMap).map(([name, value]) => ({
        name,
        value,
      })),
    };
  }, [records]);

  const filteredRecords = records.filter(
    (r) =>
      r.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.call_category?.toLowerCase().includes(search.toLowerCase()),
  );

  // Transcript blocks for detail view
  const transcriptBlocks =
    detail?.transcript_english
      ? detail.transcript_english.split("\n\n").filter(Boolean)
      : [];
  const sourceBlocks =
    detail?.transcript_source
      ? detail.transcript_source.split("\n\n").filter(Boolean)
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
        : sourceBlocks;

  const rowVirtualizer = useVirtualizer({
    count: activeBlocks.length,
    getScrollElement: () => transcriptScrollRef.current,
    estimateSize: () => 80,
  });

  // View record detail
  const handleViewDetail = async (jobId) => {
    setSelectedId(jobId);
    setDetail(null);
    setDetailLoading(true);
    try {
      const { data } = await transcribeService.getRecordDetail(jobId);

      // Fallback transcripts from status
      if (!data.transcript_source || !data.transcript_odia) {
        try {
          const statusRes = await transcribeService.getStatus(jobId);
          const statusData = statusRes.data;
          if (statusData?.result) {
            if (!data.transcript_source && statusData.result.source) {
              data.transcript_source = statusData.result.source;
              data.source_language =
                statusData.result.source_language || "Source";
            }
            if (!data.transcript_odia && statusData.result.odia) {
              data.transcript_odia = statusData.result.odia;
            }
          }
        } catch (e) {
          // ignore
        }
      }

      setDetail(data);
      if (data.transcript_source) {
        setActiveLang("source");
      } else if (data.transcript_english) {
        setActiveLang("english");
      } else {
        setActiveLang("source");
      }
    } catch (e) {
      console.error("Failed to load detail", e);
    } finally {
      setDetailLoading(false);
    }
  };

  // ─── DETAIL VIEW ─────────────────────────────────────────────
  if (selectedId) {
    const detailContent = (
      <div className="flex flex-col gap-10 pb-20 animate-fade-in">
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              setSelectedId(null);
              setDetail(null);
            }}
            className="flex items-center justify-center h-12 w-12 rounded-2xl bg-card border border-border text-muted-foreground hover:text-primary hover:border-primary/30 transition-all shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex flex-col">
            <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight uppercase">
              {detail?.customer_name || "Loading Entity..."}
            </h2>
            <p className="text-[10px] font-bold text-muted-foreground opacity-60 uppercase tracking-widest mt-1">
              Personal call intelligence • Deep analysis node
            </p>
          </div>
        </div>

        {detailLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 opacity-40 min-h-[30rem]">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <p className="text-[10px] font-black uppercase tracking-[0.2em] animate-pulse">
              Requesting Neural Breakdown...
            </p>
          </div>
        ) : detail ? (
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_1.2fr] gap-10">
            {/* Analysis Side */}
            <div className="flex flex-col gap-6">
               <div className="bg-card border border-border rounded-[2.5rem] overflow-hidden shadow-xl relative group/analysis">
                  {/* Background Blobs */}
                  <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-primary/5 rounded-full blur-[80px] pointer-events-none group-hover/analysis:bg-primary/10 transition-colors duration-700" />

                  <div className="flex items-center gap-4 px-8 py-6 border-b border-border bg-muted/20 relative z-10">
                    <div className="h-10 w-10 rounded-xl flex items-center justify-center bg-primary/10 border border-primary/20 text-primary">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-foreground uppercase tracking-tight">AI Insights Summary</span>
                      <span className="text-[9px] font-bold text-muted-foreground opacity-60 uppercase tracking-widest">Protocol Gemini 1.5 • Session Verified</span>
                    </div>
                  </div>

                  <div className="p-8 relative z-10 space-y-8">
                     <div className="p-6 rounded-2xl bg-muted/30 border border-border italic text-sm text-foreground leading-relaxed">
                        {detail.summary || "No automated summary detected."}
                     </div>

                     <div className="grid grid-cols-3 gap-4">
                        <div className="p-4 rounded-xl bg-muted/20 border border-border flex flex-col gap-1.5">
                           <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Classification</span>
                           <StatusBadge label={detail.call_category} type="cat" />
                        </div>
                        <div className="p-4 rounded-xl bg-muted/20 border border-border flex flex-col gap-1.5">
                            <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Sentiment</span>
                            <StatusBadge label={detail.sentiment} type="sent" />
                        </div>
                        <div className="p-4 rounded-xl bg-muted/20 border border-border flex flex-col gap-1.5">
                            <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Enrollment</span>
                            <div className={cn(
                               "text-[10px] font-bold py-1 px-3 rounded-full border text-center whitespace-nowrap",
                               detail.willing_to_join === "Ready to Enroll" || detail.willing_to_join === "Yes"
                                 ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                                 : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
                            )}>
                               {detail.willing_to_join || "N/A"}
                            </div>
                        </div>
                     </div>
                  </div>
               </div>

                {detail.counselor_feedback && (
                  <div className="bg-accent/5 border border-accent/10 p-8 rounded-[2rem] shadow-sm relative overflow-hidden group/feedback">
                    <div className="absolute top-0 right-0 -mr-12 -mt-12 w-40 h-40 bg-accent/20 rounded-full blur-3xl opacity-20 pointer-events-none transition-transform group-hover/feedback:scale-110" />
                    <div className="flex items-center gap-3 mb-4 relative z-10">
                      <Sparkles className="w-5 h-5 text-accent animate-pulse" />
                      <span className="text-[10px] font-black text-accent uppercase tracking-widest">
                        Neural Performance Feedback
                      </span>
                    </div>
                    <p className="text-sm font-medium text-foreground/80 leading-relaxed italic relative z-10">
                      "{detail.counselor_feedback}"
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-6">
                    <div className="bg-card border border-border p-8 rounded-[2rem] flex flex-col gap-4 shadow-sm">
                       <h4 className="text-[9px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                          <Target className="w-4 h-4 text-primary" /> Core Discoveries
                       </h4>
                       <div className="flex flex-col gap-2.5">
                          {detail.key_points?.map((p, i) => (
                             <div key={i} className="flex gap-2 text-xs text-foreground/80 leading-tight">
                                <span className="h-1 w-1 rounded-full bg-primary mt-1.5 shrink-0" />
                                {p}
                             </div>
                          ))}
                          {(!detail.key_points || detail.key_points.length === 0) && <span className="text-[10px] text-muted-foreground italic opacity-40">None detected.</span>}
                       </div>
                    </div>
                    <div className="bg-card border border-border p-8 rounded-[2rem] flex flex-col gap-4 shadow-sm">
                       <h4 className="text-[9px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                          <Zap className="w-4 h-4 text-accent" /> Protocol Tasks
                       </h4>
                       <div className="flex flex-col gap-2.5">
                           {detail.action_items?.map((p, i) => (
                             <div key={i} className="p-2.5 rounded-xl bg-accent/5 border border-accent/10 text-[11px] text-foreground font-medium flex gap-2">
                                <CheckCircle2 className="w-3 h-3 text-accent shrink-0 mt-0.5" />
                                {p}
                             </div>
                          ))}
                          {(!detail.action_items || detail.action_items.length === 0) && <span className="text-[10px] text-muted-foreground italic opacity-40">None assigned.</span>}
                       </div>
                    </div>
                </div>
            </div>

            {/* Transcript Side */}
            <div className="bg-card border border-border rounded-[2.5rem] shadow-xl flex flex-col overflow-hidden group/transcript">
               <div className="p-6 border-b border-border flex flex-col sm:flex-row items-center justify-between bg-muted/20 shrink-0 gap-4">
                  <div className="flex items-center gap-3">
                     <div className="flex gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/40" />
                        <div className="w-2.5 h-2.5 rounded-full bg-amber-500/40" />
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/40" />
                     </div>
                     <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-2">Discovery Stream Output</span>
                  </div>

                  <div className="flex gap-1.5 bg-muted p-1 rounded-xl border border-border">
                    {[
                      { id: "source", label: detail.source_language || "Src" },
                      { id: "english", label: "En" },
                      { id: "odia", label: "Or" },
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

               <div
                  ref={transcriptScrollRef}
                  className="flex-1 overflow-y-auto custom-scrollbar p-6 min-h-[400px]"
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
                            className="absolute top-0 left-0 w-full py-4 px-4 whitespace-pre-wrap text-[13px] leading-relaxed text-foreground/90 border-b border-border/50 font-mono"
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
                      <p className="font-bold uppercase tracking-widest italic text-muted-foreground">
                        Language stream inactive for this node
                      </p>
                    </div>
                  )}
               </div>

               <div className="p-4 bg-muted/20 border-t border-border flex items-center justify-between opacity-50">
                  <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest italic">
                    Node Stream V2.1 • Personnel Access
                  </span>
                  <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest">{activeBlocks.length} Segments Detected</span>
               </div>
            </div>
          </div>
        ) : null}
      </div>
    );

    return <Layout childrenBySection={detailContent} title="Protocol Ingestion Details" />;
  }

  // ─── MAIN VIEW ───────────────────────────────────────────────
  const sections = (
    <div className="flex flex-col gap-10 pb-20 animate-fade-in">
      {/* Personalized Welcome */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-card/60 backdrop-blur-xl p-8 px-10 rounded-[2.5rem] border border-border shadow-xl relative overflow-hidden group/header">
        {/* Background Blobs */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-primary/5 rounded-full blur-[80px] pointer-events-none group-hover/header:bg-primary/10 transition-colors duration-700" />
        
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center text-primary font-black text-2xl border border-primary/20 shadow-lg shadow-primary/5 transition-transform group-hover/header:scale-105">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">
              Personnel Node Established
            </span>
            <h2 className="text-3xl font-black text-foreground tracking-tighter uppercase mt-1">
              Welcome, Agent {user?.name}
            </h2>
          </div>
        </div>
        <div className="flex gap-4 relative z-10 mt-6 md:mt-0">
          <div className="flex items-center gap-3 bg-muted/50 border border-border rounded-2xl px-5 h-12 w-64 sm:w-80 group focus-within:border-primary/40 focus-within:bg-card transition-all">
            <Search className="w-4 h-4 text-muted-foreground opacity-40 group-focus-within:text-primary transition-colors" />
            <input
              className="flex-1 bg-transparent border-none text-[12px] font-bold text-foreground uppercase outline-none placeholder:text-muted-foreground/30"
              placeholder="Filter archives..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Member Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-card border border-border p-10 rounded-[2.5rem] flex flex-col items-center gap-6 text-center shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
           <div className="absolute top-0 left-0 -ml-12 -mt-12 w-32 h-32 bg-primary/5 rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform" />
          <div className="h-14 w-14 bg-primary/10 text-primary border border-primary/20 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/5 relative z-10">
            <Phone className="w-6 h-6" />
          </div>
          <div className="flex flex-col relative z-10">
            <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest opacity-60">
              Personal Sessions
            </span>
            <h3 className="text-4xl font-black text-foreground tabular-nums mt-1 uppercase tracking-tight">
              {stats.total}
            </h3>
          </div>
        </div>
        
        <div className="bg-card border border-border p-10 rounded-[2.5rem] flex flex-col items-center gap-6 text-center shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
           <div className="absolute top-0 left-0 -ml-12 -mt-12 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform" />
          <div className="h-14 w-14 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/5 relative z-10">
            <Award className="w-6 h-6" />
          </div>
          <div className="flex flex-col relative z-10">
            <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest opacity-60">
              Closed Potentials
            </span>
            <h3 className="text-4xl font-black text-foreground tabular-nums mt-1 uppercase tracking-tight">
              {stats.enrolled}
            </h3>
          </div>
        </div>

        <div className="bg-card border border-border p-10 rounded-[2.5rem] flex flex-col items-center gap-6 text-center shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
           <div className="absolute top-0 left-0 -ml-12 -mt-12 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform" />
          <div className="h-14 w-14 bg-purple-500/10 text-purple-500 border border-purple-500/20 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/5 relative z-10">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div className="flex flex-col relative z-10">
            <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest opacity-60">
              Protocol Accuracy
            </span>
            <h3 className="text-4xl font-black text-foreground tabular-nums mt-1 uppercase tracking-tight">
              {stats.successRate}%
            </h3>
          </div>
        </div>
      </div>

      {/* Analytics & List Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* My Sentiment Gradient */}
        <div className="bg-card border border-border p-10 rounded-[3rem] shadow-xl overflow-hidden group relative">
           <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-primary/5 rounded-full blur-[100px] pointer-events-none group-hover:bg-primary/10 transition-colors duration-700" />
          
          <div className="flex justify-between items-center mb-10 relative z-10">
            <div className="flex flex-col">
              <h2 className="text-2xl font-black text-foreground tracking-tight uppercase">
                Vocal Profile
              </h2>
              <p className="text-[10px] font-bold text-muted-foreground opacity-60 uppercase tracking-widest mt-1">
                Sentiment Vector Tracking
              </p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
               <Activity className="w-5 h-5" />
            </div>
          </div>

          <div className="h-[250px] w-full relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.sentiment} margin={{ top: 20 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="currentColor"
                  className="text-border/40"
                />
                <XAxis
                  dataKey="name"
                  stroke="currentColor"
                  className="text-muted-foreground/60"
                  fontSize={10}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis hide />
                <Tooltip
                  cursor={{ fill: "currentColor", opacity: 0.05 }}
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "16px",
                    boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                    fontSize: "10px",
                    fontWeight: "bold",
                    textTransform: "uppercase"
                  }}
                />
                <Bar dataKey="value" radius={[12, 12, 0, 0]} barSize={48}>
                  {stats.sentiment.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={
                        entry.name === "Positive"
                          ? "#10b981"
                          : entry.name === "Neutral"
                            ? "#8b5cf6"
                            : entry.name === "Frustrated"
                              ? "#f59e0b"
                              : "#ef4444"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Personnel Call Archive */}
        <div className="bg-card border border-border p-8 rounded-[3rem] shadow-xl flex flex-col min-h-[400px]">
          <div className="px-6 py-4 flex justify-between items-center border-b border-border mb-6">
             <div className="flex flex-col">
                <h2 className="text-xl font-bold text-foreground uppercase tracking-tight">
                  Recent Discoveries
                </h2>
                <p className="text-[9px] font-black text-muted-foreground opacity-40 uppercase tracking-widest mt-0.5">Verified Session Archive</p>
             </div>
            <FileText className="w-5 h-5 text-muted-foreground opacity-30" />
          </div>

          <div className="flex-1 overflow-y-auto max-h-[420px] flex flex-col gap-4 p-4 scrollbar-hide custom-scrollbar">
            {loading ? (
              <>
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="p-6 bg-muted/20 border border-border rounded-[2rem] flex flex-col gap-4 animate-pulse">
                    <div className="flex justify-between items-start">
                       <div className="h-4 w-32 bg-muted rounded" />
                       <div className="h-6 w-16 bg-muted rounded-full" />
                    </div>
                    <div className="h-px bg-border/50 w-full" />
                    <div className="flex gap-4">
                       <div className="h-3 w-20 bg-muted/50 rounded" />
                       <div className="h-3 w-24 bg-muted/50 rounded" />
                    </div>
                  </div>
                ))}
              </>
            ) : filteredRecords.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center opacity-30 text-center gap-4 py-20">
                <div className="p-8 rounded-full bg-muted/20 border-2 border-dashed border-border">
                   <MessageCircle className="w-12 h-12 stroke-1" />
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em]">
                  No active logs detected
                </p>
              </div>
            ) : (
              filteredRecords.map((r) => (
                <div
                  key={r.job_id}
                  onClick={() => handleViewDetail(r.job_id)}
                  className="p-6 bg-muted/20 border border-border rounded-[2rem] flex flex-col gap-4 hover:bg-card hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all cursor-pointer group/item"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-foreground group-hover/item:text-primary transition-colors">
                        {r.customer_name}
                      </span>
                      <span className="text-[9px] font-black text-muted-foreground opacity-40 uppercase tracking-widest mt-0.5">
                        {r.call_category}
                      </span>
                    </div>
                    <div
                      className={cn(
                        "px-3 py-1 rounded-full text-[9px] font-bold uppercase border",
                        r.sentiment === "Positive"
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                          : r.sentiment === "Frustrated" || r.sentiment === "Angry"
                            ? "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20"
                            : "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
                      )}
                    >
                      {r.sentiment || "Neutral"}
                    </div>
                  </div>
                  <div className="flex items-center gap-6 opacity-40 border-t border-border pt-4">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                      <span className="text-[9px] font-black uppercase tracking-widest">
                        {r.date}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5 text-muted-foreground" />
                      <span className="text-[9px] font-black uppercase tracking-widest">
                        {r.willing_to_join || "N/A"}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          
          <div className="px-6 py-4 border-t border-border mt-auto flex items-center justify-between opacity-30">
             <span className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.2em]">Live Stream Active</span>
             <span className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.2em]">Node ID: {user?.id?.slice(0,8) || "GUEST"}</span>
          </div>
        </div>
      </div>
    </div>
  );

  return <Layout childrenBySection={sections} title="Personal Console" />;
};

export default MemberDashboard;
