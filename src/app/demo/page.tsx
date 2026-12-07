import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Fingerprint,
  ListChecks,
  ShieldCheck,
  Timer,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AccentCard,
  ACCENTS,
  GRID,
  HeroNav,
  SiteFooter,
} from "@/components/site";
import { DemoExperience } from "./demo-client";

export const metadata: Metadata = {
  title: "A working agent you can try | grantedison",
  description:
    "Start a real request, watch each step an AI agent takes, and see what "
    + "it refuses to do. Sandboxed, rate-limited and explained in plain "
    + "words.",
};

/** How the demo stays safe. Each of these is enforced on the server. */
const RAILS = [
  {
    icon: Fingerprint,
    accent: "violet",
    title: "A named identity, not an email",
    body: "The page sends the name of a demo identity. The address it maps "
      + "to is held on the server, so nobody can type someone else's address "
      + "and borrow their authority.",
  },
  {
    icon: ListChecks,
    accent: "blue",
    title: "A fixed list, not a prompt",
    body: "You choose a task from a short list. There is no free-text route "
      + "to talk the agent into other work.",
  },
  {
    icon: ShieldCheck,
    accent: "emerald",
    title: "Checks inside the actions",
    body: "Every action the agent can take re-checks its own authority at "
      + "the moment it runs. The sandbox uses made-up identities and is not "
      + "a customer environment.",
  },
  {
    icon: Timer,
    accent: "amber",
    title: "Rate limited",
    body: "Each run spends real money on the model, about $0.03, so runs "
      + "are capped per visitor and per day. If it says it is busy, that is "
      + "the limiter working.",
  },
] as const;

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="relative overflow-hidden bg-gradient-to-br from-[#12233b] via-[#1F4E79] to-[#2f6ea8] text-white">
        <div
          className="absolute inset-0 opacity-30"
          style={{ backgroundImage: GRID }}
          aria-hidden
        />
        <HeroNav />
        <div className="relative mx-auto max-w-6xl px-6 pb-16 pt-8">
          <div className="max-w-3xl">
            <Badge
              variant="outline"
              className="mb-4 border-white/30 bg-white/10 text-[11px] tracking-wide text-white"
            >
              A real agent, on real systems, in a sandbox
            </Badge>
            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Watch a real agent work.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-white/80">
              Pick a request and start it. A real conversation opens, the
              request is handed to an AI agent, and you get an answer in
              seconds while the agent carries on in the background and writes
              up what it found. The panel on the right explains each step as
              it happens.
            </p>
            <p className="mt-4 max-w-2xl text-sm text-white/60">
              Under the hood: Amazon Connect for the conversation, a Claude
              agent running on AWS Bedrock AgentCore, and a sandboxed service
              desk with made-up identities.
            </p>
          </div>
        </div>
      </header>

      <DemoExperience />

      {/* ---------- rails ---------- */}
      <section className="border-t bg-muted/30">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-2xl font-bold tracking-tight">
            Why this can sit on the open internet
          </h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            The interesting part is what it refuses. These limits are enforced
            on the server, and the page cannot loosen them.
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {RAILS.map((r) => {
              const a = ACCENTS[r.accent];
              return (
                <AccentCard key={r.title} accent={r.accent}>
                  <div className={`inline-flex rounded-xl p-2.5 ${a.tile}`}>
                    <r.icon className="h-5 w-5" />
                  </div>
                  <h3 className={`mt-4 text-lg font-semibold ${a.text}`}>
                    {r.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {r.body}
                  </p>
                </AccentCard>
              );
            })}
          </div>
          <p className="mt-6 max-w-3xl text-sm text-muted-foreground">
            On a phone line the same design adds a one-time passcode check
            before anything runs. Proving who someone is and deciding what
            they may do are separate jobs, and the platform treats them that
            way.
          </p>
        </div>
      </section>

      {/* ---------- next step ---------- */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-2xl font-bold tracking-tight">
          Want this on one of your processes?
        </h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          A 20 minute call is enough to say whether we can help and what a
          fixed-price first step would look like.
        </p>
        <Button
          asChild
          size="lg"
          className="mt-6 bg-[#FF9900] text-[#12233b] hover:bg-[#ffad33]"
        >
          <Link href="/#contact">
            Book a call <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </section>

      <SiteFooter />
    </div>
  );
}
