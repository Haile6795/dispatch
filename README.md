# Mobile Diesel Preview Engine

Multi-client preview sites for mobile diesel and heavy truck repair businesses.
React (Create React App) frontend plus a Node/Express backend that emails real
dispatch requests and fleet inquiries to each prospect's own address.

## Run it

```bash
# Terminal 1: backend
cd backend
npm install
cp .env.example .env     # then fill in SMTP_USER, SMTP_PASS, FROM_EMAIL
npm run dev

# Terminal 2: frontend
cd frontend
npm install
npm start
```

Open http://localhost:3000 (default client) or http://localhost:3000/sample-fleet-diesel.

## Add a prospect in 60 seconds

Open `frontend/src/data/clientsConfig.js`, copy a client object, change the
fields, and visit `/<your-slug>`. Every form on that page emails the
`ownerEmail` you set.

## Notes

- GPS only works on HTTPS or localhost (browser rule). Deploy behind HTTPS.
- Gmail SMTP needs 2-Step Verification plus an App Password.
- `BCC_EMAIL` copies every email to you so you can monitor demo activity.
- `ALLOWED_OWNER_EMAILS` (optional) restricts which addresses the API may
  send to. Leave it empty to allow any `ownerEmail` from the frontend.
- In production set `CLIENT_ORIGIN` on the backend and `REACT_APP_API_URL` on
  the frontend, then run `npm run build` in `frontend`.

## Email setup (Gmail SMTP)

1. Turn on 2-Step Verification on the Gmail account that will SEND the emails.
2. Google Account > Security > App passwords > create one named "dispatch". Copy the 16 characters.
3. In `backend/.env` set `SMTP_USER`, `SMTP_PASS` (the app password, no spaces) and `FROM_EMAIL` to that Gmail address.
4. Test: `cd backend && npm run test-mail -- sburke895@gmail.com`
5. Start the backend, submit the form on the site, and check the owner's inbox (and spam the first time).

## Testing GPS

Desktop browsers have no GPS chip and estimate location from Wi-Fi or IP, which can be off by blocks or miles.
Test GPS on a phone over HTTPS. The card shows an accuracy rating and asks for a mile marker when the fix is weak.

## Deploy to Vercel (frontend + email API in one project)

The `frontend/api` folder holds the serverless email functions (`/api/dispatch`,
`/api/fleet-inquiry`, `/api/health`). They are the production copy of
`backend/server.js`, which you still use for local development.

1. Push this project to a GitHub repository (`.env` files are git-ignored).
2. On vercel.com choose Add New > Project, import the repo.
3. Set **Root Directory** to `frontend`. Framework should read "Create React App".
4. Add these Environment Variables, then Deploy:
   SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, FROM_EMAIL, FROM_NAME,
   BCC_EMAIL, ALLOWED_OWNER_EMAILS
   (leave REACT_APP_API_URL unset: the site and API share one domain).
5. Check `https://YOUR-SITE.vercel.app/api/health?verify=1` shows `"smtp":"ok"`.

Set ALLOWED_OWNER_EMAILS to the prospect addresses you use (comma separated), otherwise
anyone who finds the URL could make your mailbox send to any address. Add each new
prospect's email there, then redeploy.
