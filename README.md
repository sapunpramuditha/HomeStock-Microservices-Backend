# HomeStock Microservices Backend

This repository contains the backend services for the `IT4020 : Modern Topics in IT` group assignment. The project demonstrates a microservices-based MVP for a smart household inventory management scenario.

## Services

- `inventory-service-mock`: mock inventory data used for integration and demo flows
- `alert-notification-service`: handles expiry alerts, low-stock alerts, notification preferences, and alert history
- `shopping-analytics-service`: handles shopping list generation, purchase-related actions, and analytics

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
MTIT 2/
├── alert-notification-service/
├── inventory-service-mock/
├── shopping-analytics-service/
└── README.md
```

## How To Run

1. Start the mock inventory service:

```bash
cd inventory-service-mock
npm install
npm start
```

2. Start the alert notification service in a new terminal:

```bash
cd alert-notification-service
npm install
cp .env.example .env
npm run dev
```

3. Start the shopping analytics service in another terminal:

```bash
cd shopping-analytics-service
npm install
cp .env.example .env
npm run dev
```

## Default Local URLs

- Inventory mock: `http://localhost:5002`
- Alert notification service: `http://localhost:5003`
- Shopping analytics service: `http://localhost:5004`

## Notes

- Keep `.env` files private and do not commit them to GitHub.
- Add the API gateway before final submission to satisfy the assignment requirements.
- Capture screenshots of Swagger and endpoint responses both directly and through the API gateway for the slide deck.
