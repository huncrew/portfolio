import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Bot, KeyRound, Radio, ShieldCheck } from "lucide-react";

import { ArchDiagram } from "./arch-diagram";
import { LiveKitDemo } from "./livekit-client";

export const metadata: Metadata = {
  title: "LiveKit demo: talk to an agent, watch it move a robot | Dale Grant",
  description:
    "A voice agent, a specialist handover and a simulated robot sharing one LiveKit room, "
    + "self-hosted on AWS, with a choice of separate speech models or one speech-to-speech model.",
};

const CHOICES = [
  {
    icon: Radio,
    title: "Each kind of data gets the right channel",
    body: "Sensor readings and steering go over data tracks, where a late packet is worth less than the "
      + "next one. Missions go over RPC, because the agent needs to know if the robot said yes or no.",
  },
  {
    icon: ShieldCheck,
    title: "Safety sits on the robot",
    body: "The robot stops if steering commands dry up, only accepts known destinations, and holds an "
      + "emergency stop that the AI cannot release. None of that depends on a prompt.",
  },
  {
    icon: Bot,
    title: "Two agents with separate jobs",
    body: "The front desk can look up orders but has no robot tools. Only the floor operator can move "
      + "anything, so each agent has a short prompt and a small set of permissions.",
  },
  {
    icon: KeyRound,
    title: "A token for one room, for a few minutes",
    body: "Every visitor gets a private room and a short-lived token that works nowhere else. Calls are "
      + "limited by time, by visitor and by day, and the room is deleted when you leave.",
  },
] as const;

export default function LiveKitPage() {
  return (
    <div className="relative bg-slate-950 text-white min-h-screen overflow-x-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-cyan-500/10 via-transparent to-transparent rounded-full blur-3xl" />
      </div>

      <nav className="relative z-10 max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
          Dale Grant
        </Link>
        <Link href="/" className="text-sm text-gray-400 hover:text-white transition-colors flex items-center gap-2">
          <ArrowLeft size={16} /> Back to portfolio
        </Link>
      </nav>

      <section className="relative px-6 pt-10 pb-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-5 max-w-3xl">
            Ask for your order. The agent sends a robot to find it.
          </h1>
          <p className="text-lg text-gray-400 max-w-3xl leading-relaxed">
            You, two voice agents and a robot share one LiveKit room. Talk to the front desk, get handed to the
            floor operator, and watch the robot go. The voices and the realtime network are real. The warehouse,
            the orders and the robot are simulated.
          </p>
        </div>
      </section>

      <section className="relative px-6 pb-16">
        <div className="max-w-6xl mx-auto">
          <LiveKitDemo />
        </div>
      </section>

      <section className="relative px-6 py-16 bg-slate-900/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold mb-3">How it fits together</h2>
          <p className="text-gray-400 max-w-3xl mb-8">
            LiveKit treats a person, an AI agent and a machine the same way: each one joins a room and publishes
            or subscribes to what it needs. A phone caller would be one more participant.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-slate-950/60 p-4">
            <ArchDiagram />
          </div>
        </div>
      </section>

      <section className="relative px-6 py-16">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold mb-8">Design choices worth asking about</h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {CHOICES.map((c) => (
              <div key={c.title} className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <c.icon className="text-cyan-400 mb-4" size={22} />
                <h3 className="text-lg font-semibold mb-2">{c.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{c.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="py-8 px-6 border-t border-white/10 text-center text-gray-500 text-sm">
        © {new Date().getFullYear()} Dale Grant. All rights reserved.
      </footer>
    </div>
  );
}
