# HomeStock Microservices Backend

This repository contains the backend services for the `IT4020 : Modern Topics in IT` group assignment. The project demonstrates a microservices-based MVP for a smart household inventory management scenario.

## Services

- `identity-household-service`: handles user identity/authentication and household management
- `inventory-service`: handles inventory items and stock tracking
- `alert-notification-service`: handles expiry alerts, low-stock alerts, notification preferences, and alert history
- `shopping-analytics-service`: handles shopping list generation, purchase-related actions, and analytics
- `api-gateway`: single entry point for all microservices

## Team Contributions

- Member 1 (IT22547088): Identity & Household Service
- Member 2 (IT21191510): Inventory Service
- Member 3 (IT21471162): Alert & Notification Service
- Member 4 (IT21296482): Shopping Analytics Service

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- Swagger (`swagger-jsdoc` and `swagger-ui-express`)
- Axios
- node-cron
- dotenv
- cors
- morgan
- nodemon

## Folder Structure

```text
HomeStock Microservices Backend/
├── api-gateway/
├── identity-household-service/
├── inventory-service/
├── alert-notification-service/
├── shopping-analytics-service/
└── README.md
```

## How To Run

1. Start the identity and household service:

```bash
cd identity-household-service
npm install
cp .env.example .env
npm run dev
```

2. Start the inventory service in a new terminal:

```bash
cd inventory-service
npm install
cp .env.example .env
npm run dev
```

3. Start the alert notification service in a new terminal:

```bash
cd alert-notification-service
npm install
cp .env.example .env
npm run dev
```

4. Start the shopping analytics service in another terminal:

```bash
cd shopping-analytics-service
npm install
cp .env.example .env
npm run dev
```

5. Start the API Gateway in another terminal:

```bash
cd api-gateway
npm install
cp .env.example .env
npm run dev
```

## Default Local URLs

- Identity & household service: `http://localhost:5001`
- Inventory service: `http://localhost:5002`
- Alert notification service: `http://localhost:5003`
- Shopping analytics service: `http://localhost:5004`
- API Gateway: `http://localhost:5000`

## Swagger URLs

- Identity & household: `http://localhost:5001/api-docs`
- Inventory: `http://localhost:5002/api-docs`
- Alert notification: `http://localhost:5003/api-docs`
- Shopping analytics: `http://localhost:5004/api-docs`

## Swagger URLs (via Gateway)

- Identity & household: `http://localhost:5050/identity/api-docs`
- Inventory: `http://localhost:5050/inventory/api-docs`
- Alert notification: `http://localhost:5050/alerts/api-docs`
- Shopping analytics: `http://localhost:5050/shopping/api-docs`


