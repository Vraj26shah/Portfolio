// Live HTML pictures of each project. No screenshots: these move.

const TC = 4;
const TR = 5;

function NotePage() {
  return (
    <div className="note">
      <div className="note__head">
        <span>CSE3003 · Operating Systems</span>
        <span>Unit 3</span>
      </div>
      <h4 className="note__title">Deadlocks</h4>
      <p className="note__hand">Four conditions, all must hold:</p>
      <ol className="note__hand note__list">
        <li>mutual exclusion</li>
        <li>hold and wait</li>
        <li>no preemption</li>
        <li>circular wait ← break this one</li>
      </ol>
      <svg className="note__fig" viewBox="0 0 220 90" aria-hidden="true">
        <circle cx="40" cy="45" r="18" />
        <circle cx="180" cy="45" r="18" />
        <rect x="95" y="8" width="30" height="22" />
        <rect x="95" y="60" width="30" height="22" />
        <path d="M58 38 L95 22 M125 22 L162 38 M162 52 L125 70 M95 70 L58 52" />
        <text x="34" y="50">P1</text>
        <text x="174" y="50">P2</text>
      </svg>
      <p className="note__hand">Banker's algorithm → safe state check before every grant.</p>
      <p className="note__hand note__hand--dim">Q. Is a safe state always deadlock free? yes. converse? no.</p>
    </div>
  );
}

export function ReaderVisual() {
  const tiles = [];
  for (let r = 0; r < TR; r++)
    for (let c = 0; c < TC; c++) {
      const clip = `inset(${(r * 100) / TR}% ${100 - ((c + 1) * 100) / TC}% ${100 - ((r + 1) * 100) / TR}% ${(c * 100) / TC}%)`;
      tiles.push(
        <div key={`${r}${c}`} className="reader__tile" data-r={r} data-c={c} style={{ clipPath: clip }}>
          <NotePage />
        </div>,
      );
    }
  return (
    <div className="vis vis--reader">
      <div className="reader__bar">
        <span className="reader__crumb">2023 batch <i>›</i> CSE <i>›</i> Operating Systems</span>
        <span className="reader__lock">No download</span>
      </div>
      <div className="reader__page">
        {tiles}
        <div className="reader__mark" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i}>reader 23BCE·0417 · 07 Dec 2026</span>
          ))}
        </div>
      </div>
      <div className="reader__foot">
        <span>Page 1 of 42 · free preview</span>
        <span className="reader__buy">Unlock unit · ₹49</span>
      </div>
    </div>
  );
}

const ptx: { t: string; dead?: boolean }[] = [
  { t: "ld.param.u64   %rd1, [in_ptr];" },
  { t: "mov.u32        %r1, %tid.x;" },
  { t: "mov.u32        %r9, %r1;", dead: true },
  { t: "mul.wide.s32   %rd2, %r1, 4;" },
  { t: "add.s64        %rd3, %rd1, %rd2;" },
  { t: "mov.u32        %r10, 0;", dead: true },
  { t: "ld.global.f32  %f1, [%rd3];" },
  { t: "mov.f32        %f7, %f1;", dead: true },
  { t: "add.f32        %f2, %f1, %f1;" },
  { t: "mul.f32        %f8, %f7, 1.0;", dead: true },
  { t: "mov.u32        %r11, %r9;", dead: true },
  { t: "add.s32        %r12, %r11, %r10;", dead: true },
  { t: "st.global.f32  [%rd3], %f2;" },
  { t: "mov.u32        %r13, %r12;", dead: true },
  { t: "ret;" },
];

export function PtxVisual() {
  return (
    <div className="vis vis--code">
      <div className="code__bar">
        <span>scale.ptx</span>
        <span className="code__count">
          <b className="code__n" data-from="15" data-to="8">15</b> instr · regs <b className="code__r" data-from="28" data-to="15">28</b>
        </span>
      </div>
      <ol className="code__lines">
        {ptx.map((l, i) => (
          <li key={i} className={l.dead ? "is-dead" : undefined}>
            <span className="code__ln">{String(i + 1).padStart(2, "0")}</span>
            <code>{l.t}</code>
          </li>
        ))}
      </ol>
      <div className="code__foot">
        <span>liveness: 7 dead defs removed</span>
        <span className="ok-text">300/300 match simulator</span>
      </div>
    </div>
  );
}

