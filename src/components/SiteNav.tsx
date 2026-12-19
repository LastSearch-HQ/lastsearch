import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Github, Key, LogIn, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { LoginModal } from "@/components/LoginModal";
import { UserMenu } from "@/components/UserMenu";
import { useAuth } from "@/contexts/AuthContext";

const REPO = "https://github.com/lastsearch-hq/lastsearch";
const LINKS = [
  { to: "/verify", label: "How it works" },
  { to: "/docs", label: "Docs" },
  { to: "/changelog", label: "Changelog" },
];
const linkClass = "rounded-full px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** The one navigation bar, shared by every page. */
export function SiteNav() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);
  // Out of the way while reading down the page, back as soon as you scroll up.
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 240 && y > last);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const getKey = () => (user ? navigate("/dashboard#api-keys") : setLoginOpen(true));

  return (
    <>
      <header className={`fixed inset-x-3 top-3 z-50 mx-auto max-w-6xl transition-transform duration-300 focus-within:translate-y-0 ${hidden ? "-translate-y-[160%]" : "translate-y-0"}`}>
        <nav aria-label="Main" className="rounded-full bg-secondary flex items-center justify-between gap-2 pl-4 pr-2 py-2">
          <Link to="/" className="flex items-center gap-2 rounded-full pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <img src="/logo.svg" alt="" width={20} height={20} className="w-5 h-5" />
            <span className="font-semibold tracking-tight">LastSearch</span>
          </Link>
          <div className="flex items-center gap-1">
            <div className="hidden md:flex items-center">
              {LINKS.map((l) => <Link key={l.to} to={l.to} className={linkClass}>{l.label}</Link>)}
              <a href={REPO} target="_blank" rel="noopener noreferrer" className={`${linkClass} inline-flex items-center gap-1.5`}>
                <Github aria-hidden="true" className="w-4 h-4" /> GitHub
              </a>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu"><Menu className="w-4 h-4" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {LINKS.map((l) => <DropdownMenuItem key={l.to} onClick={() => navigate(l.to)}>{l.label}</DropdownMenuItem>)}
                <DropdownMenuItem asChild><a href={REPO} target="_blank" rel="noopener noreferrer">GitHub</a></DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button size="sm" className="gap-1.5 rounded-full" onClick={getKey}>
              <Key aria-hidden="true" className="w-4 h-4" />
              <span>{user ? "Your keys" : "Get a key"}</span>
            </Button>
            {!loading && (user ? <UserMenu /> : (
              <Button variant="ghost" size="sm" className="gap-1.5 rounded-full text-muted-foreground hidden sm:inline-flex" onClick={() => setLoginOpen(true)}>
                <LogIn aria-hidden="true" className="w-4 h-4" /> Sign in
              </Button>
            ))}
          </div>
        </nav>
      </header>
      <LoginModal open={loginOpen} onOpenChange={setLoginOpen} redirectTo="/dashboard" />
    </>
  );
}
