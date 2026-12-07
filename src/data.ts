// All page content lives here. Facts come from the resume (Dec 2026 edition).

export const RESUME_URL = "/Vraj_Shah_Resume.pdf";
export const APK_URL = "/downloads/ShopSphere-v1.0.0-arm64.apk";
export const PORTFOLIO_URL = "https://portfolio-vraj-shah.vercel.app";
export const EMAIL = "vraj1012006shah@gmail.com";

export const socials = [
  { label: "GitHub", href: "https://github.com/Vraj26shah" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/vraj1" },
  { label: "Medium", href: "https://medium.com/@vraj1012006shah" },
  { label: "Instagram", href: "https://www.instagram.com/vraj10s" },
];

export const navLinks = [
  { label: "Work", href: "#work" },
  { label: "Experience", href: "#experience" },
  { label: "Toolbox", href: "#toolbox" },
  { label: "Writing", href: "#writing" },
  { label: "Contact", href: "#contact" },
];

export type ArchNode = { name: string; note: string };
export type Arch = {
  /** columns of the diagram, left to right (top to bottom on phones) */
  stages: { label: string; nodes: ArchNode[] }[];
  /** how one request or build moves through it, in order */
  /** one request, step by step; "at" names the nodes each step touches */
  flow: { say: string; at: string[] }[];
};

export type Project = {
  id: string;
  index: string;
  title: string;
  kind: string;
  when: string;
  body: string;
  facts: { value: string; label: string }[];
  stack: string[];
  github: string;
  live?: string;
  liveLabel?: string;
  arch: Arch;
  /** brand colours of the product itself: card ground and accent */
  ground: string;
  tint: string;
  shot?: string;
  phones?: string[];
  apk?: boolean;
};

export const projects: Project[] = [
  {
    id: "scholarstack",
    ground: "#141a33",
    tint: "#7fd0e2",
    shot: "/work/live-scholarstack.webp",
    index: "01",
    title: "ScholarStack",
    kind: "Notes marketplace for VIT Bhopal",
    when: "Sep 2023 – now",
    body:
      "Students pick their batch and branch, read page one free, and pay through Razorpay for the rest. Every page is cut into tiles, scrambled, watermarked for the person reading it, and drawn back together on a canvas. Files downloaded so far: zero.",
    facts: [
      { value: "500+", label: "active students" },
      { value: "₹10k+", label: "revenue a month" },
      { value: "99%+", label: "uptime" },
      { value: "450+", label: "tests in CI" },
    ],
    stack: ["Cloudflare Workers", "R2", "Hono", "Supabase", "React", "Razorpay", "Vitest", "Playwright"],
    github: "https://github.com/Vraj26shah/scholarstack",
    live: "https://scholarstack.campusnotes.workers.dev",
    liveLabel: "Open ScholarStack",
    arch: {
      stages: [
        { label: "Client", nodes: [
          { name: "React app", note: "Batch and branch picker, catalogue, checkout" },
          { name: "Canvas reader", note: "Reassembles scrambled tiles; no file ever reaches the device" },
        ] },
        { label: "Edge API", nodes: [
          { name: "Cloudflare Workers + Hono", note: "Auth, catalogue and tile routes; CSP, HSTS, rate limits" },
          { name: "Tile service", note: "Cuts each page into tiles, scrambles them, watermarks them per reader" },
        ] },
        { label: "Data", nodes: [
          { name: "Supabase", note: "Users, purchases and the notes catalogue in Postgres" },
          { name: "Cloudflare R2", note: "Stores page tiles, served only through the Worker" },
        ] },
        { label: "Payments", nodes: [
          { name: "Razorpay", note: "Checkout, then an HMAC-SHA256 check on the server" },
          { name: "Webhook fallback", note: "Unlocks the purchase even if the browser closes mid-payment" },
        ] },
      ],
      flow: [
        { say: "A student picks a batch and branch and opens page one for free.", at: ["React app"] },
        { say: "Paying goes through Razorpay; the Worker verifies the HMAC-SHA256 signature before unlocking anything.", at: ["Razorpay", "Cloudflare Workers + Hono", "Webhook fallback", "Supabase"] },
        { say: "Each page is requested as tiles: scrambled, watermarked for that reader, pulled from R2 through the Worker.", at: ["Cloudflare Workers + Hono", "Tile service", "Cloudflare R2"] },
        { say: "The canvas reader puts the tiles back together on screen, so there is never a file to download.", at: ["Canvas reader"] },
        { say: "450+ Vitest and Playwright tests run in GitHub Actions on every change.", at: [] },
      ],
    },
  },
  {
    id: "ptxlite",
    ground: "#0c150f",
    tint: "#76e39b",
    index: "02",
    title: "ptxlite",
    kind: "PTX assembler in C++17",
    when: "Oct 2026",
    body:
      "A PTXAS-style compiler for NVIDIA PTX. A lexer, a recursive-descent parser and a type checker feed a liveness pass that drops dead instructions and frees registers. I checked it against 300 random programs on a simulator I wrote for the job.",
    facts: [
      { value: "15 → 8", label: "instructions per kernel" },
      { value: "28 → 15", label: "registers" },
      { value: "300", label: "differential tests" },
      { value: "0", label: "ASan / UBSan errors" },
    ],
    stack: ["C++17", "CMake", "GCC", "Clang", "ASan", "UBSan"],
    github: "https://github.com/Vraj26shah/ptxlite",
    arch: {
      stages: [
        { label: "Front end", nodes: [
          { name: "Lexer", note: "PTX source into tokens" },
          { name: "Recursive-descent parser", note: "Tokens into an AST of kernels and instructions" },
        ] },
        { label: "Checks", nodes: [
          { name: "Type checker", note: "Operand types, register classes, state spaces" },
        ] },
        { label: "Optimiser", nodes: [
          { name: "Liveness analysis", note: "Finds values that are never read again" },
          { name: "Dead-code + register pass", note: "Drops dead instructions and reuses freed registers" },
        ] },
        { label: "Proof", nodes: [
          { name: "Simulator", note: "Runs the original and optimised kernel side by side" },
          { name: "Differential tests", note: "300 random programs, built with ASan and UBSan" },
        ] },
      ],
      flow: [
        { say: "A .ptx file is lexed and parsed into an AST.", at: ["Lexer", "Recursive-descent parser"] },
        { say: "The type checker rejects anything PTXAS would reject.", at: ["Type checker"] },
        { say: "Liveness analysis marks dead definitions; the pass removes them and frees their registers.", at: ["Liveness analysis", "Dead-code + register pass"] },
        { say: "Result on the test kernel: 15 instructions down to 8, 28 registers down to 15.", at: ["Dead-code + register pass"] },
        { say: "Every change is checked against 300 random programs on the simulator, with zero sanitizer errors.", at: ["Simulator", "Differential tests"] },
      ],
    },
  },
  {
    id: "agentforge",
    ground: "#0d1322",
    tint: "#7aa2ff",
    shot: "/work/live-agentforge.webp",
    index: "03",
    title: "AgentForge",
    kind: "Multi-agent AI platform",
    when: "May – Jul 2026",
    body:
      "Four agents hand work to each other in real time over WebSockets: an Analyzer, an Executor, a Validator and a Reporter. When Ollama goes down, Gemini picks up the request. Access is role-based, and the whole thing ships as Docker containers.",
    facts: [
      { value: "4", label: "agents in the pipeline" },
      { value: "2", label: "LLM backends, auto fallback" },
      { value: "RBAC", label: "on every route" },
      { value: "Docker", label: "deployed on Render" },
    ],
    stack: ["React", "FastAPI", "WebSockets", "Ollama", "Gemini", "Docker"],
    github: "https://github.com/Vraj26shah/agentforge",
    live: "https://agentforges.onrender.com/",
    liveLabel: "Open AgentForge",
    arch: {
      stages: [
        { label: "Client", nodes: [
          { name: "React dashboard", note: "Submits tasks and streams progress live" },
        ] },
        { label: "Server", nodes: [
          { name: "FastAPI + WebSockets", note: "Orchestrates the agents and pushes every step to the client" },
          { name: "RBAC", note: "Role checks on every route" },
        ] },
        { label: "Agents", nodes: [
          { name: "Analyzer", note: "Breaks the task down" },
          { name: "Executor", note: "Carries out each step" },
          { name: "Validator", note: "Checks the output" },
          { name: "Reporter", note: "Writes up the result" },
        ] },
        { label: "Models", nodes: [
          { name: "Ollama", note: "Local model, tried first" },
          { name: "Gemini", note: "Takes over automatically when Ollama fails" },
        ] },
      ],
      flow: [
        { say: "A signed-in user submits a task from the React dashboard.", at: ["React dashboard"] },
        { say: "FastAPI checks the role, then hands the task to the Analyzer.", at: ["FastAPI + WebSockets", "RBAC", "Analyzer"] },
        { say: "Analyzer, Executor, Validator and Reporter pass the work along in order, each step streamed over WebSockets.", at: ["Analyzer", "Executor", "Validator", "Reporter", "FastAPI + WebSockets"] },
        { say: "Each agent calls Ollama first and falls back to Gemini if it is down.", at: ["Ollama", "Gemini"] },
        { say: "The whole stack ships as Docker containers on Render.", at: [] },
      ],
    },
  },
  {
    id: "shopsphere",
    ground: "#0b2326",
    tint: "#5fd8c8",
    phones: ["/work/phone_home.webp", "/work/phone_details.webp", "/work/phone_cart.webp", "/work/phone_dark_search.webp"],
    apk: true,
    index: "04",
    title: "ShopSphere",
    kind: "Flutter shopping app",
    when: "Oct 2026",
    body:
      "194 products in 24 categories, built with Clean Architecture and BLoC and cached in Hive so it opens without a network. A Dio interceptor stops two requests from refreshing the same token at once, and broken images or dropped connections fail politely.",
    facts: [
      { value: "127", label: "tests in CI" },
      { value: "77%", label: "coverage" },
      { value: "194", label: "products" },
      { value: "24", label: "categories" },
    ],
    stack: ["Flutter", "Dart", "BLoC", "Dio", "Hive", "GitHub Actions"],
    github: "https://github.com/Vraj26shah/Flutterapp",
    arch: {
      stages: [
        { label: "Presentation", nodes: [
          { name: "Flutter screens", note: "Discover, details, cart, search, light and dark" },
          { name: "BLoC", note: "One bloc per feature turns events into states" },
        ] },
        { label: "Domain", nodes: [
          { name: "Use cases", note: "Pure Dart rules, no Flutter imports" },
          { name: "Entities", note: "Product, category, cart item" },
        ] },
        { label: "Data", nodes: [
          { name: "Repositories", note: "Decide between network and cache" },
          { name: "Dio + interceptor", note: "One token refresh at a time; others wait for it" },
          { name: "Hive cache", note: "The app opens and browses with no network" },
        ] },
        { label: "Quality", nodes: [
          { name: "GitHub Actions", note: "127 tests, 77% coverage on every push" },
        ] },
      ],
      flow: [
        { say: "A screen sends an event to its BLoC.", at: ["Flutter screens", "BLoC"] },
        { say: "The BLoC calls a use case, which asks a repository for data.", at: ["BLoC", "Use cases", "Repositories"] },
        { say: "The repository serves Hive first and refreshes over Dio; broken images and dropped connections fall back gracefully.", at: ["Repositories", "Hive cache", "Dio + interceptor"] },
        { say: "If a token expires, the interceptor refreshes it once while other requests queue.", at: ["Dio + interceptor"] },
        { say: "194 products in 24 categories; the release APK is on this page.", at: ["Entities"] },
      ],
    },
  },
  {
    id: "fathersadvice",
    ground: "#17130b",
    tint: "#d4b25a",
    shot: "/work/live-fathersadvice.webp",
    index: "05",
    title: "Father’s Advice",
    kind: "AI mentorship platform",
    when: "Apr 2025 – Aug 2026",
    body:
      "A student posts a doubt, Gemini reads it, and my matching algorithm sends it to the mentor most likely to solve it, across five microservices. The matching method became a peer-reviewed paper.",
    facts: [
      { value: "4,800+", label: "mentors" },
      { value: "32,000+", label: "sessions" },
      { value: "98%", label: "doubts resolved" },
      { value: "5", label: "microservices" },
    ],
    stack: ["Python", "Node.js", "Express", "MongoDB", "Gemini API"],
    github: "https://github.com/Vraj26shah/fathersadvice1",
    live: "https://fathersadvice-final.onrender.com",
    liveLabel: "Open Father’s Advice",
    arch: {
      stages: [
        { label: "Students", nodes: [
          { name: "Web app", note: "Post a doubt, book a session" },
        ] },
        { label: "Services", nodes: [
          { name: "Node.js + Express", note: "Five microservices behind the app" },
          { name: "Gemini analysis", note: "Reads each doubt and works out the topic" },
        ] },
        { label: "Matching", nodes: [
          { name: "Matching algorithm", note: "Decision trees and genetic programming; published as a paper" },
        ] },
        { label: "Mentors", nodes: [
          { name: "MongoDB", note: "4,800+ mentor profiles and session history" },
          { name: "Mentor", note: "Gets the doubt and runs the session" },
        ] },
      ],
      flow: [
        { say: "A student posts a doubt.", at: ["Web app"] },
        { say: "Gemini reads it and tags the subject and difficulty.", at: ["Node.js + Express", "Gemini analysis"] },
        { say: "The matching algorithm ranks mentors on who is most likely to solve it.", at: ["Matching algorithm", "MongoDB"] },
        { say: "The best match gets the doubt; 32,000+ sessions so far, 98% of doubts resolved.", at: ["Mentor"] },
      ],
    },
  },
];

export const archive = [
  {
    title: "Cloud Engineering Lab",
    what: "Five-stage GitHub Actions pipeline, hardened EC2, Prometheus and Grafana",
    stack: "Docker · AWS · Grafana",
    href: "https://github.com/Vraj26shah/Devops-aws-",
  },
  {
    title: "Network Traffic Analyser",
    what: "Live capture that flags ARP and MAC spoofing and charts protocols",
    stack: "Python · Scapy · Pandas",
    href: "https://github.com/Vraj26shah/NetworkAnalyzer",
  },
  {
    title: "MediGuard",
    what: "Healthcare app with separate patient and provider flows over a REST API",
    stack: "Node.js · React · MongoDB",
    href: "https://github.com/Vraj26shah/mediguard",
  },
  {
    title: "Timetable Maker",
    what: "Browser-only FFCS timetable builder, no backend at all",
    stack: "JavaScript · Vercel",
    href: "https://ffcstimetablemaker.vercel.app",
  },
];

export const experience = [
  {
    org: "Inspira Enterprise",
    kind: "Internship",
    mark: "2026",
    ground: "#24150c",
    tint: "#ffb347",
    role: "Software Development Engineer Intern",
    when: "May – Jul 2026",
    points: [
      "Owned Flutter apps and FastAPI REST APIs from first commit to release, moving large volumes of chart data between them without the two falling out of sync.",
      "Built a three-stage JWT flow (initialise, store securely, refresh on its own) that ended forced re-logins.",
      "Worked in a distributed team where a senior engineer reviewed every deliverable, and iterated on that review until it shipped.",
    ],
    tags: ["Flutter", "FastAPI", "JWT"],
  },
  {
    org: "ScholarStack",
    kind: "Founder",
    mark: "’23 →",
    ground: "#141a33",
    tint: "#7fd0e2",
    role: "Founder and full-stack developer",
    when: "Sep 2023 – now",
    points: [
      "Grew the platform to 500+ active students and ₹10,000+ a month at 99%+ uptime.",
      "Wrote the tile renderer that serves notes as scrambled, per-reader watermarked canvas tiles: 0 downloads.",
      "Every payment is checked server-side with Razorpay HMAC-SHA256, with a webhook fallback, CSP, HSTS and rate limits.",
    ],
    tags: ["Workers", "Supabase", "Razorpay"],
  },
  {
    org: "VIT Bhopal",
    kind: "Education",
    mark: "’23–’27",
    ground: "#1f0f0c",
    tint: "#ff7a59",
    role: "B.Tech, Computer Science",
    when: "2023 – 2027",
    points: [
      "B.Tech in Computer Science, CGPA 8.56 out of 10, graduating in 2027.",
      "Coursework in data structures and algorithms, operating systems, computer architecture, compiler design, networks and DBMS.",
      "Runner-up at HackByte (IIT Jabalpur, 36 hours) and a Solvit Hackathon finalist; two peer-reviewed papers.",
    ],
    tags: ["Graduating 2027"],
  },
];

export type Tool = { name: string; icon?: string };

export const toolbox: { group: string; tools: Tool[] }[] = [
  {
    group: "Languages",
    tools: [
      { name: "C++", icon: "cplusplus" },
      { name: "C", icon: "c" },
      { name: "Python", icon: "python" },
      { name: "TypeScript", icon: "typescript" },
      { name: "JavaScript", icon: "javascript" },
      { name: "Dart", icon: "dart" },
      { name: "SQL", icon: "sqlite" },
      { name: "Bash", icon: "bash" },
    ],
  },
  {
    group: "Frameworks",
    tools: [
      { name: "React", icon: "react" },
      { name: "Node.js", icon: "nodejs" },
      { name: "Express", icon: "express" },
      { name: "FastAPI", icon: "fastapi" },
      { name: "Hono", icon: "hono" },
      { name: "Flutter", icon: "flutter" },
      { name: "Tailwind CSS", icon: "tailwindcss" },
      { name: "Vite", icon: "vitejs" },
    ],
  },
  {
    group: "Data and cloud",
    tools: [
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "Supabase", icon: "supabase" },
      { name: "MongoDB", icon: "mongodb" },
      { name: "Cloudflare Workers", icon: "cloudflareworkers" },
      { name: "Cloudflare R2", icon: "cloudflare" },
      { name: "SpacetimeDB" },
      { name: "Hive" },
    ],
  },
  {
    group: "Tooling",
    tools: [
      { name: "Docker", icon: "docker" },
      { name: "Git", icon: "git" },
      { name: "GitHub Actions", icon: "githubactions" },
      { name: "Linux", icon: "linux" },
      { name: "Vitest", icon: "vitest" },
      { name: "Playwright", icon: "playwright" },
      { name: "CMake", icon: "cmake" },
      { name: "GCC", icon: "gcc" },
      { name: "Clang", icon: "llvm" },
    ],
  },
  {
    group: "Ideas I use",
    tools: [
      { name: "Compilers" },
      { name: "REST APIs" },
      { name: "WebSockets" },
      { name: "Microservices" },
      { name: "JWT and RBAC" },
      { name: "Clean Architecture" },
      { name: "LLM agents" },
    ],
  },
];