export function AgentsVisual() {
  const agents = ["Analyzer", "Executor", "Validator", "Reporter"];
  return (
    <div className="vis vis--agents">
      <div className="agents__row">
        {agents.map((a, i) => (
          <div key={a} className="agent" style={{ ["--i" as string]: i }}>
            <span className="agent__n">0{i + 1}</span>
            <strong>{a}</strong>
          </div>
        ))}
        <span className="agents__wire" aria-hidden="true"><i /></span>
      </div>
      <div className="agents__llm">
        <div className="llm llm--down">
          <img src="/icons/ollama.svg" alt="" width={22} height={22} loading="lazy" />
          <span>Ollama</span>
          <em>timeout</em>
        </div>
        <span className="llm__arrow">fallback →</span>
        <div className="llm llm--up">
          <img src="/icons/googlegemini.svg" alt="" width={22} height={22} loading="lazy" />
          <span>Gemini</span>
          <em>serving</em>
        </div>
      </div>
      <ul className="agents__log">
        <li><span>ws</span> analyzer.intent ok · role=editor</li>
        <li><span>ws</span> executor.run step 3/5</li>
        <li><span>ws</span> validator.check passed</li>
        <li><span>ws</span> reporter.stream 1.2 kB</li>
      </ul>
    </div>
  );
}

export function PhoneVisual() {
  const items = [
    { n: "Essence Mascara", c: "beauty", p: "9.99", h: 18 },
    { n: "CK One", c: "fragrances", p: "49.99", h: 200 },
    { n: "Wooden Bathroom Sink", c: "furniture", p: "799.99", h: 32 },
    { n: "Apple AirPods Max", c: "mobile-accessories", p: "549.99", h: 210 },
    { n: "Fish Steak", c: "groceries", p: "14.99", h: 12 },
    { n: "Red Lipstick", c: "beauty", p: "12.99", h: 350 },
  ];
  return (
    <div className="vis vis--phone">
      <div className="phone">
        <div className="phone__notch" />
        <div className="phone__head">
          <strong>ShopSphere</strong>
          <span className="phone__off">offline · cached</span>
        </div>
        <div className="phone__chips">
          <span className="is-on">All 194</span><span>beauty</span><span>furniture</span><span>groceries</span>
        </div>
        <div className="phone__grid">
          {items.map((it) => (
            <div key={it.n} className="pcard">
              <div className="pcard__img" style={{ ["--h" as string]: it.h }} />
              <span className="pcard__c">{it.c}</span>
              <strong>{it.n}</strong>
              <span>${it.p}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="phone__ci">
        <span className="ok-text">✓ 127 tests</span>
        <span>coverage 77%</span>
        <span>token refresh: 1 in flight</span>
      </div>
    </div>
  );
}

export function MatchVisual() {
  return (
    <div className="vis vis--match">
      <div className="doubt">
        <span className="mono-sm">Doubt · posted 2 min ago</span>
        <p>Why does my recursive DFS overflow the stack on a 10⁵-node graph?</p>
      </div>
      <div className="match__mid">
        <img src="/icons/googlegemini.svg" alt="" width={22} height={22} loading="lazy" />
        <span>topic: graphs · recursion depth · difficulty 3/5</span>
      </div>
      <div className="mentors">
        {[
          { n: "Mentor A", s: "Graphs, CP", m: 94 },
          { n: "Mentor B", s: "Algorithms", m: 81 },
          { n: "Mentor C", s: "C++ systems", m: 67 },
        ].map((m, i) => (
          <div key={m.n} className={`mentor${i === 0 ? " is-pick" : ""}`}>
            <span className="mentor__av">{m.n.slice(-1)}</span>
            <div>
              <strong>{m.n}</strong>
              <span>{m.s}</span>
            </div>
            <span className="mentor__m">
              <i style={{ ["--w" as string]: `${m.m}%` }} /> {m.m}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export const visuals: Record<string, () => JSX.Element> = {
  scholarstack: ReaderVisual,
  ptxlite: PtxVisual,
  agentforge: AgentsVisual,
  shopsphere: PhoneVisual,
  fathersadvice: MatchVisual,
};
