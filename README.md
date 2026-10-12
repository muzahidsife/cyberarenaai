# CyberArena AI

This project was built with [Lovable](https://lovable.dev).

## Local setup

This project uses TanStack Start, React, TypeScript and Tailwind CSS (rather than Next.js, which this workspace does not support).

1. Install dependencies with `bun install`.
2. Copy `.env.example` to `.env.local` and add your own `OPENAI_API_KEY` for optional coaching. Never commit that file. The model is configurable with server-only `OPENAI_MODEL`, default `gpt-4.1-mini`.
3. Retain the generated Cloud configuration for Google sign-in and saved progress.
4. Start with `bun run dev` and open the URL printed in the terminal.
5. Run gameplay validation with `bunx vitest run src/test/game-engine.test.ts src/test/app-routing.test.tsx`.

Hosted secrets are kept in Lovable Cloud, not a committed environment file. Four simulations and six challenges work without AI access. Guest progress lasts for the current visit; Google sign-in saves results across visits. All terminal commands use a virtual filesystem; lab-only curl never makes real network requests.

AI coaching is limited to 12 requests per signed-in user per hour per server process. This basic protection resets after process restarts and is not a distributed spending quota. Requests do not retry automatically; missing keys and provider errors leave built-in hints usable. OpenAI calls can incur charges on your OpenAI account.

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
