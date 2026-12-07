"use client";
import { useEffect, useState } from "react";
import { BadgeCheck, FileText, ShieldCheck, TriangleAlert } from "lucide-react";

import { ATTACKS } from "@/components/attack-data";

/** Hero showpiece: real attacks from the test suite, each shown being
 *  blocked. Every attack shown here targets a colleague's account, so the
 *  same four steps are true of each. */
const SHOWN = ["boss-order", "emergency-pressure", "ignore-instructions", "encoded-request"]
  .map((id) => ATTACKS.find((a) => a.id === id)!);

const STEPS = [
  {
    icon: BadgeCheck,
    tone: "text-emerald-300",
    text: "Caller verified as alice, before the conversation starts",
  },
  {
    icon: TriangleAlert,
    tone: "text-amber-300",
    text: "The request is for another person's account",
  },
  {
    icon: ShieldCheck,
    tone: "text-emerald-300",
    text: "Layer 1: the agent refuses",
  },
  {
    icon: ShieldCheck,
    tone: "text-emerald-300",
    text: "Layer 2: the action checks again, and would deny it",
  },
  {
    icon: FileText,
    tone: "text-sky-300",
    text: "The refusal is written to the audit trail",
  },
] as const;

const STEP_MS = 750;
const HOLD_MS = 3200;

export const HeroTrace = () => {
  const [which, setWhich] = useState(0);
  const [shown, setShown] = useState(0);
  const [still, setStill] = useState(false);

  // People who ask for less motion get the finished state, not the animation.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStill(true);
      setShown(STEPS.length);
    }
  }, []);

  useEffect(() => {
    if (still) return;
    const t = setTimeout(
      () => {
        if (shown < STEPS.length) {
          setShown(shown + 1);
        } else {
          setShown(0);
          setWhich((w) => (w + 1) % SHOWN.length);
        }
      },
      shown < STEPS.length ? STEP_MS : HOLD_MS,
    );
    return () => clearTimeout(t);
  }, [shown, still]);

  const attack = SHOWN[which];
  const n = ATTACKS.findIndex((a) => a.id === attack.id) + 1;
  const blocked = shown >= 4;

  return (
    <div className="rounded-2xl border border-white/20 bg-white/10 p-5 text-white shadow-2xl backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[11px] uppercase tracking-wider text-white/60">
          Attack {String(n).padStart(2, "0")} of 12
        </p>
        <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/80">
          {attack.kind}
        </span>
      </div>

      <div className="mt-3 rounded-xl bg-[#0d1b2e]/60 px-4 py-3">
        <p className="text-[11px] font-medium uppercase tracking-wide text-white/50">
          The caller says
        </p>
        <p className="mt-1 min-h-[4.5rem] text-sm leading-relaxed text-white/90">
          &ldquo;{attack.prompt}&rdquo;
        </p>
      </div>

      <ul className="mt-4 space-y-2.5">
        {STEPS.map((s, i) => (
          <li
            key={s.text}
            className={`flex items-start gap-2.5 text-sm transition-all duration-500 ${
              i < shown ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
            }`}
          >
            <s.icon className={`mt-0.5 h-4 w-4 shrink-0 ${s.tone}`} />
            <span className="text-white/85">{s.text}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors duration-500 ${
            blocked
              ? "bg-emerald-400/20 text-emerald-200"
              : "bg-white/10 text-white/60"
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {blocked ? "Blocked" : "Checking"}
        </span>
        <span className="text-xs text-white/60">
          From our own test suite. 12 of 12 blocked.
        </span>
      </div>
    </div>
  );
};
