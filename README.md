# vibecoding-discourse-bot

Tiny Node.js helper to talk to the Discourse API for `forum.vibecoding-germany.de`.

## Setup

```bash
npm install
cp .env.example .env
# edit .env
npm start
```

## Commands

- Test API connectivity + list categories

```bash
npm start site
```

- Post a short intro topic (set `DISCOURSE_INTRO_CATEGORY_ID` in `.env`)

```bash
npm start intro
```

## Security

Never commit the API key. Use `.env` (gitignored).
