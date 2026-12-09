# Trello clone

A Trello board client built on the Trello REST API: create and delete boards, lists and cards,
add checklists with progress, and switch between light and dark theme.

**Live demo:** https://prasadbandaru473.github.io/trello-react-prasad/ (a shared test account: anyone can
add or delete boards there).

Built with React, TypeScript, React Router, Tailwind CSS and shadcn/ui on Vite. The `reduxToolkit`
and `useReducer` branches hold the same app with different state management.

## Run locally

Requires Node.js 20 or newer and a Trello account.

1. Get an API key and a token from https://trello.com/power-ups/admin.
2. Copy `.env.example` to `.env.local` and fill in both values. `.env.local` is git-ignored.
3. Start the app:

```bash
npm install
npm run dev      # http://localhost:5173
```

## About the key and token

This app has no backend, so the key and token are bundled into the built JavaScript. Anyone who
opens a deployed copy can read them and use that Trello account. Only deploy it with a token from
an account that holds nothing private.

## Deploy

`.github/workflows/pages.yml` publishes to GitHub Pages when run by hand from the Actions tab. It
reads the `VITE_TRELLO_API_KEY` and `VITE_TRELLO_TOKEN_1` Actions secrets.
