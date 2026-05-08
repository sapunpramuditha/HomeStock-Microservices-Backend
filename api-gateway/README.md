# API Gateway

This service provides a single entry point for the HomeStock microservices.

## Setup

1. Open a terminal in this folder:

```bash
cd "/Users/chanodyafernando/Downloads/HomeStock Microservices Backend/api-gateway"
```

2. Install dependencies:

```bash
npm install
```

3. Create your environment file:

```bash
cp .env.example .env
```

4. Run the gateway:

```bash
npm run dev
```

## Default URL

- Gateway base: `http://localhost:5000`
- Health: `http://localhost:5000/health`

## Routes (via Gateway)

- Identity service: `http://localhost:5000/identity`
- Inventory service: `http://localhost:5000/inventory`
- Alert service: `http://localhost:5000/alerts`
- Shopping analytics service: `http://localhost:5000/shopping`

## Swagger (via Gateway)

- Identity Swagger: `http://localhost:5000/identity/api-docs`
- Inventory Swagger: `http://localhost:5000/inventory/api-docs`
- Alerts Swagger: `http://localhost:5000/alerts/api-docs`
- Shopping analytics Swagger: `http://localhost:5000/shopping/api-docs`
