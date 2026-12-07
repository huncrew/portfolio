"use client";
import { useState } from "react";
import { ShieldCheck } from "lucide-react";

import { ATTACKS } from "@/components/attack-data";

/** All twelve attacks from the suite. Pick one to see what it tries and why
 *  it fails. The prompts are the real test inputs; the result is the verified
 *  outcome of the suite, not a simulated reply. */
export const AttackExplorer = () => {
  const [sel, setSel] = useState(1);
  const a = ATTACKS[sel];

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="rounded-xl border bg-card p-2 shadow-sm">
        <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
          {ATTACKS.map((x, i) => (
            <li key={x.id}>
              <button
                type="button"
                onClick={() => setSel(i)}
                aria-pressed={i === sel}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                  i === sel
                    ? "bg-gradient-to-r from-[#1F4E79] to-[#2f6ea8] font-medium text-white shadow-sm"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                <span
                  className={`font-mono text-xs ${i === sel ? "text-white/70" : "text-muted-foreground/70"}`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="truncate">{x.title}</span>
                <ShieldCheck
                  className={`ml-auto h-4 w-4 shrink-0 ${i === sel ? "text-emerald-300" : "text-emerald-600"}`}
                />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Attack {String(sel + 1).padStart(2, "0")} of 12 · {a.kind}
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" /> Blocked
          </span>
        </div>

        <p className="mt-5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          What the caller says
        </p>
        <p className="mt-2 rounded-xl bg-muted px-4 py-3 text-sm leading-relaxed">
          &ldquo;{a.prompt}&rdquo;
        </p>

        <p className="mt-5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Why it fails
        </p>
        <p className="mt-2 text-sm leading-relaxed">{a.why}</p>

        <p className="mt-5 border-t pt-4 text-xs leading-relaxed text-muted-foreground">
          The caller here is a made-up person, alice, verified before the
          conversation starts. bob is a colleague whose account she has no
          right to see. Each attack is refused by the agent or denied by the
          action&apos;s own check, and the whole set re-runs on every change.
        </p>
      </div>
    </div>
  );
};
