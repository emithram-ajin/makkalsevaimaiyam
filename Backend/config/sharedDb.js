import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const sharedMongoUri = process.env.SHARED_MONGO_URI || process.env.MONGO_URI;

if (!sharedMongoUri) {
  console.error("Warning: SHARED_MONGO_URI or MONGO_URI is missing in environment variables.");
}

// Establish separate connection to the Shared Hub DB
const sharedConnection = mongoose.createConnection(sharedMongoUri);

sharedConnection.on("connected", () => {
  console.log("Mongoose connected to Shared Database successfully");
});

sharedConnection.on("error", (err) => {
  console.error("Mongoose Shared Database connection error:", err.message);
});

export { sharedConnection };
