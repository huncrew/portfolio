"use client";
import { useEffect, useRef, useState } from "react";
import {
  Bot,
  CircleDot,
  Loader2,
  MessageSquare,
  Play,
  Terminal,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { QaChat } from "./qa-chat";

/** The demo start endpoint. It accepts a named demo identity and a task id
 *  from a server-side list; it is origin-pinned and rate-limited. */
const CHAT_START_URL =
  "https://4yxy2uoytzl2mqrixylj7vrmqa0gfpoo.lambda-url.us-east-1.on.aws/";

const TASKS = [
  {
    id: "access-review",
    label: "Access review",
    blurb: "Review what the demo user can reach.",
  },
  {
    id: "new-starter",
    label: "New starter",
    blurb: "Start a new-starter check for the demo company.",
  },
  {
    id: "offboard-check",
    label: "Offboard check",
    blurb: "Check what offboarding the demo user would touch.",
  },
] as const;

type TaskId = (typeof TASKS)[number]["id"];
type Status = "checking" | "live" | "offline";
type ChatLine = { kind: "msg" | "sys"; text: string };
type NarrationLine = { t: string; text: string };

/** What each step means, in plain words. Shared by live runs and the replay. */
const STEP = {
  sent:
    "The request leaves your browser. It carries the name of a demo identity "
    + "and a task from a fixed list, never an email address or free text. "
    + "The real address is held on the server, where this page cannot change "
    + "it.",
  accepted:
    "The contact centre accepts the conversation and issues a one-time token "
    + "for it.",
  joined:
    "The conversation is open. The request goes to a dispatcher, which "
    + "starts the agent in the background and replies straight away, so the "
    + "person asking never waits on the AI.",
  closed:
    "The conversation has ended but the work has not. The agent carries on "
    + "in the background: it checks live data in the sandbox and writes what "
    + "it finds to a ticket. The audit trail is written by the platform's "
    + "own code, not by the model.",
};

/** A real run, recorded on 16 September 2026 from the live demo. The two
 *  replies are the system's own words; the timing is what was measured. */
const RECORDED = {
  date: "16 September 2026",
  task: "access-review" as TaskId,
  firstReplyMs: 2893,
  replies: [
    "Hi — I'm the Gep Demo Co assistant. One moment while I start that for you.",
    "I've started the access review now. It runs in the background, so you "
      + "don't need to stay on the line — you'll get a message when it's "
      + "done. Your reference is 6015887F.",
  ],
};

const clock = () => new Date().toLocaleTimeString("en-GB", { hour12: false });

export const DemoExperience = () => {
  const [status, setStatus] = useState<Status>("checking");
  const [task, setTask] = useState<TaskId>("access-review");
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [chat, setChat] = useState<ChatLine[]>([]);
  const [narration, setNarration] = useState<NarrationLine[]>([]);
  const [replyMs, setReplyMs] = useState<number | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Ask the endpoint whether it is reachable before promising a live run.
  useEffect(() => {
    const ctl = new AbortController();
    const giveUp = setTimeout(() => ctl.abort(), 6000);
    fetch(CHAT_START_URL, { method: "OPTIONS", signal: ctl.signal })
      .then((r) => setStatus(r.ok ? "live" : "offline"))
      .catch(() => setStatus("offline"))
      .finally(() => clearTimeout(giveUp));
    const pending = timers.current;
    return () => {
      ctl.abort();
      clearTimeout(giveUp);
      pending.forEach(clearTimeout);
    };
  }, []);

  const say = (line: ChatLine) => setChat((c) => [...c, line]);
  const narrate = (text: string, t = clock()) =>
    setNarration((n) => [...n, { t, text }]);

  const reset = () => {
    setRunning(true);
    setDone(false);
    setChat([]);
    setNarration([]);
    setReplyMs(null);
  };

  /** Play back the recorded run at roughly its original pace. */
  const replay = () => {
    reset();
    let at = 0;
    const step = (delay: number, fn: () => void) => {
      at += delay;
      timers.current.push(setTimeout(fn, at));
    };
    const t = (s: number) => `+${s.toFixed(1)}s`;
    step(0, () => narrate(STEP.sent, t(0)));
    step(1000, () => narrate(STEP.accepted, t(1.0)));
    step(900, () => {
      say({ kind: "sys", text: "Connected. The request is being handed over." });
      narrate(STEP.joined, t(1.9));
    });
    step(1000, () => {
      say({ kind: "msg", text: RECORDED.replies[0] });
      setReplyMs(RECORDED.firstReplyMs);
      narrate(
        `First reply ${RECORDED.firstReplyMs}ms after the request left the `
          + "page, as measured on the recorded run.",
        t(2.9),
      );
    });
    step(1200, () => say({ kind: "msg", text: RECORDED.replies[1] }));
    step(900, () => {
      say({ kind: "sys", text: "Conversation finished." });
      narrate(STEP.closed, t(5.0));
      setRunning(false);
      setDone(true);
    });
  };

  /** Start a real run against the live agent. */
  const runLive = async () => {
    reset();
    try {
      narrate(STEP.sent);
      const t0 = performance.now();
      const r = await fetch(CHAT_START_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ identity: "demo-user", task }),
      });
      const started = await r.json().catch(() => ({}));
      if (r.status === 429) {
        narrate(
          "The rate limiter said no. Each run spends real money on the "
            + "model, so runs are capped per visitor and per day. Try again "
            + "later.",
        );
        setRunning(false);
        return;
      }
      if (!r.ok) {
        narrate(
          `The endpoint refused (${started.error || r.status}). It does not `
            + "repeat what was sent or hint at what would have been "
            + "accepted.",
        );
        setRunning(false);
        return;
      }
      narrate(STEP.accepted);

      const region = started.region || "us-east-1";
      const cr = await fetch(
        `https://participant.connect.${region}.amazonaws.com/participant/connection`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "X-Amz-Bearer": started.participantToken,
          },
          body: JSON.stringify({
            Type: ["WEBSOCKET", "CONNECTION_CREDENTIALS"],
          }),
        },
      );
      const conn = await cr.json();
      if (!cr.ok) throw new Error("participant connection failed");

      const ws = new WebSocket(conn.Websocket.Url);
      let gotReply = false;
      ws.onopen = () => {
        ws.send(
          JSON.stringify({
            topic: "aws/subscribe",
            content: { topics: ["aws/chat"] },
          }),
        );
        say({ kind: "sys", text: "Connected. The request is being handed over." });
        narrate(STEP.joined);
      };
      ws.onerror = () => {
        say({ kind: "sys", text: "Connection error." });
        setRunning(false);
      };
      ws.onclose = () => {
        setRunning(false);
        setDone(true);
        narrate(STEP.closed);
      };
      ws.onmessage = (evt) => {
        let item;
        try {
          const frame = JSON.parse(evt.data);
          if (frame.topic !== "aws/chat" || !frame.content) return;
          item = JSON.parse(frame.content);
        } catch {
          return;
        }
        if (item.Type === "MESSAGE" && item.Content) {
          say({ kind: "msg", text: item.Content });
          if (!gotReply) {
            gotReply = true;
            const ms = Math.round(performance.now() - t0);
            setReplyMs(ms);
            narrate(
              `First reply ${ms}ms after the request left this page, `
                + "measured on this run.",
            );
          }
        }
        if (
          item.Type === "EVENT"
          && item.ContentType
          && item.ContentType.endsWith("chat.ended")
        ) {
          say({ kind: "sys", text: "Conversation finished." });
        }
      };
    } catch {
      // The live path failed outright: say so and fall back to the recording.
      setStatus("offline");
      setRunning(false);
      setChat([]);
      setNarration([]);
    }
  };

  const offline = status === "offline";

  return (
    <>
      <section className="mx-auto max-w-6xl px-6 py-12">
        {/* status */}
        <div
          className={`mb-6 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            status === "live"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : offline
                ? "border-amber-200 bg-amber-50 text-amber-900"
                : "bg-muted/40 text-muted-foreground"
          }`}
        >
          {status === "checking" && (
            <>
              <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin" />
              Checking the live agent…
            </>
          )}
          {status === "live" && (
            <>
              <span className="mt-1.5 h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-500" />
              The agent is live. The button below starts a real run.
            </>
          )}
          {offline && (
            <>
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-500" />
              <span>
                Live runs are paused at the moment. The button below plays a
                recording of a real run from {RECORDED.date}, with the
                agent&apos;s own replies and the timing we measured.
              </span>
            </>
          )}
        </div>

        {/* task picker */}
        <div className="flex flex-wrap items-end gap-3">
          <div className="grid gap-2 sm:grid-cols-3">
            {TASKS.map((t) => {
              const unavailable = offline && t.id !== RECORDED.task;
              const selected = offline ? t.id === RECORDED.task : task === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTask(t.id)}
                  disabled={running || unavailable || status === "checking"}
                  className={`rounded-xl border p-4 text-left transition-colors disabled:cursor-default ${
                    selected
                      ? "border-[#1F4E79] bg-blue-50/60 shadow-sm"
                      : unavailable
                        ? "bg-muted/40 opacity-60"
                        : "bg-card hover:bg-muted"
                  }`}
                >
                  <p className="text-sm font-semibold">{t.label}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {unavailable ? "Live runs only." : t.blurb}
                  </p>
                </button>
              );
            })}
          </div>
          <Button
            size="lg"
            onClick={offline ? replay : runLive}
            disabled={running || status === "checking"}
            className="bg-[#FF9900] text-[#12233b] hover:bg-[#ffad33]"
          >
            {running ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Running…
              </>
            ) : (
              <>
                <Play className="mr-2 h-4 w-4" />
                {offline ? "Play the recorded run" : "Start a real run"}
              </>
            )}
          </Button>
        </div>

        {/* split screen: conversation | explanation */}
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <div className="rounded-xl border bg-card shadow-sm">
            <div className="flex items-center gap-2 border-b px-5 py-3">
              <MessageSquare className="h-4 w-4 text-[#1F4E79]" />
              <p className="text-sm font-semibold">What the person sees</p>
              {replyMs !== null && (
                <span className="ml-auto rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  first reply {replyMs}ms
                </span>
              )}
            </div>
            <div className="min-h-56 space-y-2 p-5">
              {chat.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  {offline
                    ? "Press play to watch the recorded conversation."
                    : "Pick a task and press start. A real conversation opens "
                      + "as a demo user, a made-up identity in the sandbox."}
                </p>
              )}
              {chat.map((l, i) =>
                l.kind === "msg" ? (
                  <div key={i} className="rounded-xl bg-muted px-4 py-2.5 text-sm">
                    {l.text}
                  </div>
                ) : (
                  <p
                    key={i}
                    className="flex items-center gap-2 text-xs text-muted-foreground"
                  >
                    <CircleDot className="h-3 w-3" /> {l.text}
                  </p>
                ),
              )}
              {done && (
                <div className="mt-3 rounded-xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-teal-50 px-4 py-3 text-sm text-emerald-900">
                  <Bot className="mb-1 h-4 w-4" />
                  The conversation is over. The agent is not. Its findings land
                  on a ticket in the sandbox desk about a minute later. The
                  person gets an instant answer and the real work happens
                  behind it.
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border bg-card shadow-sm">
            <div className="flex items-center gap-2 border-b px-5 py-3">
              <Terminal className="h-4 w-4 text-[#1F4E79]" />
              <p className="text-sm font-semibold">What is actually happening</p>
            </div>
            <div className="min-h-56 p-5">
              {narration.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Each step of the real path is explained here as it happens:
                  what the system is doing and why it is built that way. No
                  raw data, no identifiers.
                </p>
              )}
              <div className="space-y-3">
                {narration.map((n, i) => (
                  <div key={i} className="flex gap-3">
                    <span className="w-14 shrink-0 font-mono text-xs text-muted-foreground">
                      {n.t}
                    </span>
                    <p className="text-sm leading-relaxed">{n.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The question-and-answer agent only makes sense live. */}
      {status === "live" && (
        <section className="border-t">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <div className="grid items-start gap-10 lg:grid-cols-2">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">
                  Ask an agent that only gives approved answers
                </h2>
                <p className="mt-3 max-w-xl text-muted-foreground">
                  This agent answers from a set of answers an operator has
                  approved, and nothing else. Ask a question sideways and it
                  still finds the approved answer. Ask something off the list
                  and it hands you to a person. On a public channel, an
                  invented answer about payments or legal duties is worse than
                  none.
                </p>
                <p className="mt-3 max-w-xl text-sm text-muted-foreground">
                  The answers here belong to a made-up licensing service. The
                  same conversation can run over WhatsApp or a phone line.
                </p>
              </div>
              <QaChat />
            </div>
          </div>
        </section>
      )}
    </>
  );
};
