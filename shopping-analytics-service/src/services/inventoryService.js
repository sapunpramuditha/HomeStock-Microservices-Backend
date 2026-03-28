const axios = require("axios");
const { createError } = require("../utils/apiResponse");

const getInventoryItemsByHousehold = async (householdId) => {
  const baseUrl = process.env.INVENTORY_SERVICE_URL || "http://localhost:5002";
  let response;

  try {
    response = await axios.get(`${baseUrl}/inventory/items/household/${householdId}`);
  } catch (error) {
    const statusCode = error.response?.status || 503;
    throw createError(
      `Failed to fetch inventory items from Inventory Service for household ${householdId}`,
      statusCode
    );
  }

  if (Array.isArray(response.data)) {
    return response.data;
  }

  if (Array.isArray(response.data.data)) {
    return response.data.data;
  }

  if (Array.isArray(response.data.data?.items)) {
    return response.data.data.items;
  }

  return [];
};

module.exports = {
  getInventoryItemsByHousehold
};
