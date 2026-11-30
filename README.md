# Reflecto

Reflecto is a free platform for collecting feedback. Create a project, share its review link or embed it on your site, and manage incoming reviews from one dashboard. You can also read your reviews from your own code through an API.

## Features

- **Projects and review forms.** Each project gets a public review form. You choose which fields to show (name, email, rating, message, image) and can turn the form off at any time.
- **Team members.** Invite people to a project with a link that expires after 10 minutes.
- **Reviews dashboard.** Search reviews and page through them, or delete them.
- **Reviews API.** Fetch your project's reviews as JSON using a personal API key.
- **Discord notifications.** Optionally get a Discord DM when a review arrives or someone joins a project.
- **Accounts.** Sign up with email and password. Email verification and password reset are included.

## Tech stack

- **Next.js 14** (App Router), **Tailwind CSS**, **shadcn/ui**
- **better-auth** for authentication, with emails sent through **Resend**
- **Prisma** with **MongoDB**
- **TanStack Query** for loading reviews
- **Upstash Redis** for rate limiting
- **UploadThing** for review images

## Getting started

### Requirements

- Node.js 20 or later
- A MongoDB database. It must be a replica set (MongoDB Atlas works), because Prisma needs one.
- Accounts on [Resend](https://resend.com), [Upstash](https://upstash.com) and [UploadThing](https://uploadthing.com)

### Setup

```bash
npm install
cp .env.example .env   # then fill in the values
npx prisma db push     # create collections and indexes
npm run dev
```

Open http://localhost:3000 and create an account. The verification link is emailed through Resend.

### Environment variables

Every variable is listed with notes in [`.env.example`](.env.example).

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | MongoDB connection string |
| `NEXT_PUBLIC_APP_URL` | Yes | Public URL of the app, used in review and share links |
| `BETTER_AUTH_SECRET` | Yes | Auth secret. Generate with `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | Yes | Same URL as `NEXT_PUBLIC_APP_URL` |
| `BETTER_AUTH_TRUSTED_ORIGINS` | No | Extra comma-separated origins allowed to call the auth API |
| `RESEND_API_KEY` | Yes | Sends verification and password reset emails |
| `EMAIL_FROM` | Yes | Sender address on a domain verified in Resend, e.g. `Reflecto <no-reply@yourdomain.com>` |
| `UPSTASH_REDIS_REST_URL` | Yes | Upstash Redis, used for rate limiting |
| `UPSTASH_REDIS_REST_TOKEN` | Yes | Upstash Redis token |
| `UPLOADTHING_TOKEN` | Yes | Image uploads on the review form |
| `DISCORD_BOT_TOKEN` | No | Bot that sends Discord notifications |

For local testing without your own domain, set `EMAIL_FROM="Reflecto <onboarding@resend.dev>"`. Resend then delivers only to the email address of your Resend account.

## Reviews API

Generate an API key on **Dashboard → Integrations**. A key can read reviews only for projects you are a member of.

```http
GET /api/projects/{projectId}/reviews?page=1&limit=10
Authorization: Bearer <your-api-key>
```

- `page` defaults to 1.
- `limit` defaults to 10. The maximum is 100.
- Requests are limited to 60 per minute per IP address.

Example response:

```json
{
  "reviews": [
    {
      "id": "…",
      "name": "Jane",
      "email": "jane@example.com",
      "rating": 5,
      "description": "Great product!",
      "image": null,
      "createdAt": "2026-11-30T10:00:00.000Z"
    }
  ],
  "pagination": { "total": 42, "pages": 5, "page": 1, "limit": 10 }
}
```

| Status | Meaning |
| --- | --- |
| `400` | Invalid `page` or `limit` |
| `401` | Missing or invalid API key |
| `404` | Project not found, or you are not a member of it |
| `429` | Rate limit exceeded |

## Collecting reviews

Each project has a public review page at `/review?token=<project-token>`. Copy the link from the project page.

The form submits to `POST /api/review`. The server accepts a submission only when:

- the request comes from your app's URL or the project's URL;
- the project and its review form are active.

Submissions are limited to 5 per minute per IP address.

## Discord notifications

1. Create a Discord bot and set its token as `DISCORD_BOT_TOKEN`.
2. Make sure the bot shares a server with you, so it can DM you.
3. On **Dashboard → Integrations**, enter your Discord user ID.

You'll then get a DM for each new review and each new project member.

## Upgrading from the next-auth version

Earlier versions used next-auth with Google sign-in and Stripe billing. To migrate an existing database, run these in order:

```bash
node prisma/migrate-to-better-auth.mjs   # migrates users, reactivates projects, removes duplicate members
npx prisma db push
```

Existing Google users don't have a password. To get back in, they use **Forgot password** on the sign-in page. Resetting the password also marks their email as verified.

The old `Account`, `Session`, `VerificationToken` and `Subscription` collections are no longer used. The script drops `Subscription`. You can drop the other three once you're happy with the migration.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run lint` | Lint |
