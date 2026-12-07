// All page content lives here. Facts come from the resume (Dec 2026 edition).

export const RESUME_URL = "/Vraj_Shah_Resume.pdf";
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
  diagram?: string;
};

export const projects: Project[] = [
  {
    id: "scholarstack",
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
    diagram: "/project-screenshot-scholarstack.svg",
  },
  {
    id: "ptxlite",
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
  },
  {
    id: "agentforge",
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
    diagram: "/project-screenshot-agentforge.svg",
  },
  {
    id: "shopsphere",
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
  },
  {
    id: "fathersadvice",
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
    diagram: "/project-screenshot-mentorship.svg",
  },
];

export const archive = [
  {
    title: "Cloud Engineering Lab",
    what: "Five-stage GitHub Actions pipeline, hardened EC2, Prometheus and Grafana",
    stack: "Docker · AWS · Grafana",
    href: "https://github.com/Vraj26shah/Devops-aws-",
    diagram: "/project-screenshot-cloudlab.svg",
  },
  {
    title: "Network Traffic Analyser",
    what: "Live capture that flags ARP and MAC spoofing and charts protocols",
    stack: "Python · Scapy · Pandas",
    href: "https://github.com/Vraj26shah/NetworkAnalyzer",
    diagram: "/project-screenshot-network.svg",
  },
  {
    title: "MediGuard",
    what: "Healthcare app with separate patient and provider flows over a REST API",
    stack: "Node.js · React · MongoDB",
    href: "https://github.com/Vraj26shah/mediguard",
    diagram: "/project-screenshot-mediguard.svg",
  },
  {
    title: "Timetable Maker",
    what: "Browser-only FFCS timetable builder, no backend at all",
    stack: "JavaScript · Vercel",
    href: "https://ffcstimetablemaker.vercel.app",
    diagram: "/project-screenshot-timetable.svg",
  },
];

export const experience = [
  {
    org: "Inspira Enterprise",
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
    role: "B.Tech, Computer Science · CGPA 8.56",
    when: "2023 – 2027",
    points: [
      "Coursework in data structures and algorithms, operating systems, computer architecture, compiler design, networks and DBMS.",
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
