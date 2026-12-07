# Vraj Shah — Portfolio

The personal portfolio of Vraj Shah, a computer science student and full-stack, cloud, DevOps, and security-focused developer. It presents selected projects, experience, research, certifications, and contact links in an interactive single-page experience.

## Highlights

- Five project chapters (ScholarStack, ptxlite, AgentForge, ShopSphere, Father's Advice), each with a live HTML picture of the product instead of a screenshot
- Hero name built from tiles that arrive scrambled and settle, a nod to ScholarStack's tile reader
- Layered scroll parallax (GSAP ScrollTrigger) and pointer parallax, with Lenis smooth scrolling on desktop and native scrolling on touch
- Interactive pieces from React Bits: ClickSpark, Magnet, DecryptedText, ScrollVelocity, CountUp, SpotlightCard
- Résumé PDF served from `public/`, contact form backed by a Vercel function
- Responsive down to 320px; everything rests under `prefers-reduced-motion`

## Tech stack

- React 18 and TypeScript, Vite
- GSAP + ScrollTrigger, Lenis, Motion (for the React Bits components)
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
  motion.ts          # Lenis, pointer parallax, data-depth parallax helper
  components/
    Hero.tsx         # tile-name hero
    Visuals.tsx      # live HTML pictures for each project
    Lightbox.tsx     # architecture diagram viewer
    ContactForm.tsx
    bits/            # React Bits components (reactbits.dev)
public/
  Vraj_Shah_Resume.pdf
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
