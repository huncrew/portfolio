/** Architecture of the LiveKit demo. Solid = running in this demo, dashed = how it extends to phones. */

type BoxProps = {
  x: number; y: number; w: number; h: number;
  title: string; lines: string[]; accent: string; dashed?: boolean;
};

const Box = ({ x, y, w, h, title, lines, accent, dashed }: BoxProps) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={14} fill="#0f172a" stroke={accent}
      strokeOpacity={0.7} strokeWidth={1.5} strokeDasharray={dashed ? "6 5" : undefined} />
    <text x={x + 18} y={y + 30} fill="#f8fafc" fontSize={16} fontWeight={600}>{title}</text>
    {lines.map((l, i) => (
      <text key={l} x={x + 18} y={y + 53 + i * 19} fill="#94a3b8" fontSize={13}>{l}</text>
    ))}
  </g>
);

const Link = ({ d, dashed, both }: { d: string; dashed?: boolean; both?: boolean }) => (
  <path d={d} fill="none" stroke="#64748b" strokeWidth={1.6} strokeDasharray={dashed ? "6 5" : undefined}
    markerEnd="url(#lk-arrow)" markerStart={both ? "url(#lk-arrow)" : undefined} />
);

const Label = ({ x, y, lines, anchor = "middle" }: { x: number; y: number; lines: string[]; anchor?: "start" | "middle" }) => (
  <g>
    {lines.map((l, i) => (
      <text key={l} x={x} y={y + i * 16} fill="#cbd5e1" fontSize={12.5} textAnchor={anchor}>{l}</text>
    ))}
  </g>
);

export function ArchDiagram() {
  return (
    <svg viewBox="0 0 1180 650" role="img" className="w-full min-w-[900px]" fontFamily="inherit"
      aria-label="Architecture: the browser gets a token from a session API, then joins a LiveKit room over WebRTC. A voice agent worker and a simulated robot join the same room. The agent uses either Amazon Transcribe, Claude and Amazon Polly, or Amazon Nova Sonic. Phone callers and a human contact centre can be added over SIP.">
      <defs>
        <marker id="lk-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#64748b" />
        </marker>
      </defs>

      {/* AWS London boundary */}
      <rect x={330} y={20} width={580} height={440} rx={20} fill="#ffffff" fillOpacity={0.025} stroke="#334155" />
      <text x={350} y={48} fill="#64748b" fontSize={13} fontWeight={600}>AWS London, one small server</text>

      <Box x={20} y={200} w={200} h={110} title="Your browser" accent="#22d3ee" lines={["Microphone and speaker", "Robot video and map", "Drive and stop controls"]} />
      <Box x={360} y={70} w={220} h={92} title="Session API" accent="#94a3b8" lines={["Private room per visitor", "Short-lived, scoped token"]} />
      <Box x={360} y={200} w={220} h={110} title="LiveKit server" accent="#22d3ee" lines={["One room per call", "Routes audio, video, data", "Everyone is a participant"]} />
      <Box x={680} y={70} w={210} h={130} title="Voice agents" accent="#a855f7" lines={["LiveKit Agents worker", "Tiffany: front desk", "Matthew: floor operator", "Tools and handover"]} />
      <Box x={680} y={300} w={210} h={130} title="Robot (simulated)" accent="#34d399" lines={["Camera as a video track", "Sensors as a data track", "Missions as RPC", "Stop logic lives here"]} />
      <Box x={980} y={70} w={180} h={130} title="AWS AI models" accent="#fb923c" lines={["Transcribe, Claude, Polly", "or", "Nova Sonic on its own"]} />

      <Link d="M120 200 V116 H356" />
      <Label x={238} y={92} lines={["1. HTTPS: ask for", "a room and token"]} />
      <Link d="M224 255 H356" both />
      <Label x={290} y={228} lines={["2. WebRTC", "media"]} />
      <Link d="M584 235 H630 V135 H676" both />
      <Label x={630} y={112} lines={["audio"]} />
      <Link d="M584 280 H630 V365 H676" both />
      <Label x={630} y={388} lines={["video,", "data"]} />
      <Link d="M785 204 V296" both />
      <Label x={797} y={244} anchor="start" lines={["RPC through", "the room"]} />
      <Link d="M894 135 H976" both />
      <Label x={935} y={112} lines={["speech"]} />

      {/* Phone extension */}
      <text x={20} y={500} fill="#64748b" fontSize={13} fontWeight={600}>Phone calls (built and tested locally, not switched on here)</text>
      <Box x={20} y={525} w={200} h={92} title="Phone caller" accent="#64748b" dashed lines={["Any landline or mobile"]} />
      <Box x={360} y={525} w={220} h={92} title="LiveKit SIP" accent="#64748b" dashed lines={["Caller joins the same room", "as another participant"]} />
      <Box x={680} y={525} w={230} h={92} title="Amazon Connect" accent="#64748b" dashed lines={["Only if a human team is there", "Agent transfers the call out"]} />
      <Link d="M224 571 H356" dashed />
      <Label x={290} y={556} lines={["SIP trunk"]} />
      <Link d="M470 521 V314" dashed />
      <Link d="M584 571 H676" dashed />
      <Label x={630} y={556} lines={["transfer"]} />
    </svg>
  );
}
