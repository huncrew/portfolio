"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Mic, MicOff, OctagonX, PhoneOff } from "lucide-react";
import type { LocalDataTrack, RemoteVideoTrack, Room } from "livekit-client";

const API = process.env.NEXT_PUBLIC_LIVEKIT_DEMO_API ?? "https://livekit.dalegrant.dev";
const ROBOT = "robot-1";

// Mirrors server/world.py. Letters are racking, D is the dock.
const GRID = [
  "####################", "#..................#", "#..................#", "#..AAAA..BBBB..CC..#",
  "#..AAAA..BBBB..CC..#", "#..................#", "#..................#", "#..AAAA..BBBB..CC..#",
  "#..AAAA..BBBB..CC..#", "#..................#", "#..................#", "#........DD........#",
  "#..................#", "####################",
];
const CELL = 24;
const FILL: Record<string, string> = { "#": "#334155", A: "#0e7490", B: "#7e22ce", C: "#c2410c", D: "#047857" };

type Telemetry = {
  x: number; y: number; h: number; v: number; battery: number; mode: string;
  goal: string | null; path: [number, number][]; lidar: number[];
};
type Phase = "checking" | "offline" | "ready" | "connecting" | "live" | "ended";
type Line = { id: string; who: "you" | "agent"; text: string };
type Event = { id: number; kind: string; text: string };

const VOICES = [
  { mode: "pipeline", name: "Three models", detail: "Amazon Transcribe listens, Claude thinks, Amazon Polly speaks" },
  { mode: "sonic", name: "One speech model", detail: "Amazon Nova Sonic hears and speaks directly" },
] as const;

const KEYS: Record<string, "up" | "down" | "left" | "right"> = {
  ArrowUp: "up", w: "up", ArrowDown: "down", s: "down", ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right",
};
const MODES: Record<string, string> = {
  idle: "Waiting", manual: "You are driving", mission: "On a mission", estop: "Emergency stop",
};

function drawMap(canvas: HTMLCanvasElement, t: Telemetry) {
  const g = canvas.getContext("2d");
  if (!g) return;
  g.clearRect(0, 0, canvas.width, canvas.height);
  GRID.forEach((row, y) => [...row].forEach((c, x) => {
    if (FILL[c]) { g.fillStyle = FILL[c]; g.fillRect(x * CELL, y * CELL, CELL, CELL); }
  }));
  g.font = "600 13px sans-serif";
  g.fillStyle = "#f8fafc";
  g.textAlign = "center";
  for (const [name, x, y] of [["A", 5, 4], ["B", 11, 4], ["C", 16, 4], ["A", 5, 8], ["B", 11, 8], ["C", 16, 8], ["Dock", 10, 11.5]] as const) {
    g.fillText(name, x * CELL, y * CELL + 5);
  }
  const rx = t.x * CELL, ry = t.y * CELL;
  g.beginPath();
  t.lidar.forEach((d, i) => {
    const a = t.h - Math.PI + (i / t.lidar.length) * Math.PI * 2;
    g.lineTo(rx + Math.cos(a) * d * CELL, ry + Math.sin(a) * d * CELL);
  });
  g.closePath();
  g.fillStyle = "rgba(52, 211, 153, 0.14)";
  g.fill();
  if (t.path.length) {
    g.beginPath();
    g.moveTo(rx, ry);
    t.path.forEach(([x, y]) => g.lineTo(x * CELL, y * CELL));
    g.strokeStyle = "#fbbf24"; g.lineWidth = 2; g.setLineDash([5, 5]); g.stroke(); g.setLineDash([]);
    const [gx, gy] = t.path[t.path.length - 1];
    g.beginPath(); g.arc(gx * CELL, gy * CELL, 6, 0, Math.PI * 2); g.fillStyle = "#fbbf24"; g.fill();
  }
  g.save();
  g.translate(rx, ry); g.rotate(t.h);
  g.beginPath(); g.moveTo(11, 0); g.lineTo(-8, 8); g.lineTo(-4, 0); g.lineTo(-8, -8); g.closePath();
  g.fillStyle = t.mode === "estop" ? "#f87171" : "#34d399"; g.fill();
  g.restore();
}

