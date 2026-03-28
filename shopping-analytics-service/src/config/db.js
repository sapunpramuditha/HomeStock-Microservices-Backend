const mongoose = require("mongoose");

const connectDatabase = async () => {
  const connectionString = process.env.MONGODB_URI;

  if (!connectionString) {
    throw new Error("MONGODB_URI is not configured");
  }

  await mongoose.connect(connectionString);
  console.log("MongoDB connected for shopping analytics service");
};

module.exports = connectDatabase;
