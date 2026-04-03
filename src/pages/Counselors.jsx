import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import {
  Users,
  MessageSquare,
  CheckCircle2,
  TrendingUp,
  Plus,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  Loader2,
  ArrowLeft,
  Phone,
  Award,
  Activity,
  Calendar,
  FileText,
  ChevronLeft,
} from "lucide-react";
import { cn } from "../components/ui";
import { transcribeService } from "../utils/api";
import { useAuth } from "../context/AuthContext";

const StatusBadge = ({ label, type }) => {
  const styles = {
    Positive: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    Neutral: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    Frustrated: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    Angry: "bg-red-500/10 text-red-500 border-red-500/20",
  };

  const catStyles = {
    cat: "bg-primary/10 text-primary border-primary/20",
  };

  return (
    <span
      className={cn(
        "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight border",
        type === "cat"
          ? catStyles.cat
          : styles[label] || "bg-muted text-muted-foreground border-border",
      )}
    >
      {label}
    </span>
  );
};

const CounselorCard = ({ counselor, onClick, isAdmin }) => (
  <div
    onClick={isAdmin ? onClick : undefined}
    className={cn(
      "bg-card border border-border p-8 rounded-[2.5rem] flex flex-col gap-8 transition-all group overflow-hidden relative",
      isAdmin ? "hover:shadow-2xl hover:shadow-primary/5 cursor-pointer" : "cursor-default"
    )}
  >
    {/* Background Blobs */}
    <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-primary/5 rounded-full blur-[60px] pointer-events-none group-hover:bg-primary/10 transition-colors duration-700" />
    
    <div className="flex justify-between items-start relative z-10">
      <div className="flex items-center gap-4 w-full">
        <div className="h-16 w-16 rounded-2xl bg-accent/10 flex items-center justify-center font-black text-accent text-3xl group-hover:scale-110 transition-transform shadow-lg shadow-accent/10 border border-accent/20 shrink-0">
          {counselor.name ? counselor.name.charAt(0) : "?"}
        </div>
        <div className="flex flex-col min-w-0 flex-1">
          <h3 className="text-xl font-bold text-foreground group-hover:text-accent transition-colors truncate">
            {counselor.name || "Unknown Agent"}
          </h3>
          <span className="text-[10px] font-bold text-muted-foreground opacity-60 uppercase tracking-widest mt-1 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            {counselor.total_calls || 0} TOTAL SESSIONS
          </span>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-2 gap-4 relative z-10">
      <div className="p-4 rounded-2xl bg-muted/30 border border-border flex flex-col gap-2">
        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2">
          <MessageSquare className="w-3 h-3 text-primary" />
          SESSIONS
        </span>
        <span className="text-xl font-black text-foreground">
          {counselor.total_calls || 0}
        </span>
      </div>
      <div className="p-4 rounded-2xl bg-muted/30 border border-border flex flex-col gap-2">
        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2">
          <CheckCircle2 className="w-3 h-3 text-emerald-500" />
          CONVERSIONS
        </span>
        <span className="text-xl font-black text-foreground">
          {counselor.successful_joins || 0}
        </span>
      </div>
    </div>

    <div className="flex flex-col gap-3 relative z-10">
      <div className="flex justify-between items-end px-1">
        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">
          SUCCESS RADIUS
        </span>
        <span className="text-xs font-bold text-accent">
          {Math.round(
            (counselor.successful_joins / (counselor.total_calls || 1)) * 100,
          )}
          %
        </span>
      </div>
      <div className="h-2 w-full bg-muted rounded-full overflow-hidden border border-border">
        <div
          className="h-full bg-accent rounded-full shadow-lg shadow-accent/20 transition-all duration-700"
          style={{
            width: `${(counselor.successful_joins / (counselor.total_calls || 1)) * 100}%`,
          }}
        />
      </div>
    </div>

    {/* Sentiment Bar */}
    <div className="flex flex-col gap-3 relative z-10">
      <div className="flex justify-between items-center px-1">
        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">
          SENTIMENT MAP
        </span>
      </div>
      <div className="flex gap-1 h-1.5 rounded-full overflow-hidden">
        {counselor.sentiment_counts && counselor.total_calls > 0 ? (
          <>
            {(counselor.sentiment_counts.Positive || 0) > 0 && (
              <div
                className="bg-emerald-500"
                style={{
                  flex: counselor.sentiment_counts.Positive || 0,
                }}
              />
            )}
            {(counselor.sentiment_counts.Neutral || 0) > 0 && (
              <div
                className="bg-purple-500"
                style={{ flex: counselor.sentiment_counts.Neutral || 0 }}
              />
            )}
            {((counselor.sentiment_counts.Frustrated || 0) + (counselor.sentiment_counts.Angry || 0)) > 0 && (
              <div
                className="bg-orange-400"
                style={{
                  flex:
                    (counselor.sentiment_counts.Frustrated || 0) +
                    (counselor.sentiment_counts.Angry || 0),
                }}
              />
            )}
          </>
        ) : (
          <div className="flex-1 bg-muted" />
        )}
      </div>
      <div className="flex gap-4 text-[8px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">
        <span className="flex items-center gap-1.5 transition-opacity hover:opacity-100">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Pos
        </span>
        <span className="flex items-center gap-1.5 transition-opacity hover:opacity-100">
          <div className="w-1.5 h-1.5 rounded-full bg-purple-500" /> Neu
        </span>
        <span className="flex items-center gap-1.5 transition-opacity hover:opacity-100">
          <div className="w-1.5 h-1.5 rounded-full bg-orange-400" /> Neg
        </span>
      </div>
    </div>
  </div>
);

