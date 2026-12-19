import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { SEO } from "@/components/SEO";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, ArrowRight, GitCompare, Terminal, Globe, Quote,
  Shield, ShieldAlert, CheckCircle2, Copy, Check, Minus, ArrowDown, Github, Sparkles, Mail, Menu, Star, MessageCircle, LogIn, Brain, Cpu, Key,
  Clock, Lock, HeartPulse, Scale, Code2, Newspaper, GraduationCap, ShieldCheck, DollarSign, Microscope, Building2,
  FileText, Share2, GitFork, ThumbsUp, Layers, Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EvidenceFlow } from "@/components/EvidenceFlow";
import { VerifyDemo } from "@/components/VerifyDemo";
import { VERIFY_ORDER, VERIFY_MEASURED } from "@/lib/verifyCopy";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { LoginModal } from "@/components/LoginModal";
import { UserMenu } from "@/components/UserMenu";
import { useAuth } from "@/contexts/AuthContext";

const Index = () => {
  const [copied, setCopied] = useState<string | null>(null);
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistStatus, setWaitlistStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [waitlistMessage, setWaitlistMessage] = useState("");
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);
  const [activeUseCase, setActiveUseCase] = useState(0);
  const [activeTool, setActiveTool] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  const handleProWaitlist = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    if (user) {
      navigate("/dashboard");
    } else {
      const el = document.getElementById("waitlist");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  }, [user, navigate]);

  const handleWaitlist = async () => {
    if (!waitlistEmail.trim() || !/\S+@\S+\.\S+/.test(waitlistEmail)) return;
    setWaitlistStatus("loading");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: waitlistEmail.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setWaitlistStatus("success");
        setWaitlistMessage(data.message);
        setWaitlistEmail("");
      } else {
        setWaitlistStatus("error");
        setWaitlistMessage(data.error || "Something went wrong");
      }
    } catch {
      setWaitlistStatus("error");
      setWaitlistMessage("Network error. Try again.");
    }
  };

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <>
    <SEO
      canonical="/"
      structuredData={{
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "name": "LastSearch",
        "description": "Open-source package for AI agents: checks a draft against your own documents before the agent acts, and researches the web with citations and estimated confidence scores.",
        "url": "https://lastsearch.ai",
        "applicationCategory": "DeveloperApplication",
        "operatingSystem": "Any",
        "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
        "author": { "@type": "Organization", "name": "LastSearch", "url": "https://lastsearch.ai" },
        "license": "https://www.apache.org/licenses/LICENSE-2.0",
        "codeRepository": "https://github.com/lastsearch-hq/lastsearch",
        "programmingLanguage": ["TypeScript", "Python"],
      }}
    />
    <div className="min-h-screen relative overflow-x-clip">
      {/* Nav */}
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="lg-bar fixed top-3 left-3 right-3 mx-auto max-w-6xl rounded-full flex items-center justify-between px-3 sm:px-5 py-2 z-50"
      >
        <button type="button" aria-label="LastSearch home" className="flex items-center gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); navigate("/"); }}>
          <img src="/logo.svg" alt="LastSearch" width={20} height={20} className="w-5 h-5" />
          <span className="font-semibold text-sm tracking-tight hidden sm:inline">LastSearch</span>
        </button>
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Desktop nav links */}
          <Button variant="ghost" size="sm" className="text-muted-foreground text-xs hidden sm:inline-flex" onClick={() => navigate("/verify")}>
            Verify
          </Button>
          <Button variant="ghost" size="sm" className="text-muted-foreground text-xs hidden sm:inline-flex" onClick={() => navigate("/docs")}>
            Docs
          </Button>
          <Button variant="ghost" size="sm" className="text-muted-foreground text-xs hidden sm:inline-flex" onClick={() => navigate("/developers")}>
            Developers
          </Button>
          <Button variant="ghost" size="sm" className="text-muted-foreground text-xs hidden sm:inline-flex" onClick={() => navigate("/changelog")}>
            Changelog
          </Button>
          <Button variant="ghost" size="sm" className="text-muted-foreground text-xs hidden sm:inline-flex" asChild>
            <a href="https://github.com/lastsearch-hq/lastsearch" target="_blank" rel="noopener noreferrer">
              <Github className="w-4 h-4" />
              <span className="ml-1">GitHub</span>
            </a>
          </Button>
          <Button variant="ghost" size="sm" className="text-muted-foreground text-xs hidden md:inline-flex" onClick={handleProWaitlist}>
            {user ? "Dashboard" : "Waitlist"}
          </Button>

          {/* Mobile hamburger menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="sm:hidden" aria-label="Open menu">
                <Menu className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => navigate("/verify")}>Verify</DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/docs")}>Docs</DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/developers")}>Developers</DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/recipes")}>Recipes</DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/changelog")}>Changelog</DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/alternatives")}>Alternatives</DropdownMenuItem>
              <DropdownMenuItem asChild>
                <a href="https://github.com/lastsearch-hq/lastsearch" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                  <Star className="w-3.5 h-3.5" /> Star on GitHub
                </a>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <a href="https://discord.gg/s8wj7tBAM" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                  <MessageCircle className="w-3.5 h-3.5" /> Join Discord
                </a>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleProWaitlist}>
                {user ? "Dashboard" : "Waitlist"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground text-xs gap-1.5"
            onClick={() => user ? navigate("/dashboard#api-keys") : setLoginOpen(true)}
          >
            <Key className="w-4 h-4" />
            <span className="hidden sm:inline">Free LastSearch Key</span>
          </Button>
          {!authLoading && (user ? <UserMenu /> : (
            <Button variant="ghost" size="sm" className="text-muted-foreground text-xs gap-1.5" onClick={() => setLoginOpen(true)}>
              <LogIn className="w-4 h-4" />
              <span className="hidden sm:inline">Sign in</span>
            </Button>
          ))}
        </div>
      </motion.nav>

      {/* ===== HERO SECTION ===== */}
      <section className="min-h-[100svh] flex flex-col items-center justify-center px-4 sm:px-8 pt-20 pb-16 relative overflow-hidden">
        {/* Background */}
        <div className="lg-aurora" aria-hidden="true" />
        <EvidenceFlow className="absolute inset-0" />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="relative z-10 max-w-3xl w-full text-center space-y-8"
        >
          <div className="space-y-4">
            <h1 className="text-5xl sm:text-6xl md:text-8xl font-bold tracking-tighter leading-[1.02] text-balance">
              Check it before
              <br />
              your agent acts.
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto text-pretty">
              An open-source package for AI agents. It checks what an agent is about to pay, send, sign or file against your own documents, and researches the web with the sources shown.
            </p>
          </div>

          {/* Install */}
          <div className="max-w-xl mx-auto space-y-3 text-left">
            {[
              { id: "hero-mcp", label: "MCP server", cmd: "npx lastsearch setup" },
              { id: "hero-pip", label: "Python SDK", cmd: "pip install lastsearch" },
            ].map((c) => (
              <div key={c.id} className="liquid-glass-strong rounded-xl flex items-center gap-3 pl-4 pr-2 h-14">
                <span className="text-xs text-muted-foreground w-20 shrink-0">{c.label}</span>
                <code translate="no" className="flex-1 font-mono text-sm sm:text-base truncate">{c.cmd}</code>
                <Button variant="ghost" size="sm" className="gap-1.5 text-xs" onClick={() => copyText(c.cmd, c.id)}>
                  {copied === c.id ? <Check aria-hidden="true" className="w-3.5 h-3.5 text-accent" /> : <Copy aria-hidden="true" className="w-3.5 h-3.5" />}
                  <span aria-live="polite">{copied === c.id ? "Copied" : "Copy"}</span>
                </Button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <Button className="liquid-glass-accent gap-2" onClick={() => user ? navigate("/dashboard#api-keys") : setLoginOpen(true)}>
              <Key aria-hidden="true" className="w-4 h-4" /> Get a free key
            </Button>
            <Button variant="outline" className="gap-2" onClick={() => navigate("/docs")}>
              Read the docs <ArrowRight aria-hidden="true" className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            <button
              type="button"
              onClick={() => navigate("/changelog")}
              className="underline underline-offset-4 decoration-muted-foreground/40 hover:text-foreground hover:decoration-foreground rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              New: npx verify-anything checks a claim, URL or AI answer against live sources
            </button>
          </p>
        </motion.div>

      </section>

      {/* Trust bar removed — covered by Evidence Engine section below */}

      {/* ===== VERIFY BEFORE ACT ===== */}
      <section id="verify" aria-labelledby="verify-heading" className="py-24 md:py-28 px-4 sm:px-8 scroll-mt-20">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-10 max-w-3xl">
            <h2 id="verify-heading" className="text-[2rem] sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.05] mb-6 text-balance">
              Six agents,
              <br />
              <span className="text-muted-foreground">about to act.</span>
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground text-pretty">
              Pick one. On the left is what the agent was about to do and the documents it should agree with. On the right is the decision, with the exact quote each verdict rests on.
            </p>
          </motion.div>
          <VerifyDemo />
        </div>
      </section>

      {/* ===== HOW IT DECIDES ===== */}
      <section aria-labelledby="decides-heading" className="py-24 md:py-28 px-4 sm:px-8">
        <div className="max-w-5xl mx-auto grid gap-10 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <motion.h2 id="decides-heading" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="md:sticky md:top-28 md:self-start text-[2rem] sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.05] text-balance">
            Rules first.
            <br />
            <span className="text-muted-foreground">Models last.</span>
          </motion.h2>
          <ol className="space-y-8">
            {VERIFY_ORDER.map((o, i) => (
              <motion.li key={o.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}>
                <h3 className="text-xl md:text-2xl font-semibold tracking-tight mb-2">{o.title}</h3>
                <p className="text-base md:text-lg text-muted-foreground leading-relaxed max-w-[60ch]">{o.body}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* ===== WHAT WE MEASURED ===== */}
      <section aria-labelledby="measured-heading" className="px-4 sm:px-8">
        <div className="max-w-5xl mx-auto rounded-3xl bg-card px-6 py-12 sm:px-12 sm:py-16">
          <h2 id="measured-heading" className="text-sm font-medium text-muted-foreground mb-8">What we measured</h2>
          <div className="grid gap-10 md:grid-cols-[auto_1fr] md:gap-16 md:items-start">
            <p className="font-bold tracking-tighter leading-none">
              <span className="block text-7xl sm:text-8xl md:text-9xl text-accent">{VERIFY_MEASURED.right}</span>
              <span className="block mt-3 text-xl sm:text-2xl text-muted-foreground">of {VERIFY_MEASURED.total} verdicts right, first run</span>
            </p>
            <div className="space-y-4 text-base md:text-lg leading-relaxed max-w-[56ch]">
              <p>{VERIFY_MEASURED.headline}</p>
              <p className="text-muted-foreground">{VERIFY_MEASURED.misses}</p>
              <p className="text-muted-foreground">{VERIFY_MEASURED.method} These are measurements on fixed test sets, not a promise about yours.</p>
              <Button variant="outline" size="sm" className="gap-1.5" onClick={() => navigate("/verify")}>
                The full method and its limits
                <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ===== THE INTELLIGENCE LAYER — Flow Visual ===== */}
      <section className="py-24 md:py-28 px-4 sm:px-8 overflow-hidden">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-[2rem] sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.05] mb-6 text-balance">
              And when the answer
              <br />
              <span className="text-muted-foreground">is on the web.</span>
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
              The same package searches the web for your agent, reads the pages, and returns an answer with its sources, the claims they support and an estimated confidence score.
            </p>
          </motion.div>

          {/* Flow: Agent → LastSearch → Web */}
          <div className="relative flex flex-col md:flex-row items-center justify-center gap-4 md:gap-0">
            {/* Node 1: Your Agent */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="relative z-10 flex flex-col items-center gap-3 p-6 rounded-2xl bg-card w-48 shrink-0"
            >
              <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center">
                <Cpu className="w-6 h-6 text-muted-foreground" />
              </div>
              <span className="text-sm font-semibold">Your Agent</span>
              <span className="text-sm text-muted-foreground text-center leading-snug">Any LLM. Any framework.<br/>Any agent.</span>
            </motion.div>

            {/* Animated connection 1 */}
            <div className="hidden md:flex items-center w-20 shrink-0">
              <div className="h-px w-full bg-gradient-to-r from-border to-accent/50 relative">
                <div className="absolute inset-0 overflow-hidden">
                  <div className="w-2 h-2 bg-accent rounded-full absolute top-1/2 -translate-y-1/2 animate-[flowRight_2s_ease-in-out_infinite]" />
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-accent shrink-0 -ml-1" />
            </div>
            <ArrowDown className="md:hidden w-4 h-4 text-accent" />

            {/* Node 2: LastSearch (center, highlighted) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="relative z-10 flex flex-col items-center gap-3 p-6 rounded-2xl bg-accent/10 w-56 shrink-0"
            >
              <div className="relative w-12 h-12 flex items-center justify-center">
                <Shield className="w-12 h-12 text-accent/30 absolute" />
                <img src="/logo.svg" alt="" width={20} height={20} className="w-5 h-5 relative z-10" />
              </div>
              <span className="text-sm font-bold text-accent">LastSearch</span>
              <div className="flex flex-wrap justify-center gap-1.5">
                <span className="text-xs font-medium text-accent">Search</span>
                <span className="text-xs font-medium text-accent">Verify</span>
                <span className="text-xs font-medium text-accent">Score</span>
              </div>
              <span className="text-sm text-muted-foreground text-center leading-snug">Search, check<br/>and estimate confidence</span>
            </motion.div>

            {/* Animated connection 2 */}
            <div className="hidden md:flex items-center w-20 shrink-0">
              <div className="h-px w-full bg-gradient-to-r from-accent/50 to-border relative">
                <div className="absolute inset-0 overflow-hidden">
                  <div className="w-2 h-2 bg-accent rounded-full absolute top-1/2 -translate-y-1/2 animate-[flowRight_2s_ease-in-out_0.5s_infinite]" />
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0 -ml-1" />
            </div>
            <ArrowDown className="md:hidden w-4 h-4 text-muted-foreground" />

            {/* Node 3: The Web */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="relative z-10 flex flex-col items-center gap-3 p-6 rounded-2xl bg-card w-48 shrink-0"
            >
              <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center">
                <Globe className="w-6 h-6 text-muted-foreground" />
              </div>
              <span className="text-sm font-semibold">The Web</span>
              <span className="text-sm text-muted-foreground text-center leading-snug">Public sources,<br/>quotes & citations</span>
            </motion.div>
          </div>

          {/* Before/After contrast */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto"
          >
            <div className="p-5 rounded-xl bg-card">
              <div className="flex items-center gap-2 mb-2">
                <ShieldAlert aria-hidden="true" className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-semibold">Without LastSearch</span>
              </div>
              <p className="text-base text-muted-foreground leading-relaxed">
                Agent writes plausible-sounding text from memory. No sources and no confidence signal to check it against.
              </p>
            </div>
            <div className="p-5 rounded-xl bg-accent/10">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-accent" />
                <span className="text-sm font-semibold text-accent">With LastSearch</span>
              </div>
              <p className="text-base text-muted-foreground leading-relaxed">
                Agent sees sources, an estimated confidence score and any contradictions found, then decides whether to act or look further.
              </p>
            </div>
          </motion.div>

          {/* ===== E2 EVIDENCE ENGINE — "One More Thing" Reveal ===== */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="mt-24"
          >
            <div className="relative max-w-4xl mx-auto">
              {/* E2 Evidence Engine — center stage */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="relative"
              >
                <div className="relative overflow-hidden">

                  {/* Neural network visualization */}
                  <div className="relative w-full h-32 sm:h-40 md:h-48 mb-4">
                    {isMobile ? (
                      /* Mobile: fully static SVG — zero animations for smooth scrolling */
                      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 600 180" fill="none">
                        <defs>
                          <radialGradient id="coreGlowM" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="hsl(var(--accent))" stopOpacity="0.25" />
                            <stop offset="100%" stopColor="hsl(var(--accent))" stopOpacity="0" />
                          </radialGradient>
                          <radialGradient id="entailGlowM" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#34d399" stopOpacity="0.15" />
                            <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
                          </radialGradient>
                        </defs>
                        <circle cx="300" cy="85" r="60" fill="url(#coreGlowM)" />
                        <text x="55" y="172" fill="hsl(var(--muted-foreground))" opacity="0.6" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="600">CLAIMS</text>
                        <text x="175" y="172" fill="hsl(var(--accent))" opacity="0.8" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="600">ENCODE</text>
                        <text x="300" y="172" fill="hsl(var(--accent))" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="700">ATTENTION</text>
                        <text x="420" y="172" fill="hsl(var(--accent))" opacity="0.8" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="600">CLASSIFY</text>
                        <text x="535" y="172" fill="#34d399" opacity="0.9" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="700">VERDICT</text>
                        {[25, 45, 65, 85, 105, 125, 145].map((y, i) => (
                          <g key={`in-${i}`}>
                            <rect x="35" y={y - 4} width="36" height="8" rx="2" fill="hsl(var(--muted-foreground))" opacity="0.2" stroke="hsl(var(--muted-foreground))" strokeOpacity="0.3" strokeWidth="0.8" />
                            {[45, 65, 85, 105, 125].map((ey, j) => (
                              <line key={`ie-${i}-${j}`} x1="71" y1={y} x2="160" y2={ey} stroke="hsl(var(--accent))" strokeOpacity={i === j ? 0.13 : 0.05} strokeWidth="0.6" />
                            ))}
                          </g>
                        ))}
                        {[45, 65, 85, 105, 125].map((y, i) => (
                          <g key={`enc-${i}`}>
                            <circle cx="175" cy={y} r="9" fill="hsl(var(--accent))" fillOpacity="0.1" stroke="hsl(var(--accent))" strokeOpacity="0.45" strokeWidth="1.5" />
                            <circle cx="175" cy={y} r="3.5" fill="hsl(var(--accent))" fillOpacity="0.4" />
                          </g>
                        ))}
                        {[45, 65, 85, 105, 125].map((y, i) => {
                          const angle = Math.atan2(y - 85, 175 - 300);
                          const edgeX = 300 + Math.cos(angle) * 24;
                          const edgeY = 85 + Math.sin(angle) * 24;
                          return <line key={`enc-att-${i}`} x1="185" y1={y} x2={edgeX} y2={edgeY} stroke="hsl(var(--accent))" strokeOpacity={y === 85 ? 0.35 : 0.12} strokeWidth={y === 85 ? 2 : 1} />;
                        })}
                        <circle cx="300" cy="85" r="24" fill="hsl(var(--accent))" fillOpacity="0.06" stroke="hsl(var(--accent))" strokeOpacity="0.35" strokeWidth="2" />
                        <circle cx="300" cy="85" r="13" fill="hsl(var(--accent))" fillOpacity="0.15" stroke="hsl(var(--accent))" strokeOpacity="0.5" strokeWidth="1.5" />
                        <circle cx="300" cy="85" r="5" fill="hsl(var(--accent))" fillOpacity="0.7" />
                        {[55, 85, 115].map((y, i) => {
                          const angle = Math.atan2(y - 85, 420 - 300);
                          const edgeX = 300 + Math.cos(angle) * 24;
                          const edgeY = 85 + Math.sin(angle) * 24;
                          return (
                            <g key={`cls-${i}`}>
                              <line x1={edgeX} y1={edgeY} x2="410" y2={y} stroke="hsl(var(--accent))" strokeOpacity="0.25" strokeWidth="1.5" />
                              <circle cx="420" cy={y} r="8" fill="hsl(var(--accent))" fillOpacity="0.1" stroke="hsl(var(--accent))" strokeOpacity="0.4" strokeWidth="1.5" />
                              <circle cx="420" cy={y} r="3" fill="hsl(var(--accent))" fillOpacity="0.35" />
                            </g>
                          );
                        })}
                        <line x1="428" y1="55" x2="495" y2="42" stroke="#34d399" strokeOpacity="0.5" strokeWidth="2" />
                        <circle cx="535" cy="42" r="22" fill="url(#entailGlowM)" />
                        <rect x="495" y="28" width="80" height="28" rx="6" fill="#34d399" fillOpacity="0.1" stroke="#34d399" strokeOpacity="0.3" strokeWidth="1.5" />
                        <text x="535" y="39" fill="#34d399" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="700">ENTAILS</text>
                        <text x="535" y="51" fill="#34d399" opacity="0.8" fontSize="8" fontFamily="monospace" textAnchor="middle">0.94</text>
                        <line x1="428" y1="85" x2="495" y2="88" stroke="#f87171" strokeOpacity="0.25" strokeWidth="1.5" />
                        <rect x="495" y="75" width="80" height="26" rx="6" fill="#f87171" fillOpacity="0.07" stroke="#f87171" strokeOpacity="0.2" strokeWidth="1" />
                        <text x="535" y="86" fill="#f87171" opacity="0.55" fontSize="8" fontFamily="monospace" textAnchor="middle" fontWeight="600">CONTRADICTS</text>
                        <text x="535" y="96" fill="#f87171" opacity="0.35" fontSize="7" fontFamily="monospace" textAnchor="middle">0.04</text>
                        <line x1="428" y1="115" x2="495" y2="128" stroke="#fbbf24" strokeOpacity="0.15" strokeWidth="1" />
                        <rect x="495" y="118" width="80" height="26" rx="6" fill="#fbbf24" fillOpacity="0.05" stroke="#fbbf24" strokeOpacity="0.15" strokeWidth="1" />
                        <text x="535" y="129" fill="#fbbf24" opacity="0.45" fontSize="8" fontFamily="monospace" textAnchor="middle" fontWeight="600">NEUTRAL</text>
                        <text x="535" y="139" fill="#fbbf24" opacity="0.3" fontSize="7" fontFamily="monospace" textAnchor="middle">0.02</text>
                      </svg>
                    ) : (
                      /* Desktop: full animated SVG */
                      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 600 180" fill="none">
                        <defs>
                          <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="hsl(var(--accent))" stopOpacity="0.25" />
                            <stop offset="100%" stopColor="hsl(var(--accent))" stopOpacity="0" />
                          </radialGradient>
                          <radialGradient id="entailGlow" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#34d399" stopOpacity="0.15" />
                            <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
                          </radialGradient>
                        </defs>
                        <circle cx="300" cy="85" r="60" fill="url(#coreGlow)" />

                        {/* Layer labels */}
                        <text x="55" y="172" fill="hsl(var(--muted-foreground))" opacity="0.6" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="600">CLAIMS</text>
                        <text x="175" y="172" fill="hsl(var(--accent))" opacity="0.8" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="600">ENCODE</text>
                        <text x="300" y="172" fill="hsl(var(--accent))" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="700">ATTENTION</text>
                        <text x="420" y="172" fill="hsl(var(--accent))" opacity="0.8" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="600">CLASSIFY</text>
                        <text x="535" y="172" fill="#34d399" opacity="0.9" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="700">VERDICT</text>

                        {/* Input layer — token blocks */}
                        {[25, 45, 65, 85, 105, 125, 145].map((y, i) => (
                          <g key={`in-${i}`}>
                            <rect x="35" y={y - 4} width="36" height="8" rx="2" fill="hsl(var(--muted-foreground))" opacity="0.2" stroke="hsl(var(--muted-foreground))" strokeOpacity="0.3" strokeWidth="0.8">
                              <animate attributeName="opacity" values="0.15;0.35;0.15" dur={`${2 + i * 0.15}s`} repeatCount="indefinite" />
                            </rect>
                            {/* Connections to encoder — converge to encoder nodes */}
                            {[45, 65, 85, 105, 125].map((ey, j) => (
                              <line key={`ie-${i}-${j}`} x1="71" y1={y} x2="160" y2={ey} stroke="hsl(var(--accent))" strokeOpacity="0.07" strokeWidth="0.6">
                                <animate attributeName="stroke-opacity" values="0.04;0.15;0.04" dur={`${2.5 + (i + j) * 0.12}s`} repeatCount="indefinite" />
                              </line>
                            ))}
                          </g>
                        ))}

                        {/* Encoder layer nodes */}
                        {[45, 65, 85, 105, 125].map((y, i) => (
                          <g key={`enc-${i}`}>
                            <circle cx="175" cy={y} r="9" fill="hsl(var(--accent))" fillOpacity="0.1" stroke="hsl(var(--accent))" strokeOpacity="0.45" strokeWidth="1.5">
                              <animate attributeName="r" values="8;10;8" dur={`${2.5 + i * 0.25}s`} repeatCount="indefinite" />
                            </circle>
                            <circle cx="175" cy={y} r="3.5" fill="hsl(var(--accent))" fillOpacity="0.4">
                              <animate attributeName="opacity" values="0.3;0.7;0.3" dur={`${1.8 + i * 0.2}s`} repeatCount="indefinite" />
                            </circle>
                          </g>
                        ))}

                        {/* Encoder → Attention core — lines converge INTO the circle edge */}
                        {[45, 65, 85, 105, 125].map((y, i) => {
                          const angle = Math.atan2(y - 85, 175 - 300);
                          const edgeX = 300 + Math.cos(angle) * 24;
                          const edgeY = 85 + Math.sin(angle) * 24;
                          return (
                            <line key={`enc-att-${i}`} x1="185" y1={y} x2={edgeX} y2={edgeY}
                              stroke="hsl(var(--accent))"
                              strokeOpacity={y === 85 ? 0.35 : 0.12}
                              strokeWidth={y === 85 ? 2 : 1}
                            >
                              <animate attributeName="stroke-opacity" values={y === 85 ? "0.25;0.5;0.25" : "0.08;0.2;0.08"} dur={`${2.5 + i * 0.3}s`} repeatCount="indefinite" />
                            </line>
                          );
                        })}

                        {/* Attention core — pulsing hub */}
                        <circle cx="300" cy="85" r="24" fill="hsl(var(--accent))" fillOpacity="0.06" stroke="hsl(var(--accent))" strokeOpacity="0.3" strokeWidth="2">
                          <animate attributeName="r" values="22;26;22" dur="4s" repeatCount="indefinite" />
                          <animate attributeName="stroke-opacity" values="0.2;0.5;0.2" dur="4s" repeatCount="indefinite" />
                        </circle>
                        <circle cx="300" cy="85" r="13" fill="hsl(var(--accent))" fillOpacity="0.15" stroke="hsl(var(--accent))" strokeOpacity="0.5" strokeWidth="1.5">
                          <animate attributeName="r" values="11;15;11" dur="3s" repeatCount="indefinite" />
                        </circle>
                        <circle cx="300" cy="85" r="5" fill="hsl(var(--accent))" fillOpacity="0.7">
                          <animate attributeName="opacity" values="0.5;1;0.5" dur="2s" repeatCount="indefinite" />
                          <animate attributeName="r" values="4;6;4" dur="2s" repeatCount="indefinite" />
                        </circle>

                        {/* Attention → Classifier — lines from circle edge to classifier nodes */}
                        {[55, 85, 115].map((y, i) => {
                          const angle = Math.atan2(y - 85, 420 - 300);
                          const edgeX = 300 + Math.cos(angle) * 24;
                          const edgeY = 85 + Math.sin(angle) * 24;
                          return (
                            <g key={`cls-${i}`}>
                              <line x1={edgeX} y1={edgeY} x2="410" y2={y} stroke="hsl(var(--accent))" strokeOpacity="0.2" strokeWidth="1.5">
                                <animate attributeName="stroke-opacity" values="0.12;0.35;0.12" dur={`${2.2 + i * 0.3}s`} repeatCount="indefinite" />
                              </line>
                              <circle cx="420" cy={y} r="8" fill="hsl(var(--accent))" fillOpacity="0.1" stroke="hsl(var(--accent))" strokeOpacity="0.4" strokeWidth="1.5" />
                              <circle cx="420" cy={y} r="3" fill="hsl(var(--accent))" fillOpacity="0.35" />
                            </g>
                          );
                        })}

                        {/* Classifier → Verdict outputs */}
                        {/* ENTAILS */}
                        <line x1="428" y1="55" x2="495" y2="42" stroke="#34d399" strokeOpacity="0.5" strokeWidth="2">
                          <animate attributeName="stroke-opacity" values="0.3;0.6;0.3" dur="2.5s" repeatCount="indefinite" />
                        </line>
                        <circle cx="535" cy="42" r="22" fill="url(#entailGlow)" />
                        <rect x="495" y="28" width="80" height="28" rx="6" fill="#34d399" fillOpacity="0.1" stroke="#34d399" strokeOpacity="0.3" strokeWidth="1.5">
                          <animate attributeName="fill-opacity" values="0.15;0.28;0.15" dur="3s" repeatCount="indefinite" />
                        </rect>
                        <text x="535" y="39" fill="#34d399" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="700">ENTAILS</text>
                        <text x="535" y="51" fill="#34d399" opacity="0.8" fontSize="8" fontFamily="monospace" textAnchor="middle">0.94</text>

                        {/* CONTRADICTS */}
                        <line x1="428" y1="85" x2="495" y2="88" stroke="#f87171" strokeOpacity="0.25" strokeWidth="1.5" />
                        <rect x="495" y="75" width="80" height="26" rx="6" fill="#f87171" fillOpacity="0.07" stroke="#f87171" strokeOpacity="0.2" strokeWidth="1" />
                        <text x="535" y="86" fill="#f87171" opacity="0.55" fontSize="8" fontFamily="monospace" textAnchor="middle" fontWeight="600">CONTRADICTS</text>
                        <text x="535" y="96" fill="#f87171" opacity="0.35" fontSize="7" fontFamily="monospace" textAnchor="middle">0.04</text>

                        {/* NEUTRAL */}
                        <line x1="428" y1="115" x2="495" y2="128" stroke="#fbbf24" strokeOpacity="0.15" strokeWidth="1" />
                        <rect x="495" y="118" width="80" height="26" rx="6" fill="#fbbf24" fillOpacity="0.05" stroke="#fbbf24" strokeOpacity="0.15" strokeWidth="1" />
                        <text x="535" y="129" fill="#fbbf24" opacity="0.45" fontSize="8" fontFamily="monospace" textAnchor="middle" fontWeight="600">NEUTRAL</text>
                        <text x="535" y="139" fill="#fbbf24" opacity="0.3" fontSize="7" fontFamily="monospace" textAnchor="middle">0.02</text>

                        {/* Particles */}
                        {[0, 1, 2].map((i) => (
                          <g key={`p-entail-${i}`}>
                            <circle r="3" fill="hsl(var(--accent))">
                              <animateMotion dur={`${4 + i * 0.8}s`} repeatCount="indefinite" path={`M55,${65 + i * 20} L175,${65 + i * 20} L300,85`} />
                              <animate attributeName="opacity" values="0;0.9;0.9;0" dur={`${4 + i * 0.8}s`} repeatCount="indefinite" />
                            </circle>
                            <circle r="3" fill="#34d399">
                              <animateMotion dur={`${4 + i * 0.8}s`} repeatCount="indefinite" path="M300,85 L420,55 L535,42" />
                              <animate attributeName="opacity" values="0;0;0;0.9;0.9;0" dur={`${4 + i * 0.8}s`} repeatCount="indefinite" />
                            </circle>
                          </g>
                        ))}
                        <g>
                          <circle r="2.5" fill="hsl(var(--accent))">
                            <animateMotion dur="5.5s" repeatCount="indefinite" path="M55,45 L175,45 L300,85" />
                            <animate attributeName="opacity" values="0;0.8;0.8;0" dur="5.5s" repeatCount="indefinite" />
                          </circle>
                          <circle r="2.5" fill="#f87171">
                            <animateMotion dur="5.5s" repeatCount="indefinite" path="M300,85 L420,85 L535,88" />
                            <animate attributeName="opacity" values="0;0;0;0.8;0.7;0" dur="5.5s" repeatCount="indefinite" />
                          </circle>
                        </g>
                        <g>
                          <circle r="2" fill="hsl(var(--accent))">
                            <animateMotion dur="7s" repeatCount="indefinite" path="M55,125 L175,125 L300,85" />
                            <animate attributeName="opacity" values="0;0.7;0.7;0" dur="7s" repeatCount="indefinite" />
                          </circle>
                          <circle r="2" fill="#fbbf24">
                            <animateMotion dur="7s" repeatCount="indefinite" path="M300,85 L420,115 L535,128" />
                            <animate attributeName="opacity" values="0;0;0;0.7;0.6;0" dur="7s" repeatCount="indefinite" />
                          </circle>
                        </g>
                      </svg>
                    )}
                  </div>

                  {/* E2 Title */}
                  <div className="text-center relative">
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.15, duration: 0.4 }}
                    >
                      <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
                        E2 Evidence Engine
                      </h3>
                      <p className="text-base sm:text-lg text-muted-foreground mt-2 sm:mt-3 max-w-lg mx-auto">
                        Where retrieval meets reasoning.
                      </p>
                    </motion.div>

                    {/* Animated stats */}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.2, duration: 0.3 }}
                      className="grid grid-cols-3 gap-2 sm:gap-4 mt-6 sm:mt-8 max-w-lg mx-auto"
                    >
                      {[
                        { value: "13", label: "Pipeline Steps", sub: "Search → Verify → Score" },
                        { value: "2", label: "DeBERTa Models", sub: "Small · Base (depth-routed)" },
                        { value: "8", label: "Confidence Factors", sub: "Calibrated with isotonic regression" },
                      ].map((stat, i) => (
                        <motion.div
                          key={stat.label}
                          initial={{ opacity: 0, scale: 0.9 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          viewport={{ once: true }}
                          transition={{ delay: 0.25 + i * 0.06 }}
                          className="p-2 sm:p-3"
                        >
                          <div className="text-3xl md:text-5xl font-bold tracking-tight tabular-nums">{stat.value}</div>
                          <div className="text-sm font-semibold text-foreground mt-1">{stat.label}</div>
                          <div className="text-xs sm:text-sm text-muted-foreground">{stat.sub}</div>
                        </motion.div>
                      ))}
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== THE TOOLKIT — Interactive ===== */}
      <section className="py-24 md:py-28 px-4 sm:px-8 relative">
        <div className="max-w-5xl mx-auto relative">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-[2rem] sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.05] mb-6 text-balance">Everything an agent needs.</h2>
            <p className="text-lg md:text-xl text-muted-foreground max-w-lg mx-auto text-pretty">
              MCP tools for search, extraction, answers and sessions. Click one to see its API, SDK and code.
            </p>
          </motion.div>

          {(() => {
            const tools = [
              // Core tools
              { title: "Search", desc: "Multi-provider parallel web search. Sources ranked and fetched.", icon: Search, mcp: "search", endpoint: "POST /browse/search", sdk: "client.search(\"query\")", snippet: `result = client.search("quantum computing")\nfor r in result.results:\n  print(f"{r.title} — {r.url}")`, category: "core" },
              { title: "Open", desc: "Fetch and parse any web page into clean text. Strips ads, nav, boilerplate.", icon: FileText, mcp: "open", endpoint: "POST /browse/open", sdk: "client.open(url)", snippet: `page = client.open("https://arxiv.org/abs/2301.00001")\nprint(page.title)\nprint(page.text[:500])  # Clean parsed content`, category: "core" },
              { title: "Extract", desc: "Pull structured claims, quotes, and knowledge from any URL.", icon: Quote, mcp: "extract", endpoint: "POST /browse/extract", sdk: "client.extract(url)", snippet: `result = client.extract(\n  "https://arxiv.org/abs/2301.00001"\n)\nfor claim in result.claims:\n  print(f"{claim.text} [{claim.score:.0%}]")`, category: "core" },
              { title: "Answer", desc: "Full research pipeline — search, verify, cite. Three depth modes: fast, thorough, deep.", icon: Shield, mcp: "answer", endpoint: "POST /browse/answer", sdk: "client.ask(query, depth=...)", snippet: `result = client.ask(\n  "Is nuclear fusion viable by 2035?",\n  depth="thorough"\n)\nprint(f"Confidence: {result.confidence:.0%}")\nprint(f"Sources: {len(result.sources)}")`, category: "core" },
              { title: "Compare", desc: "Raw LLM vs source-checked answer, side by side. See where they differ.", icon: GitCompare, mcp: "compare", endpoint: "POST /browse/compare", sdk: "client.compare(query)", snippet: `result = client.compare(\n  "Effects of creatine on muscle growth"\n)\nprint(f"Raw LLM: {result.raw[:100]}...")\nprint(f"Verified: {result.verified[:100]}...")`, category: "core" },
              { title: "Clarity", desc: "Aims to reduce hallucinations. Three modes: prompt rewriting, grounded answers, answers combined with web sources.", icon: Sparkles, mcp: "clarity", endpoint: "POST /browse/clarity", sdk: "client.clarity(query, mode=...)", snippet: `# Mode: "prompt" | "answer" | "verified"\nresult = client.clarity(\n  "Explain CRISPR gene editing",\n  mode="verified"\n)\nprint(result.answer)  # Drawn from sources`, category: "core" },
              // Sessions & Memory
              { title: "Session Create", desc: "Start a persistent research session. Knowledge accumulates across queries.", icon: Brain, mcp: "session_create", endpoint: "POST /session", sdk: "client.session(name)", snippet: `session = client.session("AI safety research")\nr1 = session.ask("What is AI alignment?")\nr2 = session.ask("Who are the key researchers?")\n# r2 has context from r1`, category: "sessions" },
              { title: "Session Recall", desc: "Query accumulated knowledge without new web searches.", icon: Layers, mcp: "session_recall", endpoint: "POST /session/:id/recall", sdk: "session.recall(query)", snippet: `# No new web search — queries memory only\nrecall = session.recall(\n  "What did we learn about alignment?"\n)\nprint(recall.answer)  # From accumulated knowledge`, category: "sessions" },
              { title: "Session Share", desc: "Share a research session by id, so another agent can fork it.", icon: Share2, mcp: "session_share", endpoint: "POST /session/:id/share", sdk: "session.share()", snippet: `share_url = session.share()\nprint(f"Share: {share_url}")\n# Anyone can view all findings + sources`, category: "sessions" },
              { title: "Session Fork", desc: "Fork a shared session to continue building on someone else's research.", icon: GitFork, mcp: "session_fork", endpoint: "POST /session/share/:id/fork", sdk: "client.fork_session(share_id)", snippet: `# Build on a colleague's research\nforked = client.fork_session("share_abc123")\nresult = forked.ask("What's missing from this?")`, category: "sessions" },
              { title: "Knowledge Export", desc: "Export the claims and sources collected in a session.", icon: Layers, mcp: "session_knowledge", endpoint: "GET /session/:id/knowledge", sdk: "session.knowledge()", snippet: `entries = session.knowledge()\nfor entry in entries:\n  print(f"[{entry.confidence:.0%}] {entry.claim}")\n  for s in entry.sources:\n    print(f"  — {s.url}")`, category: "sessions" },
              // Feedback & Learning
              { title: "Feedback", desc: "Submit feedback on results. Used to tune confidence estimates over time.", icon: ThumbsUp, mcp: "feedback", endpoint: "POST /browse/feedback", sdk: "client.feedback(id, rating)", snippet: `# Help improve the system\nclient.feedback(\n  result_id=result.id,\n  rating="good",  # or "bad", "wrong"\n  comment="Missed a key source"\n)`, category: "feedback" },
              { title: "Stream", desc: "Real-time SSE streaming. Get search, verify, and answer progress live.", icon: Layers, mcp: "answer (stream)", endpoint: "POST /browse/answer/stream", sdk: "SSE via REST API", snippet: `# Server-Sent Events streaming\nimport httpx\nwith httpx.stream("POST", url, json=payload) as r:\n  for line in r.iter_lines():\n    event = json.loads(line)\n    print(event["stage"], event["progress"])`, category: "core" },
            ];
            const active = activeTool !== null ? tools[activeTool] : null;
            return (
              <div data-ui className="flex flex-col lg:flex-row gap-4">
                {/* Tool selector — compact sidebar */}
                <div className="lg:w-52 shrink-0 rounded-xl border border-border bg-card overflow-hidden">
                  <div className="max-h-[280px] overflow-y-auto lg:max-h-[460px]">
                    {(["core", "sessions", "feedback"] as const).map((cat, ci) => {
                      const catTools = tools.filter(t => t.category === cat);
                      const catLabel = cat === "core" ? "Core" : cat === "sessions" ? "Sessions" : "More";
                      return (
                        <div key={cat}>
                          {ci > 0 && <div className="border-t border-border" />}
                          <div className="px-3 py-1.5 bg-secondary/30">
                            <span className="text-[9px] text-muted-foreground/70 uppercase tracking-widest font-semibold">{catLabel}</span>
                          </div>
                          {catTools.map((tool) => {
                            const i = tools.indexOf(tool);
                            const ToolIcon = tool.icon;
                            const isActive = activeTool === i;
                            return (
                              <button
                                key={tool.title}
                                onClick={() => setActiveTool(isActive ? null : i)}
                                className={`flex items-center gap-2 w-full px-3 py-2 text-left text-xs transition-all duration-150 border-l-2 ${
                                  isActive
                                    ? "bg-accent/5 text-accent font-medium border-accent"
                                    : "text-muted-foreground hover:text-foreground hover:bg-muted/20 border-transparent"
                                }`}
                              >
                                <ToolIcon className={`w-3 h-3 shrink-0 ${isActive ? "text-accent" : ""}`} />
                                <span className="truncate">{tool.title}</span>
                                {isActive && <ArrowRight className="w-2.5 h-2.5 text-accent ml-auto shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Detail panel / Default JSON preview */}
                <div className="flex-1 min-h-[380px]">
                  <AnimatePresence mode="wait">
                    {active ? (
                      <motion.div
                        key={`tool-${activeTool}`}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.2 }}
                        className="h-full rounded-xl bg-card border border-accent/20 overflow-hidden terminal-card"
                      >
                        {/* Tool header */}
                        <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-secondary/30">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
                              {(() => { const I = active.icon; return <I className="w-4 h-4 text-accent" />; })()}
                            </div>
                            <div>
                              <h3 className="text-sm font-bold">{active.title}</h3>
                              <p className="text-[10px] text-muted-foreground">{active.desc}</p>
                            </div>
                          </div>
                          <div className="w-2 h-2 rounded-full bg-accent dot-pulse" />
                        </div>

                        {/* Access methods */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-border">
                          {[
                            { label: "MCP", value: active.mcp },
                            { label: "REST", value: active.endpoint },
                            { label: "Python", value: active.sdk },
                          ].map((method) => (
                            <div key={method.label} className="bg-card px-3 py-2.5">
                              <span className="text-[9px] text-muted-foreground uppercase tracking-wider block mb-1">{method.label}</span>
                              <code className="text-[10px] font-mono text-accent">{method.value}</code>
                            </div>
                          ))}
                        </div>

                        {/* Code example */}
                        <div className="flex items-center gap-2 px-4 py-2 border-t border-b border-border bg-secondary/30">
                          <div className="flex gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-red-400/40" />
                            <div className="w-2 h-2 rounded-full bg-yellow-400/40" />
                            <div className="w-2 h-2 rounded-full bg-green-400/40" />
                          </div>
                          <span className="text-[10px] text-muted-foreground font-mono ml-1">example.py</span>
                        </div>
                        <pre className="p-4 text-[11px] font-mono text-muted-foreground leading-relaxed overflow-x-auto">
                          <code>{`from lastsearch import LastSearch\nclient = LastSearch(api_key="ls_xxx")\n\n${active.snippet}`}</code>
                        </pre>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="default-json"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="h-full rounded-xl bg-card border border-border overflow-hidden terminal-card"
                      >
                        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border bg-secondary/30">
                          <div className="flex gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-red-400/40" />
                            <div className="w-2 h-2 rounded-full bg-yellow-400/40" />
                            <div className="w-2 h-2 rounded-full bg-green-400/40" />
                          </div>
                          <span className="text-[10px] text-muted-foreground font-mono ml-2">response.json</span>
                          <span className="ml-auto text-[10px] text-accent font-mono">200 OK</span>
                        </div>
                        <pre className="p-5 text-[11px] text-muted-foreground overflow-x-auto font-mono leading-relaxed">{`{
  "answer": "Aurora borealis occurs when charged
    particles from the Sun interact with...",
  `}<span className="text-accent">"confidence"</span>{`: 0.92,
  "claims": [
    {
      "claim": "Solar wind particles collide
        with atmospheric gases...",
      `}<span className="text-accent">"verified"</span>{`: true,
      "score": 0.82,
      "consensus": "strong"
    }
  ],
  "sources": [
    {
      "url": "https://science.nasa.gov/...",
      "domain": "nasa.gov",
      `}<span className="text-accent">"authority"</span>{`: 0.95,
      "quote": "An aurora is a natural light
        display in Earth's sky..."
    }
  ],
  "contradictions": []
}`}</pre>
                        <div className="px-5 pb-4">
                          <p className="text-[10px] text-muted-foreground/60 italic text-center">Click any tool to see its API, MCP command, and code example</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            );
          })()}

          {/* Integration badges with hover tooltips */}
          <motion.div data-ui initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mt-10">
            <div className="flex items-center justify-center gap-3 md:gap-4 py-3 flex-wrap">
              {([
                { name: "MCP Server", hint: "npx lastsearch" },
                { name: "REST API", hint: "POST lastsearch.ai/api/browse/*" },
                { name: "Python SDK", hint: "pip install lastsearch" },
                { name: "LangChain", hint: "pip install langchain-lastsearch" },
                { name: "CrewAI", hint: "pip install crewai-lastsearch" },
                { name: "LlamaIndex", hint: "pip install llamaindex-lastsearch" },
                { name: "SSE Streaming", hint: "POST /browse/answer/stream" },
                { name: "Free API Keys", hint: "Get a ls_ key at lastsearch.ai" },
              ]).map((item, i) => (
                <motion.span
                  key={item.name}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.04 }}
                  title={item.hint}
                  className="group relative px-3 py-1.5 rounded-full bg-secondary/50 border border-border text-xs text-muted-foreground hover:text-accent hover:border-accent/20 transition-all duration-200 whitespace-nowrap cursor-default"
                >
                  {item.name}
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1.5 rounded-lg bg-popover border border-border text-[10px] font-mono text-accent whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none shadow-lg z-10">
                    {item.hint}
                  </span>
                </motion.span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== GET STARTED ===== */}
      <section className="py-24 md:py-28 px-4 sm:px-8 relative">
        <div className="max-w-5xl mx-auto relative">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-[2rem] sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.05] mb-6 text-balance">Set up in a few minutes.</h2>
            <p className="text-lg md:text-xl text-muted-foreground max-w-lg mx-auto text-pretty">
              Pick your integration. Start building.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* MCP Server */}
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="p-6 rounded-xl bg-card">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold">MCP Server</h3>
                <button onClick={() => copyText("npx lastsearch setup", "setup")} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                  {copied === "setup" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copied === "setup" ? "Copied" : "Copy"}
                </button>
              </div>
              <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-secondary mb-2">
                <Terminal className="w-4 h-4 text-accent" />
                <code className="text-sm font-mono">npx lastsearch setup</code>
              </div>
              <p className="text-sm text-muted-foreground">Auto-configures Claude Desktop, Cursor, Windsurf, or any MCP client.</p>
            </motion.div>

            {/* Python SDK */}
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="p-6 rounded-xl bg-card">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold">Python SDK</h3>
                <button onClick={() => copyText("pip install lastsearch", "pip")} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                  {copied === "pip" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copied === "pip" ? "Copied" : "Copy"}
                </button>
              </div>
              <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-secondary mb-2">
                <Terminal className="w-4 h-4 text-accent" />
                <code className="text-sm font-mono">pip install lastsearch</code>
              </div>
              <pre className="text-xs font-mono text-muted-foreground bg-secondary rounded-lg p-3 overflow-x-auto">{`from lastsearch import LastSearch
client = LastSearch(api_key="ls_xxx")
result = client.ask("What causes aurora borealis?")`}</pre>
            </motion.div>

            {/* REST API */}
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="p-6 rounded-xl bg-card">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold">REST API</h3>
                <button onClick={() => copyText(`curl -X POST https://lastsearch.ai/api/browse/answer -H "Content-Type: application/json" -H "X-API-Key: ls_xxx" -d '{"query": "What causes aurora borealis?"}'`, "api")} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                  {copied === "api" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copied === "api" ? "Copied" : "Copy"}
                </button>
              </div>
              <pre className="text-xs font-mono text-muted-foreground bg-secondary rounded-lg p-3 overflow-x-auto">{`curl -X POST https://lastsearch.ai/api/browse/answer \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: ls_your_key" \\
  -d '{"query": "What causes aurora borealis?"}'`}</pre>
              <p className="text-sm text-muted-foreground mt-2">Works with any HTTP client or agent framework. Free API keys available.</p>
            </motion.div>

            {/* Framework Integrations */}
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="p-6 rounded-xl bg-card">
              <h3 className="text-lg font-semibold mb-3">Agent frameworks</h3>
              <div className="space-y-2">
                {[
                  { name: "LangChain", pkg: "langchain-lastsearch" },
                  { name: "CrewAI", pkg: "crewai-lastsearch" },
                  { name: "LlamaIndex", pkg: "llamaindex-lastsearch" },
                ].map((fw) => (
                  <div key={fw.name} className="flex items-center justify-between px-3 py-2 rounded-lg bg-secondary">
                    <span className="text-sm font-medium">{fw.name}</span>
                    <div className="flex items-center gap-2">
                      <code className="text-xs text-muted-foreground font-mono">pip install {fw.pkg}</code>
                      <button onClick={() => copyText(`pip install ${fw.pkg}`, fw.name)} className="text-muted-foreground hover:text-foreground">
                        {copied === fw.name ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground mt-3">Drop-in tools: Search, Answer, Extract, Compare, and Clarity.</p>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mt-8 text-center">
            <Button variant="outline" size="sm" className="gap-1.5" onClick={() => navigate("/docs")}>
              Full documentation <ArrowRight className="w-3 h-3" />
            </Button>
          </motion.div>
        </div>
      </section>


      {/* ===== FREE vs PRO ===== */}
      <section id="waitlist" className="py-24 md:py-28 px-4 sm:px-8 scroll-mt-20">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="text-[2rem] sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.05] mb-6 text-balance">Free to use.</h2>
            <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto text-pretty">
              No credit card. Free API keys include a daily allowance of the fuller verification pipeline. Limits may change; this is a hobby project with real running costs.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 items-stretch">
            {/* Free login */}
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="p-6 rounded-xl flex flex-col bg-accent/10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Free account</h3>
                <span className="text-sm text-accent">Recommended</span>
              </div>
              <ul className="space-y-2.5 text-sm flex-1">
                <li className="flex items-start gap-2"><Check aria-hidden="true" className="w-3.5 h-3.5 text-accent mt-1 shrink-0" /> MCP, Python SDK &amp; REST API access</li>
                <li className="flex items-start gap-2"><Check aria-hidden="true" className="w-3.5 h-3.5 text-accent mt-1 shrink-0" /> 100 premium queries/day with LastSearch key</li>
                <li className="flex items-start gap-2"><Check aria-hidden="true" className="w-3.5 h-3.5 text-accent mt-1 shrink-0" /> Semantic verification + multi-provider search</li>
                <li className="flex items-start gap-2"><Check aria-hidden="true" className="w-3.5 h-3.5 text-accent mt-1 shrink-0" /> Thorough + deep modes</li>
                <li className="flex items-start gap-2"><Check aria-hidden="true" className="w-3.5 h-3.5 text-accent mt-1 shrink-0" /> Falls back to unlimited basic after quota</li>
                <li className="flex items-start gap-2"><Check aria-hidden="true" className="w-3.5 h-3.5 text-accent mt-1 shrink-0" /> One LastSearch key + query history</li>
              </ul>
              <Button
                variant="outline"
                size="sm"
                className="mt-4 w-full text-xs border-accent/30 text-accent hover:bg-accent/10"
                onClick={() => user ? navigate("/dashboard#api-keys") : setLoginOpen(true)}
              >
                {user ? "Go to Dashboard" : "Sign in \u2014 it\u2019s free"}
              </Button>
            </motion.div>

            {/* Pro */}
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="p-6 rounded-xl bg-card relative overflow-hidden flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Hosted for teams</h3>
                <span className="text-sm text-muted-foreground">Interest form</span>
              </div>
              <p className="text-sm text-muted-foreground flex-1">
                This is an interest form, not a paid plan. Interested in a hosted version for teams? Register interest and we&apos;ll let you know if it happens. There are no paid plans today; LastSearch is free.
              </p>
              <button
                onClick={() => document.getElementById("waitlist-form")?.scrollIntoView({ behavior: "smooth" })}
                className="mt-4 w-full inline-flex items-center justify-center text-sm font-medium rounded-md bg-secondary text-foreground hover:bg-muted h-9 px-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Register interest
              </button>
            </motion.div>
          </div>

          {/* Enterprise — centered below */}
          <div className="max-w-lg mx-auto mb-16">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 }} className="p-6 rounded-xl bg-card relative overflow-hidden">
              <h3 className="text-lg font-semibold mb-2">Enterprise</h3>
              <p className="text-sm text-muted-foreground mb-3">Ideas being explored, depending on interest. No dates or promises.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
                <div className="flex items-start gap-2 text-sm text-muted-foreground"><Minus aria-hidden="true" className="w-3.5 h-3.5 text-muted-foreground mt-1 shrink-0" /> Search adapters for your own data</div>
                <div className="flex items-start gap-2 text-sm text-muted-foreground"><Minus aria-hidden="true" className="w-3.5 h-3.5 text-muted-foreground mt-1 shrink-0" /> Data-retention controls</div>
                <div className="flex items-start gap-2 text-sm text-muted-foreground"><Minus aria-hidden="true" className="w-3.5 h-3.5 text-muted-foreground mt-1 shrink-0" /> Verification over your own documents</div>
                <div className="flex items-start gap-2 text-sm text-muted-foreground"><Minus aria-hidden="true" className="w-3.5 h-3.5 text-muted-foreground mt-1 shrink-0" /> Options for keeping data in your own systems</div>
              </div>
              <div className="text-center">
                <button
                  onClick={() => document.getElementById("waitlist-form")?.scrollIntoView({ behavior: "smooth" })}
                  className="inline-flex items-center justify-center text-sm font-medium rounded-md bg-secondary text-foreground hover:bg-muted h-9 px-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Join waitlist
                </button>
              </div>
            </motion.div>
          </div>

          {/* Waitlist form */}
          <motion.div id="waitlist-form" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-md mx-auto text-center space-y-4 scroll-mt-20">
            <p className="text-sm text-muted-foreground">
              Interested in a hosted version for teams? Register interest. There are no paid plans today; LastSearch is free. Nothing here is promised.
            </p>
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Mail aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  spellCheck={false}
                  aria-label="Email address for the waitlist"
                  placeholder="you@example.com…"
                  value={waitlistEmail}
                  onChange={(e) => { setWaitlistEmail(e.target.value); setWaitlistStatus("idle"); }}
                  onKeyDown={(e) => e.key === "Enter" && handleWaitlist()}
                  className="w-full h-11 pl-10 pr-4 rounded-lg bg-secondary border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50 transition-all"
                />
              </div>
              <Button
                onClick={handleWaitlist}
                disabled={waitlistStatus === "loading" || !waitlistEmail.trim()}
                className="bg-accent text-accent-foreground hover:bg-accent/90 h-11 px-5 text-sm font-semibold"
              >
                {waitlistStatus === "loading" ? "Joining…" : "Join Waitlist"}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              We use this address only to tell you if a hosted version for teams becomes available. No marketing email unless you opt in, and you can leave the list any time by
              emailing <a href="mailto:shreyassaw@gmail.com?subject=Remove%20me%20from%20the%20waitlist" className="underline hover:text-foreground">shreyassaw@gmail.com</a>.
              See the <button type="button" onClick={() => navigate("/privacy")} className="underline hover:text-foreground">Privacy Policy</button>.
            </p>
            <div aria-live="polite">
            {waitlistStatus === "success" && (
              <p className="text-sm text-emerald-400 flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> {waitlistMessage}
              </p>
            )}
            {waitlistStatus === "error" && (
              <p className="text-sm text-destructive">{waitlistMessage}</p>
            )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== COMMUNITY BOTTOM CTA ===== */}
      <section className="py-24 md:py-28 px-4 sm:px-8 relative">
        <div className="max-w-2xl mx-auto text-center space-y-6 relative">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-[2rem] sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.05] mb-6 text-balance">Build on LastSearch.</h2>
            <p className="text-lg md:text-xl text-muted-foreground text-pretty">
              Open source MCP server, Python SDK, and REST API. Give an agent web research with sources it can check. Star the repo, join Discord, and help shape it.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <a
              href="https://github.com/lastsearch-hq/lastsearch"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-accent text-accent-foreground text-sm font-semibold hover:bg-accent/90 transition-colors w-full sm:w-auto justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Star className="w-3.5 h-3.5" />
              Star on GitHub
            </a>
            <a
              href="https://discord.gg/s8wj7tBAM"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-secondary text-sm font-semibold hover:bg-muted transition-colors w-full sm:w-auto justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Join Discord
            </a>
          </motion.div>
        </div>
      </section>
      {/* ===== BEFORE YOU RELY ON IT ===== */}
      <section aria-labelledby="before-you-rely" className="py-24 md:py-28 px-4 sm:px-8">
        <div className="max-w-5xl mx-auto grid gap-8 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <h2 id="before-you-rely" className="text-[2rem] sm:text-5xl font-bold tracking-tight leading-[1.05] text-balance">
            Before you rely on it
          </h2>
          <div className="space-y-4 text-lg leading-relaxed max-w-[60ch]">
            <p>
              LastSearch is a free, non-commercial passion project, built and run by one independent developer.
            </p>
            <p className="text-muted-foreground">
              It searches the public internet and weighs what it finds. The internet is not always right: sources can be wrong,
              out of date or biased, and LastSearch can misread them. Nothing it returns is guaranteed to be true or complete.
            </p>
            <p className="text-muted-foreground">
              Confidence scores are automated estimates, not certainty. Treat each answer as research to check, and keep the final
              judgement with you and your AI agent.
            </p>
            <p className="text-muted-foreground">
              It is not legal, medical, financial or other professional advice. For anything that matters, open the original sources
              or ask a qualified person. The details are in the{" "}
              <button type="button" onClick={() => navigate("/terms")} className="underline underline-offset-4 hover:text-foreground rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Terms</button>.
            </p>
          </div>
        </div>
      </section>
    </div>
    <LoginModal open={loginOpen} onOpenChange={setLoginOpen} redirectTo="/dashboard" />
    </>
  );
};

export default Index;
