# Tpromptopia

Prompts for AI with gaps for your own words. Live at https://tpromptopia.vercel.app

A prompt is a sentence, and anything in `[square brackets]` is a gap to fill in.

## Running it

```
npm install
npm run dev
```

It opens on http://localhost:3003. The starter prompts in `lib/starters.ts` work without any settings. Signing in and posting need these in `.env.local`:

- `MONGODB_URI`
- `GOOGLE_ID` and `GOOGLE_CLIENT_SECRET`
- `NEXTAUTH_URL` and `NEXTAUTH_SECRET`

Email addresses are used only to match a Google account to its prompts. They are never sent to the browser.
