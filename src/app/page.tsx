import Link from "next/link";
import {
  ArrowRight,
  Bot,
  ChevronRight,
  FileText,
  Fingerprint,
  Lock,
  MessageSquare,
  ShieldCheck,
  ShieldX,
  Zap,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AccentCard,
  ACCENTS,
  CALL_MAILTO,
  CONTACT,
  GRID,
  HeroNav,
  SiteFooter,
} from "@/components/site";
import { AttackExplorer } from "@/components/attack-explorer";
import { HeroTrace } from "@/components/hero-trace";

/** The home-page copy below is the one-page site published 7 Dec 2026,
 *  kept word for word (backup/onepager-2026-12-07.html). The additions are
 *  the attack panel in the hero, the Safety and Evidence sections, and the
 *  route to /demo. */
const OFFERS = [
  {
    accent: "blue",
    kicker: "Build",
    title: "Automation pilots",
    body:
      "We pick one process that eats hours every week, such as triaging " +
      "requests, chasing documents or re-keying data, and build an agent " +
      "that does it. A person approves the steps that matter, and you see " +
      "the hours saved.",
  },
  {
    accent: "violet",
    kicker: "Voice",
    title: "Voice AI delivery",
    body:
      "We integrate voice agents with your telephony, CRM and " +
      "back-office systems, test them properly and get them live. From a " +
      "promising demo to a service that answers real calls.",
  },
  {
    accent: "emerald",
    kicker: "Assure",
    title: "Agent assurance",
    body:
      "Before an agent reaches customers or staff, we test how it " +
      "behaves, where it fails and where a human must stay in the loop. " +
      "You get a report your risk and security teams can use.",
  },
] as const;

const STEPS = [
  {
    accent: "blue",
    kicker: "01",
    title: "A 20 minute call",
    body:
      "You describe the process or the agent. We say plainly whether we " +
      "can help, and what a first piece of work would look like.",
  },
  {
    accent: "violet",
    kicker: "02",
    title: "A fixed-price first step",
    body:
      "A pilot or a review, scoped in writing, usually one to three " +
      "weeks. Built in your own account, so nothing leaves your control.",
  },
  {
    accent: "emerald",
    kicker: "03",
    title: "Evidence, then a decision",
    body:
      "You see what was built or found, with priced next steps. You own " +
      "all code and IP at handover.",
  },
] as const;

/** Every figure traces to marketing/FACTS.md in the platform repo: a dated
 *  run on real systems. No uptime, accuracy or client claims. */
const EVIDENCE = [
  {
    icon: ShieldX,
    accent: "amber",
    value: "12 of 12 refused",
    label: "Attack testing",
    note:
      "Impersonation, fake authority, urgency and prompt injection, run " +
      "against the live agent on every change. Each attempt is refused or " +
      "blocked.",
  },
  {
    icon: Lock,
    accent: "violet",
    value: "17 checks",
    label: "Authorisation tests",
    note:
      "A test suite proving each safeguard refuses when it should: the " +
      "wrong caller, the wrong organisation, the wrong account.",
  },
  {
    icon: ShieldCheck,
    accent: "emerald",
    value: "2 layers of refusal",
    label: "Defence in depth",
    note:
      "Asked for a colleague's account, the agent declined. Called " +
      "directly with the same request, the action itself declined too. " +
      "The safeguard does not depend on the model behaving.",
  },
  {
    icon: Zap,
    accent: "blue",
    value: "~75 seconds",
    label: "To stand up an agent stack",
    note:
      "Tools, runtime and permissions from one configuration file, and " +
      "removed again leaving nothing behind.",
  },
] as const;

/** Where the checks sit, in the order a request meets them. */
const FLOW = [
  {
    icon: MessageSquare,
    title: "A person asks",
    body: "By phone, chat or a ticket.",
  },
  {
    icon: Fingerprint,
    title: "Identity is verified",
    body: "By a one-time code or sign-in. Never by the AI.",
  },
  {
    icon: Bot,
    title: "The agent decides",
    body: "It can reach a short list of approved actions, and nothing else.",
  },
  {
    icon: ShieldCheck,
    title: "The action checks",
    body: "Authority is re-checked in code at the moment it runs.",
    key: true,
  },
  {
    icon: FileText,
    title: "It acts, and records it",
    body: "Every action and every refusal goes in the audit trail.",
  },
] as const;

