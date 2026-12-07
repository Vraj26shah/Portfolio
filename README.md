# Vraj Shah — Portfolio

The personal portfolio of Vraj Shah, a computer science student and full-stack, cloud, DevOps, and security-focused developer. It presents selected projects, experience, research, certifications, and contact links in an interactive single-page experience.

## Highlights

- Hero: a live WebGL fluid (React Bits LiquidEther) behind a large name that scrambles on hover (Shuffle), with a rotating line of the roles Vraj is open to
- Five projects as stacked sticky cards, each in its product's own colours, with the live site, the Android APK and the code one click away
- Experience as a pinned section that scrolls sideways on desktop and stacks on phones
- Six roles, each backed by work on the page, next to a physics pit of every skill: drag, flick or shake the balls, or highlight one group
- Résumé PDF served from `public/`, contact form backed by a Vercel function
- Native scrolling (no smoothing layer), animations pause off-screen; responsive down to 320px; everything rests under `prefers-reduced-motion`

## Tech stack

- React 18 and TypeScript, Vite
- GSAP + ScrollTrigger, Motion (for the React Bits components)
- React Icons, plain CSS

## Run locally

Prerequisites: Node.js 18 or later and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. The development server is exposed to the local network by default.

## Available scripts

```bash
npm run dev      # start the Vite development server
npm run build    # type-check and create a production build
npm run lint     # run ESLint
npm run preview  # preview the production build
```

## Project structure

```text
src/
  App.tsx            # page sections and scroll choreography
  App.css            # all section styles and breakpoints
  index.css          # tokens: colours, fonts, spacing
  data.ts            # every word on the page (projects, experience, skills)
  motion.ts          # scroll-to, pointer parallax, data-depth parallax helper
  components/
    Hero.tsx         # fluid hero with the name and roles
    SkillBalls.tsx   # physics pit of skill balls
    Visuals.tsx      # live HTML pictures for each project
    Lightbox.tsx     # architecture diagram viewer
    ContactForm.tsx
    bits/            # React Bits components (reactbits.dev)
public/
  Vraj_Shah_Resume.pdf
  downloads/         # ShopSphere Android APK
  work/              # project screenshots
  icons/             # tool logos, stored locally
  project-screenshot-*.svg   # architecture diagrams
api/contact.ts       # Vercel serverless function for the form
```

## Customising content

All content is in `src/data.ts`. To publish a new résumé, replace `public/Vraj_Shah_Resume.pdf` with a file of the same name.

## Contact form

The contact form (`src/components/ContactForm.tsx`) posts to a Vercel serverless function (`api/contact.ts`) that sends two emails via Gmail SMTP — one notifying the site owner, one confirming receipt to the visitor. See `.env.example` for how to generate a Gmail App Password and configure `GMAIL_USER` / `GMAIL_APP_PASSWORD`. Because `/api` only runs on Vercel's infrastructure, testing it locally requires `vercel dev` (Vercel CLI) rather than plain `npm run dev`.

## License

This repository is licensed under the [Personal Portfolio License](LICENSE). Please review it before reusing the code or assets.
