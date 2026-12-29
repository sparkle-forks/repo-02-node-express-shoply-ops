# Shoply Ops

A small internal operations API for the Shoply store, built with Express and SQLite. It covers staff-facing flows: login, order notifications, media attachments, webhook delivery, admin user management, and wallet checkout.

## Running it locally

```bash
npm install
npm start
```

The app listens on http://127.0.0.1:3000 and seeds an SQLite database (`src/shoply-ops.db`) on boot.

Seeded credentials:

- `alice` / `alice-pw-123`
- `bob` / `bob-pw-456`
- `admin` / `admin-pw-789`

## API overview

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| POST | `/login` | — | Issue a JWT for a seeded user |
| GET | `/notifications/search?q=` | — | HTML search results for notifications |
| GET | `/notifications/:id` | Bearer | Fetch a notification by id |
| POST | `/media/thumbnail` | Bearer | Generate a thumbnail for an uploaded file |
| GET | `/media/download?name=` | Bearer | Download an attachment from `src/uploads` |
| GET | `/webhooks/preview?url=` | Bearer | Fetch a webhook payload preview |
| POST | `/webhooks/session/restore` | — | Restore a saved webhook session |
| POST | `/webhooks/settings/import` | Bearer | Import webhook delivery settings |
| POST | `/webhooks/deliver` | Bearer | Deliver a webhook |
| POST | `/admin/users/:id/delete` | Bearer | Delete a user |
| POST | `/wallet/checkout` | Bearer | Charge a user's wallet for an order |
| POST | `/refunds` | Bearer (admin) | Credit a refund to a user's wallet |
| GET | `/refunds/:id` | Bearer | Fetch a refund (owner or admin) |
