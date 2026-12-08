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

/** One layer of the architecture map and the real components in it. */
export type ArchLayer = { layer: string; parts: { name: string; note: string }[] };

export type Arch = {
  intro: string;
  /** every real component, grouped by layer, as found in the repository */
  system: ArchLayer[];
  /** honest limits, where the repository lists them */
  limits?: string[];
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
      intro: "From signing in to reading a page that can't be downloaded: what happens on the phone or browser, the Worker, Razorpay, Postgres and R2.",
      lanes: [
        {
          name: "Browser / Android app",
          tech: "React 19 · Capacitor"
        },
        {
          name: "Edge API",
          tech: "Hono on Cloudflare Workers"
        },
        {
          name: "Payments",
          tech: "Razorpay"
        },
        {
          name: "Database",
          tech: "Supabase Postgres + RLS"
        },
        {
          name: "Files",
          tech: "Cloudflare R2"
        }
      ],
      steps: [
        {
          icon: "user",
          lane: 0,
          kind: "start",
          title: "Student signs in",
          text: "A one-time code goes to their @vitbhopal.ac.in email; no passwords. Each account works on two devices.",
          tech: "Supabase Auth · OTP",
          edge: "picks a course or bundle"
        },
        {
          icon: "server",
          lane: 1,
          title: "Server creates the order",
          text: "The price comes from the server's price book and any live offer, never from the browser. The Razorpay order is made here.",
          tech: "checkout-service · price-book",
          edge: "order id"
        },
        {
          icon: "card",
          lane: 2,
          title: "Student pays in Razorpay",
          text: "Standard Checkout opens; card and UPI details stay with Razorpay.",
          tech: "Razorpay Checkout",
          edge: "payment id + signature"
        },
        {
          icon: "shield",
          lane: 1,
          kind: "check",
          title: "Is the payment real and captured?",
          text: "The Worker checks the HMAC-SHA256 signature, then asks Razorpay to confirm the payment was captured before unlocking anything.",
          tech: "payments.ts · HMAC-SHA256 · capture check",
          edge: "unlock",
          side: {
            when: "If the browser never comes back",
            icon: "swap",
            title: "The webhook settles it",
            text: "Razorpay calls the Worker directly, so the course unlocks even if the tab was closed mid-payment."
          }
        },
        {
          icon: "db",
          lane: 3,
          kind: "store",
          title: "Purchase is recorded",
          text: "Orders and access live in Postgres behind row-level security; the student's drawer now shows the course.",
          tech: "Supabase · RLS policies",
          edge: "opens a unit"
        },
        {
          icon: "cut",
          lane: 4,
          kind: "store",
          title: "Scrambled page comes from R2",
          text: "The converter cut every page into a shuffled tile grid ahead of time. Originals sit in a separate private area and are never served.",
          tech: "R2 · pages area",
          edge: "scrambled WebP + seed"
        },
        {
          icon: "canvas",
          lane: 0,
          kind: "end",
          title: "Canvas rebuilds the page",
          text: "The reader moves the tiles back into place and draws the student's name, email and the time into the same pixels. No file, no print.",
          tech: "Canvas reader"
        }
      ],
      note: "Every push to main runs Biome, TypeScript, Vitest, Playwright (desktop and phone) and a PGlite check of all 89 migrations and their RLS rules, then deploys the Worker.",
      system: [
        {
          layer: "Clients",
          parts: [
            {
              name: "Web app",
              note: "React 19, Vite and Tailwind. The site and the admin panel; each screen loads only its own code."
            },
            {
              name: "Student Android app",
              note: "Capacitor shell around /app, with push notifications."
            },
            {
              name: "Partner Android app",
              note: "Capacitor shell around /partner for the people who sell through it."
            },
            {
              name: "Offline cache",
              note: "A service worker keeps the page shell and code only, capped at a few MB. Never notes or account data."
            }
          ]
        },
        {
          layer: "Edge API",
          parts: [
            {
              name: "Hono routes",
              note: "auth, catalogue, checkout, reader, contributions, campus, support, admin."
            },
            {
              name: "Security headers",
              note: "CSP, HSTS and no framing on every page, checked by tests."
            },
            {
              name: "Rate limits",
              note: "On sign-in, uploads and questions, plus a size cap on every JSON body."
            },
            {
              name: "Edge cache",
              note: "Hashed builds cached for a year; pages always checked fresh."
            },
            {
              name: "Cron",
              note: "Reads the database every hour so the free Supabase project never pauses."
            }
          ]
        },
        {
          layer: "Application",
          parts: [
            {
              name: "Domain",
              note: "Entities and ports; no framework code."
            },
            {
              name: "Use cases",
              note: "Checkout, offers, drawer packs, price book, earnings, contributions, conversion."
            },
            {
              name: "Adapters",
              note: "Supabase, R2, Razorpay, mail, FCM push, web push, WhatsApp, SMS."
            },
            {
              name: "In-memory adapters",
              note: "One for every adapter. Tests and demo mode run on them, no accounts needed."
            }
          ]
        },
        {
          layer: "Data",
          parts: [
            {
              name: "Supabase Postgres",
              note: "Users, courses, offerings, orders, earnings. 89 migrations."
            },
            {
              name: "Row-level security",
              note: "Policies on every table, verified in PGlite in CI."
            },
            {
              name: "Cloudflare R2",
              note: "Original uploads and generated pages kept in separate areas."
            },
            {
              name: "Shared contracts",
              note: "Zod schemas and types used by both the web app and the API."
            }
          ]
        },
        {
          layer: "Background jobs",
          parts: [
            {
              name: "Page converter",
              note: "GitHub Actions every 5 minutes: LibreOffice and pdftoppm turn PDFs, slides, Word and images into pages, 64 files a run, 2 at a time."
            },
            {
              name: "Scrambler",
              note: "sharp cuts each page into a tile grid and writes the tiles to shuffled positions from a seed."
            },
            {
              name: "Backups and keep-alive",
              note: "Database backup, a twice-daily health check, admin jobs."
            }
          ]
        },
        {
          layer: "Business rules",
          parts: [
            {
              name: "Offers",
              note: "Percentage off between two dates; stored prices never change, so a sale ends cleanly."
            },
            {
              name: "Drawer packs",
              note: "One bundle per batch and programme on a price ladder (5 courses for ₹349)."
            },
            {
              name: "Contributor earnings",
              note: "Accepted notes earn a free course or cash; a complete course earns 30% of each sale."
            },
            {
              name: "Device limit",
              note: "Two devices per student; removing one takes effect after three days."
            }
          ]
        }
      ]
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
      intro: "The same pipeline as NVIDIA's ptxas, stage by stage: PTX text in, a binary object file with debug line info out.",
      lanes: [
        {
          name: "Input",
          tech: "kernel.ptx"
        },
        {
          name: "Front end",
          tech: "Lexer · Parser"
        },
        {
          name: "Middle end",
          tech: "IR · Verifier · Optimiser"
        },
        {
          name: "Back end",
          tech: "CFG · Register allocator"
        },
        {
          name: "Output",
          tech: ".pobj · objdump"
        }
      ],
      steps: [
        {
          icon: "file",
          lane: 0,
          kind: "start",
          title: "A PTX kernel goes in",
          text: "PTX is the virtual assembly NVIDIA GPUs compile from, e.g. vec_add, saxpy or a row_sum loop.",
          tech: "kernel.ptx",
          edge: "characters"
        },
        {
          icon: "code",
          lane: 1,
          title: "Hand-written lexer",
          text: "Reads PTX number forms (0f3F800000, 0d…, hex) and dotted mnemonics, tracking line and column.",
          tech: "Lexer.cpp",
          edge: "tokens"
        },
        {
          icon: "tree",
          lane: 1,
          title: "Recursive-descent parser",
          text: "Builds the IR: .entry, .param, .reg %r<N>, labels, predicate guards (@!%p1), memory operands ([%rd1+8]). Recovers after errors.",
          tech: "Parser.cpp",
          edge: "IR"
        },
        {
          icon: "shield",
          lane: 2,
          kind: "check",
          title: "Does it follow the PTX ISA?",
          text: "Operand sizes match the type, integer mul needs .lo/.hi/.wide, addresses are 64-bit, every label and register is declared.",
          tech: "Verifier.cpp",
          edge: "valid IR",
          side: {
            when: "If it doesn't",
            icon: "alert",
            title: "Every error, with file:line:col",
            text: "e.g. errors.ptx:18:30: use of undeclared register '%r9'."
          }
        },
        {
          icon: "zap",
          lane: 2,
          title: "Fold constants, drop dead code",
          text: "Exact PTX integer semantics (wraparound, shift clamping, mul.hi, mul.wide); DCE runs to a fixed point. 15 instructions became 8. The IR is verified again.",
          tech: "ConstantFolding · DeadCodeElim",
          edge: "optimised IR"
        },
        {
          icon: "layers",
          lane: 3,
          title: "CFG and liveness",
          text: "Basic blocks and iterative backward dataflow; a predicated definition does not kill liveness.",
          tech: "CFG.cpp",
          edge: "live ranges"
        },
        {
          icon: "cpu",
          lane: 3,
          title: "Linear-scan register allocation",
          text: "Per register class (pred, 16, 32, 64-bit). Reports 'used 15 registers' like ptxas -v and honours --max-regs.",
          tech: "RegAlloc.cpp",
          edge: "allocated IR"
        },
        {
          icon: "box",
          lane: 4,
          kind: "end",
          title: "Binary object file",
          text: "Versioned little-endian .pobj with a string table and a per-instruction line table. ptxlite-objdump disassembles it like cuobjdump.",
          tech: "ObjectFile.cpp · ptxlite-objdump"
        }
      ],
      note: "30 unit tests, an allocator check that no two live values share a register, 300 random programs run at -O0 and at -O1 with allocation that must match byte for byte, and ASan + UBSan clean. About 4,000 lines of C++17.",
      limits: [
        "No register spilling to .local yet",
        "Constant propagation is block-local (no SCCP)",
        "No instruction scheduling or SASS encoding",
        "The simulator runs one thread, so bar.sync is a no-op"
      ],
      system: [
        {
          layer: "Tools",
          parts: [
            {
              name: "ptxlite",
              note: "The driver: -v resource report, --emit=opt-ptx or ptx, --max-regs budget."
            },
            {
              name: "ptxlite-objdump",
              note: "Disassembles .pobj, resolving labels to instruction indices and keeping each source line."
            }
          ]
        },
        {
          layer: "Front end",
          parts: [
            {
              name: "Lexer",
              note: "Hand-written scanner for PTX numbers and dotted mnemonics."
            },
            {
              name: "Parser",
              note: "Recursive descent with error recovery."
            },
            {
              name: "Diagnostics",
              note: "Every error reported with file:line:col, not just the first."
            }
          ]
        },
        {
          layer: "Middle end",
          parts: [
            {
              name: "IR",
              note: "Kernels, typed registers, state spaces and instructions."
            },
            {
              name: "Verifier",
              note: "PTX ISA rules; runs again after optimisation."
            },
            {
              name: "Constant folding",
              note: "Block-local, exact integer semantics; float math deliberately not folded."
            },
            {
              name: "Dead code elimination",
              note: "Liveness-based, to a fixed point."
            }
          ]
        },
        {
          layer: "Back end",
          parts: [
            {
              name: "CFG + liveness",
              note: "Basic blocks and backward dataflow."
            },
            {
              name: "Register allocator",
              note: "Linear scan over pred, 16, 32 and 64-bit classes."
            },
            {
              name: "Object writer and reader",
              note: "The reader validates every count and offset; corrupted files are rejected."
            }
          ]
        },
        {
          layer: "Proof",
          parts: [
            {
              name: "Interpreter",
              note: "A single-thread simulator of the supported subset."
            },
            {
              name: "Differential tests",
              note: "300 random integer programs plus every example: unoptimised vs optimised, memory equal byte for byte."
            },
            {
              name: "Round trips",
              note: "Printed PTX re-parses; object files re-encode byte-identically."
            },
            {
              name: "CI",
              note: "GitHub Actions on GCC and Clang, with sanitizers."
            }
          ]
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
      intro: "One task from the dashboard to a reviewed diff: intent check, role policy, four agents, two model providers, and live updates the whole way.",
      lanes: [
        {
          name: "User",
          tech: "React dashboard · Codespace"
        },
        {
          name: "API",
          tech: "FastAPI · WebSockets"
        },
        {
          name: "Security",
          tech: "ArmorIQ · RBAC"
        },
        {
          name: "Agents",
          tech: "Orchestrator"
        },
        {
          name: "Models",
          tech: "Ollama · Gemini"
        },
        {
          name: "Data",
          tech: "SpacetimeDB"
        }
      ],
      steps: [
        {
          icon: "user",
          lane: 0,
          kind: "start",
          title: "Picks a role, submits a task",
          text: "From the dashboard or the Codespace chat, e.g. 'add input validation to this file'.",
          tech: "Dashboard · role selector",
          edge: "POST /api/jailbreak"
        },
        {
          icon: "server",
          lane: 1,
          title: "FastAPI queues the task",
          text: "Gives it an id like task-3f9a1c2e and hands it to the orchestrator as a background task, so the page never waits.",
          tech: "main.py · BackgroundTasks",
          edge: "task + role"
        },
        {
          icon: "search",
          lane: 2,
          title: "Intent is classified",
          text: "Read, write, code change, delete file, delete database, deploy, system command or admin action. An intent token (JWT) is signed for the request.",
          tech: "ArmorIQ · intent token",
          edge: "intent + role"
        },
        {
          icon: "key",
          lane: 2,
          kind: "check",
          title: "Does the role allow it?",
          text: "An RBAC matrix of 4 roles × 8 intents decides allow, block or needs approval. A junior engineer can't delete or deploy.",
          tech: "RBAC matrix",
          edge: "allowed",
          side: {
            when: "If it is blocked",
            icon: "alert",
            title: "Refused and logged",
            text: "The judgment and the reason go to the audit trail and back to the dashboard."
          }
        },
        {
          icon: "layers",
          lane: 3,
          title: "Analyzer plans it",
          text: "Breaks the request into a numbered list of actions using the file's context.",
          tech: "Agent 1 · Ollama",
          edge: "numbered plan"
        },
        {
          icon: "zap",
          lane: 3,
          title: "Executor makes the change",
          text: "Writes the complete updated file or the answer.",
          tech: "Agent 2 · Gemini",
          edge: "updated content",
          side: {
            when: "If a model fails",
            icon: "swap",
            title: "Fallback chain",
            text: "Gemini 2.5 → 1.5 → 2.0 flash, then Ollama with the prompt cut to 3 KB. Ollama agents fall back to Gemini."
          }
        },
        {
          icon: "check",
          lane: 3,
          kind: "check",
          title: "Validator: PASS or FAIL?",
          text: "Checks the output against the request for bugs, omissions and policy.",
          tech: "Agent 3 · Ollama",
          edge: "pass"
        },
        {
          icon: "file",
          lane: 3,
          title: "Reporter writes it up",
          text: "Formats the result in markdown and generates the diff.",
          tech: "Agent 4 · Gemini",
          edge: "diff + report"
        },
        {
          icon: "db",
          lane: 5,
          kind: "store",
          title: "Stored and broadcast",
          text: "Task, actions, results, events and the audit trail are written; progress 0 → 25 → 50 → 75 → 100% goes out over /ws/updates.",
          tech: "SpacetimeDB · /ws/updates",
          edge: "live update"
        },
        {
          icon: "send",
          lane: 0,
          kind: "end",
          title: "Diff shows up in Codespace",
          text: "Accept, reject or ask for a refinement, then save with Ctrl+S.",
          tech: "Codespace diff viewer"
        }
      ],
      note: "Ships as Docker containers with docker-compose, with deploy configs for Render, Railway and Fly.",
      system: [
        {
          layer: "Frontend",
          parts: [
            {
              name: "Dashboard",
              note: "Task form with role selector, task history and the RBAC judgment for each task."
            },
            {
              name: "Task Flow",
              note: "The pipeline step by step with live progress bars."
            },
            {
              name: "Codespace",
              note: "File tree, editor with line numbers, diff viewer (accept, reject, refine) and an AI chat per file."
            },
            {
              name: "Agent Board",
              note: "Four agent cards: status, run count, model provider."
            },
            {
              name: "Debug log",
              note: "Every broadcast log line from the server."
            }
          ]
        },
        {
          layer: "API",
          parts: [
            {
              name: "FastAPI + Uvicorn",
              note: "/api/jailbreak, /api/tasks, /api/codespace/suggest and /apply, /api/agents, /api/armoriq."
            },
            {
              name: "WebSocket hub",
              note: "/ws/updates pushes agent status, logs and progress to every open tab."
            }
          ]
        },
        {
          layer: "Security",
          parts: [
            {
              name: "Intent tokens",
              note: "JWTs generated per request and signature-verified before each step."
            },
            {
              name: "RBAC matrix",
              note: "junior engineer, senior developer, tech lead, admin × read, write, code change, delete, deploy, system, admin."
            },
            {
              name: "Pre-flight checks",
              note: "Each tool step is verified against policy before it runs."
            },
            {
              name: "Audit trail",
              note: "Every judgment and action is recorded."
            }
          ]
        },
        {
          layer: "Orchestration",
          parts: [
            {
              name: "Analyzer",
              note: "Ollama: breaks the task down."
            },
            {
              name: "Executor",
              note: "Gemini: makes the change."
            },
            {
              name: "Validator",
              note: "Ollama: PASS or FAIL with reasons."
            },
            {
              name: "Reporter",
              note: "Gemini: diff and markdown report."
            }
          ]
        },
        {
          layer: "Models",
          parts: [
            {
              name: "Ollama",
              note: "qwen2:0.5b, local and fast."
            },
            {
              name: "Gemini",
              note: "2.5-flash, then 1.5-flash and 2.0-flash if a model fails."
            },
            {
              name: "Cross fallback",
              note: "Each side falls back to the other; long prompts are cut to 3 KB for the small model."
            }
          ]
        },
        {
          layer: "Data and files",
          parts: [
            {
              name: "SpacetimeDB",
              note: "Tasks, actions, results, events and audit records, with a Rust/TypeScript module."
            },
            {
              name: "Codespace files",
              note: "500 KB cap, node_modules and .git ignored, path-traversal protection."
            }
          ]
        }
      ]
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
      intro: "What happens when you scroll the catalogue: a feature-first clean architecture with an offline cache and automatic token refresh.",
      lanes: [
        {
          name: "UI",
          tech: "Flutter pages · widgets"
        },
        {
          name: "State",
          tech: "BLoC"
        },
        {
          name: "Domain",
          tech: "Use cases · entities"
        },
        {
          name: "Data",
          tech: "Repositories"
        },
        {
          name: "Device",
          tech: "Hive · secure storage"
        },
        {
          name: "Network",
          tech: "Dio · DummyJSON API"
        }
      ],
      steps: [
        {
          icon: "phone",
          lane: 0,
          kind: "start",
          title: "You scroll, search or filter",
          text: "Infinite scroll in pages of 20, search with a 400 ms debounce, category chips and four sort orders.",
          tech: "Catalogue page",
          edge: "FetchProducts event"
        },
        {
          icon: "layers",
          lane: 1,
          title: "ProductsBloc takes the event",
          text: "Each feature has its own bloc; events go in, states come out.",
          tech: "flutter_bloc",
          edge: "call use case"
        },
        {
          icon: "box",
          lane: 2,
          title: "GetProducts use case",
          text: "Pure Dart. The repository is an interface defined here, so the domain knows nothing about Dio or Hive.",
          tech: "Domain layer",
          edge: "repository.getProducts()"
        },
        {
          icon: "wifi",
          lane: 3,
          kind: "check",
          title: "Is the phone online?",
          text: "The repository decides between the network and the cache.",
          tech: "connectivity_plus",
          edge: "fetch",
          side: {
            when: "If it is offline",
            icon: "db",
            title: "Cached page + offline banner",
            text: "The last page and the categories come from Hive, and it retries on its own when the connection returns."
          }
        },
        {
          icon: "send",
          lane: 5,
          title: "Dio calls the API",
          text: "GET /products?limit=20&skip=… with the access token added by an interceptor.",
          tech: "Dio · auth interceptor",
          edge: "JSON",
          side: {
            when: "If the token expired (401)",
            icon: "key",
            title: "Refresh once, then retry",
            text: "POST /auth/refresh, then the original request runs again; other requests wait for the one refresh."
          }
        },
        {
          icon: "db",
          lane: 4,
          kind: "store",
          title: "Response cached in Hive",
          text: "The page and categories are saved for offline use. Models are hand-written fromJson, so there is no code generation.",
          tech: "hive_ce",
          edge: "entities"
        },
        {
          icon: "layers",
          lane: 1,
          title: "Bloc emits a new state",
          text: "Loading, loaded, end of list or a typed error (400, 401, 403, 404, 500).",
          tech: "ProductsState",
          edge: "state"
        },
        {
          icon: "check",
          lane: 0,
          kind: "end",
          title: "The grid updates",
          text: "Shimmer skeletons give way to products; at the end it says 'You have seen all 194 products'.",
          tech: "Product grid"
        }
      ],
      note: "127 tests (bloc_test, mocktail, fake_async, widget tests at 4 screen sizes × 2 text scales), 77% coverage. CI checks formatting, runs flutter analyze and the tests, and builds the release APK.",
      system: [
        {
          layer: "Presentation",
          parts: [
            {
              name: "Pages",
              note: "Splash, login, catalogue, details, cart, order placed, profile, and an error-handling playground."
            },
            {
              name: "Blocs and cubits",
              note: "Auth, products, cart, profile and theme, each with explicit events and states."
            },
            {
              name: "Adaptive layout",
              note: "Phone, tablet portrait with a rail and 3 columns, tablet landscape master–detail; light, dark and system themes."
            }
          ]
        },
        {
          layer: "Domain",
          parts: [
            {
              name: "Entities",
              note: "Product, category, cart item, user."
            },
            {
              name: "Use cases",
              note: "One per action: sign in, get products, search, add to cart, place order, get profile."
            },
            {
              name: "Repository interfaces",
              note: "Defined by the domain, implemented by the data layer."
            }
          ]
        },
        {
          layer: "Data",
          parts: [
            {
              name: "Repositories",
              note: "Choose between the network and the cache, and map errors."
            },
            {
              name: "Remote data sources",
              note: "DummyJSON: /auth/login, /auth/me, /products, /products/search, /carts/add."
            },
            {
              name: "Local data sources",
              note: "Hive for the cart (survives restarts) and the offline catalogue."
            }
          ]
        },
        {
          layer: "Core",
          parts: [
            {
              name: "Dio client",
              note: "Auth interceptor (401 → refresh → retry), logging, timeouts, typed errors."
            },
            {
              name: "Dependency injection",
              note: "get_it; widgets never build repositories."
            },
            {
              name: "Secure storage",
              note: "Access and refresh tokens in the Android Keystore / iOS Keychain."
            },
            {
              name: "Connectivity",
              note: "Offline banner and automatic retry."
            }
          ]
        }
      ]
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
      "A student posts a doubt, Gemini reads it, and my matching algorithm sends it to the mentor most likely to solve it, across five microservices. The matching method is written up as a research paper, now in publication.",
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
      intro: "How a mentee's doubt finds a mentor: an Express server and four Python services around MongoDB, with Gemini reading every doubt.",
      lanes: [
        {
          name: "Browser",
          tech: "EJS pages"
        },
        {
          name: "Node server",
          tech: "Express · JWT · Multer"
        },
        {
          name: "AI services",
          tech: "Flask · Gemini"
        },
        {
          name: "Matching",
          tech: "algo.py"
        },
        {
          name: "Database",
          tech: "MongoDB"
        }
      ],
      steps: [
        {
          icon: "user",
          lane: 0,
          kind: "start",
          title: "Mentee posts a doubt",
          text: "e.g. 'Why does my recursive DFS overflow the stack?', from the mentee request page.",
          tech: "mentee_request.ejs",
          edge: "doubt + session cookie"
        },
        {
          icon: "key",
          lane: 1,
          kind: "check",
          title: "Signed in?",
          text: "Express reads the JWT from the cookie; profile pictures and files go through Multer to Cloudinary.",
          tech: "authentication.middleware.js",
          edge: "POST /submit_doubt"
        },
        {
          icon: "cpu",
          lane: 2,
          title: "Gemini splits it into subjects",
          text: "The doubt becomes a JSON breakdown of five subjects whose percentages add up to 1.",
          tech: "api.py · gemini-1.5-flash",
          edge: "subject breakdown"
        },
        {
          icon: "db",
          lane: 4,
          kind: "store",
          title: "Breakdown saved on the mentee",
          text: "Stored with the mentee's skills, time slots and timezone.",
          tech: "Mongoose models",
          edge: "mentee + online mentors"
        },
        {
          icon: "users",
          lane: 3,
          title: "Every online mentor is scored",
          text: "0.6 × subject match (skill overlap by Jaccard if no subject matches) + 0.2 × time-slot overlap + 0.1 × timezone + 0.1 × workload.",
          tech: "compute_compatibility",
          edge: "ranked mentors",
          side: {
            when: "Where mentor subjects come from",
            icon: "cpu",
            title: "Mentor profiles are read too",
            text: "When a mentor finishes a profile, Gemini turns their job role, skills and education into the same kind of breakdown."
          }
        },
        {
          icon: "send",
          lane: 0,
          kind: "end",
          title: "Mentee sees the best matches",
          text: "The matching interface lists mentors with their match percentage and subject; the session is booked from there.",
          tech: "matching_interface.ejs"
        }
      ],
      note: "run_services.py starts the four Python services in dependency order (mentor processor → api → workflow → algo), frees busy ports and waits for each health check. The matching method is the subject of a research paper now in publication.",
      system: [
        {
          layer: "Web front end",
          parts: [
            {
              name: "EJS views",
              note: "Mentee profile and request, matching interface, match results, mentor dashboard and profile."
            },
            {
              name: "Static pages",
              note: "Home, about, find a mentor, login and sign-up."
            }
          ]
        },
        {
          layer: "Node server",
          parts: [
            {
              name: "Express app",
              note: "Sessions, routes and server-rendered pages."
            },
            {
              name: "JWT middleware",
              note: "Reads the token from a cookie on every protected route."
            },
            {
              name: "Uploads",
              note: "Multer to Cloudinary for profile pictures and files."
            },
            {
              name: "Mongoose models",
              note: "User, mentor, mentor profile, mentee, request, doubt, match, session."
            }
          ]
        },
        {
          layer: "Python services",
          parts: [
            {
              name: "api.py",
              note: "Doubt → Gemini five-subject breakdown, plus the matching interface data."
            },
            {
              name: "mentor_processor.py",
              note: "Mentor job role, skills and education → subject breakdown."
            },
            {
              name: "algo.py",
              note: "Compatibility scoring and the matching endpoints; tracks who is online."
            },
            {
              name: "workflow.py",
              note: "Ties the doubt and matching steps together."
            },
            {
              name: "run_services.py",
              note: "Starts them in order with port checks and health checks."
            }
          ]
        },
        {
          layer: "Matching model",
          parts: [
            {
              name: "Subject match · 60%",
              note: "Overlap of the doubt's subjects with the mentor's; falls back to Jaccard similarity of skills."
            },
            {
              name: "Time slots · 20%",
              note: "Overlap of preferred time slots."
            },
            {
              name: "Timezone · 10%",
              note: "How close the two timezones are."
            },
            {
              name: "Workload · 10%",
              note: "Mentors with fewer active mentees score higher."
            }
          ]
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
      "Runner-up at HackByte (IIT Jabalpur, 36 hours) and a Solvit Hackathon finalist; two research papers in publication.",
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
