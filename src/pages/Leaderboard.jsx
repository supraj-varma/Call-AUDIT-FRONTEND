import React, { useState, useEffect, useMemo } from "react";
import Layout from "../components/Layout";
import { transcribeService, authService, auditService } from "../utils/api";
import {
  Trophy,
  Medal,
  Award,
  TrendingUp,
  Star,
  Activity,
  Users,
  ShieldCheck,
  Target
} from "lucide-react";
import { cn } from "../components/ui";

const Leaderboard = () => {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState([]);
  const [users, setUsers] = useState([]);
  const [auditHistory, setAuditHistory] = useState([]);
  const [activeTab, setActiveTab] = useState("counselors");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [recordsRes, usersRes, historyRes] = await Promise.all([
          transcribeService.getRecords(),
          authService.getUsers(),
          auditService.getHistory().catch(() => ({ data: [] }))
        ]);
        setRecords(Array.isArray(recordsRes.data) ? recordsRes.data : recordsRes.data.records || []);
        setAuditHistory(Array.isArray(historyRes.data) ? historyRes.data : []);
        
        const admins = (usersRes.data.admins || []).map(u => ({ ...u, role: "Admin" }));
        const members = (usersRes.data.members || []).map(u => {
          const isAuditor = u.name && u.name.includes("[AUDITOR]");
          return {
            ...u,
            name: isAuditor ? u.name.replace(" [AUDITOR]", "") : u.name,
            role: isAuditor ? "Auditor" : "User",
            email: u.email
          };
        });
        setUsers([...admins, ...members]);
      } catch (err) {
        console.error("Failed to load leaderboard data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const counselorStats = useMemo(() => {
    const statsMap = {};
    
    // Initialize counselors from users list
    users.filter(u => u.role === "User").forEach(u => {
      statsMap[u.name] = { name: u.name, totalCalls: 0, enrolled: 0, positiveSentiment: 0 };
    });

    records.forEach(r => {
      if (r.counselor_name && r.counselor_name !== "Unknown" && !r.counselor_name.includes("Drive-")) {
        if (!statsMap[r.counselor_name]) {
            statsMap[r.counselor_name] = { name: r.counselor_name, totalCalls: 0, enrolled: 0, positiveSentiment: 0 };
        }
        statsMap[r.counselor_name].totalCalls++;
        if (r.willing_to_join === "Ready to Enroll" || r.willing_to_join === "Yes") {
          statsMap[r.counselor_name].enrolled++;
        }
        if (r.sentiment === "Positive") {
          statsMap[r.counselor_name].positiveSentiment++;
        }
      }
    });

    const calculated = Object.values(statsMap).map(s => ({
      ...s,
      conversionRate: s.totalCalls > 0 ? (s.enrolled / s.totalCalls) * 100 : 0,
      sentimentScore: s.totalCalls > 0 ? (s.positiveSentiment / s.totalCalls) * 100 : 0,
      overallScore: s.totalCalls > 0 ? ((s.enrolled / s.totalCalls) * 60) + ((s.positiveSentiment / s.totalCalls) * 40) : 0
    }));

    return calculated.sort((a, b) => b.overallScore - a.overallScore);
  }, [records, users]);

  // Real Audit Stats from backend API
  const auditStats = useMemo(() => {
     const stats = {};
     users.filter(u => u.role === "Auditor").forEach(u => {
        stats[u.email] = { name: u.name, auditsCompleted: 0, totalScore: 0, agreementRate: 100 }; // Agreement default to 100 for now
     });

     auditHistory.forEach(audit => {
         // Create generic auditor if not in users list but audited
         if (!stats[audit.auditor_email]) {
             stats[audit.auditor_email] = { name: audit.auditor_name || "Unknown", auditsCompleted: 0, totalScore: 0, agreementRate: 100 };
         }
         stats[audit.auditor_email].auditsCompleted++;
         stats[audit.auditor_email].totalScore += audit.score;
     });

     return Object.values(stats)
        .map(s => ({
            ...s,
            avgScore: s.auditsCompleted > 0 ? (s.totalScore / s.auditsCompleted / 10) * 10 : 0 // Scale 0-10
        }))
        .filter(s => s.auditsCompleted > 0 || users.some(u => u.name === s.name))
        .sort((a, b) => b.auditsCompleted - a.auditsCompleted);
  }, [users, auditHistory]);

  const sections = (
    <div className="flex flex-col gap-10 pb-20 animate-fade-in w-full max-w-7xl mx-auto">
      {/* Header */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0">
        <div>
          <h1 className="text-3xl font-black bg-gradient-to-r from-amber-500 to-orange-600 dark:from-amber-400 dark:to-orange-500 text-transparent bg-clip-text tracking-tight uppercase">
            Team Leaderboards
          </h1>
          <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-[0.2em] mt-1">
            Performance & Quality Assurance Rankings
          </p>
        </div>
        <div className="flex items-center gap-2 bg-muted/30 border border-border px-4 py-2 rounded-xl">
           <Target className="w-4 h-4 text-cyan-500" />
           <span className="text-xs font-bold uppercase tracking-widest text-foreground">Global Rank Mode</span>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="flex bg-muted/40 p-1.5 rounded-2xl w-fit border border-border mx-auto sm:mx-0">
         <button 
           onClick={() => setActiveTab("counselors")}
           className={cn(
             "flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all",
             activeTab === "counselors" 
               ? "bg-amber-500 text-white shadow-lg shadow-amber-500/20" 
               : "text-muted-foreground hover:text-foreground hover:bg-muted"
           )}
         >
           <Trophy className="w-4 h-4" />
           Counselors
         </button>
         <button 
           onClick={() => setActiveTab("auditors")}
           className={cn(
             "flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all",
             activeTab === "auditors" 
               ? "bg-purple-500 text-white shadow-lg shadow-purple-500/20" 
               : "text-muted-foreground hover:text-foreground hover:bg-muted"
           )}
         >
           <ShieldCheck className="w-4 h-4" />
           Audit Team
         </button>
      </div>

      {/* Counselor Leaderboard (Tab Content) */}
      <div className={cn("transition-all duration-500", activeTab === "counselors" ? "block animate-fade-in" : "hidden")}>
         <div className="bg-card/60 backdrop-blur-xl border border-border rounded-[2.5rem] shadow-xl overflow-hidden relative group">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-amber-500/5 rounded-full blur-[100px] pointer-events-none group-hover:bg-amber-500/10 transition-colors duration-700" />
        
        <div className="p-8 border-b border-border bg-muted/20 relative z-10 flex items-center justify-between">
           <div className="flex items-center gap-4">
               <div className="h-12 w-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20 shadow-lg shadow-amber-500/5">
                  <Trophy className="w-6 h-6" />
               </div>
               <div>
                  <h2 className="text-xl font-black text-foreground uppercase tracking-tight">Top Counselors</h2>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Ranked by Conversion & Sentiment</p>
               </div>
           </div>
        </div>

        <div className="p-0 overflow-x-auto relative z-10 custom-scrollbar">
           {loading ? (
             <div className="h-40 flex items-center justify-center">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest animate-pulse">Calculating Ranks...</span>
             </div>
           ) : counselorStats.length === 0 ? (
             <div className="h-40 flex items-center justify-center opacity-50 flex-col gap-2">
                <Users className="w-8 h-8 text-muted-foreground" />
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">No Counselors Found</span>
             </div>
           ) : (
             <table className="w-full text-left min-w-[700px]">
                <thead className="bg-muted/30 text-[10px] uppercase font-black text-muted-foreground tracking-wider">
                   <tr>
                      <th className="px-8 py-4 w-20 text-center">Rank</th>
                      <th className="px-8 py-4">Counselor</th>
                      <th className="px-8 py-4 text-center">Total Calls</th>
                      <th className="px-8 py-4 text-center">Conversion</th>
                      <th className="px-8 py-4 text-center">Sentiment Score</th>
                      <th className="px-8 py-4 text-right">Overall Rating</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-border">
                   {counselorStats.map((stat, i) => (
                      <tr key={stat.name} className="hover:bg-muted/20 transition-colors group/row">
                         <td className="px-8 py-6 text-center">
                            {i === 0 ? <Medal className="w-6 h-6 text-yellow-500 mx-auto" /> :
                             i === 1 ? <Medal className="w-6 h-6 text-slate-400 mx-auto" /> :
                             i === 2 ? <Medal className="w-6 h-6 text-amber-700 dark:text-amber-600 mx-auto" /> :
                             <span className="text-lg font-black text-muted-foreground/50">{i + 1}</span>}
                         </td>
                         <td className="px-8 py-6">
                            <span className="font-bold text-foreground text-sm uppercase tracking-wide group-hover/row:text-amber-500 transition-colors">{stat.name}</span>
                         </td>
                         <td className="px-8 py-6 text-center tabular-nums text-sm font-medium">{stat.totalCalls}</td>
                         <td className="px-8 py-6 text-center">
                             <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 rounded-full text-[10px] font-black tabular-nums">
                                <TrendingUp className="w-3 h-3" />
                                {stat.conversionRate.toFixed(1)}%
                             </div>
                         </td>
                         <td className="px-8 py-6 text-center">
                              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 rounded-full text-[10px] font-black tabular-nums">
                                <Activity className="w-3 h-3" />
                                {stat.sentimentScore.toFixed(1)}%
                              </div>
                         </td>
                         <td className="px-8 py-6 text-right">
                              <span className="text-lg font-black tabular-nums text-foreground">{stat.overallScore.toFixed(1)}</span>
                              <span className="text-[10px] font-bold text-muted-foreground uppercase opacity-60 ml-1">Pts</span>
                         </td>
                      </tr>
                   ))}
                </tbody>
             </table>
           )}
         </div>
         </div>
      </div>

      {/* Audit Team Leaderboard (Tab Content) */}
      <div className={cn("transition-all duration-500", activeTab === "auditors" ? "block animate-fade-in" : "hidden")}>
         <div className="bg-card/60 backdrop-blur-xl border border-border rounded-[2.5rem] shadow-xl overflow-hidden relative group mt-4">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-purple-500/5 rounded-full blur-[100px] pointer-events-none group-hover:bg-purple-500/10 transition-colors duration-700" />
        
        <div className="p-8 border-b border-border bg-muted/20 relative z-10 flex items-center justify-between">
           <div className="flex items-center gap-4">
               <div className="h-12 w-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500 border border-purple-500/20 shadow-lg shadow-purple-500/5">
                  <ShieldCheck className="w-6 h-6" />
               </div>
               <div>
                  <h2 className="text-xl font-black text-foreground uppercase tracking-tight">Audit Team Quality Board</h2>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Ranked by Productivity & Accuracy</p>
               </div>
           </div>
        </div>

        <div className="p-0 overflow-x-auto relative z-10 custom-scrollbar">
           {loading ? (
             <div className="h-40 flex items-center justify-center">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest animate-pulse">Calculating Ranks...</span>
             </div>
           ) : auditStats.length === 0 ? (
             <div className="h-40 flex items-center justify-center opacity-50 flex-col gap-2">
                <ShieldCheck className="w-8 h-8 text-muted-foreground" />
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">No Auditors Found</span>
             </div>
           ) : (
             <table className="w-full text-left min-w-[700px]">
                <thead className="bg-muted/30 text-[10px] uppercase font-black text-muted-foreground tracking-wider">
                   <tr>
                      <th className="px-8 py-4 w-20 text-center">Rank</th>
                      <th className="px-8 py-4">Auditor</th>
                      <th className="px-8 py-4 text-center">Audits Completed</th>
                      <th className="px-8 py-4 text-center">Agreement Score</th>
                      <th className="px-8 py-4 text-right">Quality Rating</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-border">
                   {auditStats.map((stat, i) => (
                      <tr key={stat.name} className="hover:bg-muted/20 transition-colors group/row">
                         <td className="px-8 py-6 text-center">
                             <span className="text-lg font-black text-purple-500/50">#{i + 1}</span>
                         </td>
                         <td className="px-8 py-6">
                            <span className="font-bold text-foreground text-sm uppercase tracking-wide group-hover/row:text-purple-500 transition-colors">{stat.name}</span>
                         </td>
                         <td className="px-8 py-6 text-center tabular-nums text-sm font-medium">{stat.auditsCompleted}</td>
                         <td className="px-8 py-6 text-center">
                             <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 rounded-full text-[10px] font-black tabular-nums">
                                {stat.agreementRate.toFixed(1)}% Match
                             </div>
                         </td>
                         <td className="px-8 py-6 text-right">
                              <span className="text-lg font-black tabular-nums text-foreground">{stat.avgScore.toFixed(1)}</span>
                              <Star className="w-4 h-4 text-yellow-500 inline-block ml-1 -translate-y-0.5" fill="currentColor" />
                         </td>
                      </tr>
                   ))}
                </tbody>
             </table>
           )}
         </div>
         </div>
      </div>
    </div>
  );

  return <Layout childrenBySection={sections} title="Leaderboard" />;
};

export default Leaderboard;
