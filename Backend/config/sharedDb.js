import mongoose from "mongoose";

// Standalone mode: reuse the primary Mongoose connection (MONGO_URI)
// instead of opening a separate connection to the shared Emitram hub.
const sharedConnection = mongoose.connection;

export { sharedConnection };
