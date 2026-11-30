# Raut Admin Dashboard

Admin web application for **Raut**, a ride-hailing and public transport platform operating in Tanzania. The dashboard gives Raut administrators a single place to manage customers, drivers, rides, routes, payouts, transactions, driver documents and notifications.

This repository also contains the **driver onboarding flow** used by the Raut Flutter app through a WebView.

This repository contains the **frontend only**. A compatible Raut backend API is required for authentication and data.

## Table of contents

- [Overview](#overview)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Requirements](#requirements)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Available scripts](#available-scripts)
- [Application routes](#application-routes)
- [Driver onboarding](#driver-onboarding)
- [Authentication and authorization](#authentication-and-authorization)
- [API integration](#api-integration)
- [Backend endpoints](#backend-endpoints)
- [Data fetching and state](#data-fetching-and-state)
- [Project structure](#project-structure)
- [UI and styling](#ui-and-styling)
- [Build and deployment](#build-and-deployment)
- [Legal documents](#legal-documents)
- [Known limitations](#known-limitations)
- [Contributing](#contributing)

## Overview

Raut's admin dashboard is a responsive web application built with React and Next.js (App Router). It runs on the Next.js production server, uses email and password authentication, token refresh, role-based route protection and TanStack Query for server state.

Administrators can review platform activity, inspect records in detail panels, filter and paginate lists, export analytics, and perform operational actions such as verifying drivers, suspending accounts, cancelling rides or routes, and approving payouts.

A separate onboarding route guides drivers through personal, licence, vehicle and payment details. It is designed to run inside the Raut Flutter app's WebView and is not linked from the admin dashboard.

## Features

| Area              | Capabilities                                                                                                                                                                                                                                                                                                                                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Dashboard         | Customer, driver, ride and revenue summaries; recent rides; top drivers; analytics charts; 7D/30D/90D/custom date ranges; previous-period comparison; CSV export; print/PDF export; automatic refresh every 60 seconds                                                                                                                                                                                       |
| Customers         | Search, active/inactive filtering, pagination, customer details, role changes, deactivate and reactivate accounts, delete accounts (single and bulk)                                                                                                                                                                                                                                                         |
| Drivers           | Search, status summary, driver details, document review, verify, reject, suspend and unsuspend drivers; approve or reject documents; delete drivers (single and bulk)                                                                                                                                                                                                                                        |
| Rides             | Filter by status, driver and date range; summary counts; ride details, dispute resolution with refunds, and cancel with reason and refund option                                                                                                                                                                                                                                                                                                  |
| Routes            | Filter by status, driver, origin, destination and date range; summary counts; route details; cancel route with an option to cancel active rides                                                                                                                                                                                                                                                              |
| Payouts           | Filter by status, method, driver and date range; payout summary; details; approve, reject and retry payouts                                                                                                                                                                                                                                                                                                  |
| Transactions      | Filter by status, type and date range; transaction summary; paginated transaction table                                                                                                                                                                                                                                                                                                                      |
| Notifications     | Unread count in the header, notification panel and mark-one-as-read action                                                                                                                                                                                                                                                                                                                  |
| Settings          | Read-only profile and access details for the signed-in administrator                                                                                                                                                                                                                                                                                                                                         |
| Live Rides        | Map, list and split views with REST bootstrap and WebSocket updates, filters, issue-only view, detail panel, cancel/flag/note/escalate/fare override, contact and trip history; mock mode is on by default                                                                                                                                                                                                                                                                                                                                        |
| Marketing         | API-backed promotions list with status tabs (active, scheduled, expired and drafts), search, pagination, activate/deactivate and delete; create/edit campaigns with discount, eligibility, schedule, usage limits, budget cap and DUO/peak-hour rules; referral programs, user enrollment and referral activity                                                                                              |
| Support Tickets   | API-backed ticket list, creation, search and filters, agent assignment, replies and internal notes, status/priority updates, escalation and CSV export                                                                                                                                                                                                                                                       |
| Staff & Roles     | API-backed staff list with pagination, invitations with role/scope assignment, invitation status filters (all, pending, accepted, cancelled, expired) with resend/cancel actions, role/scope assignment for existing staff, revoke and deactivate actions, live RBAC role editing on the Roles page, and a searchable permission catalog with print and CSV export on the Permissions page. Staff reactivation remains disabled until the backend endpoint exists. |
| Settings subpages | Mock-data audit log review and System Health dashboard; API-backed Platform Config at /settings/platform-config, while /settings/platform is a legacy Coming Soon placeholder                                                                                                                                                                                                                                                                                                                          |
| Driver onboarding | Four-step driver application flow with English/Swahili UI, validation, document uploads and Flutter WebView hand-off                                                                                                                                                                                                                                                                                         |
| User experience   | Responsive sidebar and header, loading skeletons, retryable error states, refresh indicators, toast feedback and print-friendly analytics                                                                                                                                                                                                                                                                    |

Dashboard comparison is only available when the previous period falls inside the 365-day analytics limit. CSV exports include the overview, rides, revenue, drivers and peak hours, plus comparison sections when comparison is enabled. Print/PDF export uses the browser print dialog.

## Tech stack

| Technology                                                                          | Purpose                                                                            |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| [React 19](https://react.dev/)                                                      | UI library                                                                         |
| [TypeScript 6](https://www.typescriptlang.org/)                                     | Type-safe JavaScript                                                               |
| [Next.js 16](https://nextjs.org/)                                                   | App Router, development server and production server                               |
| [TanStack Query 5](https://tanstack.com/query)                                      | Server state, caching, polling and mutations                                       |
| [Zustand 5](https://github.com/pmndrs/zustand)                                      | Shared client state for authentication, onboarding, tickets, toasts and list views |
| [React Hook Form 7](https://react-hook-form.com/)                                   | Onboarding forms                                                                   |
| [Zod 4](https://zod.dev/)                                                           | Onboarding form validation                                                         |
| [Recharts 3](https://github.com/recharts/recharts)                                  | Dashboard analytics charts                                                         |
| [Radix UI](https://radix-ui.com/primitives) and [shadcn/ui](https://ui.shadcn.com/) | Accessible UI primitives and component patterns                                    |
| [Tailwind CSS 4](https://tailwindcss.com/)                                          | Styling and design tokens                                                          |
| [tw-animate-css](https://github.com/Wombosvideo/tw-animate-css)                     | Animation utilities                                                                |
| [Lucide](https://lucide.dev/)                                                       | Icons                                                                              |
| [ESLint 10](https://eslint.org/)                                                    | Linting                                                                            |
| [Inter](https://fonts.google.com/specimen/Inter)                                    | Primary typeface                                                                   |

## Requirements

- Node.js `>=20.9.0` (required by Next.js 16)
- pnpm
- A running Raut backend API
- A valid access token when opening the driver onboarding route

## Getting started

1. Clone the repository:

   ```bash
   git clone https://github.com/raut-projects/raut_frontend.git
   cd raut_frontend
   ```

2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Create a local environment file:

   ```bash
   # macOS / Linux
   cp .env.example .env

   # Windows PowerShell
   Copy-Item .env.example .env
   ```

4. Set the backend API URL in `.env`:

   ```env
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
   ```

   Use the backend origin without a trailing slash.

 5. Start the development server:

   ```bash
   pnpm run dev
   ```

   Next.js prints the local URL, typically `http://localhost:3000`.

 6. To work on the driver onboarding flow, open:

   ```text
   http://localhost:3000/onboarding?token=<access-token>&lang=en
   ```

   Use `lang=sw` for Swahili. The token is stored in the browser for subsequent onboarding requests.

`.env` is ignored by Git. Never commit real credentials or secrets.

## Environment variables

| Variable                          | Required            | Default                                          | Description                                                                                                                                                                                                                       |
| --------------------------------- | ------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL`        | Yes                 | None                                             | Base URL of the Raut backend API, for example `http://localhost:8000`. Trailing slashes are removed automatically. It also seeds the live-ride WebSocket URL. Inlined at build time, so rebuild after changing it.             |
| `NEXT_PUBLIC_REFERRAL_BASE_URL`   | No                  | `https://raut.app/signup`                        | Base URL used to build referral signup links (`{base}?ref=CODE`). Inlined at build time, so rebuild after changing it.                                                                                                          |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Yes, for the map    | None                                             | Google Maps JavaScript API key loaded dynamically by the Live Rides map. Without it, the map shows a configuration error.                                                                                                        |
| `NEXT_PUBLIC_LIVE_RIDES_WS_URL`   | No                  | Derived from `NEXT_PUBLIC_API_BASE_URL`          | WebSocket endpoint for live ride updates. When unset, the HTTP base URL is converted to a `ws`/`wss` URL.                                                                                                                        |
| `NEXT_PUBLIC_USE_MOCK_LIVE_RIDES` | No                  | `true`                                           | Set exactly to `false` to use backend live-ride data; every other value keeps the seeded mock dataset.                                                                                                                           |
| All `NEXT_PUBLIC_*` variables     | See individual rows | See individual rows                              | Inlined at build time. Rebuild the app after changing any of them.                                                                                                                                                                 |

## Available scripts

| Command              | Description                                                                       |
| -------------------- | --------------------------------------------------------------------------------- |
| `pnpm run dev`       | Start the Next.js development server with hot module reloading                    |
| `pnpm run build`     | Build the app for the Next.js production server                                   |
| `pnpm run typecheck` | Run TypeScript type checking without emitting files                               |
| `pnpm run lint`      | Run ESLint across the repository                                                  |
| `pnpm run start`     | Start the production server                                                       |
| `pnpm run preview`   | Start the production server for verification                                      |
| `pnpm run vercel-build` | Build only for the `staging` branch; no-op on other branches                   |

Run `pnpm run build` before `pnpm run start` or `pnpm run preview`.

## Application routes

| Route                             | Access                    | Description                                                                                                                                                                                                                        |
| --------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/login`                          | Public                    | Email and password sign-in                                                                                                                                                                                                         |
| `/login/forgot-password`          | Public                    | Request a password-reset link                                                                                                                                                                                                      |
| `/reset-password`                 | Public                    | Complete a password reset from the emailed token                                                                                                                                                                                   |
| `/request-admin`                  | Signed in, no RBAC access | Enter the admin secret to request backend admin access                                                                                                                                                                             |
| `/accept-staff-invitation`        | Public                    | Verify an emailed staff invitation token and complete account setup                                                                                                                                                                |
| `/onboarding`                     | Public / WebView          | Driver onboarding flow; expects `token` and optional `lang` query parameters                                                                                                                                                       |
| `/`                               | Admin                     | Dashboard overview and analytics                                                                                                                                                                                                   |
| `/customers`                      | Admin                     | Customer management                                                                                                                                                                                                                |
| `/drivers`                        | Admin                     | Driver and document management                                                                                                                                                                                                     |
| `/drivers/[id]`                   | Admin                     | Driver detail, documents and verification actions                                                                                                                                                                                 |
| `/rides`                          | Admin                     | Ride management                                                                                                                                                                                                                    |
| `/rides/[id]/dispute`             | Admin                     | Resolve a ride dispute and issue a refund                                                                                                                                                                                         |
| `/routes`                         | Admin                     | Route management                                                                                                                                                                                                                   |
| `/payouts`                        | Admin                     | Payout review and processing                                                                                                                                                                                                       |
| `/payouts/batch`                  | Admin                     | Pending payout batch review and approval                                                                                                                                                                                           |
| `/transactions`                   | Admin                     | Transaction history                                                                                                                                                                                                                |
| `/live-rides`                     | Admin                     | Live ride map/list monitoring, filters and ride actions                                                                                                                                                                            |
| `/customer-issues`                | Admin                     | Customer Issues placeholder                                                                                                                                                                                                        |
| `/marketing/promotions`           | Admin                     | API-backed promotion campaigns grouped by status tab, with search, pagination, activate/deactivate and delete                                                                                                                       |
| `/marketing/promotions/new`       | Admin                     | Create a promotion campaign and activate it or save it as a draft                                                                                                                                                                   |
| `/marketing/promotions/[id]/edit` | Admin                     | Edit an existing campaign and save changes or a draft                                                                                                                                                                               |
| `/marketing/referrals`            | Admin                     | Referral-code stats, status tabs, search, user-type/date filters, pagination, Create Referral dialog, shareable Referral Created dialog, row actions and bulk selection actions                                                     |
| `/marketing/referrals/top-referrers` | Admin                  | Top referrer leaderboard with total referrals, successful referrals and rewards earned                                                                                                                                             |
| `/support-tickets`                | Admin                     | API-backed ticket search, filters, pagination, status actions and CSV export                                                                                                                                                        |
| `/support-tickets/new`            | Admin                     | Create a support ticket for a rider or driver                                                                                                                                                                                       |
| `/support-tickets/[id]`           | Admin                     | Ticket detail, agent assignment, replies/internal notes, status/priority updates and escalation                                                                                                                                     |
| `/settings`                       | Admin                     | Signed-in account profile and access details                                                                                                                                                                                       |
| `/settings/staffs`                | Admin                     | Staff list, invitations, role/scope assignment, revoke and deactivate actions; staff reactivation remains disabled until the backend endpoint exists                                                                              |
| `/settings/staffs/roles`          | Admin                     | Live RBAC role catalog and role editor                                                                                                                                                                                             |
| `/settings/staffs/permissions`    | Admin                     | Searchable permission catalog with module grouping, print and CSV export                                                                                                                                                           |
| `/settings/platform-config`       | Admin                     | API-backed pricing, features, operations and integrations configuration with history                                                                                                                                               |
| `/settings/platform`              | Admin                     | Legacy Platform Config placeholder (Coming soon); canonical config lives at `/settings/platform-config`                                                                                                                            |
| `/settings/audit-logs`            | Admin                     | Searchable, filterable mock audit events with detail panel and CSV export                                                                                                                                                          |
| `/settings/system-health`         | Admin                     | Illustrative system status, uptime and latency trends, background jobs and recent incidents                                                                                                                                         |
| `*`                               | Public                    | Render the not-found page, which redirects to `/`                                                                                                                                                                                  |

`RequireAdmin` protects the dashboard route group using the hydrated session and the persisted RBAC snapshot described in `src/lib/navigation.ts`; it does not call `GET /auth/me` during navigation. `/request-admin` performs its own session and permission checks.

## Driver onboarding

The onboarding route is a standalone, mobile-first flow built for the Raut Flutter app's WebView. It is not part of the admin sidebar and does not require an admin role.

### Entry parameters

| Parameter | Required | Description                                                                                 |
| --------- | -------- | ------------------------------------------------------------------------------------------- |
| `token`   | Yes      | Access token passed by the Flutter app. It is stored through the token store for API calls. |
| `lang`    | No       | `en` (default) or `sw`. Controls the onboarding UI language.                                |

Progress is persisted in `localStorage` under `driver-onboarding-storage`, so a driver can leave and resume the flow. Completed steps are tracked in the same store.

### Steps

1. **Personal information** — first name, last name, email, preferred language and terms acceptance. The values are kept in the onboarding store; no backend request is made at this step.
2. **Driver information** — national ID, licence number, profile photo and licence photo. Photos are uploaded to `POST /drivers/documents`, then the personal and driver details are saved with `PUT /users/me`.
3. **Vehicle information** — vehicle type (Bodaboda, car or Bajaji), plate number, manufacturer, model, year, colour, seats, ownership type, owner details and vehicle documents. Manufacturer and model options come from `public/data/vehicle.json`. Files are uploaded to `POST /drivers/documents`, and the vehicle is created with `POST /drivers/vehicles`.
4. **Payment details** — account name, address, mobile-money number and mobile network, saved with `PUT /drivers/payment-details`.

After the payment step succeeds, the page calls the Flutter bridge:

```ts
window.FlutterOnboarding?.onComplete({
  success: true,
  message: "Onboarding completed successfully",
});
```

If the page is opened outside the WebView, it falls back to a browser alert. Cancelling calls `window.FlutterOnboarding.onCancel()` when available; in a standalone browser it asks for confirmation and returns to `/`.

### Validation and uploads

- Forms use React Hook Form with Zod schemas in `src/schemas/onboardingSchemas.ts`.
- Driver photos must be images up to 5 MB.
- Vehicle photos and documents accept images or PDF up to 5 MB.
- Supported document types include `profile_photo`, `license`, `vehicle_photo`, `registration`, `insurance`, `sticker_photo`, `inspection` and `certificate_of_authorization`.
- Mobile-money networks are VODACOM (M-Pesa), AIRTEL (Airtel Money), HALOTEL (HaloPesa) and MIXX BY YASS.
- Errors from form validation and uploads are shown inline. Step-level API failures currently fall back to browser alerts.

### Legacy onboarding helper

`src/services/onboarding.ts` contains an older `submitOnboarding` helper that references `POST /drivers/register` and `POST /drivers/onboarding/complete`. The current step-based UI does not call that helper, so those two endpoints are not required by the active onboarding flow.

## Authentication and authorization

1. The administrator enters an email address and password on `/login`.
2. `POST /auth/login` validates the credentials.
3. The response returns the session, access token and optional refresh token.
4. The session and tokens are persisted by `src/services/tokenStore.ts` and exposed to React through the Zustand auth store. With **Remember me** enabled they use `localStorage`; otherwise they use per-tab `sessionStorage`.
5. `RequireAdmin` gates dashboard routes from the persisted RBAC permission store in Zustand (`raut-permission-storage`) after auth/permission hydration. It does not revalidate permissions over the network on navigation. Role labels are display data only.
6. `loginWithEmail` loads effective RBAC permissions from `GET /me/permissions` and stores them in the persisted permission store. RBAC role mutations refresh permissions through the same endpoint; promotion also validates a fetched permission result before granting access.
7. Sign-in routing uses the stored RBAC permissions: accounts with at least one role and permission enter the requested route when permitted or the first permitted dashboard route; accounts without either are signed out and shown an access error. `/request-admin` is no longer an automatic redirect.
8. Promotion is accepted only when the fetched `GET /me/permissions` result contains at least one role and one permission; otherwise the user is asked to sign in again.
9. Authenticated requests that return `401` attempt a token refresh through `POST /auth/refresh`. If refresh fails, the session and cached permissions are cleared and the user returns to `/login`.

If permission loading fails during login, promotion, or an RBAC refresh, the explicit flow reports the error. The route gate denies access when the persisted permission store has no usable dashboard access.

Access-token expiry is also watched client-side. While an admin session is active, a timer is scheduled for the stored expiry; when it elapses, the app signs out and shows “Your session expired. Please sign in again.” There is no pre-expiry warning. Background tabs are checked when they regain focus or become visible. Requests still refresh an expired access token before using it, and a successful refresh moves the timer to the new expiry. If the login/refresh response has no positive expiry value, the stored expiry is `0` and no client-side timer is scheduled; the backend still enforces token validity.

Backend roles and permissions are the source of truth. Role labels come from the backend response when provided, otherwise from formatting the raw role key; no frontend allowlist or alias table grants access. The Staff & Roles pages use the live `/rbac/roles` and `/rbac/permissions` catalogs, and unknown backend roles keep their backend name with a deterministic badge color.

The dashboard gate reads persisted permissions from Zustand to hide sidebar sections, block unauthorized routes, and hide action controls through `usePermissions` and `<Can>`. It requires at least one role and one permission before allowing any dashboard route. Permission codes follow `resource.action` (for example `drivers.verify` and `finance.payouts.approve`). If no usable permission snapshot exists, access is denied and the Access Denied screen is shown. Live Rides uses `rides.cancel` for full management and `rides.read` for escalation and notes; referral mark-paid remains unchanged until a dedicated permission code is added.

`src/services/tokenStore.ts` stores the session, access token, refresh token and expiry under `raut_admin_session`, `raut_admin_access_token`, `raut_admin_refresh_token` and `raut_admin_access_expires_at`. With **Remember me** enabled these live in `localStorage`; otherwise they live in per-tab `sessionStorage`. `raut_admin_persist` records the chosen storage mode, and a per-tab session marker prevents a stale persistent session from being restored after a non-persistent sign-in. Storage access is guarded, so private-mode browsers fall back to in-memory state. The effective permission snapshot is persisted separately under `raut-permission-storage` and is removed on sign-out, failed refresh and session expiry. This does not replace server-side authorization; the backend must enforce permissions for every admin endpoint.

The onboarding flow writes its access token into the same token store used by API helpers, but it does not create an admin session.

## API integration

The backend base URL and endpoint paths live in `src/lib/config.ts`.

```ts
export const API_ROUTES = {
  login: "/auth/login",
  refresh: "/auth/refresh",
  me: "/auth/me",
  myPermissions: "/me/permissions",
  rbacPermissions: "/rbac/permissions",
  rbacRoles: "/rbac/roles",
  rbacRole: (roleId) => `/rbac/roles/${encodeURIComponent(roleId)}`,
  rbacRegions: "/rbac/regions",
  staff: "/staff",
  staffInvitations: "/staff/invitations",
  liveRides: "/admin/rides/live",
  liveRideDetail: (rideId) => `/admin/rides/${encodeURIComponent(rideId)}/detail`,
  liveRideCancel: (rideId) => `/admin/rides/${encodeURIComponent(rideId)}/cancel`,
  liveRideFlag: (rideId) => `/admin/rides/${encodeURIComponent(rideId)}/flag`,
  liveRideNote: (rideId) => `/admin/rides/${encodeURIComponent(rideId)}/note`,
  liveRideContact: (rideId) =>
    `/admin/rides/${encodeURIComponent(rideId)}/contact`,
  liveRideHistory: (rideId) =>
    `/admin/rides/${encodeURIComponent(rideId)}/history`,
  liveRideOverrideFare: (rideId) =>
    `/admin/rides/${encodeURIComponent(rideId)}/override-fare`,
  liveRideEscalate: (rideId) =>
    `/admin/rides/${encodeURIComponent(rideId)}/escalate`,
  rideDispute: (rideId) => `/admin/rides/${encodeURIComponent(rideId)}/dispute`,
  rideResolveDispute: (rideId) =>
    `/admin/rides/${encodeURIComponent(rideId)}/resolve-dispute`,
  rideRefund: (rideId) => `/admin/rides/${encodeURIComponent(rideId)}/refund`,
  configs: "/admin/configs",
  config: (configKey) => `/admin/configs/${encodeURIComponent(configKey)}`,
  configHistory: (configKey) =>
    `/admin/configs/${encodeURIComponent(configKey)}/history`,
  supportTickets: "/support/tickets/queue",
  supportAgents: "/support/agents",
  supportTicket: (ticketId) =>
    `/support/tickets/queue/${encodeURIComponent(ticketId)}`,
  supportTicketContext: (ticketId) =>
    `/support/tickets/queue/${encodeURIComponent(ticketId)}/context`,
  supportTicketMessages: (ticketId) =>
    `/support/tickets/queue/${encodeURIComponent(ticketId)}/messages`,
  supportTicketAssignment: (ticketId) =>
    `/support/tickets/queue/${encodeURIComponent(ticketId)}/assignment`,
  supportTicketAssignToMe: (ticketId) =>
    `/support/tickets/queue/${encodeURIComponent(ticketId)}/assign-to-me`,
  supportTicketStatus: (ticketId) =>
    `/support/tickets/queue/${encodeURIComponent(ticketId)}/status`,
  supportTicketPriority: (ticketId) =>
    `/support/tickets/queue/${encodeURIComponent(ticketId)}/priority`,
  supportTicketEscalate: (ticketId) =>
    `/support/tickets/queue/${encodeURIComponent(ticketId)}/escalate`,
  marketingPromotions: "/promotions/",
  marketingPromotion: (promotionId) =>
    `/promotions/${encodeURIComponent(promotionId)}`,
  marketingPromotionActivate: (promotionId) =>
    `/promotions/${encodeURIComponent(promotionId)}/activate`,
  marketingPromotionDeactivate: (promotionId) =>
    `/promotions/${encodeURIComponent(promotionId)}/deactivate`,
  referralPrograms: "/referrals/programs",
  referralUsers: "/referrals/users",
  referralStats: "/referrals/stats",
  myReferralCode: "/referrals/my-code",
};
```

This is an abridged excerpt. The full table in `src/lib/config.ts` also contains staff-invitation, analytics, region, password-reset, driver-detail, promotion, referral, WebSocket-derived and other parameterized routes. Parameterized paths URL-encode their arguments.

Promotion detail, activation and deactivation use `API_ROUTES.marketingPromotion(id)`, `API_ROUTES.marketingPromotionActivate(id)` and `API_ROUTES.marketingPromotionDeactivate(id)`.

Onboarding endpoints are still called directly from `src/services/uploads.ts` and the onboarding step components rather than being added to `API_ROUTES`.

Admin requests go through `src/services/http.ts` and the `apiGet`, `apiPost`, `apiPut`, `apiPatch` and `apiDelete` helpers in `src/services/api.ts`.

### Request behavior

- JSON bodies by default; promotion create/update use `URLSearchParams` form encoding so backend rules such as activation and budget fields are sent in the expected format.
- Bearer token attached to authenticated requests.
- Automatic token refresh before an expired token is used and after a `401`.
- 15-second request timeout using `AbortController`.
- Error messages are extracted from common response shapes (`message`, `error.message`, `detail`, validation details).
- Responses wrapped in `{ data: ... }` are unwrapped automatically.
- Responses with `success: false` are treated as errors.
- List endpoints accept `page` and `page_size`, along with filters and `sort_by`/`sort_order` where supported.
- If `NEXT_PUBLIC_API_BASE_URL` is empty, requests fail with a connection-style error.
- Onboarding uploads use a direct `fetch` with `FormData` because multipart requests bypass the JSON HTTP helper.

### Response mapping

Raw API records are normalized in `src/services/mappers.ts`. Mappers provide consistent labels, currency and date formatting, status booleans and fallback values so pages do not depend directly on backend field names.

## Backend endpoints

| Method   | Endpoint                                            | Purpose                                                                                                                   |
| -------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `POST`   | `/auth/login`                                       | Sign in with an email address and password                                                                                |
| `POST`   | `/auth/refresh`                                     | Refresh an access token                                                                                                   |
| `GET`    | `/auth/me`                                          | Fetch the signed-in user and role                                                                                         |
| `POST`   | `/auth/password/reset`                              | Request a password-reset email                                                                                            |
| `POST`   | `/auth/password/reset/confirm`                      | Confirm a password reset from the emailed token                                                                           |
| `POST`   | `/auth/password/update`                             | Change the signed-in user's password                                                                                      |
| `GET`    | `/me/permissions`                                   | Fetch effective RBAC permissions and role assignments                                                                     |
| `POST`   | `/admin/promote`                                    | Promote a signed-in account to admin using a secret                                                                       |
| `GET`    | `/notifications/`                                   | List notifications                                                                                                        |
| `POST`   | `/notifications/{id}/read`                          | Mark a notification as read                                                                                               |
| `GET`    | `/admin/users`                                      | List users/customers                                                                                                      |
| `GET`    | `/rbac/permissions`                                 | List the permission catalog                                                                                               |
| `GET`    | `/rbac/roles`                                       | List roles with permissions and metadata                                                                                  |
| `POST`   | `/rbac/roles`                                       | Create a role (`key`, `name`, `description`, `permissions`)                                                               |
| `PATCH`  | `/rbac/roles/{role_id}`                             | Update a role (`name`, `description`, `permissions`)                                                                      |
| `DELETE` | `/rbac/roles/{role_id}`                             | Delete a role                                                                                                             |
| `GET`    | `/rbac/regions`                                     | List regions used for staff role scopes                                                                                   |
| `POST`   | `/rbac/regions`                                     | Create a region (`code`, `name`)                                                                                          |
| `GET`    | `/staff`                                            | List staff with pagination (`page`, `page_size`)                                                                          |
| `GET`    | `/staff/invitations`                                | List invitations with pagination and optional `status` filter (`all`, `pending`, `accepted`, `cancelled`, `expired`)      |
| `POST`   | `/staff/invitations`                                | Invite staff with `email`, `full_name`, `role_id`, `scope_type`, optional `scope_id` and optional `assignment_expires_at` |
| `POST`   | `/staff/invitations/verify`                         | Verify a staff invitation token (no auth)                                                                                 |
| `POST`   | `/staff/invitations/accept`                         | Accept a staff invitation and complete account setup (no auth)                                                            |
| `POST`   | `/staff/invitations/{invitation_id}/cancel`         | Cancel a staff invitation with a `reason`                                                                                 |
| `POST`   | `/staff/invitations/{invitation_id}/resend`         | Resend a staff invitation (no request body)                                                                               |
| `POST`   | `/staff/{user_id}/roles`                            | Assign a role and scope to a staff member                                                                                 |
| `DELETE` | `/staff/{user_id}/roles/{assignment_id}`            | Revoke a staff role assignment                                                                                            |
| `POST`   | `/staff/{user_id}/deactivate`                       | Deactivate a staff account                                                                                                |
| `DELETE` | `/admin/users/{id}`                                 | Delete a user/account (customers and drivers)                                                                             |
| `GET`    | `/admin/drivers`                                    | List drivers                                                                                                              |
| `GET`    | `/admin/drivers/{id}`                               | Get driver detail and documents                                                                                           |
| `PUT`    | `/admin/drivers/{id}/verify`                        | Verify a driver                                                                                                           |
| `PUT`    | `/admin/drivers/{id}/reject`                        | Reject a driver application                                                                                               |
| `PUT`    | `/admin/drivers/{id}/suspend`                       | Suspend a driver                                                                                                          |
| `PUT`    | `/admin/drivers/{id}/unsuspend`                     | Reinstate a driver                                                                                                        |
| `GET`    | `/admin/rides`                                      | List rides                                                                                                                |
| `PUT`    | `/admin/rides/{id}/cancel`                          | Cancel a ride from the Rides list                                                                                         |
| `GET`    | `/admin/rides/live`                                 | List in-progress rides with optional status/type/driver/customer/ride filters and `issues_only`                           |
| `GET`    | `/admin/rides/{id}/detail`                          | Get live ride detail                                                                                                      |
| `POST`   | `/admin/rides/{id}/flag`                            | Flag a live ride with a `reason`                                                                                          |
| `POST`   | `/admin/rides/{id}/note`                            | Append an operator `note` to a live ride                                                                                  |
| `POST`   | `/admin/rides/{id}/escalate`                        | Escalate a live ride with a `note`                                                                                        |
| `POST`   | `/admin/rides/{id}/override-fare`                   | Override a live ride fare with `amount` and `reason`                                                                      |
| `GET`    | `/admin/rides/{id}/history`                         | Get live ride event history                                                                                               |
| `GET`    | `/admin/rides/{id}/dispute`                         | Get a ride dispute                                                                                                        |
| `POST`   | `/admin/rides/{id}/resolve-dispute`                 | Resolve a ride dispute                                                                                                    |
| `POST`   | `/admin/rides/{id}/refund`                          | Issue a ride refund                                                                                                       |
| `GET`    | `/admin/routes`                                     | List routes                                                                                                               |
| `PUT`    | `/admin/routes/{id}/cancel`                         | Cancel a route                                                                                                            |
| `GET`    | `/admin/documents`                                  | List driver documents                                                                                                     |
| `PUT`    | `/admin/documents/{id}/approve`                     | Approve a driver document                                                                                                 |
| `PUT`    | `/admin/documents/{id}/reject`                      | Reject a driver document                                                                                                  |
| `GET`    | `/admin/transactions`                               | List transactions                                                                                                         |
| `GET`    | `/admin/payouts`                                    | List payouts                                                                                                              |
| `PUT`    | `/admin/payouts/{id}/approve`                       | Approve a payout                                                                                                          |
| `PUT`    | `/admin/payouts/{id}/reject`                        | Reject a payout                                                                                                           |
| `PUT`    | `/admin/payouts/{id}/retry`                         | Retry a payout                                                                                                            |
| `POST`   | `/support/tickets/queue`                            | Create a support ticket                                                                                                   |
| `GET`    | `/support/tickets/queue`                            | List and filter support tickets                                                                                           |
| `GET`    | `/support/agents`                                   | List eligible ticket assignees and roles                                                                                  |
| `GET`    | `/support/tickets/queue/{ticket_id}`                | Get ticket details                                                                                                        |
| `GET`    | `/support/tickets/queue/{ticket_id}/context`        | Get requester context for a ticket                                                                                        |
| `GET`    | `/support/tickets/queue/{ticket_id}/messages`       | List ticket messages and internal notes                                                                                   |
| `POST`   | `/support/tickets/queue/{ticket_id}/messages`       | Reply or add an internal note                                                                                             |
| `PATCH`  | `/support/tickets/queue/{ticket_id}/assignment`     | Assign or reassign a ticket                                                                                               |
| `POST`   | `/support/tickets/queue/{ticket_id}/assign-to-me`   | Claim an unassigned ticket                                                                                                |
| `PATCH`  | `/support/tickets/queue/{ticket_id}/status`         | Update ticket status                                                                                                      |
| `PATCH`  | `/support/tickets/queue/{ticket_id}/priority`       | Change ticket priority                                                                                                    |
| `POST`   | `/support/tickets/queue/{ticket_id}/escalate`       | Escalate a ticket                                                                                                         |
| `GET`    | `/promotions/`                                      | List promotion campaigns (optional `status`); the UI fetches all and filters/searches/paginates client-side               |
| `POST`   | `/promotions/`                                      | Create a promotion campaign                                                                                               |
| `GET`    | `/promotions/{promotion_id}`                        | Get a promotion campaign                                                                                                  |
| `PUT`    | `/promotions/{promotion_id}`                        | Update a promotion campaign                                                                                               |
| `DELETE` | `/promotions/{promotion_id}`                        | Delete a promotion campaign                                                                                               |
| `POST`   | `/promotions/{promotion_id}/activate`               | Activate a promotion campaign                                                                                             |
| `POST`   | `/promotions/{promotion_id}/deactivate`             | Deactivate a promotion campaign                                                                                           |
| `POST`   | `/promotions/validate/`                             | Validate a promo code for a user and ride amount                                                                          |
| `POST`   | `/referrals/programs`                               | Create a referral program                                                                                                 |
| `GET`    | `/referrals/programs`                               | List referral programs (`active_only`)                                                                                    |
| `GET`    | `/referrals/programs/{program_id}`                  | Get a referral program                                                                                                    |
| `PUT`    | `/referrals/programs/{program_id}`                  | Update a referral program                                                                                                 |
| `POST`   | `/referrals/programs/{program_id}/enroll`           | Enroll a user (`user_id`)                                                                                                 |
| `POST`   | `/referrals/programs/{program_id}/enroll/bulk`      | Bulk enroll users (`user_ids`)                                                                                            |
| `DELETE` | `/referrals/programs/{program_id}/enroll/{user_id}` | Unenroll a user                                                                                                           |
| `GET`    | `/referrals/users`                                  | List users with referral codes (`limit`, `offset`)                                                                        |
| `GET`    | `/referrals/users/{user_id}`                        | Get a user's referral details                                                                                             |
| `GET`    | `/referrals/relationships`                          | List relationships (`limit`, `offset`, `status`)                                                                          |
| `GET`    | `/referrals/stats`                                  | Referral stats (`period`)                                                                                                 |
| `GET`    | `/referrals/top-referrers`                          | Top referrers (`limit`)                                                                                                   |
| `GET`    | `/referrals/payments/pending`                       | List pending referral payments                                                                                            |
| `POST`   | `/referrals/payments/{payment_id}/pay`              | Mark payment as paid                                                                                                      |
| `GET`    | `/referrals/my-code`                                | Get the authenticated user's referral code                                                                                |
| `POST`   | `/referrals/process`                                | Process a referral code                                                                                                   |
| `GET`    | `/admin/users`                                      | Search riders and drivers for referral assignment (`search`, `is_driver`, `page`, `page_size`)                            |
| `GET`    | `/admin/analytics/overview`                         | Aggregate dashboard metrics                                                                                               |
| `GET`    | `/admin/analytics/revenue`                          | Revenue analytics                                                                                                         |
| `GET`    | `/admin/analytics/drivers`                          | Driver performance analytics                                                                                              |
| `GET`    | `/admin/analytics/rides`                            | Ride analytics                                                                                                            |
| `GET`    | `/admin/analytics/peak-hours`                       | Peak-hour analytics used by the dashboard charts                                                                          |
| `GET`    | `/admin/configs`                                    | List the flat system-configuration registry                                                                               |
| `GET`    | `/admin/configs/{config_key}`                       | Get one configuration value; optional scope parameters are passed through                                                 |
| `PUT`    | `/admin/configs/{config_key}`                       | Update one configuration value with `{ value }`                                                                           |
| `GET`    | `/admin/configs/{config_key}/history`               | Get up to 50 recent configuration-history entries with `limit`                                                            |
| `POST`   | `/drivers/documents`                                | Upload an onboarding document (`multipart/form-data`)                                                                     |
| `PUT`    | `/users/me`                                         | Save personal and driver details during onboarding                                                                        |
| `POST`   | `/drivers/vehicles`                                 | Create a vehicle during onboarding                                                                                        |
| `PUT`    | `/drivers/payment-details`                          | Save mobile-money payout details during onboarding                                                                        |

Analytics endpoints receive a `period` of `day`, `week` or `month`, plus `days_back` where applicable. Dashboard custom ranges are capped at 365 days.

Support ticket creation sends `requester_id`, `category`, `priority`, `subject`, `description` and optional `ride_id`. Replies and internal notes send `message`, `version` and `is_internal`; assignments send `assigned_to` and `version`; claiming sends `{ version }`; status updates send `status`, `version` and optional `note`; priority updates send `priority`, `version` and `reason`; escalation sends `version` and `note`. Every mutation carries the ticket `version` for optimistic concurrency. Live ride cancellation sends `reason`, `refund`, `partial_percent` and `penalize_driver`; flagging sends `reason`, notes and escalation send `note`, and fare override sends `amount` and `reason`. Ride dispute resolution sends `decision`, `refundAmount`, `refundMethod` and `resolutionNote`; refunds send `amount`, `method` and optional `note`.

Promotion create/update sends `code`, `name`, `description`, `discount_type` (`percentage`, `fixed` or `free_ride`), `discount_value`, optional `max_discount_amount`, `start_date`, `end_date`, `per_user_limit`, optional `total_uses_limit`, `budget_cap_tzs`, `eligibility_criteria` and `is_active`. The percentage discount cap and the free-ride maximum value both use `max_discount_amount`. `eligibility_criteria` is a free-form object: the UI sends the documented `new_users_only`, `existing_users_only`, `phones`, `min_ride_amount` and `ride_types` keys, plus the custom `peak_hours_only`, `peak_hours_label`, `notify_sms` and `in_app_banner` keys. DUO-only targeting sends `ride_types: ["duo"]`. If the backend rejects the object with an `eligibility_criteria` argument-type error, `src/services/marketing.ts` retries once with the value serialized as a JSON string; response mapping also accepts a JSON string.

The backend does not expose a promotion `status` field. The UI sets `is_active: false` for **Save as Draft**, and derives the visible status client-side: inactive is **Draft**, an ended campaign is **Expired**, a future start is **Scheduled**, otherwise **Active**. Activate/deactivate use their dedicated endpoints rather than sending a status update. Referral codes are exposed through the documented referral-user endpoints; the contract does not define admin endpoints to create, edit, delete, or send individual codes.

Response mapping is intentionally tolerant in `src/services/marketing.ts` and `src/services/referrals.ts`; if the backend changes paths or field names, update those services and `API_ROUTES` rather than the page components.

Referral API types live in `src/lib/referrals.ts`, endpoint functions in `src/services/referrals.ts`, and React Query hooks in `src/hooks/useReferrals.ts`. The `reward_config` value is JSON-safe and deliberately opaque to the frontend. Referral users and their activity are available in the Users & codes section of Programs & activity, using `GET /referrals/users` and `GET /referrals/users/{user_id}`; the backend does not define admin endpoints for managing individual codes.

Promotion and referral APIs always use the backend; there is no marketing mock mode.

Staff and RBAC management always use the backend; there is no mock mode. `src/services/staff.ts` maps `/staff`, invitation list/verify/accept, role assignment, revocation and deactivation responses tolerantly. `src/services/rbac.ts` loads the live permission and role catalogs, creates roles, updates or deletes roles by UUID and loads/creates regions. Role creation sends `key`, `name`, `description` and `permissions`; updates send only `name`, `description` and `permissions`, so the role key is immutable after creation. Each permission entry is `{ code, scope, constraints }`, with `scope` defaulting to `platform` in the role editor. The invite action posts `email`, `full_name`, `role_id`, `scope_type`, optional `scope_id` (required for region scope) and optional `assignment_expires_at`. Permissions are inherited from the selected RBAC role because the endpoint has no permissions field. The Super Admin role is hidden from staff invitation and role-assignment dialogs and rejected by `isAssignableStaffRole` in `src/lib/rbacRoles.ts`. Invitation acceptance is a public token-based flow (`/accept-staff-invitation`) that verifies the token, collects only the required fields (`phone`, `current_password`, and/or `password` + `password_confirmation`) with `change_password: false` by default, and redirects on success. The invitation list uses server-side `status` filtering and falls back to invitation timestamps when a status field is absent. Cancellation posts a `reason`; resend sends no request body. Staff reactivation is still disabled because the backend does not document that endpoint.

`GET /me/permissions` is treated as the source of effective dashboard permissions. The frontend normalizes its scoped grant map (`{ [code]: [{ scope, scope_id, required_scopes, assignment_id, constraints }] }`) into flat scope-free permission codes for gating, while retaining `grantsByCode` metadata for scope-aware/debug use. Any scope returned by `/me/permissions` is considered granted access; the Roles editor can assign `scope` and `constraints` per permission code, but the route gate currently does not enforce those scopes itself.

The unused legacy onboarding helper also references `POST /drivers/register` and `POST /drivers/onboarding/complete`. They are not part of the active UI flow.

## Data fetching and state

TanStack Query is configured in `src/lib/queryClient.ts`:

- Queries are considered stale after 30 seconds.
- Inactive query data is garbage-collected after 5 minutes.
- Failed queries retry once; mutations do not retry.
- Queries refetch when the window regains focus or the network reconnects.

Polling is configured per hook:

- Dashboard, customer lists and notifications refetch every 60 seconds.
- Driver, ride, route, payout and transaction lists refetch every 30 seconds.
- Support ticket lists and details refetch every 30 seconds; eligible agents are cached for 5 minutes.
- Live rides bootstrap over REST and then receive WebSocket updates; mock mode supplies seeded rides locally.
- Promotion lists, referral-code lists and referral stats refetch every 60 seconds; referral-code stats are cached for 1 minute. Referral users and activity do not poll automatically.
- Ride, route and transaction summary queries refetch every 60 seconds.
- Driver documents load on demand when a driver detail panel opens; they do not poll.
- List queries use `keepPreviousData` so pagination and filter changes do not flash an empty table.

Query keys are centralized in `src/lib/queryKeys.ts`.

The typical data flow is:

```text
Page -> Hook -> Service -> API helper -> HTTP client -> Backend
                  |
                  +-> Mapper -> Normalized UI data
```

- `src/app/*` defines the App Router routes and contains the active page screens.
- `src/components/*` contains the shared shell, panels, dialogs, charts and shadcn-style UI components.
- `src/hooks/*` wrap TanStack Query and admin mutations.
- `src/services/*` contain endpoint functions, request behavior and mappers.
- `src/lib/*` contains configuration, roles, query keys, date ranges, exports and the query client.
- `src/store/*` contains shared client state; onboarding progress and cached permissions are persisted, while other stores are in memory.
- `src/schemas/onboardingSchemas.ts` holds the onboarding validation schemas.

List services normalize pagination into `{ items, total, page, limit }`. Some summary cards fetch a larger overview page and calculate counts client-side. The dashboard uses `Promise.allSettled` so a failing analytics endpoint does not hide the rest of the page.

### Client state (Zustand)

Zustand stores hold shared client-only state. Server data stays in TanStack Query.

| Store             | Persistence                                  | Responsibility                                                                     |
| ----------------- | -------------------------------------------- | ---------------------------------------------------------------------------------- |
| `authStore`       | Memory, hydrated from `tokenStore`           | Mirrors the signed-in session for React components; tokens remain in `tokenStore`. |
| `onboardingStore` | `localStorage` (`driver-onboarding-storage`) | Onboarding progress, token and language.                                           |
| `permissionStore` | `localStorage` (`raut-permission-storage`)   | Effective RBAC permissions/roles used by gates; cleared on sign-out/401.           |
| `pageViewStore`   | Memory                                       | List filters and pagination retained across navigation within the tab.             |
| `toastStore`      | Memory                                       | Transient toast notifications.                                                     |

The auth store starts empty so the server render and the first client render match. `Providers` hydrates it and the permission store after mount, and route gates wait for both before redirecting. Signing out clears the token store, query cache, cached permissions, page views and toasts. Onboarding progress is not cleared because it belongs to a separate driver flow.

List filters and pagination survive navigation but reset on a full reload. Support ticket, promotion and referral-code records are fetched from the backend; promotion tabs plus referral status, search, user type, date range and page are kept in `pageViewStore`.

## Project structure

```text
raut_frontend/
├─ public/
│  ├─ assets/images/       Vehicle and mobile-network images
│  ├─ data/vehicle.json    Manufacturer and model catalogue for onboarding
│  ├─ favicon.svg
│  ├─ icons.svg
│  ├─ logo.jpg
│  └─ logo.png
├─ src/
│  ├─ app/                 App Router routes, layouts, providers and global CSS
│  │  ├─ (dashboard)/      Admin-only route group and shared shell
│  │  ├─ login/            Sign-in and forgot-password routes
│  │  ├─ reset-password/   Password reset completion route
│  │  ├─ accept-staff-invitation/  Public staff invitation acceptance route
│  │  ├─ onboarding/       Driver onboarding route
│  │  ├─ request-admin/    Admin promotion route
│  │  ├─ globals.css       Tailwind import, theme tokens and shared component classes
│  │  ├─ layout.tsx        Root layout, metadata and Inter font
│  │  ├─ not-found.tsx     Not-found page that redirects to the dashboard
│  │  └─ providers.tsx     Query, auth and toast providers
│  ├─ components/          Shared layout, navigation, panels, dialogs, toasts, charts and UI primitives
│  │  ├─ analytics/        Dashboard metric cards and Recharts visualizations
│  │  ├─ liveRides/        Live ride map/list panels, detail panel and action dialogs
│  │  ├─ marketing/        Promotion cards/forms plus referral stats, tabs, table and dialogs
│  │  ├─ platformConfig/   Platform configuration forms and shared config primitives
│  │  ├─ staffs/           Staff, role and permission panels
│  │  ├─ supportTickets/   Ticket queue, detail and form panels
│  │  └─ ui/               shadcn-style components (sidebar, table, badge, sheet, tooltip and others)
│  ├─ hooks/               TanStack Query hooks and session helpers
│  ├─ lib/                 API config, env, RBAC/role helpers, query keys, live-ride models/mocks, date ranges and exports
│  ├─ onboarding/          The four onboarding step components
│  ├─ schemas/             Zod validation schemas
│  ├─ services/            API services, HTTP client, token store, live-ride socket, uploads and mappers
│  ├─ store/               Zustand stores for authentication, onboarding, toasts and list views
│  ├─ styles/              Legacy Flutter theme constants
│  └─ types/               Shared TypeScript type definitions
├─ .env.example            Documented environment variables
├─ .github/workflows/main.yml  CI/CD lint/build/Docker/VPS deploy for main and staging
├─ eslint.config.js        ESLint flat configuration
├─ next.config.ts          Next.js configuration
├─ package.json            Dependencies and scripts
├─ postcss.config.mjs      Tailwind CSS PostCSS plugin
├─ README.md
├─ tsconfig.json           TypeScript configuration
└─ vercel.json             Vercel deployment enabled only for staging
```

### Key modules

| Path                               | Responsibility                                                                                                                          |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `src/services/http.ts`             | Authenticated fetch wrapper, token refresh, timeout and error handling                                                                  |
| `src/services/api.ts`              | `apiGet`, `apiPost`, `apiPatch`, `apiPut`, `apiDelete` and query-string building                                                        |
| `src/services/supportTickets.ts`   | Support ticket endpoints, API response mapping and ticket mutation payloads                                                             |
| `src/services/liveRides.ts`        | Live ride REST actions, tolerant mapping and mock-mode switching                                                                        |
| `src/services/liveRidesSocket.ts`  | WebSocket connection, reconnect behavior and live position/status updates                                                              |
| `src/lib/liveRides.ts`             | Live ride types, status helpers, distance calculation and mock-mode flag                                                                |
| `src/lib/liveRidesMock.ts`         | Seeded live rides and local mutations used when mock mode is enabled                                                                    |
| `src/services/platformConfig.ts`   | Flat config registry reads, scoped reads, updates and history                                                                           |
| `src/services/rideDisputes.ts`     | Ride dispute reads, resolution and refund actions                                                                                       |
| `src/lib/rideDisputes.ts`          | Ride dispute types, labels and form defaults                                                                                            |
| `src/services/marketing.ts`        | Promotion endpoints, tolerant response mapping, eligibility compatibility retry, client-side list filtering and mutation payloads       |
| `src/services/referrals.ts`        | Referral-program, enrollment, stats, user, relationship, payment, and user referral-code API functions                                  |
| `src/hooks/useReferrals.ts`        | React Query hooks and mutation invalidation for referral-program APIs                                                                   |
| `src/lib/referrals.ts`             | Referral API request/response types and JSON-safe reward configuration                                                                  |
| `src/lib/marketing.ts`             | Promotion types, derived status labels, form defaults, date/currency formatting, promo-code generation, CSV parsing and payload mapping |
| `src/schemas/marketingSchemas.ts`  | Zod validation for promotion campaigns                                                                                                  |
| `src/services/staff.ts`            | Staff list, invitation list/create/cancel/resend, role assignment, revocation and deactivation endpoints with tolerant response mapping |
| `src/services/rbac.ts`             | Live permission/role catalogs, role CRUD by UUID and region endpoints                                                                   |
| `src/types/staff.ts`               | Staff member, assignment, invitation status/list, and mutation payload types                                                            |
| `src/types/rbac.ts`                | RBAC permission, role and region types                                                                                                  |
| `src/lib/adminUsers.ts`            | Admin role metadata, status labels, formatting helpers and matrix CSV export                                                            |
| `src/lib/rbacRoles.ts`             | Role metadata helpers, fallback role definitions and assignable-staff-role filtering                                                    |
| `src/services/auth.ts`             | Email and password sign-in, session creation, role resolution, permission caching and admin promotion                                   |
| `src/services/adminActions.ts`     | Verify/reject/suspend drivers, cancel rides/routes and manage users                                                                     |
| `src/services/dashboard.ts`        | Analytics aggregation, comparison windows and dashboard mapping                                                                         |
| `src/services/tokenStore.ts`       | Session/token persistence in localStorage or sessionStorage, subscriptions and expiry handling                                           |
| `src/store/permissionStore.ts`     | Persisted effective RBAC permission snapshot and hydration/clear helpers                                                                |
| `src/services/mappers.ts`          | API response normalization and display formatting                                                                                       |
| `src/services/uploads.ts`          | Multipart document uploads for onboarding                                                                                               |
| `src/services/onboarding.ts`       | Legacy complete-flow onboarding helper, not used by the current UI                                                                      |
| `src/lib/config.ts`                | Env normalization, base URL, derived WebSocket URL, API routes and request/auth constants                                                |
| `src/lib/roles.ts`                 | Backend role normalization and display-label helpers                                                                                    |
| `src/lib/queryClient.ts`           | TanStack Query client configuration                                                                                                     |
| `src/lib/queryKeys.ts`             | Centralized query key factory                                                                                                           |
| `src/lib/dateRange.ts`             | Analytics presets, custom ranges, limits and comparison windows                                                                         |
| `src/lib/analyticsExport.ts`       | Analytics CSV generation and download                                                                                                   |
| `src/lib/i18n.ts`                  | English and Swahili onboarding translations and URL language parsing                                                                    |
| `src/components/RequireAdmin.tsx`  | Persisted-store RBAC route gate                                                                                                         |
| `src/components/RequireAuth.tsx`   | Signed-in route gate                                                                                                                    |
| `src/components/Layout.tsx`        | Sidebar, header and page content shell                                                                                                  |
| `src/components/app-sidebar.tsx`   | Grouped navigation, settings submenu and sign-out                                                                                       |
| `src/components/Header.tsx`        | Page title, notification panel and account summary                                                                                      |
| `src/components/ComingSoon.tsx`    | Shared placeholder for unreleased dashboard pages                                                                                       |
| `src/components/queryStates.tsx`   | Table skeletons, error states and refresh indicator                                                                                     |
| `src/components/analytics/`        | Dashboard metric cards and Recharts visualizations                                                                                      |
| `src/components/ui/`               | shadcn-style UI primitives built on Radix UI                                                                                            |
| `src/onboarding/`                  | Personal, driver, vehicle and payment step components                                                                                   |
| `src/store/authStore.ts`           | Browser session state synchronized with the token store                                                                                 |
| `src/store/onboardingStore.ts`     | Persisted onboarding progress, token and language                                                                                       |
| `src/store/pageViewStore.ts`       | In-memory list filters and pagination retained across navigation, reset on sign-out                                                     |
| `src/store/toastStore.ts`          | Transient toast notifications                                                                                                           |
| `src/schemas/onboardingSchemas.ts` | Zod validation rules for each onboarding step                                                                                           |

## UI and styling

Tailwind CSS 4 is configured through `src/app/globals.css` using the CSS-first `@theme` API and the `@tailwindcss/postcss` plugin.

- Brand palette: greyscale (`brand-50` through `brand-500`) with black accents (`brand-600` through `brand-900`).
- Shared card shadow: `shadow-card`.
- Primary font: Inter, loaded through `next/font`.
- Reusable classes: `nav-link`, `nav-link-active`, `stat-card`, `table-th`, `table-td` and `badge`.
- UI primitives live in `src/components/ui` and follow the shadcn configuration in `components.json` (style `radix-nova`).
- Animation utilities come from `tw-animate-css`.

The interface is responsive. The sidebar is fixed on desktop and becomes an overlay on smaller screens. Tables scroll horizontally on narrow viewports. Dashboard analytics are print-friendly, with navigation and controls hidden when printing.

Accessibility conventions include labeled controls, `aria-label` attributes for icon buttons, live-region loading and toast feedback, focus-visible outlines and semantic table markup.

## Build and deployment

Before deploying, run:

```bash
pnpm run lint
pnpm run typecheck
pnpm run build
```

The production build is written to `.next/`. `next.config.ts` enables `trailingSlash: true` and unoptimized Next.js images.

Deploy the app to a host that can run the Next.js production server. The server is required for routes with runtime parameters, including `/support-tickets/[id]`, `/drivers/[id]`, `/rides/[id]/dispute` and `/marketing/promotions/[id]/edit`.

To run the production build locally:

```bash
pnpm run start
```

Environment variables prefixed with `NEXT_PUBLIC_` are inlined at build time. Rebuild the app after changing any of them, including the backend URL, Maps key, live-ride WebSocket URL or mock flag.

`vercel.json` disables Vercel deployments on every branch except `staging`, and `pnpm run vercel-build` skips the build on non-staging branches.

`.github/workflows/main.yml` runs lint and build on pushes and pull requests to `main` and `staging`. On pushes to `main`, it also builds and pushes `ghcr.io/<owner>/<repo>/frontend:latest`, then deploys the image over SSH to the production VPS at `/opt/raut_frontend` and verifies the container health check and `http://localhost:3000`. The workflow still passes a `VITE_API_URL` build argument, but this app reads `NEXT_PUBLIC_API_BASE_URL` at build time; confirm the Docker build consumes the intended variable before relying on GitHub Actions for production releases.

## Legal documents

- [Community Guidelines](./COMMUNITY_GUIDELINES.md)
- [Privacy Policy](./PRIVACY_POLICY.md)
- [Terms of Service](./TERMS_OF_SERVICE.md)

## Known limitations

- Live Rides has real REST/WebSocket integration, but `NEXT_PUBLIC_USE_MOCK_LIVE_RIDES` defaults to seeded mock data; set it exactly to `false` for backend data. Its contact dialog uses device `tel:`/`sms:` links rather than the configured contact endpoint. Platform Config is API-backed at `/settings/platform-config`; `/settings/platform` is a legacy placeholder. Customer Issues is also a placeholder. Audit Logs and System Health use illustrative mock data and are not connected to backend audit or telemetry endpoints.
- There is no automated test suite. CI exists in `.github/workflows/main.yml`, but it only runs lint and build checks; it does not run tests.
- Vercel deployments are enabled only for `staging`, while the GitHub Actions VPS deploy runs only on `main`; confirm the intended release path before enabling both.
- RBAC gating is UI-level only. The backend must still enforce every permission on its endpoints; hiding a control does not prevent a crafted API request. Scoped role grants are stored and displayed, but the route gate currently flattens them to permission codes and does not enforce `scope`, `scope_id` or `constraints` itself.
- The Staff & Roles permission matrix is sourced from the live RBAC catalogs. It is displayed, printed and exported, but the backend must enforce every permission before it restricts access.
- Staff reactivation is disabled because the backend does not document the endpoint it requires. Invitation cancellation and resend use the documented staff invitation endpoints. Invitations grant permissions through the selected RBAC role only; per-invite permission overrides are not supported. Role keys are immutable after creation.
- The dashboard builds some summary cards from the analytics overview response and falls back to list totals when fields or endpoints are unavailable.
- Driver, document and payout summaries fetch up to 100 records and calculate some totals client-side.
- Batch payout review loads all pending payouts and checks failed payouts for driver-level history. Phone verification is only considered verified when the API explicitly provides a verification flag or timestamp. Pending payouts refresh every 30 seconds; approved and processing statuses refresh every 10 seconds, and failure history refreshes every five minutes.
- Batch approval uses the existing per-payout endpoint sequentially, so a batch can partially succeed. The UI blocks batches over TZS 50,000 because the backend does not yet provide a server-verified step-up 2FA flow; the backend must also enforce this threshold before high-value approvals are enabled.
- Payout receipts open the browser print dialog, where they can be printed or saved as PDF.
- Dashboard cards render zero or empty states when an analytics endpoint fails, so partial data is expected during backend incidents.
- Admin data comes from the external Raut backend. The Next.js server serves the app and its dynamic routes, including `/support-tickets/[id]` and `/marketing/promotions/[id]/edit`.
- Promotions use the backend `/promotions/` contract. If the API path or field names change, adjust `API_ROUTES` and `src/services/marketing.ts`; the referral-code UI tolerates several field aliases and derives status from dates and pending counts when the API omits it.
- Promotion status is derived from `is_active` and the start/end dates because the backend does not return a status field. The promotions list fetches all records and filters, searches and paginates in the browser.
- Referral assignment search queries `/admin/users` with `is_driver` set from the selected user type. The user must be assigned before a code can be created.
- Referral edit only changes expiry and maximum uses; status changes use the separate activate/deactivate actions. Delete is available only when completed and pending referral counts are both zero, and Send to User currently supports SMS and email.
- DUO-only promotion targeting is disabled in the form when the DUO feature flag is switched off in platform configuration.
- The onboarding flow is designed for a Flutter WebView. Outside the WebView it falls back to browser alerts and redirects, and it is not linked from the admin navigation.
- Onboarding validation and upload errors are shown inline, but step-level API failures use browser alerts.
- The header search input is presentational and does not filter or search data yet.
- No license file is present in this repository.

## Contributing

1. Create a feature branch from the appropriate base branch.
2. Keep API endpoint changes in `src/lib/config.ts` and domain logic in `src/services`.
3. Normalize new response shapes in `src/services/mappers.ts`.
4. Add or update query keys in `src/lib/queryKeys.ts`.
5. When changing onboarding, keep the step components, Zod schemas, onboarding store and translations in sync.
6. Run `pnpm run lint`, `pnpm run typecheck` and `pnpm run build` before opening a pull request.
7. Do not commit `.env`, tokens or other secrets.

