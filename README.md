# DashQ

DashQ is an independent shopping discovery demonstration inspired by observable shopping interface patterns. It is not an Amazon clone, is not an official Amazon product, and is not affiliated with Amazon or another retailer. All products, prices, ratings, review counts, specifications, labels, and placements shown in this MVP are fictional demo data.

The REA investigation observed a search box and autocomplete suggestions on Amazon India. The product results route returned HTTP 503 in two attempts, so this demo does not claim to reproduce observed Amazon product cards, filters, sorting, or comparison behavior. DashQ's demo comparison and local sorting are original demonstrator interactions.

## Requirements

- Node.js 22 or newer (uses built-in `fetch` and `.env` loading; no package dependencies)
- A Groq API key to use the live AI comparison assistant

## Run locally

1. Copy `.env.example` to `.env`.
2. Add your key to `.env` as `GROQ_API_KEY=...`. Keep that file private; the key is only read by server-side code and is never sent to the browser or included in the frontend build.
3. Optionally choose an active Groq chat model with `GROQ_MODEL`. The default is `openai/gpt-oss-120b`.
4. Run `npm run build` and then `npm start` (the local server loads `.env` automatically).
5. Open `http://127.0.0.1:4173`.

Without a Groq API key, the catalog and comparison UI still work, and the assistant clearly reports that AI setup is needed. DashQ does not generate pretend or canned AI answers. The server sends the user's question and selected fictional demo product facts to Groq's OpenAI-compatible Chat Completions API at `https://api.groq.com/openai/v1/chat/completions`; do not include personal or sensitive information in questions. Provider use is subject to your Groq account's usage and rate limits.

## What is included

- Responsive search, suggestions based on the observed autocomplete labels, and filtering against the fictional local catalog
- Fictional demo electronics cards with demo prices, ratings, review counts, and specs
- Local sort and side-by-side comparison of up to three picks
- A genuine server-side AI comparison assistant, enabled only when an API key is configured
- A dependency-free Node HTTP server and static build step

## Deploy to Vercel

1. Import this repository into Vercel and use the Node.js runtime.
2. The included `vercel.json` runs `npm run build` and configures `dist` as the static output directory. Vercel discovers the serverless endpoints in `api/`.
3. In the Vercel project settings, add `GROQ_API_KEY` and, optionally, `GROQ_MODEL` as server-side Environment Variables for the environments you plan to deploy. The default model is `openai/gpt-oss-120b` when `GROQ_MODEL` is unset.
4. Deploy. The existing browser requests continue to use `/api/health` and `/api/assistant`; these are handled by `api/health.mjs` and `api/assistant.mjs`.

Do not put Groq credentials in frontend code, build-time public variables, or a committed `.env` file. Vercel deployment itself must be verified from the Vercel project; a local build does not confirm a live deployment.

There is no authentication, cart, checkout, order flow, or payment handling.
