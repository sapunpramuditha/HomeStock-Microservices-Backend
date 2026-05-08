/**
 * @swagger
 * tags:
 *   name: Inventory
 *   description: Inventory management APIs
 */

const express = require("express");
const router = express.Router();

const {
  createItem,
  getAllItems,
  getItemById,
  getItemsByHousehold,
  updateItem,
  deleteItem,
  bulkImportItems,
  getInventorySummary,
  getConsumptionTrends
} = require("../controllers/inventoryController");

/**
 * @swagger
 * /inventory/items:
 *   post:
 *     summary: Create a new inventory item
 *     tags: [Inventory]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             householdId: "H001"
 *             name: "Milk"
 *             category: "Dairy"
 *             quantity: 1
 *             unit: "l"
 *             minThreshold: 2
 *             expiryDate: "2026-03-30"
 *     responses:
 *       201:
 *         description: Item created successfully
 */
router.post("/items", createItem);

/**
 * @swagger
 * /inventory/items/bulk-import:
 *   post:
 *     summary: Bulk import inventory items
 *     tags: [Inventory]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             - householdId: "H002"
 *               name: "Rice"
 *               category: "Grains"
 *               quantity: 1
 *               unit: "kg"
 *               minThreshold: 2
 *               expiryDate: "2026-04-01"
 *             - householdId: "H002"
 *               name: "Eggs"
 *               category: "Dairy"
 *               quantity: 10
 *               unit: "pcs"
 *               minThreshold: 5
 *               expiryDate: "2026-03-29"
 *     responses:
 *       201:
 *         description: Items imported successfully
 */
router.post("/items/bulk-import", bulkImportItems);

/**
 * @swagger
 * /inventory/items:
 *   get:
 *     summary: Get all inventory items
 *     tags: [Inventory]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         required: false
 *         example: Dairy
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *         required: false
 *         example: low_stock
 *     responses:
 *       200:
 *         description: List of all items
 */
router.get("/items", getAllItems);

/**
 * @swagger
 * /inventory/items/{id}:
 *   get:
 *     summary: Get inventory item by ID
 *     tags: [Inventory]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: 6895d568e8362a4314de16ff
 *     responses:
 *       200:
 *         description: Item retrieved successfully
 */
router.get("/items/:id", getItemById);

/**
 * @swagger
 * /inventory/items/household/{householdId}:
 *   get:
 *     summary: Get items by household ID
 *     tags: [Inventory]
 *     parameters:
 *       - in: path
 *         name: householdId
 *         required: true
 *         schema:
 *           type: string
 *         example: H002
 *     responses:
 *       200:
 *         description: Items for the given household
 */
router.get("/items/household/:householdId", getItemsByHousehold);

/**
 * @swagger
 * /inventory/items/{id}:
 *   patch:
 *     summary: Update an inventory item
 *     tags: [Inventory]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: 6895d568e8362a4314de16ff
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             quantity: 5
 *     responses:
 *       200:
 *         description: Item updated successfully
 */
router.patch("/items/:id", updateItem);

/**
 * @swagger
 * /inventory/items/{id}:
 *   delete:
 *     summary: Delete an inventory item
 *     tags: [Inventory]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: 6895d568e8362a4314de16ff
 *     responses:
 *       200:
 *         description: Item deleted successfully
 */
router.delete("/items/:id", deleteItem);

/**
 * @swagger
 * /inventory/summary/{householdId}:
 *   get:
 *     summary: Get inventory summary by household ID
 *     tags: [Inventory]
 *     parameters:
 *       - in: path
 *         name: householdId
 *         required: true
 *         schema:
 *           type: string
 *         example: H002
 *     responses:
 *       200:
 *         description: Inventory summary retrieved successfully
 */
router.get("/summary/:householdId", getInventorySummary);

/**
 * @swagger
 * /inventory/trends/{householdId}:
 *   get:
 *     summary: Get consumption trends by household ID
 *     tags: [Inventory]
 *     parameters:
 *       - in: path
 *         name: householdId
 *         required: true
 *         schema:
 *           type: string
 *         example: H002
 *     responses:
 *       200:
 *         description: Consumption trends retrieved successfully
 */
router.get("/trends/:householdId", getConsumptionTrends);

module.exports = router;