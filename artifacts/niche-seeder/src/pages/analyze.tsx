import { useState } from "react";
import { useCreateAnalysis, getGetDashboardStatsQueryKey, getListAnalysesQueryKey, getGetRecentAnalysesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Zap, Youtube, Facebook, Loader2, Instagram, ArrowRight, Radio, Shield, Terminal } from "lucide-react";
import { FaTiktok } from "react-icons/fa";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const PLATFORMS = [
  { value: "youtube", label: "YOUTUBE", icon: Youtube, color: "text-red-400", match: ["youtube.com", "youtu.be"] },
  { value: "tiktok", label: "TIKTOK", icon: FaTiktok, color: "text-white", match: ["tiktok.com"] },
  { value: "facebook", label: "FACEBOOK", icon: Facebook, color: "text-blue-400", match: ["facebook.com", "fb.watch"] },
  { value: "instagram", label: "INSTAGRAM", icon: Instagram, color: "text-pink-400", match: ["instagram.com"] },
];

const STEPS = [
  { n: "01", title: "Micro-Niche Extraction", desc: "AI identifies the exact sub-genre, mood keywords, and audience psychographic from your content URL" },
  { n: "02", title: "Community Mapping", desc: "Surfaces top Discord, Telegram, and Reddit groups where your target audience already lives" },
  { n: "03", title: "Spark Post Generation", desc: "Writes human-sounding community messages that seed your content into high-retention viewers" },
  { n: "04", title: "Full Strategy Suite", desc: "Platform strategy, content blueprint, cinematic script, and episode series — all unlocked on the results page" },
];

