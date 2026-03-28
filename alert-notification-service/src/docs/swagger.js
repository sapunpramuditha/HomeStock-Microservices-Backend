const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Alert Notification Service API",
      version: "1.0.0",
      description: "Microservice for smart alerts, notification preferences, and alert history"
    },
    servers: [
      {
        url: "http://localhost:5003",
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
  "/alerts": {
    get: {
      summary: "Get all alerts",
      responses: {
        200: {
          description: "Alerts retrieved"
        }
      }
    }
  },
  "/alerts/generate": {
    post: {
      summary: "Generate alerts for a household",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["householdId"],
              properties: {
                householdId: {
                  type: "string",
                  example: "household-001"
                }
              }
            }
          }
        }
      },
      responses: {
        201: {
          description: "Alerts generated"
        }
      }
    }
  },
  "/alerts/{id}": {
    get: {
      summary: "Get a single alert",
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
          description: "Alert retrieved"
        }
      }
    }
  },
  "/alerts/household/{householdId}": {
    get: {
      summary: "Get alerts by household",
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
          description: "Household alerts retrieved"
        }
      }
    }
  },
  "/alerts/{id}/read": {
    patch: {
      summary: "Mark an alert as read",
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
          description: "Alert marked as read"
        }
      }
    }
  },
  "/alerts/{id}/unread": {
    patch: {
      summary: "Mark an alert as unread",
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
          description: "Alert marked as unread"
        }
      }
    }
  },
  "/alerts/preferences/{householdId}": {
    get: {
      summary: "Get notification preferences",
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
          description: "Preferences retrieved"
        }
      }
    },
    patch: {
      summary: "Update notification preferences",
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
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                enableExpiryAlerts: {
                  type: "boolean"
                },
                enableLowStockAlerts: {
                  type: "boolean"
                },
                enableEmailMock: {
                  type: "boolean"
                },
                emailRecipients: {
                  type: "array",
                  items: {
                    type: "string"
                  }
                }
              }
            }
          }
        }
      },
      responses: {
        200: {
          description: "Preferences updated"
        }
      }
    }
  },
  "/alerts/history/{householdId}": {
    get: {
      summary: "Get alert history by household",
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
          description: "Alert history retrieved"
        }
      }
    }
  }
};

const setupSwagger = (app) => {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(document));
};

module.exports = setupSwagger;
