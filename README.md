# Relay: GTM agent workspace

Give it your product and ideal customer profile and Relay runs a five-step AI playbook that produces a prospecting plan and draft outreach. Built for technology, insurance and other sales teams.

## Features

- Six prebuilt playbooks with editable prompts
- Five-step runs where each step builds on the one before
- Saved outputs and run history
- Setup notes for CRM and sales tools (none are connected)

Relay drafts strategy and messages. It does not research real prospects, send outreach or write to a CRM, and a person should review every draft.

## Run it locally

You need Node.js 22.9+, [pnpm](https://pnpm.io/installation), PostgreSQL (Docker Compose file included) and an [OpenAI](https://platform.openai.com) API key. Unix shell (macOS, Linux, or WSL).

```bash
git clone https://github.com/saahilkapoorr/relay-gtm.git
cd relay-gtm
pnpm install
docker compose up -d
cp .env.example .env    # add your OpenAI key
pnpm db:push
pnpm dev
```

Open http://localhost:5173. The API runs on port 8080.

> Status: portfolio demo with no sign-in, so don't put sensitive prospect data in it. Originally built on Replit with Replit's managed AI service; AI runs have not been tested outside Replit yet.

## Tech

TypeScript, React, Vite, Tailwind CSS, Express 5, PostgreSQL with Drizzle ORM, OpenAI, pnpm workspaces.

## License

[MIT](LICENSE)
