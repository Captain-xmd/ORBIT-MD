# Hosting panel quick start

## WhatsApp bot
- Runtime: Node.js 22
- Install command: `npm ci` (or `npm install`)
- Startup command: `npm start`
- Required variables: `SESSION_ID`, `OWNER_NUMBER`
- Recommended variables: `BOT_NAME`, `OWNER_NAME`, `PREFIX`, `MODE`, `TIMEZONE`

## Pairing website
Use a separate web application/server if your panel supports public HTTP ports:
- Install command: `npm ci`
- Startup command: `npm run pair`
- Expose the platform-provided `PORT`

If the panel only supports background bot processes, host the pairing website separately on Render or Railway.

Keep session IDs and API keys private. Run only one bot instance for each WhatsApp session.
