import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Key, Eye, EyeOff, Loader2, ArrowRight } from "lucide-react";
import { authService } from "../utils/api";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const { data } = await authService.checkSetup();
        if (data.needs_setup) navigate("/setup");
      } catch (err) {
        console.error("Setup check failed:", err);
      }
    };
    checkStatus();
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const userData = await login(email, password);
      // Redirection logic based on role
      navigate("/dashboard");
    } catch (err) {
      // AuthContext.jsx throws strings, so no complex parsing needed here!
      const message = typeof err === "string" 
        ? err 
        : (err.message || "Invalid credentials. System access denied.");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-background text-foreground overflow-hidden font-sans transition-colors duration-300">
      {/* Left Column - Branding (Desktop only) with Background Gradient */}
      <div className="hidden lg:flex w-1/2 relative flex-col items-center justify-center p-12 overflow-hidden border-r border-slate-200 bg-gradient-to-br from-slate-50 via-blue-50/50 to-purple-50/40">
        <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] rounded-full blur-[150px] animate-pulse-slow bg-purple-400/10"></div>
        <div className="absolute bottom-[-20%] right-[-20%] w-[80%] h-[80%] rounded-full blur-[150px] animate-pulse-slow delay-700 bg-cyan-400/10"></div>
        
        <div className="relative z-10 text-center animate-fade-in px-8">
          <div className="relative inline-block mb-10 group cursor-default">
            <div className="absolute inset-0 blur-2xl rounded-full opacity-60 group-hover:opacity-85 transition-opacity duration-700 bg-cyan-500/30"></div>
            <img src="/codegnan-logo.png" alt="Cyber Trunk" className="w-96 h-auto relative z-10 drop-shadow-[0_0_20px_rgba(34,197,94,0.15)]" />
          </div>
          <h1 className="text-4xl font-black mb-6 tracking-tight uppercase">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-slate-800 to-slate-600">
              Linguistic Intelligence
            </span>
          </h1>
          <p className="text-sm font-bold max-w-sm mx-auto leading-relaxed text-slate-500 uppercase tracking-widest opacity-80">
            Advanced trilingual neural engine for English, Telugu, and Odia subtitle synthesis and audit protocol.
          </p>
          
          <div className="mt-12 flex justify-center gap-4">
            <div className="h-1.5 w-24 rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400 opacity-60"></div>
            <div className="h-1.5 w-6 rounded-full bg-purple-500/60 shadow-lg shadow-purple-500/20"></div>
          </div>
        </div>

        <div className="absolute bottom-10 text-[10px] font-black text-slate-400 tracking-[0.4em] uppercase">
          SYSTEM V2.1.0 • SHIELDED INGRESS
        </div>
      </div>

      {/* Right Column - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative bg-background">
        {/* Glow Effects (Mobile visibility) */}
        <div className="lg:hidden absolute top-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-purple-600/10 blur-[100px]"></div>
        
        <div className="w-full max-w-md space-y-10 relative z-10 animate-fade-in">
          <div className="text-left space-y-3">
            <div className="inline-flex items-center gap-2 lg:hidden mb-12">
              <img src="/codegnan-logo.png" alt="Logo" className="h-12 w-auto" />
            </div>
            <h2 className="text-4xl font-black tracking-tighter text-foreground uppercase">
              Identity Sync
            </h2>
            <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest opacity-60 italic">
              Awaiting administrative clearance logs for system ingestion.
            </p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-5 py-4 rounded-2xl text-[11px] font-bold uppercase tracking-wide flex items-center gap-3 animate-shake">
              <div className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] px-1">
                  Email Identity
                </label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-cyan-500 transition-colors z-10" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-muted/30 border border-border rounded-2xl pl-12 pr-5 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500/50 transition-all font-medium text-sm placeholder:text-muted-foreground/30 shadow-inner"
                    placeholder="E-MAIL REGISTRY"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">
                    Access Key
                  </label>
                  <button type="button" className="text-[10px] text-cyan-600 hover:text-cyan-500 transition-colors font-black uppercase tracking-widest">
                    Recovery?
                  </button>
                </div>
                <div className="relative group">
                  <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-purple-500 transition-colors z-10" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-muted/30 border border-border rounded-2xl pl-12 pr-12 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500/50 transition-all font-medium text-sm placeholder:text-muted-foreground/30 shadow-inner"
                    placeholder="SYMMETRIC KEY"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors z-10"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white font-black py-5 rounded-[1.25rem] transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-2xl shadow-cyan-900/40 border border-white/10 group mt-4 overflow-hidden relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
              <span className="flex items-center justify-center gap-3 group-hover:gap-4 transition-all uppercase tracking-[0.3em] text-xs relative z-10">
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Establish Link
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
