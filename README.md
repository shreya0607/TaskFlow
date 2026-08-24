# TaskFlow — Netlify Edition

This version is designed for Netlify:
- Static PWA frontend
- Netlify Functions for API endpoints
- Netlify Blobs for persistent task/subscription/notification storage
- Netlify Scheduled Function for hourly deadline checks
- Web Push notifications
- Test notification endpoint

## 1. Install

```bash
npm install
```

## 2. Generate VAPID keys

```bash
node generate-vapid.mjs
```

Copy the two generated keys.

## 3. Push to GitHub

Do NOT commit `.env` or private keys.

```bash
git init
git add .
git commit -m "TaskFlow Netlify"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/TaskFlow.git
git push -u origin main
```

## 4. Deploy to Netlify

Create a Netlify site from the GitHub repository.

Build command: leave blank (or `echo "No build step"`).
Publish directory: `public`.

Functions are discovered from `netlify/functions`.

## 5. Add environment variables

In Netlify project settings, add:

VAPID_SUBJECT = mailto:your-email@example.com
VAPID_PUBLIC_KEY = your generated public key
VAPID_PRIVATE_KEY = your generated private key

Never put VAPID_PRIVATE_KEY in GitHub.

## 6. Enable notifications

Open the deployed HTTPS site and click:

🔔 Enable Notifications

Then click Allow.

## 7. Test push immediately

The frontend currently exposes the notification subscription. To test without waiting for a deadline, you can POST to:

`/api/test-notification`

Example in browser DevTools Console:

```js
fetch("/api/test-notification",{method:"POST"}).then(r=>r.json()).then(console.log)
```

If subscription is working, a notification should appear.

## 8. Deadline behavior

The scheduled function checks hourly.

At Risk:
- 2 days left
- 1 day left
- 0 days left

Breached:
- after deadline

The same task/day state is not repeatedly notified.

## Important

Scheduled Functions run in UTC. The included schedule is every hour, so there is no timezone conversion needed for the hourly check itself. Netlify documents Scheduled Functions as cron-based and UTC. 

For exact minute/day semantics, the task deadline is interpreted using the browser's local calendar date when the task is saved.

Netlify Blobs is used because it persists data across deploys and is available from Functions. 


## Email notifications

TaskFlow can send email reminders in addition to browser push notifications.
It uses Resend's email API from the Netlify function, keeping the API key server-side. Resend documents the REST email endpoint and `onboarding@resend.dev` as a test sender. For production sending from your own address/domain, configure and verify a sending domain in Resend.

Add these Netlify Production environment variables:

- `RESEND_API_KEY` — your Resend API key (keep it secret)
- `TASKFLOW_EMAIL` — the inbox where TaskFlow should send reminders
- `TASKFLOW_FROM` — optional; defaults to `TaskFlow <onboarding@resend.dev>`

Then redeploy and use the **📧 Test Email** button in TaskFlow.

For the Resend test sender, follow Resend's current account/domain restrictions; for reliable production delivery to arbitrary recipients, verify a domain and use a sender on that domain.
