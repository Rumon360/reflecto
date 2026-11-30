# Reflecto

Reflecto is a free tool for collecting feedback. Create a project, share its review link, and see every review in one dashboard.

## What it does

- Each project gets its own review form. You choose which fields to show.
- Invite teammates to a project with a link.
- Search and manage reviews from the dashboard.
- Read your reviews from your own code with an API key.
- Get a Discord message when a new review comes in (optional).

## Built with

- **Next.js 14**, **Tailwind CSS** and **shadcn/ui**
- **better-auth** for email and password sign-in, with emails sent by **Resend**
- **Prisma** with **MongoDB**
- **TanStack Query** for loading reviews
- **Upstash** for rate limiting and **UploadThing** for images

## Run it locally

```bash
npm install
cp .env.example .env   # fill in the values
npx prisma db push
npm run dev
```

Then open http://localhost:3000. Each setting in `.env.example` has a short note explaining it.