export function LiveKitDemo() {
  const [phase, setPhase] = useState<Phase>("checking");
  const [mode, setMode] = useState<(typeof VOICES)[number]["mode"]>("pipeline");
  const [error, setError] = useState("");
  const [tele, setTele] = useState<Telemetry | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [muted, setMuted] = useState(false);
  const [left, setLeft] = useState(0);
  const [agentState, setAgentState] = useState("");
  const [rtt, setRtt] = useState<number | null>(null);

  const [camera, setCamera] = useState<RemoteVideoTrack | null>(null);

  const room = useRef<Room | null>(null);
  const control = useRef<LocalDataTrack | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const map = useRef<HTMLCanvasElement>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const held = useRef(new Set<string>());
  const seq = useRef(0);
  const eventId = useRef(0);

  useEffect(() => {
    fetch(`${API}/health`).then((r) => setPhase(r.ok ? "ready" : "offline")).catch(() => setPhase("offline"));
    return () => { room.current?.disconnect(); };
  }, []);

  useEffect(() => { if (tele && map.current) drawMap(map.current, tele); }, [tele]);
  // The camera can arrive before the video element is on the page, so attach once both exist.
  useEffect(() => {
    const el = video.current;
    if (phase !== "live" || !camera || !el) return;
    camera.attach(el);
    return () => { camera.detach(el); };
  }, [phase, camera]);
  useEffect(() => { transcript.current?.scrollTo({ top: transcript.current.scrollHeight }); }, [lines]);

  const addEvent = useCallback((kind: string, text: string) => {
    setEvents((e) => [{ id: ++eventId.current, kind, text }, ...e].slice(0, 30));
  }, []);

  const start = async () => {
    setPhase("connecting"); setError(""); setLines([]); setEvents([]); setTele(null); setMuted(false); setRtt(null);
    try {
      const { Room: LkRoom, RoomEvent, Track } = await import("livekit-client");
      const r = new LkRoom({ adaptiveStream: true, dynacast: true });
      room.current = r;

      r.on(RoomEvent.TrackSubscribed, (track) => {
        if (track.kind === Track.Kind.Video) setCamera(track as RemoteVideoTrack);
        if (track.kind === Track.Kind.Audio) document.body.appendChild(track.attach());
      });
      r.on(RoomEvent.TrackUnsubscribed, (track) => track.detach().forEach((el) => el.remove()));
      r.on(RoomEvent.ParticipantAttributesChanged, (_c, p) => {
        if (p.attributes["lk.agent.state"]) setAgentState(p.attributes["lk.agent.state"]);
      });
      r.on(RoomEvent.Disconnected, () => { held.current.clear(); control.current = null; setCamera(null); setPhase("ended"); });
      r.on(RoomEvent.DataTrackPublished, async (track) => {
        if (track.info.name !== "robot.telemetry") return;
        const decode = new TextDecoder();
        const reader = track.subscribe().getReader(); // Safari cannot for-await a ReadableStream
        for (;;) {
          const { done, value } = await reader.read();
          if (done) return;
          setTele(JSON.parse(decode.decode(value.payload)));
        }
      });
      r.registerTextStreamHandler("demo.events", async (reader) => {
        const e = JSON.parse(await reader.readAll());
        addEvent(e.kind, e.text);
      });
      r.registerTextStreamHandler("lk.transcription", async (reader, from) => {
        const id = reader.info.attributes?.["lk.segment_id"] ?? reader.info.id;
        const who = from.identity.startsWith("operator-") ? "you" : "agent";
        let text = "";
        for await (const chunk of reader) {
          text += chunk;
          const now = text;
          if (!now.trim()) continue;
          setLines((all) => {
            const at = all.findIndex((l) => l.id === id);
            if (at < 0) return [...all, { id, who, text: now }];
            const next = [...all];
            next[at] = { id, who, text: now };
            return next;
          });
        }
      });

      const res = await fetch(`${API}/session`, {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ mode }),
      });
      const s = await res.json();
      if (!res.ok) throw new Error(s.error ?? "The demo could not start.");
      await r.connect(s.url, s.token);
      await r.localParticipant.setMicrophoneEnabled(true);
      control.current = await r.localParticipant.publishDataTrack({ name: "robot.control" });
      setLeft(s.seconds);
      setPhase("live");
    } catch (e) {
      const denied = e instanceof DOMException && e.name === "NotAllowedError";
      await room.current?.disconnect();
      setPhase("ready");
      setError(denied ? "The demo needs your microphone. Allow it in the browser, then start again."
        : e instanceof Error ? e.message : "The demo could not start.");
    }
  };

  // Countdown, plus a real round trip to the robot every three seconds.
  useEffect(() => {
    if (phase !== "live") return;
    const tick = setInterval(() => setLeft((n) => Math.max(0, n - 1)), 1000);
    const ping = setInterval(async () => {
      const t = performance.now();
      try {
        await room.current?.localParticipant.performRpc({ destinationIdentity: ROBOT, method: "robot.status", payload: "{}" });
        setRtt(Math.round(performance.now() - t));
      } catch { setRtt(null); }
    }, 3000);
    return () => { clearInterval(tick); clearInterval(ping); };
  }, [phase]);

  // Steering: 20 frames a second while a key is held. When frames stop, the robot stops itself.
  useEffect(() => {
    if (phase !== "live") return;
    const encoder = new TextEncoder();
    let wasMoving = false;
    const send = setInterval(() => {
      const h = held.current;
      const v = Number(h.has("up")) - Number(h.has("down"));
      const w = Number(h.has("right")) - Number(h.has("left"));
      const moving = v !== 0 || w !== 0;
      if (moving || wasMoving) {
        control.current?.tryPush({ payload: Uint8Array.from(encoder.encode(JSON.stringify({ seq: ++seq.current, v, w: w * 0.7 }))) });
      }
      wasMoving = moving;
    }, 50);
    const key = (down: boolean) => (e: KeyboardEvent) => {
      const dir = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (!dir || e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      if (down) held.current.add(dir); else held.current.delete(dir);
    };
    const down = key(true), up = key(false), clear = () => held.current.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      clearInterval(send); clear();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, [phase]);

  const estop = async (engage: boolean) => {
    try {
      await room.current?.localParticipant.performRpc({
        destinationIdentity: ROBOT, method: "robot.estop", payload: JSON.stringify({ engage }),
      });
      addEvent("robot", engage ? "you engaged the emergency stop" : "you released the emergency stop");
    } catch (e) { addEvent("robot", `emergency stop failed: ${e instanceof Error ? e.message : "no answer"}`); }
  };

  const toggleMute = async () => {
    await room.current?.localParticipant.setMicrophoneEnabled(muted);
    setMuted(!muted);
  };

  const pad = (dir: string, label: string, Icon: typeof ArrowUp, place: string) => (
    <button
      aria-label={label}
      className={`${place} grid place-items-center h-12 w-12 rounded-xl bg-white/10 hover:bg-white/20 active:bg-cyan-500/40 touch-none select-none`}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); held.current.add(dir); }}
      onPointerUp={() => held.current.delete(dir)}
      onPointerCancel={() => held.current.delete(dir)}
    >
      <Icon size={20} />
    </button>
  );

  if (phase !== "live") {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-8 md:p-12">
        {phase === "offline" ? (
          <>
            <h2 className="text-2xl font-semibold mb-2">The demo server is switched off right now</h2>
            <p className="text-gray-400 max-w-xl">
              I run it on demand to keep costs down. <Link className="text-cyan-400 underline" href="/#contact">Send me a message</Link> and
              I&apos;ll turn it on, or walk you through it live.
            </p>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-semibold mb-2">{phase === "ended" ? "Call ended" : "Start a call"}</h2>
            <p className="text-gray-400 max-w-xl mb-6">
              You&apos;ll need a microphone. Try: &ldquo;Where is order 1042? Can you send the robot to check?&rdquo;
              Calls last up to five minutes. Your voice is sent to AWS to generate replies, and this demo doesn&apos;t record it.
            </p>
            <fieldset className="mb-6" disabled={phase === "connecting"}>
              <legend className="text-sm text-gray-300 mb-2">Choose how the agent works</legend>
              <div className="grid gap-3 sm:grid-cols-2 max-w-2xl">
                {VOICES.map((v) => (
                  <label key={v.mode} className={`cursor-pointer rounded-xl border p-4 ${mode === v.mode ? "border-cyan-400 bg-cyan-500/10" : "border-white/10 bg-white/5 hover:bg-white/10"}`}>
                    <input type="radio" name="voice-mode" value={v.mode} checked={mode === v.mode} onChange={() => setMode(v.mode)} className="accent-cyan-400 mr-2" />
                    <span className="font-semibold">{v.name}</span>
                    <span className="block text-sm text-gray-400 mt-1">{v.detail}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <button
              onClick={start}
              disabled={phase === "connecting" || phase === "checking"}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold bg-cyan-500 text-slate-950 hover:bg-cyan-400 disabled:opacity-60"
            >
              <Mic size={18} />
              {phase === "connecting" ? "Connecting…" : phase === "ended" ? "Call again" : "Call the warehouse"}
            </button>
            {error && <p role="alert" className="mt-4 text-amber-300">{error}</p>}
          </>
        )}
      </div>
    );
  }

  const stopped = tele?.mode === "estop";
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-gray-300">
        <span>{agentState === "speaking" ? "Agent is speaking" : agentState === "thinking" ? "Agent is thinking" : "Agent is listening"}</span>
        <span className="tabular-nums">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")} left</span>
        {rtt !== null && <span className="tabular-nums">Robot round trip {rtt} ms</span>}
        <span className="ml-auto flex gap-2">
          <button onClick={toggleMute} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20">
            {muted ? <MicOff size={16} /> : <Mic size={16} />} {muted ? "Unmute" : "Mute"}
          </button>
          <button onClick={() => room.current?.disconnect()} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20">
            <PhoneOff size={16} /> End call
          </button>
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-slate-900 overflow-hidden">
          <video ref={video} autoPlay playsInline muted className="w-full aspect-video bg-black" />
          <div className="flex items-center justify-between gap-4 p-4">
            <div className="grid grid-cols-3 gap-1.5">
              {pad("up", "Drive forward", ArrowUp, "col-start-2")}
              {pad("left", "Turn left", ArrowLeft, "col-start-1 row-start-2")}
              {pad("down", "Reverse", ArrowDown, "col-start-2 row-start-2")}
              {pad("right", "Turn right", ArrowRight, "col-start-3 row-start-2")}
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-400 mb-3">Use these, the arrow keys or WASD</p>
              <button
                onClick={() => estop(!stopped)}
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold ${stopped ? "bg-emerald-600 hover:bg-emerald-500" : "bg-red-600 hover:bg-red-500"}`}
              >
                <OctagonX size={18} /> {stopped ? "Release stop" : "Emergency stop"}
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900 p-4">
          <canvas ref={map} width={20 * CELL} height={14 * CELL} className="w-full rounded-lg bg-slate-950" aria-label="Map of the warehouse with the robot's position" />
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-300 tabular-nums">
            <span className={stopped ? "text-red-400 font-semibold" : ""}>{MODES[tele?.mode ?? "idle"]}</span>
            <span>{Math.abs(tele?.v ?? 0).toFixed(1)} m/s</span>
            <span>Battery {Math.round(tele?.battery ?? 0)}%</span>
            {tele?.goal && <span className="text-amber-300">Heading to {tele.goal.replace("_", " ")}</span>}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
          <h3 className="font-semibold mb-3">Conversation</h3>
          <div ref={transcript} className="h-56 overflow-y-auto space-y-3 text-sm">
            {lines.length === 0 && <p className="text-gray-500">The front desk will greet you in a few seconds.</p>}
            {lines.map((l) => (
              <p key={l.id} className={l.who === "you" ? "text-cyan-300" : "text-gray-200"}>
                <span className="text-gray-500">{l.who === "you" ? "You: " : "Agent: "}</span>{l.text}
              </p>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
          <h3 className="font-semibold mb-3">Under the hood</h3>
          <ul className="h-56 overflow-y-auto space-y-2 text-sm font-mono">
            {events.length === 0 && <li className="text-gray-500 font-sans">Tool calls, handovers and robot commands appear here.</li>}
            {events.map((e) => (
              <li key={e.id} className="text-gray-300 break-words">
                <span className={{ tool: "text-purple-300", rpc: "text-cyan-300", handoff: "text-amber-300" }[e.kind] ?? "text-emerald-300"}>{e.kind}</span> {e.text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
