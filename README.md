# Relay: GTM agent workspace

**[Try the live demo](https://saahilkapoor-gtm.github.io/demos/relay/)** (no login, saved only in your browser)

The live demo is a single static page, [demo/index.html](demo/index.html). You can set it up with your own company and accounts, and everything it writes comes from templates and fixed rules. No AI model is called. The app described below is the separate version that can use OpenAI.

Give it your product and ideal customer profile and Relay runs a five-step AI playbook that produces a prospecting plan and draft outreach. Built for technology, insurance and other sales teams.

![A completed run](docs/screenshots/run.png)

**Walkthrough (demo mode, no API key):**

![Demo mode walkthrough](docs/screenshots/demo.gif)

## Features

- Six prebuilt playbooks with editable prompts
- Five-step runs where each step builds on the one before
- Saved outputs and run history
- Setup notes for CRM and sales tools (none are connected)

Relay drafts strategy and messages. It does not research real prospects, send outreach or write to a CRM, and a person should review every draft.

## Run it locally

You need Node.js 22.9+, [pnpm](https://pnpm.io/installation), PostgreSQL (Docker Compose file included). An [OpenAI](https://platform.openai.com) API key is optional.

**Demo mode:** with no key, every playbook still runs and returns sample steps built from templates and your inputs, labelled as demo output. No AI model is called. Unix shell (macOS, Linux, or WSL).

```bash
git clone https://github.com/saahilkapoor-gtm/relay-gtm.git
cd relay-gtm
pnpm install
docker compose up -d
cp .env.example .env    # optional: add your OpenAI key for real AI output
pnpm db:push
pnpm dev
```

Open http://localhost:5173. The API runs on port 8080.

> Status: portfolio demo with no sign-in, so don't put sensitive prospect data in it. Originally built on Replit with Replit's managed AI service; AI runs have not been tested outside Replit yet.

## Tech

TypeScript, React, Vite, Tailwind CSS, Express 5, PostgreSQL with Drizzle ORM, OpenAI, pnpm workspaces.

## License

[MIT](LICENSE)
