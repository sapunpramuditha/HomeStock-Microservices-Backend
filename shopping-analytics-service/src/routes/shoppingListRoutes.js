const express = require("express");
const {
  createItem,
  getHouseholdShoppingList,
  generateShoppingList,
  patchShoppingListItem,
  removeShoppingListItem
} = require("../controllers/shoppingListController");

const router = express.Router();

router.post("/", createItem);
router.get("/:householdId", getHouseholdShoppingList);
router.post("/auto-generate/:householdId", generateShoppingList);
router.patch("/items/:id", patchShoppingListItem);
router.delete("/items/:id", removeShoppingListItem);

module.exports = router;
