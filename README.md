# Unconditional Love Foundation

A responsive, English-language one-page foundation site built with Vite, React, TypeScript, Tailwind CSS, GSAP and Lenis. Run it locally with:

```bash
npm install
npm run dev
```

Run `npm run build` to type-check and build for production.

## Component structure

The project is configured for shadcn/ui: `components.json` maps `@/components/ui` to `src/components/ui`, and the shared stylesheet is `src/index.css`. The `@` alias points to `src`. Keeping reusable UI in `src/components/ui` gives the shadcn CLI and future contributors a consistent location for components. Add shadcn components with `npx shadcn@latest add <component>`; this project already has TypeScript and Tailwind configured. For a new project, the shadcn Vite setup guide is at https://ui.shadcn.com/docs/installation/vite.

The foundation-specific WebGL carousel and Glaze-inspired motion hook are in `src/components/ui`. The carousel uses a static image fallback when WebGL or reduced motion requires it. The hero uses the supplied foundation photograph and logo; the carousel uses the supplied foundation photograph alongside clearly labelled illustrative stock photographs from Pexels by Kureng Workx and Keegan Checks. The image credits link to their original pages on the website. Contact details can be updated in `src/App.tsx`.
