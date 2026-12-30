# TabTrail

A Chrome extension that remembers **why** you opened each tab, and nudges you about the ones you forgot.

Stack: MongoDB, Express, React (popup, built with Vite), Node, Chrome Manifest V3.

## 1. Run the backend

```bash
cd server
cp .env.example .env     # set MONGO_URI and JWT_SECRET
npm install
npm run dev              # http://localhost:5000
```

MongoDB must be running locally (or put an Atlas URI in `.env`).

## 2. Build the extension

```bash
cd extension
npm install
npm run build            # outputs extension/dist
```

## 3. Load it in Chrome

1. Open `chrome://extensions`
2. Turn on **Developer mode**
3. Click **Load unpacked** and pick `extension/dist`
4. Click the TabTrail icon, create an account, then browse. A small prompt asks why you opened each tab.

## How it works

- `public/content.js` shows the "Why did you open this tab?" prompt.
- `public/background.js` saves the intent to the API, remembers which tab maps to which note, updates `lastSeenAt` when you focus a tab, and checks hourly for forgotten tabs (untouched for 3 days, or snooze expired) to show a notification.
- `src/App.jsx` is the popup: login, search, notes grouped by intent, and Done / Snooze / Delete buttons.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| POST | /api/auth/register, /api/auth/login | Get a JWT |
| GET | /api/notes?q=&status= | List / search notes |
| GET | /api/notes/stale?days=3 | Forgotten tabs |
| POST | /api/notes | Save an intent |
| PATCH | /api/notes/:id | Update status, snooze, lastSeenAt |
| DELETE | /api/notes/:id | Remove a note |

## Before publishing

- Replace `http://localhost:5000` in `background.js`, `src/api.js`, and `manifest.json` (`host_permissions`) with your deployed HTTPS API.
- Restrict CORS in `server/server.js` to your extension origin.
- Add extension icons (16/48/128 px) to `public/` and reference them in the manifest.
