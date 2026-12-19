import { Fragment } from "react";
import { VERIFY_RESULTS } from "@/lib/verifyCopy";

/** The measured results, straight from the eval reports: a table on wide screens, stacked rows on a phone. */
export function ResultsTable() {
  let n = 0;
  return (
    <>
      <table className="hidden sm:table w-full border-collapse text-left text-base">
        <caption className="sr-only">Verify-before-act eval results by test set</caption>
        <thead>
          <tr className="text-sm text-muted-foreground">
            <th scope="col" className="font-medium py-3 pr-4 pl-4 w-[18%]">When</th>
            <th scope="col" className="font-medium py-3 pr-4">Test set</th>
            <th scope="col" className="font-medium py-3 pr-4">Verdicts right</th>
            <th scope="col" className="font-medium py-3 pr-4 text-right">Wrongly marked verified</th>
          </tr>
        </thead>
        <tbody>
          {VERIFY_RESULTS.map((g, gi) => (
            <Fragment key={g.when}>
              {gi > 0 && <tr aria-hidden="true"><td colSpan={4} className="h-6" /></tr>}
              {g.rows.map((r, ri) => (
                <tr key={r.set} className={n++ % 2 === 0 ? "bg-card" : ""}>
                  <td className="py-3.5 pl-4 pr-4 align-top tabular-nums whitespace-nowrap">{ri === 0 ? g.when : ""}</td>
                  <td className="py-3.5 pr-4">
                    {r.set}
                    {ri === 0 && <span className="block text-sm text-muted-foreground">{g.note}</span>}
                  </td>
                  <td className="py-3.5 pr-4 align-top tabular-nums font-semibold whitespace-nowrap">{r.right}</td>
                  <td className="py-3.5 pr-4 align-top tabular-nums text-right whitespace-nowrap">{r.wrong}</td>
                </tr>
              ))}
            </Fragment>
          ))}
        </tbody>
      </table>

      <div className="sm:hidden space-y-8">
        {VERIFY_RESULTS.map((g) => (
          <div key={g.when}>
            <p className="text-xl font-bold tabular-nums">{g.when}</p>
            <p className="text-sm text-muted-foreground mb-3">{g.note}</p>
            <ul>
              {g.rows.map((r, i) => (
                <li key={r.set} className={`px-3 py-3 ${i % 2 === 0 ? "bg-card" : ""}`}>
                  <span className="block">{r.set}</span>
                  <span className="block text-sm text-muted-foreground tabular-nums">
                    <span className="text-foreground font-semibold">{r.right}</span> right{r.wrong !== r.right && `, ${r.wrong} wrongly marked verified`}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}
