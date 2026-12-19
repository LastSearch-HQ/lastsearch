import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { CASES } from "./cases";
import { Sheet } from "./Sheet";

// Three recorded cases, one for each decision the six scenarios produce.
const SHOWN = ["03-support-refund", "01-invoice-fraud", "04-legal-citation"]
  .map((id) => CASES.find((c) => c.id === id))
  .filter((c): c is (typeof CASES)[number] => Boolean(c));

/** The object on the counter: a marked-up sheet that slowly changes to the next case. */
export function HeroSheet() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const still = paused || reduce;

  useEffect(() => {
    if (still) return;
    const t = setInterval(() => { if (!document.hidden) setI((n) => (n + 1) % SHOWN.length); }, 5500);
    return () => clearInterval(t);
  }, [still]);

  return (
    <div className="relative mx-auto w-full max-w-[34rem]">
      <div className="grid">
        {SHOWN.map((item, n) => (
          <div
            key={item.id} aria-hidden={n !== i}
            className={`col-start-1 row-start-1 transition-opacity duration-[1600ms] ease-in-out ${n === i ? "opacity-100" : "opacity-0 pointer-events-none"}`}
          >
            <Sheet item={item} size="lg" className="h-full text-left" />
          </div>
        ))}
      </div>
      {!reduce && (
        <button
          type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play the examples" : "Pause the examples"}
          className="absolute -bottom-10 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {paused ? <Play aria-hidden="true" className="w-3.5 h-3.5" /> : <Pause aria-hidden="true" className="w-3.5 h-3.5" />}
          {paused ? "Play" : "Pause"}
        </button>
      )}
    </div>
  );
}
