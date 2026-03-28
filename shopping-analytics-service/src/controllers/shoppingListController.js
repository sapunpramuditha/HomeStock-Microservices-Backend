const {
  createShoppingListItem,
  getShoppingListByHousehold,
  autoGenerateShoppingList,
  updateShoppingListItem,
  deleteShoppingListItem
} = require("../services/shoppingListService");
const { sendSuccess, createError } = require("../utils/apiResponse");

const createItem = async (req, res, next) => {
  try {
    const item = await createShoppingListItem(req.body);
    return sendSuccess(res, "Shopping list item created successfully", item, 201);
  } catch (error) {
    return next(error);
  }
};

const getHouseholdShoppingList = async (req, res, next) => {
  try {
    const shoppingList = await getShoppingListByHousehold(req.params.householdId);
    return sendSuccess(res, "Shopping list retrieved successfully", shoppingList);
  } catch (error) {
    return next(error);
  }
};

const generateShoppingList = async (req, res, next) => {
  try {
    const generated = await autoGenerateShoppingList(req.params.householdId);
    return sendSuccess(res, "Shopping list generated successfully", generated, 201);
  } catch (error) {
    return next(error);
  }
};

const patchShoppingListItem = async (req, res, next) => {
  try {
    if (req.body.status && !["pending", "purchased"].includes(req.body.status)) {
      throw createError("status must be either pending or purchased", 400);
    }

    const updated = await updateShoppingListItem(req.params.id, req.body);
    return sendSuccess(res, "Shopping list item updated successfully", updated);
  } catch (error) {
    return next(error);
  }
};

const removeShoppingListItem = async (req, res, next) => {
  try {
    const deleted = await deleteShoppingListItem(req.params.id);
    return sendSuccess(res, "Shopping list item deleted successfully", deleted);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createItem,
  getHouseholdShoppingList,
  generateShoppingList,
  patchShoppingListItem,
  removeShoppingListItem
};
