<p align="center">
  <img src="public/devtech-mark.svg" alt="DevTech mark" width="96" height="96" />
</p>

# DevTech Landing

Landing page for **DevTech**, a software development and IT support business. It presents the services, the support model (remote and on-site) and a contact form that sends leads to Supabase.

**Live demo:** [https://danilodg.github.io/devtech-landing/](https://danilodg.github.io/devtech-landing/)

## Features

- Sections for software solutions (full stack, data and automation, UI engineering), IT services, support formats and contact
- Portuguese and English copy, chosen from the browser language and saved in `localStorage`
- Dark, light and system theme modes
- Contact form that posts to a Supabase Edge Function (`contact-lead`), with FormSubmit as a fallback
- UI built with [Auralith UI](https://github.com/danilodg/auralith-ui) components (`GlassPanel`, `Card`, `Input`, `Textarea`, `SiteBackground`, ...)
- Automatic deploy to GitHub Pages on every push to `main`

## Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- [auralith-ui](https://www.npmjs.com/package/auralith-ui)
- lucide-react icons
- Supabase (Edge Function + `contact_leads` table)

## Run locally

```bash
npm install
cp .env.example .env   # fill in the values you need
npm run dev
```

Other scripts:

```bash
npm run build     # type-check and production build
npm run preview   # preview the production build
npm run lint      # ESLint
```

## Environment variables

All variables are optional for local development; the contact form needs at least the Supabase pair or a contact e-mail/FormSubmit token to send messages.

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable (anon) key |
| `VITE_SUPABASE_CONTACT_FUNCTION` | Edge Function name (default `contact-lead`) |
| `VITE_CONTACT_EMAIL` | E-mail used by the FormSubmit fallback |
| `VITE_FORMSUBMIT_TOKEN` | FormSubmit token (alternative to the e-mail) |

The Supabase table, policy and Edge Function are described in [SUPABASE_CONTACT_SETUP.md](./SUPABASE_CONTACT_SETUP.md).

## Deploy

The workflow in `.github/workflows/deploy-pages.yml` builds the site with the repository name as the Vite base path and publishes it to GitHub Pages. The `VITE_*` values come from repository secrets.

## Project structure

```text
src/
  App.tsx                 # page sections, PT/EN copy, theme and contact logic
  components/SiteHeader.tsx
  main.tsx                # entry point, imports auralith-ui styles
  index.css
```
