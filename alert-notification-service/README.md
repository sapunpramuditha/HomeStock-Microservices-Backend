# Alert & Notification Service

This microservice covers Member 3 for the HomeStock assignment.

## Features

- Expiry alerts
- Low-stock alerts
- Alert history
- Read and unread alerts
- Daily scheduled scan with `node-cron`
- Severity levels: `low`, `medium`, `high`
- Notification preferences
- Alert deduplication
- Smart reminders for:
  - expiring in 7 days
  - expiring in 3 days
  - expired today
- Optional email notification mock

## Setup

1. Open a terminal in this folder:

```bash
cd "/Users/chanodyafernando/Downloads/HomeStock Microservices Backend/alert-notification-service"
```

2. Install dependencies:

```bash
npm install
```

3. Create your environment file:

```bash
cp .env.example .env
```

4. Start MongoDB and make sure your inventory service is also running.

5. Run the service:

```bash
npm run dev
```

## Default URLs

- API base: `http://localhost:5003`
- Swagger docs: `http://localhost:5003/api-docs`
- Health check: `http://localhost:5003/health`

## Main Endpoints

- `GET /alerts`
- `GET /alerts/:id`
- `GET /alerts/household/:householdId`
- `POST /alerts/generate`
- `PATCH /alerts/:id/read`
- `PATCH /alerts/:id/unread`
- `GET /alerts/preferences/:householdId`
- `PATCH /alerts/preferences/:householdId`
- `GET /alerts/history/:householdId`

## Example Request

```bash
curl -X POST http://localhost:5003/alerts/generate \
  -H "Content-Type: application/json" \
  -d '{"householdId":"household-001"}'
```
