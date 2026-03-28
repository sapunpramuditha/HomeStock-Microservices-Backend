const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Shopping Analytics Service API",
      version: "1.0.0",
      description: "Microservice for smart shopping list generation, purchase tracking, and analytics"
    },
    servers: [
      {
        url: "http://localhost:5004",
        description: "Direct service access"
      }
    ]
  },
  apis: []
};

const document = swaggerJsdoc(options);

document.paths = {
  "/health": {
    get: {
      summary: "Health check",
      responses: {
        200: {
          description: "Service is healthy"
        }
      }
    }
  },
  "/shopping-list": {
    post: {
      summary: "Create a manual shopping list item",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["householdId", "itemName"],
              properties: {
                householdId: { type: "string", example: "household-001" },
                itemName: { type: "string", example: "Milk" },
                category: { type: "string", example: "Dairy" },
                unit: { type: "string", example: "liter" },
                requestedQuantity: { type: "number", example: 2 },
                currentQuantity: { type: "number", example: 0 },
                minThreshold: { type: "number", example: 2 },
                notes: { type: "string", example: "Buy lactose-free if available" }
              }
            }
          }
        }
      },
      responses: {
        201: {
          description: "Shopping list item created"
        }
      }
    }
  },
  "/shopping-list/{householdId}": {
    get: {
      summary: "Get shopping list for a household",
      parameters: [
        {
          name: "householdId",
          in: "path",
          required: true,
          schema: {
            type: "string"
          }
        }
      ],
      responses: {
        200: {
          description: "Shopping list retrieved"
        }
      }
    }
  },
  "/shopping-list/auto-generate/{householdId}": {
    post: {
      summary: "Auto-generate shopping list from low-stock and expired items",
      parameters: [
        {
          name: "householdId",
          in: "path",
          required: true,
          schema: {
            type: "string"
          }
        }
      ],
      responses: {
        201: {
          description: "Shopping list generated"
        }
      }
    }
  },
  "/shopping-list/items/{id}": {
    patch: {
      summary: "Update shopping list item or mark it purchased",
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: {
            type: "string"
          }
        }
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                requestedQuantity: { type: "number", example: 3 },
                status: { type: "string", enum: ["pending", "purchased"] },
                notes: { type: "string", example: "Picked from weekly offer" }
              }
            }
          }
        }
      },
      responses: {
        200: {
          description: "Shopping list item updated"
        }
      }
    },
    delete: {
      summary: "Delete a shopping list item",
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: {
            type: "string"
          }
        }
      ],
      responses: {
        200: {
          description: "Shopping list item deleted"
        }
      }
    }
  },
  "/analytics/{householdId}": {
    get: {
      summary: "Get shopping and waste analytics for a household",
      parameters: [
        {
          name: "householdId",
          in: "path",
          required: true,
          schema: {
            type: "string"
          }
        }
      ],
      responses: {
        200: {
          description: "Analytics retrieved"
        }
      }
    }
  }
};

const setupSwagger = (app) => {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(document));
};

module.exports = setupSwagger;
