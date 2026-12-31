# Rent Ryan 2027

## Run locally
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill it in.
3. Seed Firestore once: `node --env-file=.env.local scripts/seed.mjs`
4. `npm run dev`

## Deploy on Vercel
Add every variable from `.env.example` in Project Settings > Environment Variables, then redeploy.
