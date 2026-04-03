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
  ShieldCheck,
  Star,
  CheckSquare,
  AlertCircle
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
import { transcribeService, auditService } from "../utils/api";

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
          ? "bg-purple-500/10 text-purple-500 border-purple-500/20"
          : styles[label] || "bg-muted text-muted-foreground border-border",
      )}
    >
      {label}
    </span>
  );
};

const AuditDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [claims, setClaims] = useState({});

  // Polling for claims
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
    fetchClaims();
    interval = setInterval(fetchClaims, 3000);
    return () => clearInterval(interval);
  }, []);

  // Detail View State
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [activeLang, setActiveLang] = useState("source");
  const transcriptScrollRef = useRef(null);
  
  const [auditScore, setAuditScore] = useState(0);
  const [feedbackText, setFeedbackText] = useState("");

  const [modalConfig, setModalConfig] = useState({ show: false, message: "", type: "success" });

  const [history, setHistory] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [recordsRes, historyRes] = await Promise.all([
        transcribeService.getRecords(),
        auditService.getHistory().catch(() => ({ data: [] }))
      ]);
      const allRecords = Array.isArray(recordsRes.data) ? recordsRes.data : recordsRes.data.records || [];
      setRecords(allRecords);
      setHistory(Array.isArray(historyRes.data) ? historyRes.data : []);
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
    let today = 0;
    let month = 0;
    let scoreSum = 0;
    
    const now = new Date();
    const isToday = (date) => new Date(date).toDateString() === now.toDateString();
    const isThisMonth = (date) => new Date(date).getMonth() === now.getMonth() && new Date(date).getFullYear() === now.getFullYear();

    const myAudits = history.filter(h => h.auditor_email === user?.email);
    
    myAudits.forEach(h => {
        const d = new Date(h.timestamp * 1000);
        if (isToday(d)) today++;
        if (isThisMonth(d)) month++;
        scoreSum += h.score;
    });

    return {
      auditsToday: today,
      auditsMonth: month,
      accuracyScore: myAudits.length > 0 ? ((scoreSum / myAudits.length / 10) * 100).toFixed(1) : 0,
    };
  }, [history, user]);

  const filteredRecords = records.filter(
    (r) =>
      r.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.counselor_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.call_category?.toLowerCase().includes(search.toLowerCase()),
  );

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

  const handleClaim = async (jobId) => {
    if (claims[jobId] && claims[jobId].auditor_email !== user.email) {
      setModalConfig({ show: true, message: `This call is already locked by ${claims[jobId].auditor_name}.`, type: "error" });
      return;
    }
    
    try {
      await auditService.claimAudit({
        job_id: jobId,
        auditor_email: user.email,
        auditor_name: user.name
      });
    } catch (err) {
      setModalConfig({ show: true, message: "Failed to claim call. Someone else might have grabbed it.", type: "error" });
      return;
    }

    setSelectedId(jobId);
    setDetail(null);
    setDetailLoading(true);
    setAuditScore(0);
    setFeedbackText("");
    try {
      const { data } = await transcribeService.getRecordDetail(jobId);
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

  const handleRelease = async () => {
    if (!selectedId) return;
    try {
      await auditService.releaseAudit({ job_id: selectedId, auditor_email: user.email });
    } catch (e) {
      // ignore
    }
    setSelectedId(null);
    setDetail(null);
  };

  const submitAudit = async () => {
     try {
       await auditService.submitAudit({
         job_id: selectedId,
         auditor_email: user.email,
         auditor_name: user.name,
         score: auditScore * 2, // Convert to 10 pt scale
         feedback: feedbackText
       });
       setModalConfig({ 
          show: true, 
          message: `Audit scorecard submitted successfully for counselor ${detail?.counselor_name || "Unknown"} with score: ${(auditScore * 2)}/10`, 
          type: "success" 
       });
       setSelectedId(null);
     } catch (err) {
       setModalConfig({ show: true, message: "Failed to submit audit.", type: "error" });
     }
  };

  // ─── DETAIL VIEW ─────────────────────────────────────────────
  let detailContent = null;
  if (selectedId) {
    detailContent = (
      <div className="flex flex-col gap-10 pb-20 animate-fade-in">
        <div className="flex items-center gap-4">
          <button
            onClick={handleRelease}
            className="flex items-center justify-center h-12 w-12 rounded-2xl bg-card border border-border text-muted-foreground hover:text-purple-500 hover:border-purple-500/30 transition-all shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex flex-col">
            <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight uppercase flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-purple-500" />
              Audit Mode: {detail?.counselor_name || "Unknown Agent"}
            </h2>
            <p className="text-[10px] font-bold text-muted-foreground opacity-60 uppercase tracking-widest mt-1">
              Quality Assurance Terminal • Target: {detail?.customer_name}
            </p>
          </div>
        </div>

        {detailLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 opacity-40 min-h-[30rem]">
            <Loader2 className="w-12 h-12 text-purple-500 animate-spin" />
            <p className="text-[10px] font-black uppercase tracking-[0.2em] animate-pulse">
              Loading Analysis Feed...
            </p>
          </div>
        ) : detail ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Audit Scorecard Side */}
            <div className="flex flex-col gap-6">
                <div className="bg-card border border-border p-8 rounded-[2.5rem] shadow-xl overflow-hidden relative group/scorecard">
                    <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-purple-500/5 rounded-full blur-[80px] pointer-events-none group-hover/scorecard:bg-purple-500/10 transition-colors duration-700" />
                    
                    <h3 className="text-lg font-black uppercase tracking-tight flex items-center gap-2 mb-6 relative z-10">
                       <CheckSquare className="w-5 h-5 text-purple-500" /> Manual Audit Scorecard
                    </h3>

                    <div className="space-y-6 relative z-10">
                        <div className="flex flex-col gap-2">
                           <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Provide a Quality Rating</label>
                           <div className="flex gap-2 bg-muted/30 p-2 rounded-2xl border border-border">
                               {[1, 2, 3, 4, 5].map(star => (
                                   <button 
                                      key={star}
                                      onClick={() => setAuditScore(star)}
                                      className={cn(
                                         "flex-1 h-12 rounded-xl flex items-center justify-center transition-all",
                                         auditScore >= star ? "bg-purple-500 text-white shadow-lg shadow-purple-500/20 scale-105" : "bg-muted text-muted-foreground hover:bg-purple-500/10 hover:text-purple-400"
                                      )}
                                   >
                                       <Star className="w-5 h-5" fill={auditScore >= star ? "currentColor" : "none"} />
                                   </button>
                               ))}
                           </div>
                           <p className="text-[10px] font-bold text-muted-foreground text-center uppercase tracking-widest mt-1">
                              {auditScore === 0 ? "Select a rating" : `${auditScore * 2} out of 10 Points`}
                           </p>
                        </div>

                        <div className="flex flex-col gap-2">
                             <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Feedback for Counselor</label>
                             <textarea 
                                className="w-full bg-muted/50 border border-border rounded-xl p-4 text-sm resize-none h-32 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                                placeholder="E.g., Great tone, but remember to mention the refund policy..."
                                value={feedbackText}
                                onChange={(e) => setFeedbackText(e.target.value)}
                             ></textarea>
                        </div>

                        <Button onClick={submitAudit} disabled={auditScore === 0} className="w-full h-12 bg-purple-600 hover:bg-purple-700 text-white font-bold tracking-widest uppercase rounded-xl">
                            Submit Final Audit
                        </Button>
                    </div>
                </div>

                <div className="bg-card border border-border p-8 rounded-[2.5rem] shadow-sm relative overflow-hidden group/feedback">
                   <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4">AI Analysis (For Reference)</h3>
                   <div className="p-4 rounded-xl bg-muted/30 border border-border italic text-sm text-foreground leading-relaxed mb-4">
                      {detail.summary || "No automated summary detected."}
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl bg-muted/20 border border-border flex flex-col gap-1.5">
                           <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">AI Category</span>
                           <StatusBadge label={detail.call_category} type="cat" />
                        </div>
                        <div className="p-4 rounded-xl bg-muted/20 border border-border flex flex-col gap-1.5">
                            <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">AI Sentiment</span>
                            <StatusBadge label={detail.sentiment} type="sent" />
                        </div>
                   </div>
                </div>
            </div>

            {/* Transcript Side */}
            <div className="bg-card border border-border rounded-[2.5rem] shadow-xl flex flex-col overflow-hidden group/transcript h-[800px]">
               <div className="p-6 border-b border-border flex flex-col sm:flex-row items-center justify-between bg-muted/20 shrink-0 gap-4">
                  <div className="flex items-center gap-3">
                     <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-2">Interactive Transcript Viewer</span>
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
                            className="absolute top-0 left-0 w-full py-4 px-4 whitespace-pre-wrap text-[13px] leading-relaxed text-foreground/90 border-b border-border/50 font-mono hover:bg-purple-500/5 cursor-pointer transition-colors"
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
            </div>
          </div>
        ) : null}
      </div>
    );
    // Rendered via bottom return
  }

  // ─── MAIN VIEW ───────────────────────────────────────────────
  const sections = (
    <div className="flex flex-col gap-10 pb-20 animate-fade-in w-full max-w-7xl mx-auto">
      {/* Search Header */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-card/60 backdrop-blur-xl p-8 px-10 rounded-[2.5rem] border border-border shadow-xl relative overflow-hidden group/header">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-purple-500/5 rounded-full blur-[80px] pointer-events-none group-hover/header:bg-purple-500/10 transition-colors duration-700" />
        
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-16 h-16 rounded-3xl bg-purple-500/10 flex items-center justify-center text-purple-500 font-black text-2xl border border-purple-500/20 shadow-lg shadow-purple-500/5 transition-transform group-hover/header:scale-105">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-purple-500 uppercase tracking-[0.3em]">
              Quality Assurance Division
            </span>
            <h2 className="text-3xl font-black text-foreground tracking-tighter uppercase mt-1">
              Auditor {user?.name?.replace("[AUDITOR]", "").trim()}
            </h2>
          </div>
        </div>
        <div className="flex gap-4 relative z-10 mt-6 md:mt-0">
          <div className="flex items-center gap-3 bg-muted/50 border border-border rounded-2xl px-5 h-12 w-64 sm:w-80 group focus-within:border-purple-500/40 focus-within:bg-card transition-all">
            <Search className="w-4 h-4 text-muted-foreground opacity-40 group-focus-within:text-purple-500 transition-colors" />
            <input
              className="flex-1 bg-transparent border-none text-[12px] font-bold text-foreground uppercase outline-none placeholder:text-muted-foreground/30"
              placeholder="Search Counselor or Client..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Auditor Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-card border border-border p-10 rounded-[2.5rem] flex flex-col items-center gap-6 text-center shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
           <div className="absolute top-0 left-0 -ml-12 -mt-12 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform" />
          <div className="h-14 w-14 bg-cyan-500/10 text-cyan-500 border border-cyan-500/20 rounded-2xl flex items-center justify-center shadow-lg shadow-cyan-500/5 relative z-10">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div className="flex flex-col relative z-10">
            <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest opacity-60">
              Audits Today
            </span>
            <h3 className="text-4xl font-black text-foreground tabular-nums mt-1 uppercase tracking-tight">
              {stats.auditsToday}
            </h3>
          </div>
        </div>
        
        <div className="bg-card border border-border p-10 rounded-[2.5rem] flex flex-col items-center gap-6 text-center shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
           <div className="absolute top-0 left-0 -ml-12 -mt-12 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform" />
          <div className="h-14 w-14 bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/5 relative z-10">
            <Calendar className="w-6 h-6" />
          </div>
          <div className="flex flex-col relative z-10">
            <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest opacity-60">
              Audits This Month
            </span>
            <h3 className="text-4xl font-black text-foreground tabular-nums mt-1 uppercase tracking-tight">
              {stats.auditsMonth}
            </h3>
          </div>
        </div>

        <div className="bg-card border border-border p-10 rounded-[2.5rem] flex flex-col items-center gap-6 text-center shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
           <div className="absolute top-0 left-0 -ml-12 -mt-12 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform" />
          <div className="h-14 w-14 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/5 relative z-10">
            <Target className="w-6 h-6" />
          </div>
          <div className="flex flex-col relative z-10">
            <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest opacity-60">
              Personal Accuracy Profile
            </span>
            <h3 className="text-4xl font-black text-foreground tabular-nums mt-1 uppercase tracking-tight">
              {stats.accuracyScore}%
            </h3>
          </div>
        </div>
      </div>

      {/* Global Call Archive for Auditing */}
      <div className="bg-card border border-border p-8 rounded-[3rem] shadow-xl flex flex-col min-h-[500px]">
        <div className="px-6 py-4 flex justify-between items-center border-b border-border mb-6">
           <div className="flex flex-col">
              <h2 className="text-xl font-bold text-foreground uppercase tracking-tight">
                Global Audit Queue
              </h2>
              <p className="text-[9px] font-black text-muted-foreground opacity-40 uppercase tracking-widest mt-0.5">Select a counselor's call to audit</p>
           </div>
          <FileText className="w-5 h-5 text-muted-foreground opacity-30" />
        </div>

        <div className="flex-1 overflow-y-auto max-h-[600px] flex flex-col gap-4 p-4 scrollbar-hide custom-scrollbar">
          {loading ? (
             <div className="flex-1 flex flex-col items-center justify-center opacity-60 gap-4">
                 <Loader2 className="w-10 h-10 animate-spin text-purple-500" />
             </div>
          ) : filteredRecords.length === 0 ? (
            <div className="flex flex-col items-center justify-center opacity-30 text-center gap-4 py-20">
              <MessageCircle className="w-12 h-12 stroke-1" />
              <p className="text-[10px] font-black uppercase tracking-[0.3em]">
                No pending calls to audit
              </p>
            </div>
          ) : (
            filteredRecords.map((r) => {
              const claim = claims[r.job_id];
              const isLocked = claim && claim.auditor_email !== user.email;

              return (
                <div
                  key={r.job_id}
                  onClick={() => !isLocked && handleClaim(r.job_id)}
                  className={cn(
                    "p-6 bg-muted/20 border border-border rounded-[2rem] flex flex-col sm:flex-row items-center justify-between gap-4 transition-all w-full text-left",
                    isLocked 
                      ? "opacity-50 cursor-not-allowed filter grayscale-[50%]" 
                      : "hover:bg-card hover:border-purple-500/30 hover:shadow-lg hover:shadow-purple-500/5 cursor-pointer group/item"
                  )}
                >
                  <div className="flex flex-col gap-1 w-1/3">
                      <span className={cn("text-sm font-bold uppercase transition-colors", isLocked ? "text-muted-foreground" : "text-foreground group-hover/item:text-purple-500")}>
                        Agent: {r.counselor_name}
                      </span>
                      <span className="text-[10px] font-black text-muted-foreground uppercase opacity-60">
                        Client: {r.customer_name}
                      </span>
                  </div>
                  
                  <div className="flex flex-col gap-1 items-center w-1/3">
                     <StatusBadge label={r.call_category} type="cat" />
                  </div>

                  <div className="flex items-center justify-end gap-6 opacity-60 w-1/3 border-l border-border pl-6">
                    <div className="flex flex-col gap-1 hidden sm:flex">
                      <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">Date</span>
                      <span className="text-[10px] font-bold uppercase">{r.date}</span>
                    </div>
                    {isLocked ? (
                       <div className="flex items-center gap-2 bg-muted/50 px-3 py-1.5 rounded-full border border-border">
                          <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground truncate max-w-[80px]">
                            {claim.auditor_name}
                          </span>
                          <span className="text-[10px]">🔒</span>
                       </div>
                    ) : (
                      <Button className="rounded-xl bg-purple-500 hover:bg-purple-600 text-white font-bold uppercase tracking-widest text-[9px] px-4 py-1.5 shadow-md shadow-purple-500/20 group-hover/item:-translate-y-0.5 transition-transform">
                         Claim Call
                      </Button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );

  const PopupModal = () => (
    <div className={cn(
      "fixed inset-0 z-[100] flex items-center justify-center p-4 transition-all duration-300",
      modalConfig.show ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
    )}>
       <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setModalConfig({ ...modalConfig, show: false })} />
       <div className={cn(
         "relative bg-card border shadow-2xl rounded-3xl p-8 max-w-md w-full flex flex-col items-center text-center transform transition-all duration-300",
         modalConfig.show ? "scale-100 translate-y-0" : "scale-95 translate-y-8",
         modalConfig.type === "success" ? "border-emerald-500/20 shadow-emerald-500/10" : "border-red-500/20 shadow-red-500/10"
       )}>
          <div className={cn(
            "w-16 h-16 rounded-full flex items-center justify-center mb-6",
            modalConfig.type === "success" ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"
          )}>
             {modalConfig.type === "success" ? <CheckCircle2 className="w-8 h-8" /> : <AlertCircle className="w-8 h-8" />}
          </div>
          
          <h2 className="text-xl font-black uppercase tracking-tight text-foreground mb-2">
            {modalConfig.type === "success" ? "Operation Successful" : "Action Blocked"}
          </h2>
          
          <p className="text-sm font-medium text-muted-foreground leading-relaxed mb-8">
            {modalConfig.message}
          </p>
          
          <Button 
            onClick={() => setModalConfig({ ...modalConfig, show: false })}
            className={cn(
              "w-full h-12 uppercase font-bold tracking-widest rounded-xl text-white",
              modalConfig.type === "success" ? "bg-emerald-500 hover:bg-emerald-600" : "bg-red-500 hover:bg-red-600"
            )}
          >
            Acknowledge
          </Button>
       </div>
    </div>
  );

  return (
    <>
      <Layout childrenBySection={selectedId ? detailContent : sections} title={selectedId ? "Quality Assurance Mode" : "Audit Dashboard"} />
      <PopupModal />
    </>
  );
};

export default AuditDashboard;
