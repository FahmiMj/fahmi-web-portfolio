# Portfolio

React 18 + TypeScript + Vite + Tailwind v3 + GSAP + react-three-fiber.

## Install / dev / build
    npm install
    npm run dev
    npm run build      # tsc + vite build, output in dist/

## Edit content
Everything is in `src/data/content.ts`. Lines marked `// TODO: replace` are placeholders. Components hold no copy.

## Swap the 3D object
The hero subject is a robot (`src/three/Robot.tsx`), adapted from 21st.dev `alexperezcedeno/robot-hero`. It follows
the pointer, blinks, and shows heart eyes on click. To use your own character instead, put a GLB at `public/models/me.glb`
and in `Scene.tsx` replace `<Robot />` with a component returning `<primitive object={useGLTF('/models/me.glb').scene} />`.

## 21st.dev
Used: `kevingirelli/spotlight` (pointer-following light and edge ring on service and work cards), adapted in
`src/components/Spotlight.tsx` (Radix Slot removed, colours moved to `--accent`). Stack logos come from the
svgl library, rendered as monochrome CSS masks in `src/assets/logos`. More: `21st add <author>/<slug>`, then re-skin to `tokens.css`.

Also used: `alexperezcedeno/robot-hero` (3D part only, re-skinned, framer-motion and react-icons removed).

## Extras
Custom cursor (desktop, fine pointer, no reduced motion) and a command palette on Cmd/Ctrl+K.

## Deploy
Static output, no env vars. Vercel or Netlify: build command `npm run build`, publish directory `dist`.
