const mongoose = require("mongoose");

let isConnected = false;

async function connectDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn("MONGODB_URI not set; using local JSON fallback.");
    return false;
  }
  if (isConnected || mongoose.connection.readyState === 1) {
    return true;
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    isConnected = true;
    console.log("Connected to MongoDB Atlas");
    return true;
  } catch (err) {
    console.warn("MongoDB connection failed, using JSON fallback:", err.message);
    return false;
  }
}

module.exports = { connectDb };