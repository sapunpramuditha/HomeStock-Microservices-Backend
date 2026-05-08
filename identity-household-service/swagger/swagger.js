const swaggerJSDoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Identity & Household Management Service API",
      version: "1.0.0",
      description: "API documentation for Identity & Household Management Service"
    },
    servers: [
      {
        url: "http://localhost:5001"
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      }
    },
    paths: {
      "/auth/register": {
        post: {
          summary: "Register a new user",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    name: { type: "string", example: "Alex Doe" },
                    email: { type: "string", example: "alex@example.com" },
                    password: { type: "string", example: "StrongPass123" }
                  },
                  required: ["name", "email", "password"]
                }
              }
            }
          },
          responses: {
            201: { description: "User registered successfully" },
            400: { description: "Validation error" }
          }
        }
      },
      "/auth/login": {
        post: {
          summary: "Login a user",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    email: { type: "string", example: "alex@example.com" },
                    password: { type: "string", example: "StrongPass123" }
                  },
                  required: ["email", "password"]
                }
              }
            }
          },
          responses: {
            200: { description: "Login successful" },
            401: { description: "Invalid credentials" }
          }
        }
      },
      "/households": {
        post: {
          summary: "Create a household",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    name: { type: "string", example: "My Household" }
                  },
                  required: ["name"]
                }
              }
            }
          },
          responses: {
            201: { description: "Household created" },
            401: { description: "Unauthorized" }
          }
        }
      },
      "/households/{id}": {
        get: {
          summary: "Get household by id",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" }
            }
          ],
          responses: {
            200: { description: "Household retrieved" },
            404: { description: "Not found" }
          }
        }
      },
      "/households/{id}/invite": {
        post: {
          summary: "Invite a member to a household",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" }
            }
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    email: { type: "string", example: "member@example.com" },
                    role: { type: "string", example: "member" }
                  },
                  required: ["email"]
                }
              }
            }
          },
          responses: {
            200: { description: "Invite sent" },
            401: { description: "Unauthorized" }
          }
        }
      },
      "/households/join/{inviteCode}": {
        post: {
          summary: "Join household by invite code",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "inviteCode",
              in: "path",
              required: true,
              schema: { type: "string" }
            }
          ],
          responses: {
            200: { description: "Joined household" },
            400: { description: "Invalid invite code" }
          }
        }
      },
      "/households/{id}/members/{memberId}": {
        delete: {
          summary: "Remove a member from household",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
            { name: "memberId", in: "path", required: true, schema: { type: "string" } }
          ],
          responses: {
            200: { description: "Member removed" },
            401: { description: "Unauthorized" }
          }
        }
      },
      "/households/{id}/members/{memberId}/role": {
        patch: {
          summary: "Update a member role",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
            { name: "memberId", in: "path", required: true, schema: { type: "string" } }
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    role: { type: "string", example: "admin" }
                  },
                  required: ["role"]
                }
              }
            }
          },
          responses: {
            200: { description: "Role updated" },
            401: { description: "Unauthorized" }
          }
        }
      },
      "/households/{id}/audit-logs": {
        get: {
          summary: "Get household audit logs",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } }
          ],
          responses: {
            200: { description: "Audit logs retrieved" },
            401: { description: "Unauthorized" }
          }
        }
      }
    }
  },
  apis: ["./routes/*.js"]
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
