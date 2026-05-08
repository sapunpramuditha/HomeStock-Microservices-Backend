# Identity & Household Service

This microservice handles user identity (registration and login) and household management for the HomeStock assignment.

## Features

- User registration and login with JWT
- Household creation and member invitations
- Join household via invite code
- Member role updates and removals
- Household audit logs

## Setup

1. Open a terminal in this folder:

```bash
cd "/Users/chanodyafernando/Downloads/HomeStock Microservices Backend/identity-household-service"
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

- API base: `http://localhost:5001`
- Swagger docs: `http://localhost:5001/api-docs`

## Main Endpoints

- `POST /auth/register`
- `POST /auth/login`
- `POST /households`
- `POST /households/:id/invite`
- `POST /households/join/:inviteCode`
- `GET /households/:id`
- `PATCH /households/:id/members/:memberId/role`
- `DELETE /households/:id/members/:memberId`
- `GET /households/:id/audit-logs`
