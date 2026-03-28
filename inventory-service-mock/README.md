# Inventory Service Mock

This is a lightweight mock service for demoing the Alert & Notification Service.

## Run

```bash
cd "/Users/chanodyafernando/Downloads/MTIT 2/inventory-service-mock"
npm start
```

## URLs

- `http://localhost:5002/health`
- `http://localhost:5002/inventory/items`
- `http://localhost:5002/inventory/items/household/household-001`

## Demo data

For `household-001`, this mock includes:

- `Milk` expiring in 7 days and low stock
- `Eggs` expiring today and out of stock
- `Yogurt` expiring in 3 days
- `Rice` low stock

These items are designed to trigger all alert types in your alert service.
