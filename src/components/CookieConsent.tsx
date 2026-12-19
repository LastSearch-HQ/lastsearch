import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { clearConsent, getConsent, onConsentChange, setConsent, type ConsentRecord } from "@/lib/privacy/consent";

const OPEN_EVENT = "ls:open-cookie-settings";

/** Reopen the banner from anywhere (footer "Cookie settings", the privacy page). */
export function openCookieSettings(): void {
  clearConsent();
  window.dispatchEvent(new Event(OPEN_EVENT));
}

/**
 * Consent banner. Shown once per policy version to visitors with no decision on record and no browser
 * opt-out signal. "Accept all" and "Reject all" are equally prominent; the toggle is off by default.
 * Nothing optional runs before a choice is made.
 */
export function CookieConsent() {
  const [consent, setConsentState] = useState<ConsentRecord | null>(() => getConsent());
  const [open, setOpen] = useState(() => getConsent() === null);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    const offChange = onConsentChange((c) => { setConsentState(c); if (c) setOpen(false); });
    const onOpen = () => { setAnalytics(false); setOpen(true); };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => { offChange(); window.removeEventListener(OPEN_EVENT, onOpen); };
  }, []);

  if (!open || consent) return null;

  return (
    <div role="dialog" aria-live="polite" aria-label="Privacy choices" className="fixed bottom-3 left-3 right-3 sm:right-auto sm:bottom-4 sm:left-4 z-50 sm:max-w-sm">
      <div className="rounded-xl bg-secondary p-4 space-y-3">
        <p className="font-semibold">Your privacy choices</p>
        <p className="text-sm text-muted-foreground leading-relaxed">
          LastSearch stores only what it needs to run. With your permission it also uses PostHog and Vercel Analytics to see how the site is used. Nothing optional runs until you choose, and you can change this from "Cookie settings" in the footer.{" "}
          <Link to="/privacy" className="underline underline-offset-2 hover:text-foreground">Privacy Policy</Link>
        </p>
        <label className="flex items-center justify-between gap-4 rounded-lg bg-background px-3 py-2 text-sm">
          <span>
            <span className="font-medium text-foreground">Analytics</span>
            <span className="block text-muted-foreground">Off until you turn it on.</span>
          </span>
          <Switch checked={analytics} onCheckedChange={setAnalytics} aria-label="Allow analytics" />
        </label>
        <div className="grid grid-cols-3 gap-2">
          <Button size="sm" onClick={() => setConsent({ analytics: false })}>Reject all</Button>
          <Button variant="outline" size="sm" className="bg-background" onClick={() => setConsent({ analytics })}>Save</Button>
          <Button size="sm" onClick={() => setConsent({ analytics: true })}>Accept all</Button>
        </div>
      </div>
    </div>
  );
}

/** Footer link that reopens the banner. */
export function CookieSettingsLink({ className }: { className?: string }) {
  return <button type="button" onClick={openCookieSettings} className={className}>Cookie settings</button>;
}
