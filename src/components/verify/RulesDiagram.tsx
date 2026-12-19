// Claims arrive loose, are pulled through one fixed order, and leave sorted
// into the four decisions. Drawn with one repeated square, no arrows.

type Sq = { u: number; v: number; fill: string; o: number };

function build(): Sq[] {
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const out: Sq[] = [];
  // Loose: scattered claims in two pale tones.
  for (let i = 0; i < 56; i++) out.push({ u: 16 + rnd() * 350, v: 14 + rnd() * 230, fill: "hsl(var(--foreground))", o: i % 3 === 0 ? 0.38 : 0.18 });
  // Pulled into a ribbon three squares high.
  for (let c = 0; c < 26; c++) for (let r = 0; r < 3; r++) out.push({ u: 418 + c * 14, v: 114 + r * 14, fill: "hsl(var(--foreground))", o: 0.6 });
  // Sorted: one neat row per decision.
  const rows: Array<[string, number]> = [["hsl(var(--accent))", 22], ["#fbbf24", 14], ["#fb923c", 8], ["#ef4444", 11]];
  rows.forEach(([fill, n], r) => { for (let c = 0; c < n; c++) out.push({ u: 824 + c * 14, v: 66 + r * 40, fill, o: 1 }); });
  return out;
}
const SQUARES = build();
const LABEL = "Loose claims on the left are pulled into one ordered line, then leave sorted into four rows: allow, correct, escalate and block.";

export function RulesDiagram() {
  return (
    <>
      <svg viewBox="0 0 1200 258" role="img" aria-label={LABEL} className="hidden md:block w-full h-auto">
        {SQUARES.map((s, i) => <rect key={i} x={s.u} y={s.v} width="11" height="11" fill={s.fill} fillOpacity={s.o} />)}
      </svg>
      {/* On a phone the same drawing runs top to bottom. */}
      <svg viewBox="0 0 258 520" role="img" aria-label={LABEL} className="md:hidden w-full max-w-[16rem] h-auto mx-auto">
        {SQUARES.filter((_, i) => i % 2 === 0).map((s, i) => <rect key={i} x={s.v} y={s.u * 0.43} width="8" height="8" fill={s.fill} fillOpacity={s.o} />)}
      </svg>
    </>
  );
}
