import React from "react";
import Layout from "../components/Layout";
import {
  CloudDownload as CloudSyncIcon,
  RefreshCw,
  History,
  CheckCircle,
  AlertTriangle,
  HardDrive,
  Clock,
  ArrowRight,
} from "lucide-react";
import { cn, Button } from "../components/ui";
import { transcribeService } from "../utils/api";
import { Loader2 } from "lucide-react";

const SyncPage = () => {
  const [isSyncing, setIsSyncing] = React.useState(false);

  const handleSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      await transcribeService.syncDrive();
      // Use a more subtle notification style or keeping alert for now as per system
      alert("Manual ingestion protocol successfully broadcast.");
    } catch (err) {
      alert("Sync connection dropped. Check Google API heartbeat.");
    } finally {
      setIsSyncing(false);
    }
  };

  const content = (
    <div className="flex flex-col relative h-full overflow-hidden w-full">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-cyan-500 to-blue-600 dark:from-cyan-400 dark:to-indigo-500 text-transparent bg-clip-text tracking-tight animate-fade-in">
            Drive Synchronization
          </h1>
          <p className="text-muted-foreground mt-1 font-light text-sm sm:text-base animate-fade-in" style={{ animationDelay: '100ms' }}>
            Manage background file ingestion from Google Drive
          </p>
        </div>
        {!isSyncing && (
           <div className="px-3 py-1 bg-emerald-500/10 rounded-full text-[10px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 animate-fade-in tracking-widest uppercase">
            System Online
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_1.5fr] gap-6 flex-1 min-h-0 animate-fade-in" style={{ animationDelay: '200ms' }}>
        {/* Sync Control Card */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm flex flex-col p-6 sm:p-8 shrink-0">
          <div className="flex flex-col items-center gap-6 py-6">
            <div className={cn(
              "h-20 w-20 rounded-2xl flex items-center justify-center transition-all duration-500 border",
              isSyncing 
                ? "bg-cyan-500/20 border-cyan-500/30 text-cyan-500 shadow-[0_0_20px_rgba(6,182,212,0.2)]" 
                : "bg-muted border-border text-muted-foreground"
            )}>
              {isSyncing ? (
                <RefreshCw className="w-10 h-10 animate-spin" />
              ) : (
                <HardDrive className="w-10 h-10" />
              )}
            </div>
            
            <div className="text-center space-y-2">
              <h3 className="text-xl font-bold text-foreground tracking-tight">
                Nexus Connection
              </h3>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted text-[11px] font-mono font-bold text-muted-foreground border border-border uppercase tracking-widest">
                DRIVE-MOUNT: /RECORDINGS/CALL-LOGS/2026
              </div>
            </div>
          </div>

          <div className="mt-auto space-y-4 pt-6 border-t border-border">
            <button
              onClick={handleSync}
              disabled={isSyncing}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white px-6 py-3.5 rounded-xl shadow-lg shadow-cyan-900/20 font-bold transition-all border border-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed group text-xs uppercase tracking-[0.2em]"
            >
              {isSyncing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>SYNCHRONIZING...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
                  <span>SYNC REGISTRY</span>
                </>
              )}
            </button>
            
            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-2">
                <div className={cn("w-2 h-2 rounded-full", isSyncing ? "bg-cyan-500 animate-pulse" : "bg-emerald-500")}></div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">
                  {isSyncing ? "Establishing Handshake" : "Next Cycle in 42m"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sync Logs Card */}
        <div className="bg-card rounded-2xl border border-border shadow-sm flex flex-col flex-1 min-h-0">
          <div className="p-6 border-b border-border flex items-center justify-between bg-muted/20 shrink-0">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
                <History className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              </div>
              <h2 className="text-lg font-bold text-foreground uppercase tracking-tight">Recent Activity Logs</h2>
            </div>
            <button className="text-[10px] font-bold text-muted-foreground hover:text-foreground transition-colors uppercase tracking-widest px-3 py-1.5 rounded-md hover:bg-muted border border-transparent hover:border-border">
              Clear History
            </button>
          </div>
          
          <div className="overflow-y-auto custom-scrollbar flex-1 p-6 space-y-3">
            {[
              { id: 1, title: "Batch Ingestion Complete", time: "2m ago", status: "success", count: "14 files" },
              { id: 2, title: "Drive Polling Initiated", time: "15m ago", status: "success", count: "0 new" },
              { id: 3, title: "Connection Timeout", time: "1h ago", status: "warning", count: "Retried" },
              { id: 4, title: "Batch Ingestion Complete", time: "4h ago", status: "success", count: "3 files" },
              { id: 5, title: "Deep Cache Rebuild", time: "6h ago", status: "success", count: "102 nodes" },
            ].map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-border hover:border-cyan-500/30 hover:bg-cyan-500/5 transition-all group cursor-default"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={cn(
                      "h-10 w-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110",
                      log.status === "success"
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                        : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
                    )}
                  >
                    {log.status === "success" ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5" />
                    )}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-foreground group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                      {log.title}
                    </span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                        {log.count}
                      </span>
                      <span className="w-1 h-1 rounded-full bg-border"></span>
                      <span className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest">
                        {log.time}
                      </span>
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return <Layout childrenBySection={content} title="Drive Sync Console" subtitle="Operational data ingestion protocols" />;
};

export default SyncPage;