export function Analyze() {
  const [url, setUrl] = useState("");
  const [platform, setPlatform] = useState<string>("");
  const createAnalysis = useCreateAnalysis();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const detectPlatform = (inputUrl: string) => {
    for (const p of PLATFORMS) {
      if (p.match.some((m) => inputUrl.includes(m))) {
        setPlatform(p.value);
        return;
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url || !platform) return;
    createAnalysis.mutate(
      { data: { url, platform } },
      {
        onSuccess: (analysis) => {
          queryClient.invalidateQueries({ queryKey: getGetDashboardStatsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListAnalysesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetRecentAnalysesQueryKey() });
          toast({ title: "SIGNAL ACQUIRED", description: `Micro-niche identified: ${analysis.microNiche}` });
          setLocation(`/analyses/${analysis.id}`);
        },
        onError: () => {
          toast({ title: "INJECTION FAILED", description: "Signal lost. Check URL and retry.", variant: "destructive" });
        },
      }
    );
  };

  const ready = url.trim().length > 10 && !!platform;
  const isPending = createAnalysis.isPending;

  return (
    <div className="min-h-screen bg-[#050a0f] text-[#00ffcc] font-mono p-4 md:p-6 space-y-6 animate-in fade-in duration-500">

      {/* Header */}
      <div className="border border-[#00ffcc]/20 bg-black/40 p-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-[9px] text-[#00ffcc]/35 tracking-[0.35em] mb-1">CONTENT INJECTION TERMINAL</p>
          <h1 className="text-2xl md:text-3xl font-black tracking-wider">
            <span className="text-white">INJECT</span>{" "}
            <span className="text-[#ff00ff] glitch-text">CONTENT</span>
          </h1>
          <p className="text-[#00ffcc]/50 text-xs mt-2 max-w-xl leading-relaxed">
            Paste any video URL. AI maps the micro-niche, surfaces your community, and builds a full distribution strategy.
          </p>
        </div>
        <div className="hidden md:flex flex-col items-end gap-1 text-[9px] text-[#00ffcc]/30">
          <div className="flex items-center gap-1.5">
            <Shield className="w-2.5 h-2.5" />
            <span>SIGNAL ENCRYPTED</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Radio className="w-2.5 h-2.5 animate-pulse" />
            <span>SCANNER ACTIVE</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* Left — Input Form */}
        <div className="lg:col-span-3 space-y-4">

          {/* URL Input */}
          <div className="border border-[#00ffcc]/20 bg-black/40 p-4">
            <div className="flex items-center gap-2 mb-3 pb-3 border-b border-[#00ffcc]/10">
              <Terminal className="w-3 h-3 text-[#ff00ff]" />
              <span className="text-[10px] tracking-[0.25em] text-[#00ffcc]/70">LINK INJECTION</span>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <p className="text-[9px] text-[#00ffcc]/40 tracking-widest mb-2">TARGET URL</p>
                <div className="relative">
                  <input
                    id="video-url"
                    data-testid="input-video-url"
                    type="url"
                    placeholder="https://youtube.com/watch?v=..."
                    value={url}
                    onChange={(e) => {
                      setUrl(e.target.value);
                      detectPlatform(e.target.value);
                    }}
                    className="w-full bg-black/60 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-3 py-3 outline-none focus:border-[#ff00ff]/60 placeholder:text-[#00ffcc]/15 transition-all"
                  />
                  {url && (
                    <div className={cn(
                      "absolute right-3 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full",
                      platform ? "bg-[#ff00ff] shadow-[0_0_6px_#ff00ff]" : "bg-[#00ffcc]/20"
                    )} />
                  )}
                </div>
              </div>

              {/* Platform Selection */}
              <div>
                <p className="text-[9px] text-[#00ffcc]/40 tracking-widest mb-2">PLATFORM</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PLATFORMS.map((p) => {
                    const Icon = p.icon;
                    const selected = platform === p.value;
                    return (
                      <button
                        key={p.value}
                        type="button"
                        data-testid={`select-platform`}
                        onClick={() => setPlatform(selected ? "" : p.value)}
                        className={cn(
                          "flex flex-col items-center gap-2 px-3 py-3 border text-[10px] tracking-widest transition-all",
                          selected
                            ? "border-[#ff00ff] bg-[#ff00ff]/10 text-[#ff00ff]"
                            : "border-[#00ffcc]/15 text-[#00ffcc]/40 hover:border-[#00ffcc]/40 hover:text-[#00ffcc]/70 bg-black/30"
                        )}
                      >
                        <Icon className={cn("w-4 h-4", selected ? "text-[#ff00ff]" : p.color + "/60")} />
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                data-testid="button-analyze"
                disabled={!ready || isPending}
                className={cn(
                  "w-full h-12 font-black uppercase tracking-[0.3em] text-sm transition-all flex items-center justify-center gap-3",
                  ready && !isPending
                    ? "bg-[#ff00ff]/20 border border-[#ff00ff]/60 text-[#ff00ff] hover:bg-[#ff00ff]/30 hover:shadow-[0_0_20px_rgba(255,0,255,0.2)]"
                    : "bg-black/20 border border-[#00ffcc]/10 text-[#00ffcc]/20 cursor-not-allowed"
                )}
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    SCANNING SIGNAL…
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    INITIALIZE INJECTION
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Scanning animation */}
          {isPending && (
            <div className="border border-[#ff00ff]/20 bg-[#ff00ff]/5 p-4 space-y-2">
              <p className="text-[9px] text-[#ff00ff]/70 tracking-widest">SIGNAL PROCESSING</p>
              {[
                "Parsing URL structure and platform metadata",
                "Running micro-niche extraction algorithm",
                "Mapping audience psychographic profile",
                "Building distribution strategy matrix",
              ].map((s, i) => (
                <div key={i} className="flex items-center gap-2 text-[10px] text-[#00ffcc]/40">
                  <Loader2 className="w-2.5 h-2.5 animate-spin text-[#ff00ff]/40" style={{ animationDelay: `${i * 0.2}s` }} />
                  {s}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right — How It Works */}
        <div className="lg:col-span-2 space-y-3">
          <div className="border border-[#00ffcc]/15 bg-black/30 p-4">
            <p className="text-[9px] text-[#00ffcc]/35 tracking-[0.3em] mb-4">INJECTION PROTOCOL</p>
            <div className="space-y-4">
              {STEPS.map((step) => (
                <div key={step.n} className="flex gap-3">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px] font-bold text-[#ff00ff]/70 w-6 text-center">{step.n}</span>
                    <div className="w-px flex-1 bg-[#00ffcc]/10 min-h-[20px]" />
                  </div>
                  <div className="pb-3">
                    <p className="text-[10px] font-bold text-white/70 tracking-wide mb-1">{step.title}</p>
                    <p className="text-[9px] text-[#00ffcc]/35 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Status panel */}
          <div className="border border-[#00ffcc]/10 bg-black/20 p-3">
            <div className="space-y-2 text-[9px]">
              {[
                { label: "PLATFORMS SUPPORTED", value: "4", ok: true },
                { label: "AI MODEL", value: "GROQ / LLAMA", ok: true },
                { label: "STRATEGY MODULES", value: "6 UNLOCKED", ok: true },
                { label: "DATA STORED", value: "INTEL ARCHIVE", ok: true },
              ].map(({ label, value, ok }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-[#00ffcc]/30">{label}</span>
                  <div className="flex items-center gap-1.5">
                    <span className={cn("w-1 h-1 rounded-full", ok ? "bg-[#00ffcc]" : "bg-red-500")} />
                    <span className="text-[#00ffcc]/60">{value}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick nav */}
          <div className="border border-[#00ffcc]/10 bg-black/20 p-3">
            <p className="text-[9px] text-[#00ffcc]/30 tracking-widest mb-2">QUICK ACCESS</p>
            <div className="space-y-1">
              {[
                { label: "View Intel Archive", href: "/analyses" },
                { label: "Open OPSEC Dashboard", href: "/dashboard" },
              ].map(({ label, href }) => (
                <a
                  key={href}
                  href={href}
                  className="flex items-center justify-between text-[10px] text-[#00ffcc]/40 hover:text-[#00ffcc]/80 py-1.5 border-b border-[#00ffcc]/5 last:border-0 transition-colors group"
                >
                  {label}
                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
