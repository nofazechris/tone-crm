import type { NextConfig } from "next";

// Deployed on Vercel. The app is entirely client-rendered (JWT auth in
// localStorage, all data fetched client-side from the published Spala API),
// so there is no server runtime to configure here — Vercel builds and serves
// it natively. Slack/email notifications are sent by the Spala backend
// (Webhook + SMTP addons), not by this frontend.
//
// Required Vercel env var: NEXT_PUBLIC_SPALA_BASE_URL
//   → https://shared.spala.ai/p22aa4  (see .env.local for local dev)
const nextConfig: NextConfig = {};

export default nextConfig;