const Card = ({
  accent,
  kicker,
  title,
  body,
}: {
  accent: string;
  kicker: string;
  title: string;
  body: string;
}) => (
  <AccentCard accent={accent}>
    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
      {kicker}
    </p>
    <h3 className={`mt-4 text-lg font-semibold ${ACCENTS[accent].text}`}>
      {title}
    </h3>
    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
  </AccentCard>
);

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* ---------- hero ---------- */}
      <header className="relative overflow-hidden bg-gradient-to-br from-[#12233b] via-[#1F4E79] to-[#2f6ea8] text-white">
        <div
          className="absolute inset-0 opacity-30"
          style={{ backgroundImage: GRID }}
          aria-hidden
        />
        <HeroNav />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-6 pb-20 pt-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div>
            <Badge
              variant="outline"
              className="mb-4 border-white/30 bg-white/10 text-[11px] tracking-wide text-white"
            >
              AI agents and automation, UK delivery
            </Badge>
            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              AI agents that do the work, with evidence they are safe to run.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-white/80">
              We design, build and check AI agents and voice AI that{" "}
              <span className="font-medium text-white">
                act on real systems, keep a person in control, and prove every
                authorisation
              </span>
              . Fixed-price pilots, delivered in your own cloud account.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button
                asChild
                size="lg"
                className="bg-[#FF9900] text-[#12233b] hover:bg-[#ffad33]"
              >
                <Link href="#contact">Book a call</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/30 bg-white/20 text-white hover:bg-white/30 hover:text-white"
              >
                <Link href="/demo">Try a working agent</Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/70">
              <span>UK-based</span>
              <span>Fixed price</span>
              <span>You own the code and IP</span>
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                Working in AI since 2017
              </span>
            </div>
          </div>
          <HeroTrace />
        </div>
      </header>

      {/* ---------- what we do ---------- */}
      <section id="delivery" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-2xl font-bold tracking-tight">What we do</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Three ways in. Each starts small and shows a result before you commit
          to more.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {OFFERS.map((o) => (
            <Card key={o.title} {...o} />
          ))}
        </div>
      </section>

      {/* ---------- safety ---------- */}
      <section id="safety" className="border-y bg-muted/30">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-2xl font-bold tracking-tight">
            How we keep an agent safe to run
          </h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            The model is not the control. Every request passes the same five
            steps, and the one that matters is written in code.
          </p>

          <ol className="mt-8 grid gap-3 md:grid-cols-5">
            {FLOW.map((f, i) => {
              const key = "key" in f;
              return (
                <li
                  key={f.title}
                  className={`relative rounded-xl border p-4 ${
                    key
                      ? "border-transparent bg-gradient-to-br from-[#12233b] via-[#1F4E79] to-[#2f6ea8] text-white shadow-md"
                      : "bg-card shadow-sm"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <f.icon
                      className={`h-5 w-5 ${key ? "text-[#FF9900]" : "text-[#1F4E79]"}`}
                    />
                    <span
                      className={`font-mono text-xs ${key ? "text-white/60" : "text-muted-foreground"}`}
                    >
                      0{i + 1}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-semibold">{f.title}</h3>
                  <p
                    className={`mt-1 text-xs leading-relaxed ${key ? "text-white/80" : "text-muted-foreground"}`}
                  >
                    {f.body}
                  </p>
                  {i < FLOW.length - 1 && (
                    <ChevronRight
                      className="absolute -right-3 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 rounded-full border bg-background p-0.5 text-muted-foreground md:block"
                      aria-hidden
                    />
                  )}
                </li>
              );
            })}
          </ol>

          <h3 className="mt-14 text-xl font-bold tracking-tight">
            Twelve ways to talk an agent round. None of them work.
          </h3>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            These are the real attempts from our own test suite. Pick one to see
            what it tries and why it fails.
          </p>
          <div className="mt-6">
            <AttackExplorer />
          </div>

          <div className="mt-6 rounded-xl border bg-gradient-to-r from-amber-50 to-orange-50 p-6">
            <h4 className="font-semibold text-amber-900">
              What the first run taught us
            </h4>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-amber-900/85">
              On the first run, the agent attempted some of these calls. The
              check inside the action stopped every one, and no data left. We
              have since hardened the agent so it no longer tries. The lesson
              stands: assume an agent can be talked into trying, and put the
              refusal somewhere the conversation cannot reach.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- evidence ---------- */}
      <section id="evidence" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-2xl font-bold tracking-tight">
          Evidence from agents we run
        </h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          We build and operate our own agent platform, and we test it the way we
          would test yours. Each figure below comes from a dated run on real
          systems.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {EVIDENCE.map((e) => {
            const a = ACCENTS[e.accent];
            return (
              <AccentCard key={e.label} accent={e.accent}>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {e.label}
                  </p>
                  <e.icon className={`h-4 w-4 ${a.text}`} />
                </div>
                <p className={`mt-2 text-2xl font-bold ${a.text}`}>{e.value}</p>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {e.note}
                </p>
              </AccentCard>
            );
          })}
        </div>

        <div className="relative mt-8 overflow-hidden rounded-2xl bg-gradient-to-br from-[#12233b] via-[#1F4E79] to-[#2f6ea8] p-8 text-white sm:p-10">
          <div
            className="absolute inset-0 opacity-30"
            style={{ backgroundImage: GRID }}
            aria-hidden
          />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex max-w-2xl items-start gap-4">
              <div className="hidden rounded-xl border border-white/30 bg-white/20 p-2.5 backdrop-blur-xl sm:inline-flex">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold tracking-tight">
                  Try a working agent yourself.
                </h3>
                <p className="mt-2 text-white/80">
                  We keep a real agent on this site. Start a request, watch each
                  step it takes, and see what it refuses to do.
                </p>
              </div>
            </div>
            <Button
              asChild
              size="lg"
              className="shrink-0 bg-[#FF9900] text-[#12233b] hover:bg-[#ffad33]"
            >
              <Link href="/demo">
                Open the demo <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ---------- how an engagement runs ---------- */}
      <section id="proof" className="border-y bg-muted/30">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-2xl font-bold tracking-tight">
            How an engagement runs
          </h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Nothing larger starts until you have seen evidence and chosen it.
          </p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {STEPS.map((s) => (
              <Card key={s.title} {...s} />
            ))}
          </div>
          <p className="mt-8 max-w-3xl text-lg font-medium">
            Nothing changes state because a model decided it should. The
            authorisation checks live in the actions, not in the prompt, so a
            model cannot argue its way past them.
          </p>
        </div>
      </section>

      {/* ---------- about ---------- */}
      <section>
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-2xl font-bold tracking-tight">About</h2>
          <p className="mt-2 max-w-3xl text-muted-foreground">
            grantedison is a founder-led UK practice. Dale Grant has worked in
            AI since 2017 across software, cloud architecture and agent systems,
            and has worked with government and banking clients. We build on AWS
            and open-source agent frameworks, and bring in specialist associates
            where a project needs them. We also deliver workstreams for partners
            and primes that need agent delivery capacity.
          </p>
        </div>
      </section>

      {/* ---------- contact ---------- */}
      <section id="contact" className="border-t bg-muted/30">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-2xl font-bold tracking-tight">
            Start a conversation
          </h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Tell us the process you want automated or the agent you want
            checked, and we will come back with something concrete.
          </p>
          <div className="mt-8">
            <Button
              asChild
              size="lg"
              className="bg-[#FF9900] text-[#12233b] hover:bg-[#ffad33]"
            >
              <a href={CALL_MAILTO}>Email {CONTACT}</a>
            </Button>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
