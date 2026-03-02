# 🚀 ForgeLocal AI — Deploy Guide

## Quick Deploy (5 minuten)

### Stap 1: GitHub Repository

```bash
# In je project folder
git init
git add .
git commit -m "ForgeLocal AI v1.0"

# Maak een repo op github.com, dan:
git remote add origin https://github.com/JOUW-NAAM/forgelocal-ai.git
git branch -M main
git push -u origin main
```

### Stap 2: Vercel Deploy

1. Ga naar [vercel.com](https://vercel.com)
2. Klik **"Add New Project"**
3. **Import** je GitHub repository
4. Vercel detecteert automatisch Vite → klik **"Deploy"**
5. Wacht 30-60 seconden → **LIVE!** 🎉

Je app draait nu op: `https://forgelocal-ai.vercel.app`

### Stap 3: Test de Groq AI

1. Open je app
2. Klik **"Start Building"** op de landing page
3. Klik op de **gele "🔑 Connect AI"** knop
4. Ga naar [console.groq.com/keys](https://console.groq.com/keys)
5. Maak een gratis account → **"Create API Key"**
6. Kopieer de key (`gsk_...`)
7. Plak in het invoerveld
8. Klik **"Test Connection"** → moet groen worden ✅
9. Klik **"Save & Activate"**
10. Vul een business in → klik Start → AI genereert echte Flutter code! 🤖

---

## Architectuur

```
Browser → /api/groq → Vercel Serverless Function → api.groq.com → Response terug
         (zelfde origin,    (server-to-server,
          geen CORS)         geen CORS)
```

### Waarom een proxy?

Browser → api.groq.com **FAALT** door CORS (Cross-Origin Resource Sharing).
Browser → jouw-domein.vercel.app/api/groq → api.groq.com **WERKT** (zelfde origin + server proxy).

### Bestanden:

| Bestand | Functie |
|---------|---------|
| `api/groq.js` | Vercel Serverless Function (proxy) |
| `vercel.json` | Routes `/api/groq` naar de function |
| `src/lib/aiAgent.ts` | Frontend → `/api/groq` calls |
| `vite.config.ts` | Lokale dev proxy |

---

## Optioneel: Supabase (echte auth + database)

### Setup

1. Ga naar [supabase.com](https://supabase.com) → **New Project**
2. Kopieer je **Project URL** + **Anon Key** uit Settings → API
3. Voeg toe aan Vercel Environment Variables:
   - `VITE_SUPABASE_URL` = `https://xxx.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = `eyJ...`
4. Open **SQL Editor** in Supabase Dashboard
5. Plak de inhoud van `SUPABASE_SCHEMA.sql` → Run

### Google OAuth (optioneel)

1. Ga naar [Google Cloud Console](https://console.cloud.google.com)
2. Maak OAuth 2.0 Client ID aan
3. Authorized redirect URI: `https://xxx.supabase.co/auth/v1/callback`
4. Supabase Dashboard → Auth → Providers → Google → Enable

---

## Optioneel: Stripe (echte betalingen)

### Setup

1. Maak een account op [stripe.com](https://stripe.com)
2. Maak 2 producten aan:
   - **Pro** — €49/maand of €470/jaar
   - **Agency** — €199/maand of €1910/jaar
3. Kopieer de Price IDs
4. Voeg toe aan Vercel Environment Variables:
   - `VITE_STRIPE_PUBLISHABLE_KEY`
   - `STRIPE_SECRET_KEY`
   - `STRIPE_PRICE_PRO_MONTHLY`, etc.

### Webhook

1. Stripe Dashboard → Developers → Webhooks
2. Endpoint: `https://jouw-domein.vercel.app/api/stripe-webhook`
3. Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`

---

## Lokaal Ontwikkelen

```bash
# Clone
git clone https://github.com/JOUW-NAAM/forgelocal-ai.git
cd forgelocal-ai

# Install
npm install

# Start dev server
npm run dev

# Open http://localhost:5173
```

De Vite dev proxy stuurt `/api/groq` calls direct naar api.groq.com (geen serverless function nodig lokaal).

---

## Troubleshooting

### "API key validation failed"
- Check of je key begint met `gsk_` (Groq)
- Check of je key niet verlopen is op console.groq.com
- Check de browser console (F12) voor error details

### "CORS error" in productie
- Controleer of `api/groq.js` bestaat in je repo
- Controleer of `vercel.json` de juiste rewrites heeft
- Redeploy: `git push` → Vercel bouwt automatisch opnieuw

### Build fails
- Run `npm run build` lokaal om errors te zien
- Check TypeScript errors in `src/` folder
- De `api/` folder wordt NIET meegebouwd door Vite (dat is correct)

### Lokale proxy werkt niet
- De Vite proxy werkt alleen met `npm run dev` (niet `npm run build`)
- In productie op Vercel werkt de serverless function