const CounselorsPage = () => {
  const { isAdmin } = useAuth();
  const [personnel, setPersonnel] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCounselor, setSelectedCounselor] = useState(null);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await transcribeService.getCounselors();
        setPersonnel(data || []);
      } catch (err) {
        console.error("Failed to sync personnel data", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Global stats
  const totalCalls = personnel.reduce((a, c) => a + (c.total_calls || 0), 0);
  const totalEnrolled = personnel.reduce(
    (a, c) => a + (c.successful_joins || 0),
    0,
  );
  const globalRate = totalCalls
    ? Math.round((totalEnrolled / totalCalls) * 100)
    : 0;

  // Pagination Logic
  const totalPages = Math.ceil(personnel.length / itemsPerPage);
  const currentPersonnel = personnel.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // ─── DETAIL VIEW ─────────────────────────────────────────────
  if (selectedCounselor) {
    const c = selectedCounselor;
    const rate = c.total_calls
      ? Math.round((c.successful_joins / c.total_calls) * 100)
      : 0;

    const detailContent = (
      <div className="flex flex-col gap-10 pb-20 animate-fade-in">
        {/* Back + Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSelectedCounselor(null)}
            className="flex items-center justify-center h-12 w-12 rounded-2xl bg-card border border-border text-muted-foreground hover:text-primary transition-all shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-accent/10 flex items-center justify-center font-black text-accent text-2xl border border-accent/20">
              {c.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col">
              <h2 className="text-2xl font-black text-foreground tracking-tight uppercase">
                {c.name}
              </h2>
              <p className="text-[10px] font-bold text-muted-foreground opacity-60 uppercase tracking-widest mt-1">
                Personnel Performance Deep-Dive protocol
              </p>
            </div>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            {
              icon: Phone,
              label: "Total Sessions",
              value: c.total_calls,
              color: "primary",
            },
            {
              icon: Award,
              label: "Enrolled",
              value: c.successful_joins,
              color: "emerald",
            },
            {
              icon: TrendingUp,
              label: "Success Rate",
              value: `${rate}%`,
              color: "accent",
            },
            {
              icon: Activity,
              label: "Positive Nodes",
              value: c.sentiment_counts?.Positive || 0,
              color: "amber",
            },
          ].map((st) => (
            <div
              key={st.label}
              className={cn(
                "border border-border p-8 rounded-[2rem] flex flex-col gap-4 bg-card shadow-sm transition-all hover:shadow-md",
              )}
            >
              <div
                className={cn(
                  "h-12 w-12 rounded-2xl flex items-center justify-center border",
                  st.color === "primary"
                    ? "bg-primary/10 text-primary border-primary/20"
                    : st.color === "emerald"
                      ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                      : st.color === "accent"
                        ? "bg-accent/10 text-accent border-accent/20"
                        : "bg-amber-500/10 text-amber-500 border-amber-500/20",
                )}
              >
                <st.icon className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                  {st.label}
                </span>
                <span className="text-3xl font-black text-foreground">
                  {st.value}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Sentiment Distribution */}
        <div className="bg-card border border-border rounded-[3rem] p-10 overflow-hidden relative group/dist">
          {/* Background Blob */}
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-emerald-500/5 rounded-full blur-[80px] pointer-events-none group-hover/dist:bg-emerald-500/10 transition-colors duration-700" />
          
          <h3 className="text-sm font-bold text-foreground uppercase tracking-tight flex items-center gap-3 mb-8 relative z-10">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            Customer Sentiment Breakdown
          </h3>
          <div className="flex h-3 w-full rounded-full overflow-hidden bg-muted mb-6 relative z-10 border border-border">
            {c.total_calls > 0 && (
              <>
                <div
                  style={{
                    width: `${((c.sentiment_counts?.Positive || 0) / c.total_calls) * 100}%`,
                  }}
                  className="bg-emerald-500 h-full"
                />
                <div
                  style={{
                    width: `${((c.sentiment_counts?.Neutral || 0) / c.total_calls) * 100}%`,
                  }}
                  className="bg-purple-500 h-full"
                />
                <div
                  style={{
                    width: `${(((c.sentiment_counts?.Frustrated || 0) + (c.sentiment_counts?.Angry || 0)) / c.total_calls) * 100}%`,
                  }}
                  className="bg-orange-500 h-full"
                />
              </>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 relative z-10">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/30 border border-border">
              <div className="w-3 h-3 rounded bg-emerald-500" />
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Positive</span>
                <span className="text-sm font-bold text-foreground">{c.sentiment_counts?.Positive || 0} Nodes</span>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/30 border border-border">
              <div className="w-3 h-3 rounded bg-purple-500" />
              <div className="flex flex-col">
                 <span className="text-[10px] font-bold text-muted-foreground uppercase">Neutral</span>
                 <span className="text-sm font-bold text-foreground">{c.sentiment_counts?.Neutral || 0} Nodes</span>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/30 border border-border">
              <div className="w-3 h-3 rounded bg-orange-500" />
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Negative</span>
                <span className="text-sm font-bold text-foreground">
                  {(c.sentiment_counts?.Frustrated || 0) + (c.sentiment_counts?.Angry || 0)} Nodes
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Feedback */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-card border border-border rounded-[2.5rem] p-10 relative overflow-hidden group/feedback">
             <div className="absolute top-0 left-0 -ml-16 -mt-16 w-48 h-48 bg-accent/5 rounded-full blur-[60px] pointer-events-none" />
             <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-6 flex items-center gap-2 relative z-10">
              <Sparkles className="w-4 h-4 text-accent animate-pulse" />
              AI Performance Assessment
            </h4>
            <p className="text-sm text-foreground leading-relaxed italic relative z-10 p-6 rounded-2xl bg-muted/20 border border-border group-hover:bg-muted/30 transition-colors">
              "{c.total_feedback?.slice(-1)[0] || "No performance data collected yet. Awaiting further session ingestion."}"
            </p>
          </div>
          <div className="bg-accent/5 border border-accent/10 rounded-[2.5rem] p-10 group/assessment">
            <h4 className="text-[10px] font-bold text-accent uppercase tracking-[0.2em] mb-6">
              Critical Agent Assessment
            </h4>
            <p className="text-sm text-foreground/80 leading-relaxed group-hover:text-foreground transition-colors">
              Based on {c.total_calls} sessions, the agent{" "}
              {c.sentiment_counts?.Positive > 0
                ? "demonstrates high emotional intelligence and addresses client nodes with precision. Inbound sentiment remains strongly aligned with growth objectives."
                : "requires recalibration of communication protocols. Sentiment signals indicate friction during client discovery sessions."}
            </p>
          </div>
        </div>

        {/* Call History */}
        <div className="bg-card border border-border rounded-[3rem] overflow-hidden shadow-xl">
          <div className="flex items-center gap-4 px-10 py-8 border-b border-border bg-muted/20">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
               <Calendar className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
               <h3 className="text-lg font-bold text-foreground uppercase tracking-tight">
                Registry History & Intelligence Stream
              </h3>
              <p className="text-[10px] font-bold text-muted-foreground opacity-60 uppercase tracking-widest">
                 Verified Discovery Logs • {c.call_history?.length || 0} Records
              </p>
            </div>
          </div>
          <div className="flex flex-col divide-y divide-border/50">
            {c.call_history?.length > 0 ? (
              c.call_history.map((call, idx) => (
                <div
                  key={idx}
                  className="px-10 py-8 hover:bg-muted/50 transition-all group/call"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-4">
                    <div className="flex gap-2.5 flex-wrap">
                      <StatusBadge label={call.category} type="cat" />
                      <StatusBadge label={call.sentiment} type="sent" />
                      {call.willing_to_join && (
                        <span
                          className={cn(
                            "text-[10px] font-bold uppercase px-3 py-1 rounded-full border",
                            call.willing_to_join === "Yes" || call.willing_to_join === "Ready to Enroll"
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                              : call.willing_to_join === "No" || call.willing_to_join === "Not Interested"
                                ? "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20"
                                : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
                          )}
                        >
                          {call.willing_to_join}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="p-5 rounded-2xl bg-muted/20 border border-border/50 group-hover/call:bg-card group-hover/call:border-primary/20 transition-all">
                    <p className="text-sm text-foreground/80 leading-relaxed font-medium">
                      {call.summary}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-20 text-center text-muted-foreground opacity-30 text-[10px] font-bold uppercase tracking-[0.4em] italic">
                No history logs detected for this agent signature
              </div>
            )}
          </div>
        </div>
      </div>
    );

    return (
      <Layout
        childrenBySection={detailContent}
        title={`${c.name} — Intelligence Profile`}
      />
    );
  }

  // ─── LIST VIEW ───────────────────────────────────────────────
  const content = (
    <div className="flex flex-col gap-10 animate-fade-in">
      {/* Personnel Hub Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-2">
        <div className="flex flex-col">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl flex items-center justify-center bg-accent/10 border border-accent/20 text-accent shadow-lg shadow-accent/5">
              <Users className="w-7 h-7" />
            </div>
            <div className="flex flex-col">
              <h2 className="text-2xl font-black text-foreground tracking-tight uppercase">
                Personnel Hub
              </h2>
              <p className="text-[10px] font-bold text-muted-foreground mt-1 opacity-60 uppercase tracking-[0.2em]">
                Autonomous performance auditing protocol
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Team Grid Visualizer */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3 gap-8 min-h-[300px]">
        {isLoading ? (
          <>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-card border border-border p-8 rounded-[2.5rem] flex flex-col gap-8 animate-pulse relative overflow-hidden">
                <div className="flex justify-between items-start relative z-10">
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-2xl bg-muted shadow-sm shadow-muted/10 border border-border/50" />
                    <div className="flex flex-col gap-2">
                       <div className="h-5 w-32 bg-muted rounded" />
                       <div className="h-3 w-20 bg-muted/50 rounded" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 relative z-10">
                   <div className="h-20 rounded-2xl bg-muted/30 border border-border/50" />
                   <div className="h-20 rounded-2xl bg-muted/30 border border-border/50" />
                </div>

                <div className="flex flex-col gap-3 relative z-10">
                   <div className="h-2 w-full bg-muted/50 rounded-full" />
                </div>
                
                <div className="flex flex-col gap-2 relative z-10">
                   <div className="h-1.5 w-full bg-muted/30 rounded-full" />
                   <div className="flex gap-4">
                      <div className="h-2 w-8 bg-muted/40 rounded" />
                      <div className="h-2 w-8 bg-muted/40 rounded" />
                      <div className="h-2 w-8 bg-muted/40 rounded" />
                   </div>
                </div>
              </div>
            ))}
          </>
        ) : currentPersonnel.length > 0 ? (
          currentPersonnel.map((counselor, idx) => (
            <CounselorCard
              key={counselor.name || idx}
              counselor={counselor}
              isAdmin={isAdmin}
              onClick={() => setSelectedCounselor(counselor)}
            />
          ))
        ) : (
          <div className="col-span-full py-40 flex flex-col items-center justify-center gap-6 opacity-30 italic border-4 border-dashed border-border rounded-[3rem] bg-muted/20">
             <Users className="w-16 h-16" />
            <p className="text-xs font-black uppercase tracking-[0.4em]">
              No Active Agents Found in Current Registry
            </p>
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      {!isLoading && totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 py-6">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="h-10 w-10 flex items-center justify-center rounded-xl bg-card border border-border text-muted-foreground disabled:opacity-30 hover:text-primary transition-all shadow-sm"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2 px-6 py-2 bg-card border border-border rounded-xl shadow-sm">
            <span className="text-xs font-bold text-foreground">PAGE {currentPage}</span>
            <span className="text-[10px] font-bold text-muted-foreground opacity-40 uppercase tracking-widest">OF {totalPages}</span>
          </div>

          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="h-10 w-10 flex items-center justify-center rounded-xl bg-card border border-border text-muted-foreground disabled:opacity-30 hover:text-primary transition-all shadow-sm"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Sub-system Stats Widget */}
      <div className="p-10 bg-card border border-border rounded-[3rem] flex flex-col md:flex-row gap-12 items-center justify-between shadow-xl relative overflow-hidden group/stats">
        {/* Background Blob */}
        <div className="absolute bottom-0 right-0 -mr-16 -mb-16 w-64 h-64 bg-emerald-500/5 rounded-full blur-[80px] pointer-events-none group-hover/stats:bg-emerald-500/10 transition-colors duration-700" />
        
        <div className="flex flex-col gap-4 max-w-sm relative z-10">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest self-start border border-emerald-500/10 shadow-sm">
            Operational Handshake Verified
          </span>
          <h4 className="text-xl font-bold text-foreground uppercase tracking-tight italic">
            Success Rate Aggregate: {globalRate}%
          </h4>
          <p className="text-[10px] font-bold text-muted-foreground opacity-60 leading-relaxed uppercase tracking-wider">
            Calculated across all historical discovery logs within active autonomous ingestion cycles.
          </p>
        </div>

        <div className="flex gap-12 relative z-10">
          <div className="flex flex-col gap-2 items-end">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">
              Total Sessions
            </span>
            <span className="text-4xl font-black text-primary tabular-nums tracking-tighter">
              {totalCalls}
            </span>
          </div>
          <div className="flex flex-col gap-2 items-end">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">
              Total Conversions
            </span>
            <span className="text-4xl font-black text-accent tabular-nums tracking-tighter">
              {totalEnrolled}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <Layout
      childrenBySection={content}
      title="Personnel Control"
    />
  );
};

export default CounselorsPage;
