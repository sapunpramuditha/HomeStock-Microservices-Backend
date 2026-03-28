const http = require("http");
const { URL } = require("url");

const port = 5002;

const today = new Date();

const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result.toISOString();
};

const inventoryItems = [
  {
    _id: "item-001",
    householdId: "household-001",
    name: "Milk",
    category: "Dairy",
    quantity: 1,
    unit: "liter",
    minThreshold: 2,
    expiryDate: addDays(today, 7)
  },
  {
    _id: "item-002",
    householdId: "household-001",
    name: "Eggs",
    category: "Dairy",
    quantity: 0,
    unit: "pack",
    minThreshold: 1,
    expiryDate: addDays(today, 0)
  },
  {
    _id: "item-003",
    householdId: "household-001",
    name: "Yogurt",
    category: "Dairy",
    quantity: 3,
    unit: "cups",
    minThreshold: 1,
    expiryDate: addDays(today, 3)
  },
  {
    _id: "item-004",
    householdId: "household-001",
    name: "Rice",
    category: "Grains",
    quantity: 2,
    unit: "kg",
    minThreshold: 5,
    expiryDate: addDays(today, 30)
  },
  {
    _id: "item-005",
    householdId: "household-002",
    name: "Bread",
    category: "Bakery",
    quantity: 1,
    unit: "loaf",
    minThreshold: 1,
    expiryDate: addDays(today, 7)
  }
];

const sendJson = (res, statusCode, payload) => {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(payload));
};

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  if (req.method === "GET" && pathname === "/health") {
    sendJson(res, 200, {
      success: true,
      message: "Inventory mock service is healthy",
      data: {
        service: "inventory-service-mock"
      }
    });
    return;
  }

  if (req.method === "GET" && pathname === "/inventory/items") {
    sendJson(res, 200, {
      success: true,
      message: "Inventory items retrieved successfully",
      data: inventoryItems
    });
    return;
  }

  const householdMatch = pathname.match(/^\/inventory\/items\/household\/([^/]+)$/);
  if (req.method === "GET" && householdMatch) {
    const householdId = decodeURIComponent(householdMatch[1]);
    const items = inventoryItems.filter((item) => item.householdId === householdId);

    sendJson(res, 200, {
      success: true,
      message: "Household inventory items retrieved successfully",
      data: items
    });
    return;
  }

  sendJson(res, 404, {
    success: false,
    message: `Route not found: ${pathname}`
  });
});

server.listen(port, () => {
  console.log(`Inventory mock service running on port ${port}`);
});
