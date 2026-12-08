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

export type ChartIcon =
  | "user" | "users" | "web" | "phone" | "server" | "shield" | "card" | "db" | "cut" | "canvas"
  | "file" | "code" | "tree" | "cpu" | "check" | "key" | "search" | "zap" | "send" | "wifi" | "layers" | "box" | "swap" | "alert";

/** One box in the flowchart: what happens, in words anyone follows, and the part that does it. */
export type ChartStep = {
  icon: ChartIcon;
  /** which swimlane (row) the box sits in */
  lane: number;
  /** flowchart shape: start/end pill, decision, data store; a plain process box when left out */
  kind?: "start" | "end" | "check" | "store";
  title: string;
  text: string;
  tech: string;
  /** what travels along the arrow to the next box */
  edge?: string;
  /** a "what if" branch off this box */
  side?: { when: string; icon: ChartIcon; title: string; text: string };
};

export type Arch = {
  intro: string;
  /** swimlanes, top to bottom: the part of the system and what it is built with */
  lanes: { name: string; tech: string }[];
  steps: ChartStep[];
  /** one line under the chart: what keeps it working */
  note?: string;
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
      intro: "From the moment a student opens the site to reading a page that cannot be downloaded.",
      lanes: [
        { name: "Student's browser", tech: "React · Canvas" },
        { name: "Payments", tech: "Razorpay" },
        { name: "Server", tech: "Cloudflare Workers · Hono" },
        { name: "Storage", tech: "Supabase · Cloudflare R2" },
      ],
      steps: [
        {
          icon: "user",
          lane: 0,
          kind: "start",
          title: "A student opens the site",
          text: "They pick their batch and branch, and read page one of any unit for free.",
          tech: "React app",
          edge: "picks a unit"
        },
        {
          icon: "card",
          lane: 1,
          title: "They pay for the unit",
          text: "Checkout runs inside Razorpay, so the site never sees card details.",
          tech: "Razorpay",
          edge: "payment + signature"
        },
        {
          icon: "shield",
          lane: 2,
          kind: "check",
          title: "Is the payment genuine?",
          text: "Nothing unlocks until the server confirms the payment really came from Razorpay.",
          tech: "Cloudflare Worker · HMAC-SHA256",
          edge: "purchase saved",
          side: {
            when: "If the browser closes mid-payment",
            icon: "swap",
            title: "Razorpay tells the server directly",
            text: "A webhook unlocks the purchase anyway, so nobody pays twice."
          }
        },
        {
          icon: "db",
          lane: 3,
          kind: "store",
          title: "The purchase is recorded",
          text: "Who bought what is stored, so the unit stays unlocked on any device.",
          tech: "Supabase (Postgres)",
          edge: "asks for a page"
        },
        {
          icon: "cut",
          lane: 2,
          title: "The page is sent as scrambled tiles",
          text: "Each page is cut into tiles, shuffled and watermarked with that student's ID, straight from storage.",
          tech: "Worker + Cloudflare R2",
          edge: "tiles + their order"
        },
        {
          icon: "canvas",
          lane: 0,
          kind: "end",
          title: "The reader rebuilds the page",
          text: "The tiles are put back in order on a canvas. There is never a file to save: 0 downloads so far.",
          tech: "Canvas reader"
        }
      ],
      note: "450+ automated tests run in GitHub Actions on every change."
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
      intro: "How a GPU kernel goes in, gets checked and shrunk, and comes out proven to do the same thing.",
      lanes: [
        { name: "Input", tech: "PTX source" },
        { name: "Front end", tech: "Lexer · Parser" },
        { name: "Checks", tech: "Type checker" },
        { name: "Optimiser", tech: "Liveness pass" },
        { name: "Proof", tech: "Simulator · ASan · UBSan" },
      ],
      steps: [
        {
          icon: "file",
          lane: 0,
          kind: "start",
          title: "A PTX kernel goes in",
          text: "PTX is the assembly language NVIDIA GPUs run. The input is a plain .ptx text file.",
          tech: ".ptx file",
          edge: "source text"
        },
        {
          icon: "code",
          lane: 1,
          title: "It is split into tokens",
          text: "Words, numbers, registers and symbols are recognised one by one.",
          tech: "Lexer",
          edge: "tokens"
        },
        {
          icon: "tree",
          lane: 1,
          title: "The tokens become a tree",
          text: "The parser builds a tree of kernels and instructions that the rest of the compiler works on.",
          tech: "Recursive-descent parser",
          edge: "syntax tree"
        },
        {
          icon: "shield",
          lane: 2,
          kind: "check",
          title: "Is the code valid?",
          text: "Wrong operand types or register kinds are rejected, the way NVIDIA's own assembler would.",
          tech: "Type checker",
          edge: "checked tree",
          side: {
            when: "If the code is invalid",
            icon: "alert",
            title: "It stops with an error",
            text: "Nothing broken reaches the optimiser."
          }
        },
        {
          icon: "zap",
          lane: 3,
          title: "Wasted work is removed",
          text: "Values that are never read again are deleted and their registers reused: 15 instructions became 8, 28 registers became 15.",
          tech: "Liveness analysis",
          edge: "smaller kernel"
        },
        {
          icon: "check",
          lane: 4,
          kind: "end",
          title: "The result is proven equal",
          text: "Old and new kernels run side by side on a simulator across 300 random programs, with zero memory errors.",
          tech: "Simulator · ASan · UBSan"
        }
      ]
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
      intro: "How one task travels through four AI agents, with a backup model ready if the first one fails.",
      lanes: [
        { name: "User", tech: "React dashboard" },
        { name: "Server", tech: "FastAPI · RBAC · WebSockets" },
        { name: "Agents", tech: "Analyzer → Reporter" },
        { name: "Models", tech: "Ollama · Gemini" },
      ],
      steps: [
        {
          icon: "user",
          lane: 0,
          kind: "start",
          title: "Someone submits a task",
          text: "They send it from the dashboard and watch the progress appear live.",
          tech: "React dashboard",
          edge: "task"
        },
        {
          icon: "key",
          lane: 1,
          kind: "check",
          title: "Is this person allowed?",
          text: "Every route checks the person's role before any work starts.",
          tech: "FastAPI · RBAC",
          edge: "approved task"
        },
        {
          icon: "search",
          lane: 2,
          title: "The Analyzer plans it",
          text: "It breaks the task into clear steps.",
          tech: "Agent 1",
          edge: "plan"
        },
        {
          icon: "zap",
          lane: 2,
          title: "The Executor does the work",
          text: "It carries out each step with an AI model.",
          tech: "Agent 2",
          edge: "output",
          side: {
            when: "If the local model is down",
            icon: "swap",
            title: "Gemini takes over",
            text: "Each agent tries Ollama first and switches to Gemini on its own."
          }
        },
        {
          icon: "check",
          lane: 2,
          title: "The Validator checks it",
          text: "It looks for mistakes before anything is reported back.",
          tech: "Agent 3",
          edge: "checked output"
        },
        {
          icon: "send",
          lane: 0,
          kind: "end",
          title: "The Reporter sends the result",
          text: "The write-up streams back to the dashboard over a live connection.",
          tech: "Agent 4 · WebSockets"
        }
      ],
      note: "Everything runs as Docker containers on Render."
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
      intro: "What happens inside the app when you open a product, with or without internet.",
      lanes: [
        { name: "Screen", tech: "Flutter" },
        { name: "State", tech: "BLoC" },
        { name: "Rules", tech: "Use cases" },
        { name: "Data", tech: "Hive · Dio" },
      ],
      steps: [
        {
          icon: "phone",
          lane: 0,
          kind: "start",
          title: "You tap a product",
          text: "The screen turns that tap into an event.",
          tech: "Flutter screen",
          edge: "event"
        },
        {
          icon: "layers",
          lane: 1,
          title: "The screen's controller reacts",
          text: "Each feature has one controller that turns events into what the screen should show.",
          tech: "BLoC",
          edge: "request"
        },
        {
          icon: "box",
          lane: 2,
          title: "The app's rules decide",
          text: "Plain business logic, kept apart from the UI so it is easy to test.",
          tech: "Use case · Clean Architecture",
          edge: "get product"
        },
        {
          icon: "db",
          lane: 3,
          kind: "store",
          title: "Saved data shows instantly",
          text: "Products are cached on the phone, so the app opens and browses with no network.",
          tech: "Hive cache",
          edge: "then refresh"
        },
        {
          icon: "wifi",
          lane: 3,
          title: "Fresh data comes from the internet",
          text: "If the login token has expired, it is refreshed once while other requests wait.",
          tech: "Dio + interceptor",
          edge: "new data",
          side: {
            when: "If the connection drops or an image fails",
            icon: "alert",
            title: "The app keeps working",
            text: "Cached data stays on screen and broken images show a placeholder."
          }
        },
        {
          icon: "check",
          lane: 0,
          kind: "end",
          title: "The screen updates",
          text: "194 products in 24 categories, in light and dark mode.",
          tech: "BLoC → Flutter"
        }
      ],
      note: "127 tests with 77% coverage run in GitHub Actions on every push."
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
      intro: "How a student's question finds the mentor most likely to answer it.",
      lanes: [
        { name: "Student", tech: "Web app" },
        { name: "Services", tech: "Node.js · Express" },
        { name: "AI", tech: "Gemini API" },
        { name: "Matching", tech: "Algorithm · MongoDB" },
        { name: "Mentor", tech: "Live session" },
      ],
      steps: [
        {
          icon: "user",
          lane: 0,
          kind: "start",
          title: "A student posts a doubt",
          text: "For example: why does my recursive DFS overflow the stack?",
          tech: "Web app",
          edge: "doubt text"
        },
        {
          icon: "server",
          lane: 1,
          title: "The platform receives it",
          text: "It lands in one of five small services that share the work behind the app.",
          tech: "Node.js + Express",
          edge: "doubt"
        },
        {
          icon: "cpu",
          lane: 2,
          title: "AI works out what it is about",
          text: "Gemini reads the doubt and tags its topic and difficulty.",
          tech: "Gemini API",
          edge: "topic + difficulty"
        },
        {
          icon: "users",
          lane: 3,
          kind: "store",
          title: "Mentors are ranked",
          text: "My matching algorithm scores 4,800+ mentors on who is most likely to solve it. The method is a peer-reviewed paper.",
          tech: "Matching algorithm · MongoDB",
          edge: "best match"
        },
        {
          icon: "send",
          lane: 4,
          kind: "end",
          title: "The best mentor takes it",
          text: "They run the session: 32,000+ sessions so far, with 98% of doubts resolved.",
          tech: "Mentor"
        }
      ]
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
