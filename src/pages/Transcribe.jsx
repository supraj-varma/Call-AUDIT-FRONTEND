import React, { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { 
  Plus, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  Mic, 
  Languages as Language, 
  User,
  UserPlus,
  Users,
  Calendar, 
  FileText,
  Clock,
  Settings,
  X,
  FileDigit,
  RefreshCw,
  Zap,
  Globe2,
  Sparkles,
  UploadCloud,
  CloudDownload as CloudSyncIcon,
} from "lucide-react";
import { cn, Button, Input } from "../components/ui";
import { transcribeService } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { useTranscribe } from "../context/TranscribeContext";

const TranscribePage = () => {
  const { isAdmin } = useAuth();
  const { 
    activeJob, 
    activeJobs,
    isProcessing: manualProcessing, 
    progress, 
    results, 
    status, 
    startJob, 
    clearJob 
  } = useTranscribe();

  const isSystemProcessing = manualProcessing || activeJobs.length > 0;

  const [formData, setFormData] = useState({
    language: "English",
    date: new Date().toISOString().split("T")[0],
    counselor: "",
    customer: "",
  });

  const [file, setFile] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState(null);
  const [outputLang, setOutputLang] = useState('english');
  const [srtData, setSrtData] = useState("");
  const fileInputRef = React.useRef(null);

  // Synchronize results from global context to local display
  useEffect(() => {
    if (results) {
      setSrtData(results[outputLang] || results['english']);
    } else {
      setSrtData("");
    }
  }, [results, outputLang]);

  const handleTranscribe = async () => {
    if (!file || manualProcessing) return;
    try {
      const data = new FormData();
      data.append('file', file);
      data.append('source_language', formData.language);
      data.append('date', formData.date);
      data.append('counselor_name', formData.counselor);
      data.append('customer_name', formData.customer);

      const response = await transcribeService.transcribe(data);
      startJob(response.data.job_id, { file: file.name, ...formData });
    } catch (err) {
      setSyncStatus({
        type: 'error',
        message: 'Neural synthesis pulse failed to initialize. Resource rejected.'
      });
    }
  };

  const handleSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      const { data } = await transcribeService.syncDrive();
      setSyncStatus({
        type: 'success',
        message: data.message || 'Manual ingestion protocol successfully broadcast.'
      });
    } catch (err) {
      setSyncStatus({
        type: 'error',
        message: 'Sync connection dropped. Check Google API heartbeat.'
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const content = (
    <div className="flex flex-col relative h-full overflow-hidden w-full">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0 mb-6 font-primary">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-purple-600 to-violet-500 dark:from-purple-400 dark:to-violet-400 text-transparent bg-clip-text tracking-tight animate-fade-in">
            Transcription Command Center
          </h1>
          <p className="text-muted-foreground mt-1 font-light text-sm sm:text-base animate-fade-in">
            Synthesize RAW audio resources into actionable intelligence
          </p>
        </div>
      </header>

      <div className="flex flex-col xl:grid xl:grid-cols-[1fr_1.2fr] gap-8 flex-1 min-h-0 animate-fade-in" style={{ animationDelay: '100ms' }}>
        {/* Left Column: Workspace Form */}
        <div className="flex flex-col gap-6 relative h-[750px]">
          <div className="bg-card rounded-3xl border border-border overflow-hidden shadow-sm flex flex-col p-6 sm:p-8 space-y-8 relative group/card h-full">
            {/* Background Blobs for Card Depth */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-purple-500/10 rounded-full blur-[80px] pointer-events-none group-hover/card:bg-purple-500/15 transition-colors duration-700" />
            <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 bg-violet-500/5 rounded-full blur-[60px] pointer-events-none" />

            <div className="space-y-6 relative z-10">
              {/* Language Selection */}
              <div className="space-y-4">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-1 flex items-center gap-2">
                  <Globe2 className="w-3 h-3 text-cyan-500" />
                  Source Protocol
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {["English", "Telugu", "Odia"].map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setFormData({ ...formData, language: lang })}
                      className={cn(
                        "py-3 rounded-xl text-xs font-bold transition-all border",
                        formData.language === lang
                          ? "bg-purple-500/10 border-purple-500/50 text-purple-600 dark:text-purple-400 shadow-lg shadow-purple-500/10"
                          : "bg-muted/30 border-transparent text-muted-foreground hover:border-purple-500/20"
                      )}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              {/* Identity Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-1 flex items-center gap-2">
                    <UserPlus className="w-3 h-3 text-indigo-500" />
                    Personnel
                  </label>
                  <input
                    placeholder="Counselor Name"
                    value={formData.counselor}
                    onChange={(e) => setFormData({ ...formData, counselor: e.target.value })}
                    className="w-full h-11 px-4 bg-muted/30 border border-border rounded-xl text-sm transition-all focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-foreground"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-1 flex items-center gap-2">
                    <Users className="w-3 h-3 text-purple-500" />
                    Customer
                  </label>
                  <input
                    placeholder="Client Identity"
                    value={formData.customer}
                    onChange={(e) => setFormData({ ...formData, customer: e.target.value })}
                    className="w-full h-11 px-4 bg-muted/30 border border-border rounded-xl text-sm transition-all focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-foreground"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-1 flex items-center gap-2">
                  <Calendar className="w-3 h-3 text-pink-500" />
                  Registry Date
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full h-11 px-4 bg-muted/30 border border-border rounded-xl text-sm transition-all focus:outline-none focus:ring-2 focus:ring-cyan-500/50 text-foreground"
                />
              </div>

              {/* Upload Zone */}
              <div className="space-y-4">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-1 flex items-center gap-2">
                  <Zap className="w-3 h-3 text-amber-500" />
                  Resource Deployment
                </label>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="audio/*"
                  onChange={(e) => setFile(e.target.files[0])}
                />
                <div
                  onClick={() => fileInputRef.current.click()}
                  className={cn(
                    "group cursor-pointer flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-3xl transition-all duration-300",
                    file
                      ? "border-emerald-500/50 bg-emerald-500/5 shadow-inner"
                      : "border-border bg-muted/20 hover:bg-purple-500/5 hover:border-purple-500/50"
                  )}
                >
                  <div className={cn(
                    "h-16 w-16 mb-4 rounded-2xl flex items-center justify-center transition-all duration-300",
                    file ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20" : "bg-muted text-muted-foreground group-hover:text-purple-500"
                  )}>
                    {file ? <CheckCircle2 className="w-8 h-8 animate-bounce" /> : <UploadCloud className="w-8 h-8 group-hover:scale-110 transition-transform" />}
                  </div>
                  <h4 className="text-sm font-bold text-foreground transition-colors group-hover:text-purple-600 dark:group-hover:text-purple-400">
                    {file ? file.name : "Deploy Audio Resource"}
                  </h4>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-2 opacity-60">
                    {file ? `${(file.size / (1024 * 1024)).toFixed(2)} MB • Ready` : "Supports MP3, WAV, M4A • Max 250MB"}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 pt-4 relative z-10 flex-1 flex flex-col justify-end">
              <button
                onClick={handleTranscribe}
                disabled={!file || manualProcessing}
                className={cn(
                  "w-full flex items-center justify-center gap-4 px-6 py-4 rounded-2xl shadow-xl font-bold transition-all duration-500 disabled:opacity-30 group relative overflow-hidden uppercase tracking-widest text-sm",
                  manualProcessing
                    ? "bg-card border border-primary/20 text-primary shadow-primary/5 cursor-wait"
                    : "bg-accent/80 hover:bg-accent text-white shadow-accent/40 hover:shadow-accent/60 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                )}
              >
                {manualProcessing ? (
                  <>
                    <div className="relative h-7 w-7">
                      <svg className="h-full w-full rotate-[-90deg]">
                        <circle cx="14" cy="14" r="11" fill="none" stroke="currentColor" strokeWidth="3" className="opacity-10" />
                        <circle
                          cx="14" cy="14" r="11" fill="none" stroke="currentColor" strokeWidth="3"
                          strokeDasharray={70}
                          strokeDashoffset={70 - (70 * progress) / 100}
                          className="transition-all duration-300 ease-out"
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-[8px] font-black">{progress}%</span>
                    </div>
                    <span>Processing Stream</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                    <span>Start Deep Transcription</span>
                  </>
                )}
              </button>

              <button
                onClick={handleSync}
                disabled={isSyncing}
                className="w-full flex items-center justify-center gap-2 bg-muted/50 hover:bg-muted text-foreground px-6 py-3 rounded-xl border border-border font-bold text-xs transition-all uppercase tracking-widest group"
              >
                {isSyncing ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" />
                )}
                <span>Sync Drive Registry</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Monitor & Analysis */}
        <div className="flex flex-col gap-6 relative xl:max-w-4xl w-full h-[750px] overflow-hidden">
          <div className="bg-card rounded-[2.5rem] border border-border shadow-sm flex flex-col flex-1 h-full overflow-hidden relative group/monitor">
            {/* Background Blobs for Monitor Depth */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-500/5 rounded-full blur-[100px] pointer-events-none group-hover/monitor:bg-purple-500/10 transition-colors duration-700" />

            {/* Monitor Header */}
            <div className="p-6 border-b border-border flex items-center justify-between bg-muted/10 shrink-0">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5 px-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/40" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500/40" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/40" />
                </div>
                <div className="h-px w-8 bg-border" />
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em]">Monitor Output</span>
              </div>
              <div className="flex items-center gap-2">
                <div className={cn("w-1.5 h-1.5 rounded-full", isSystemProcessing ? "bg-amber-500 animate-pulse" : "bg-emerald-500")} />
                <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{isSystemProcessing ? "Processing" : "Idle"}</span>
              </div>
            </div>

            {/* Transcription Stream Viewer */}
            <div className="flex-1 flex flex-col p-6 space-y-6 overflow-hidden">
                <div className="flex items-center justify-between border-b border-border pb-4 shrink-0">
                  <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] flex items-center gap-2">
                    <FileText className="w-4 h-4" /> Live Transcript Stream
                  </h4>
                  {results && (
                    <div className="flex gap-1.5 bg-muted p-1 rounded-xl border border-border">
                      {[
                        { id: 'english', label: 'ENGLISH' },
                        { id: 'telugu', label: 'TELUGU' },
                        { id: 'odia', label: 'ODIA' }
                      ].map(l => (
                        <button
                          key={l.id}
                          onClick={() => {
                            setOutputLang(l.id);
                            const flow = l.id === 'telugu' ? (results['telugu'] || results['source']) : results[l.id];
                            setSrtData(flow || "No stream data.");
                          }}
                          className={cn(
                            "px-4 py-1.5 rounded-lg text-[9px] font-black tracking-widest transition-all",
                            outputLang === l.id ? "bg-card text-foreground shadow-sm ring-1 ring-border" : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar font-mono text-[13px] text-foreground leading-relaxed break-words whitespace-pre-wrap pr-2">
                  {!srtData && !manualProcessing && (
                    <div className="h-full flex flex-col items-center justify-center py-20 opacity-20 gap-6 text-muted-foreground">
                      <CloudSyncIcon className="w-16 h-16 animate-pulse" />
                      <span className="text-[10px] font-black tracking-[0.5em] uppercase italic">Awaiting Resource Broadcast</span>
                    </div>
                  )}
                  {manualProcessing && (
                    <div className="h-full flex flex-col items-center justify-center py-20 gap-6">
                      <div className="relative h-20 w-20">
                        <svg className="h-full w-full rotate-[-90deg]">
                          <circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" strokeWidth="6" className="opacity-10 text-primary" />
                          <circle
                            cx="40" cy="40" r="36" fill="none" stroke="currentColor" strokeWidth="6"
                            strokeDasharray={226}
                            strokeDashoffset={226 - (226 * progress) / 100}
                            className="text-primary transition-all duration-500 ease-out"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-xl font-black text-primary">{progress}%</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-center gap-1.5">
                        <span className="text-[10px] font-black tracking-[0.3em] uppercase text-primary animate-pulse">Neural Synthesis Active</span>
                        <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest opacity-60 italic">Processing high-density audio packets</span>
                      </div>
                    </div>
                  )}
                  {srtData}
                </div>
            </div>

            {/* Monitor Footer */}
            <div className="p-4 bg-muted/20 border-t border-border flex items-center justify-between opacity-50 select-none">
              <span className="text-[8px] font-bold text-muted-foreground tracking-widest uppercase">System: Stable</span>
              <span className="text-[8px] font-bold text-muted-foreground tracking-widest uppercase italic">Gemini-Pro-Vision-Ingest-1.5</span>
            </div>
          </div>
        </div>
      </div>

      {/* SYNC STATUS MODAL */}
      {syncStatus && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-background/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-card border border-border w-full max-w-sm rounded-[2rem] shadow-2xl flex flex-col items-center text-center gap-6 p-10 animate-in zoom-in-95 duration-300">
            <div className={cn(
              "h-20 w-20 rounded-3xl flex items-center justify-center transition-all",
              syncStatus.type === 'success' ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"
            )}>
              {syncStatus.type === 'success' ? <CheckCircle2 className="w-10 h-10" /> : <AlertCircle className="w-10 h-10" />}
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-foreground">Drive Sync Registry</h2>
              <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                {syncStatus.message}
              </p>
            </div>
            <button
              onClick={() => setSyncStatus(null)}
              className="w-full h-12 rounded-xl bg-muted/50 hover:bg-muted text-foreground font-bold text-sm transition-all border border-border"
            >
              Continue Operations
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return <Layout childrenBySection={content} title="Resource Ingestion" />;
};

export default TranscribePage;
