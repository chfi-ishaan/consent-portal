# Consent Portal (Aesthetic) — SMS OTP (Fast2SMS)

This package contains a minimal aesthetic web portal (dark hacker studio vibe) for recording client consent and verifying identity via SMS OTP using Fast2SMS.

## Contents
- `index.html` — Intake form (frontend)
- `verify.html` — OTP verification page (frontend)
- `assets/` — CSS & JS for frontend
- `server/index.js` — Node/Express backend (uses Fast2SMS GET dev API)
- `package.json` — Node dependencies

## How it works (flow)
1. User fills the intake form on `/`.
2. Frontend calls backend `/api/send-intake` with intake data.
3. Backend generates a token + OTP, stores in-memory (or DB), sends OTP via Fast2SMS API to user's mobile number.
4. User is redirected to `/verify.html?token=<token>` and enters OTP.
5. Frontend posts OTP to `/api/verify-otp`. Backend verifies and marks verified=true.

## Setup (local testing)
1. Install Node.js (16+).

2. Get a Fast2SMS API key:
   - Sign up at https://www.fast2sms.com/
   - In the dashboard, go to **Dev API** and copy your API key.
   - Note: For production compliance in India, you may need DLT registration and approved templates. Fast2SMS provides OTP route which often works without manual DLT approval for small volumes, but check their docs: https://www.fast2sms.com/docs

3. Create a `.env` file in `server/` with:
```
FAST2SMS_API_KEY=your_api_key_here
SENDER_ID=FSTSMS
ADMIN_EMAIL=your_admin_email@example.com
PORT=3000
```

4. Install dependencies:
```bash
cd server
npm install
```

5. Start server:
```bash
npm start
```

6. Open `http://localhost:3000` in your browser. (Server serves `public/` - copy the frontend files into `server/public` before running, or run a static server)

## Deployment (Vercel / Render / Heroku)
- Deploy the `server` folder as a Node.js app.
- Set environment variables (FAST2SMS_API_KEY, SENDER_ID, ADMIN_EMAIL).
- Ensure your domain is allowed by Fast2SMS if required.

## Security & Notes
- The server currently stores OTPs in-memory for demo. For production, persist to a secure database or Google Sheets via Apps Script endpoint.
- Consider hashing OTPs at rest and implementing rate-limits and retry limits.
- Store consent records (intake data) in a secure store with access controls and retention policy (e.g., Google Sheet, Airtable, or a DB).
- Keep the full consent text in intake records for legal defensibility.

## Customization
- Edit styles in `assets/styles.css` to tweak theme.
- Edit SMS text in `server/index.js` to change OTP message or TTL.
- To integrate with Google Sheets (preferred) you can call an Apps Script Web App endpoint from the server on success to persist verified records.

## Legal Reminder
Do not use this portal to request or perform illegal actions. Keep operations strictly advisory and for lawful reporting and mitigation.

---
If you want, I can:
- Deploy this to a free hosting and wire in your Fast2SMS key (you must provide the key).
- Replace in-memory store with Google Sheets integration (I can produce Apps Script endpoint).
- Add rate-limiting and hashing for production readiness.
