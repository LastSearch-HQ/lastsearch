import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { MotionConfig } from "framer-motion";
import { ConsentedAnalytics } from "@/components/ConsentedAnalytics";
import { CookieConsent } from "@/components/CookieConsent";
import { AuthProvider } from "@/contexts/AuthContext";
import { ScrollToTop } from "./components/ScrollToTop";
import { SiteFooter } from "./components/SiteFooter";
import { SiteNav } from "./components/SiteNav";

// Lazy-load all pages for route-based code splitting
const Index = lazy(() => import("./pages/Index"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Admin = lazy(() => import("./pages/Admin"));
const Verify = lazy(() => import("./pages/Verify"));
const Changelog = lazy(() => import("./pages/Changelog"));
const Docs = lazy(() => import("./pages/Docs"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-black">
    <div className="w-8 h-8 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
  </div>
);

const App = () => (
  <MotionConfig reducedMotion="user">
  <HelmetProvider>
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <SiteNav />
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/results" element={<Navigate to="/" replace />} />
              <Route path="/migrate" element={<Navigate to="/changelog" replace />} />
              <Route path="/compare" element={<Navigate to="/" replace />} />
              <Route path="/share/:id" element={<Navigate to="/" replace />} />
              <Route path="/playground" element={<Navigate to="/" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/sessions" element={<Navigate to="/" replace />} />
              <Route path="/session/share/:shareId" element={<Navigate to="/" replace />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/developers" element={<Navigate to="/docs" replace />} />
              <Route path="/recipes" element={<Navigate to="/docs" replace />} />
              <Route path="/scorecard" element={<Navigate to="/verify" replace />} />
              <Route path="/verify" element={<Verify />} />
              <Route path="/changelog" element={<Changelog />} />
              <Route path="/docs" element={<Docs />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/alternatives" element={<Navigate to="/" replace />} />
              <Route path="/alternatives/:slug" element={<Navigate to="/" replace />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <SiteFooter />
          </Suspense>
          <CookieConsent />
        </BrowserRouter>
        <ConsentedAnalytics />
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
  </HelmetProvider>
  </MotionConfig>
);

export default App;
