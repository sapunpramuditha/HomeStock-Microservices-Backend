# Smart Shopping List & Analytics Service

This microservice covers Member 4 for the HomeStock assignment.

## Features

- Manual shopping list item CRUD
- Auto-generate shopping list from low-stock items
- Smart generation from low-stock and expired items
- Mark purchased items
- Priority scoring for items
- Suggested restock quantity
- Monthly frequently-needed items
- Analytics summary:
  - total expired items
  - most wasted category
  - most restocked items
- Recommendation engine with messages such as:
  - `Milk runs out every 6 days`
  - `Rice should be restocked this week`

## Setup

1. Open a terminal in this folder:

```bash
cd "/Users/chanodyafernando/Downloads/MTIT 2/shopping-analytics-service"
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

- API base: `http://localhost:5004`
- Swagger docs: `http://localhost:5004/api-docs`
- Health check: `http://localhost:5004/health`

## Main Endpoints

- `POST /shopping-list`
- `GET /shopping-list/:householdId`
- `POST /shopping-list/auto-generate/:householdId`
- `PATCH /shopping-list/items/:id`
- `DELETE /shopping-list/items/:id`
- `GET /analytics/:householdId`

## Example Requests

Create a manual item:

```bash
curl -X POST http://localhost:5004/shopping-list \
  -H "Content-Type: application/json" \
  -d '{
    "householdId":"household-001",
    "itemName":"Milk",
    "category":"Dairy",
    "unit":"liter",
    "requestedQuantity":2,
    "currentQuantity":0,
    "minThreshold":2
  }'
```

Auto-generate from inventory:

```bash
curl -X POST http://localhost:5004/shopping-list/auto-generate/household-001
```

Fetch analytics:

```bash
curl http://localhost:5004/analytics/household-001
```