export const papers = [
  {
    title: "Mentorship algorithm design using decision trees and genetic programming",
    href: "https://drive.google.com/file/d/1wRSaRFBvGezorwXrbTEyd87blxlKQMA4/view?usp=drive_link",
  },
  {
    title: "Energy-efficient ALU design through Verilog optimisation",
    href: "https://drive.google.com/file/d/1LgGJUPxdITf8N8qW0eK6qvadd869_wM9/view?usp=drive_link",
  },
];

/** Roles Vraj is open to, each backed by work on this page. */
export const roles = [
  { title: "Full-stack developer", proof: "ScholarStack: React, Hono on Cloudflare Workers, Supabase and Razorpay, run alone for 500+ students.", stack: ["React", "Hono", "Supabase"] },
  { title: "Backend engineer", proof: "FastAPI REST APIs at Inspira, five microservices in Father’s Advice, HMAC-checked payments and rate limits.", stack: ["FastAPI", "Node.js", "PostgreSQL"] },
  { title: "Mobile developer", proof: "Flutter apps shipped at Inspira, and ShopSphere: Clean Architecture, BLoC, offline cache, 127 tests. The APK is here to install.", stack: ["Flutter", "Dart", "BLoC"] },
  { title: "AI / LLM engineer", proof: "AgentForge’s four-agent pipeline with Ollama and Gemini fallback; Gemini doubt routing in Father’s Advice.", stack: ["Ollama", "Gemini", "WebSockets"] },
  { title: "Systems / compiler engineer", proof: "ptxlite, a PTX assembler in C++17 with a liveness pass, checked against 300 random programs.", stack: ["C++17", "CMake", "ASan"] },
  { title: "DevOps / cloud", proof: "450+ tests in GitHub Actions, Docker deploys, a hardened EC2 lab with Prometheus and Grafana.", stack: ["Docker", "GitHub Actions", "AWS"] },
];
