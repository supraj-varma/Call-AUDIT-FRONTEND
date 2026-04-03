import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import {
  Phone,
  BarChart3,
  Users,
  RefreshCw,
  CloudDownload,
  Download,
  TrendingUp,
  Award,
  Activity,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  Zap,
  Target,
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
  PieChart,
  Pie,
} from "recharts";
import { cn, Button } from "../components/ui";
import { transcribeService } from "../utils/api";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card/95 backdrop-blur-xl border border-border p-4 rounded-2xl shadow-2xl flex flex-col gap-2 min-w-[140px] animate-in fade-in zoom-in-95 duration-200 ring-1 ring-black/5">
        <div className="flex items-center gap-2">
          <div
            className="w-2 h-2 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.1)]"
            style={{ background: payload[0].fill || payload[0].payload.fill }}
          />
          <p className="text-[0.65rem] font-black text-muted-foreground uppercase tracking-widest leading-none">
            {payload[0].name || label}
          </p>
        </div>
        <p className="text-xl font-black text-foreground tracking-tighter tabular-nums flex items-baseline gap-1.5 leading-none">
          {payload[0].value}
          <span className="text-[0.6rem] text-muted-foreground/60 font-bold uppercase tracking-widest">
            Nodes
          </span>
        </p>
      </div>
    );
  }
  return null;
};

const MetricCard = ({
  title,
  value,
  subtext,
  icon: Icon,
  trend,
  color,
  loading,
}) => (
  <div
    className={cn(
      "border border-border p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] flex flex-col gap-4 sm:gap-6 shadow-sm hover:shadow-md transition-all duration-300 group overflow-hidden relative",
      color === "primary"
        ? "bg-gradient-to-br from-card to-primary/5"
        : color === "accent"
          ? "bg-gradient-to-br from-card to-purple-500/5"
          : "bg-gradient-to-br from-card to-emerald-500/5",
    )}
  >
    <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-current opacity-[0.03] rounded-full blur-2xl group-hover:scale-110 transition-transform" />
    
    <div className="flex justify-between items-center w-full relative z-10">
      <div
        className={cn(
          "h-12 w-12 sm:h-14 sm:w-14 rounded-2xl flex items-center justify-center transition-all shadow-sm group-hover:scale-105",
          color === "primary"
            ? "bg-primary/10 text-primary border border-primary/20"
            : color === "accent"
              ? "bg-purple-500/10 text-purple-500 border border-purple-500/20"
              : "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20",
        )}
      >
        <Icon className="w-6 h-6 sm:w-7 sm:h-7" />
      </div>
      {trend && !loading && (
        <span className="flex items-center gap-1.5 text-[0.6rem] font-bold px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/10">
          <TrendingUp className="w-3 h-3" />
          {trend}%
        </span>
      )}
    </div>

    <div className="flex flex-col relative z-10">
      <div className="flex items-center gap-2 mb-2">
        <div
          className={cn(
            "w-1.5 h-1.5 rounded-full animate-pulse",
            color === "primary"
              ? "bg-primary"
              : color === "accent"
                ? "bg-purple-500"
                : "bg-emerald-500",
          )}
        />
        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80">
          {title}
        </span>
      </div>
      {loading ? (
        <div className="h-8 w-24 bg-muted animate-pulse rounded-lg" />
      ) : (
        <h3 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight tabular-nums">
          {value}
        </h3>
      )}
      <p className="text-[10px] font-bold text-muted-foreground mt-4 uppercase tracking-[0.2em] opacity-40 leading-tight truncate">
        {subtext}
      </p>
    </div>
  </div>
);

const DashboardPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    enrollments: 0,
    sentiment: [],
    intent: [],
    accuracy: 94,
    counselors: 0,
    score: 0,
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await transcribeService.getRecords();
      const records = Array.isArray(data) ? data : data.records || [];

      const res = await transcribeService.getCounselors();
      const counselorCount = Array.isArray(res.data) ? res.data.length : 0;

      // Sentiment Math
      const sentimentMap = { Positive: 0, Neutral: 0, Frustrated: 0, Angry: 0 };
      const intentMap = {};
      let totalEnrolled = 0;
      let totalS = 0;

      records.forEach((r) => {
        // Map unknown/null sentiment to Neutral to ensure chart total matches records.length
        const sentimentKey = (r.sentiment && sentimentMap.hasOwnProperty(r.sentiment)) 
          ? r.sentiment 
          : "Neutral";
        sentimentMap[sentimentKey]++;
        
        if (
          r.willing_to_join === "Ready to Enroll" ||
          r.willing_to_join === "Yes"
        )
          totalEnrolled++;
        
        // Ensure category defaults to 'Other' rather than missing
        const cat = r.call_category && r.call_category !== "Unknown" && r.call_category !== "Pending" 
          ? r.call_category 
          : "Other";
          
        intentMap[cat] = (intentMap[cat] || 0) + 1;
        totalS += parseFloat(r.score || 0.85);
      });

      setStats({
        total: records.length,
        enrollments: totalEnrolled,
        sentiment: Object.entries(sentimentMap).map(([name, value]) => ({
          name,
          value,
        })),
        intent: Object.entries(intentMap).map(([name, value]) => ({
          name,
          value,
        })),
        accuracy: 94, // Model constant
        counselors: counselorCount,
        score: records.length ? (totalS / records.length).toFixed(2) : 0,
      });
    } catch (err) {
      console.error("Dashboard out of sync", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await transcribeService.syncDrive();
      // Ensure all cards refresh after sync
      await fetchData();
    } catch (err) {
      console.error("Sync failed");
    } finally {
      setSyncing(false);
    }
  };

  const sections = (
    <div className="flex flex-col gap-8 sm:gap-10 pb-20 flex-1 min-h-0 min-w-0">
      {/* Header Actions - Fixed for Tablet/Desktop Size */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-card/60 backdrop-blur-xl p-6 sm:p-8 px-6 sm:px-10 rounded-[2rem] sm:rounded-[2.5rem] border border-border shadow-xl relative overflow-hidden group/header gap-6">
        {/* Background Blobs */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-primary/5 rounded-full blur-[80px] pointer-events-none group-hover/header:bg-primary/10 transition-colors duration-700" />
        
        <div className="flex flex-col relative z-10 w-full sm:w-auto">
          <span className="text-[12px] font-black text-primary uppercase tracking-[0.3em]">
            Operational Sync
          </span>
          <p className="text-[10px] font-bold text-muted-foreground opacity-60 uppercase mt-1 tracking-wider">
            Real-time audit engine • Deployment Node V3.0
          </p>
        </div>
        <div className="flex flex-row gap-3 sm:gap-4 relative z-10 w-full md:w-auto">
          <Button
            variant="outline"
            onClick={fetchData}
            disabled={loading || syncing}
            className="h-12 w-12 sm:w-14 rounded-2xl p-0 hover:bg-primary/5 transition-all shrink-0"
          >
            <RefreshCw
              className={cn(
                "w-5 h-5 text-muted-foreground",
                (loading || syncing) && "animate-spin text-primary",
              )}
            />
          </Button>
          <Button
            onClick={handleSync}
            disabled={syncing || loading}
            className="flex-1 md:flex-none h-12 px-5 sm:px-8 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-3 shadow-lg shadow-primary/20 border-0 transition-all active:scale-95"
          >
            {syncing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CloudDownload className="w-4 h-4" />
            )}
            <span className="whitespace-nowrap">Sync Registry</span>
          </Button>
        </div>
      </div>

      {/* Neural Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 sm:gap-8">
        <MetricCard
          loading={loading}
          title="Neural Datasets"
          value={stats.total}
          subtext="Total Transcripts Proc."
          icon={Zap}
          trend={12}
          color="primary"
        />
        <MetricCard
          loading={loading}
          title="Conversion Rate"
          value={
            stats.total
              ? `${Math.round((stats.enrollments / stats.total) * 100)}%`
              : "0%"
          }
          subtext="Enrollment Potential"
          icon={Target}
          trend={8}
          color="accent"
        />
        <MetricCard
          loading={loading}
          title="Active Personnel"
          value={stats.counselors}
          subtext="Assigned Counselors"
          icon={Users}
          trend={2}
          color="emerald"
        />
        <MetricCard
          loading={loading}
          title="Analysis Precision"
          value={`${stats.accuracy}%`}
          subtext="Gemini 1.5 Protocol"
          icon={ShieldCheck}
          trend={1}
          color="primary"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 sm:gap-10">
        {/* Tone Frequency Card */}
        <div className="bg-card border border-border p-6 sm:p-10 rounded-[2.5rem] sm:rounded-[3rem] shadow-xl overflow-hidden group relative min-h-[400px] flex flex-col">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-primary/5 rounded-full blur-[100px] pointer-events-none group-hover:bg-primary/10 transition-colors duration-700" />
          
          <div className="flex justify-between items-center mb-8 sm:mb-12 relative z-10">
            <div className="flex flex-col">
              <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight uppercase">
                Tone Analysis
              </h2>
              <p className="text-[10px] font-bold text-muted-foreground opacity-60 uppercase tracking-widest mt-1">
                Sentiment Vector Mapping
              </p>
            </div>
            <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-2xl bg-primary/5 border border-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
              <Activity className={cn("w-5 h-5 sm:w-6 sm:h-6", (loading || syncing) && "animate-pulse")} />
            </div>
          </div>

          <div className={cn("h-[300px] w-full relative z-10 transition-all duration-300 flex flex-col justify-center", loading ? "opacity-0" : "opacity-100")}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.sentiment}
                layout="vertical"
                margin={{ left: 10, right: 20 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="currentColor"
                  className="opacity-5"
                />
                <XAxis type="number" hide />
                <YAxis
                  dataKey="name"
                  type="category"
                  stroke="currentColor"
                  className="text-muted-foreground/60"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  width={80}
                  fontWeight="bold"
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: "currentColor", opacity: 0.05 }}
                />
                <Bar dataKey="value" radius={[0, 12, 12, 0]} barSize={32}>
                  {stats.sentiment.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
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
          
          {loading && (
             <div className="absolute inset-0 top-[100px] bottom-10 left-0 right-0 flex flex-col gap-5 justify-center px-10 z-10 p-2">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="flex items-center gap-6">
                    <div className="w-14 h-3 bg-muted/60 animate-pulse rounded" />
                    <div className="h-5 bg-muted/30 animate-pulse rounded-lg" style={{ width: `${85 - (i * 10)}%`, maxWidth: '75%' }} />
                  </div>
                ))}
             </div>
          )}
        </div>

        {/* Intent Mapping Card */}
        <div className="bg-card border border-border p-6 sm:p-10 rounded-[2.5rem] sm:rounded-[3rem] shadow-xl overflow-hidden group relative min-h-[400px] flex flex-col">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-500/5 rounded-full blur-[100px] pointer-events-none group-hover:bg-purple-500/10 transition-colors duration-700" />

          <div className="flex justify-between items-center mb-8 sm:mb-12 relative z-10">
            <div className="flex flex-col">
              <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight uppercase">
                Intent Clusters
              </h2>
              <p className="text-[10px] font-bold text-muted-foreground opacity-60 uppercase tracking-widest mt-1">
                Classification Flow
              </p>
            </div>
            <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-2xl bg-purple-500/5 border border-purple-500/10 flex items-center justify-center text-purple-500 group-hover:scale-110 transition-transform">
              <BarChart3 className={cn("w-5 h-5 sm:w-6 sm:h-6", (loading || syncing) && "animate-pulse")} />
            </div>
          </div>

          <div className={cn("h-[300px] w-full flex flex-col items-center justify-center relative z-10 transition-all duration-300", loading ? "opacity-0" : "opacity-100")}>
            <div className="w-full h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.intent}
                    cx="50%"
                    cy="50%"
                    innerRadius="65%"
                    outerRadius="85%"
                    paddingAngle={10}
                    dataKey="value"
                    stroke="none"
                  >
                    {stats.intent.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={`hsl(${260 + (index * 45)}, 75%, 60%)`}
                        className="hover:opacity-80 transition-opacity cursor-pointer"
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-col items-center justify-center absolute pointer-events-none">
              <span className="text-3xl sm:text-4xl font-black text-foreground leading-none tabular-nums tracking-tighter">
                {stats.total}
              </span>
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.25em] opacity-50 mt-1 sm:mt-2">
                NODES
              </span>
            </div>
          </div>
          
          {loading && (
             <div className="absolute inset-0 top-[100px] bottom-10 left-0 right-0 flex items-center justify-center z-10">
                <div className="w-36 h-36 rounded-full border-[12px] border-muted/40 animate-pulse relative">
                   <div className="absolute inset-5 rounded-full border-[6px] border-muted/20" />
                </div>
             </div>
          )}
        </div>
      </div>
    </div>
  );

  return <Layout childrenBySection={sections} title="Analytics Command Center" subtitle="Real-time performance audit engine" />;
};

export default DashboardPage;
