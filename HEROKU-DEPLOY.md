# Deploy ORBIT-MD on Heroku

This repository defines two process types in `Procfile`:
- `web`: pairing website (`npm run pair`)
- `worker`: WhatsApp bot (`npm start`)

## Deploy
1. Push the project root (the folder containing `package.json` and `Procfile`) to a GitHub repository.
2. In Heroku, create an app and connect the GitHub repository under Deploy.
3. Deploy the selected branch.
4. In Settings > Config Vars, set the variables described below.
5. In Resources, enable both the `web` process and the `worker` process. A worker dyno requires a paid Heroku plan; Heroku no longer offers free dynos.

## Config Vars
Required for the bot:
- `SESSION_ID`: the session ID obtained from the pairing site
- `OWNER_NUMBER`: owner number in international format, digits only (for example `2547XXXXXXXX`)

Recommended bot settings:
- `BOT_NAME`: `Orbit-MD`
- `OWNER_NAME`: `Captain`
- `PREFIX`: `.`
- `MODE`: `public`
- `TIMEZONE`: `Africa/Nairobi`

Required for the pairing site's optional encrypted session backup:
- `SUPABASE_URL`: Supabase project URL
- `SUPABASE_SERVICE_KEY`: Supabase service-role key (keep secret)
- `PAIR_SITE_URL`: full public HTTPS URL of this Heroku app

Optional:
- `MAX_PAIRINGS`: `10`
- `ANNOUNCE`: `off` to suppress restart announcements
- `BACKUP_URL`: set to `off` to disable backup on the bot

Run `supabase/schema.sql` in the Supabase SQL Editor before enabling the pairing-site backup. Do not commit secrets or `.env` files to GitHub.

## Important
- The pairing site and bot are separate Heroku process types in the same app. Both consume dyno resources; the worker needs an always-on paid dyno.
- Heroku's local filesystem is ephemeral. Do not rely on local auth files surviving a restart. Use the project's encrypted Supabase backup flow and verify a restore after redeployment.
- Run a given WhatsApp session on only one bot process at a time.
- Heroku deploys from the repository root; `Procfile` must be beside `package.json`.
