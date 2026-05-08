# Inventory Service

This microservice handles inventory items and stock tracking for HomeStock.

## Features

- Inventory item CRUD
- Household-based item listing
- Status calculation (low stock / expiring / expired)
- Bulk item import

## Setup

1. Open a terminal in this folder:

```bash
cd "/Users/chanodyafernando/Downloads/HomeStock Microservices Backend/inventory-service"
```

2. Install dependencies:

```bash
npm install
```

3. Create your environment file:

```bash
cp .env.example .env
```

4. Start MongoDB.

5. Run the service:

```bash
npm run dev
```

## Default URLs

- API base: `http://localhost:5002`
- Swagger docs: `http://localhost:5002/api-docs`

## Main Endpoints

- `POST /inventory/items`
- `GET /inventory/items`
- `GET /inventory/items/:id`
- `PATCH /inventory/items/:id`
- `DELETE /inventory/items/:id`
- `GET /inventory/items/household/:householdId`
- `GET /inventory/summary/:householdId`
- `POST /inventory/items/bulk-import`
