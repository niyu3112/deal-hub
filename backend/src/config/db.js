const mongoose = require("mongoose");

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error("Error: MONGO_URI is missing in environment variables.");
    process.exit(1); // Stop the server if there is no database string
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(
      `MongoDB Connected successfully to cluster: ${conn.connection.host}`,
    );
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1); // Stop the server if the connection fails
  }
};

module.exports = connectDB;

// const mongoose = require("mongoose");
// const { ensureLocalMongo } = require("../utils/localMongo");

// const shouldUseLocalFallback = (mongoUri) => {
//   if (process.env.DISABLE_LOCAL_MONGO_FALLBACK === "true") {
//     return false;
//   }

//   return mongoUri.includes("127.0.0.1") || mongoUri.includes("localhost");
// };

// const connectDB = async () => {
//   const mongoUri = process.env.MONGO_URI;

//   if (!mongoUri) {
//     throw new Error("MONGO_URI is missing in environment variables");
//   }

//   try {
//     await mongoose.connect(mongoUri);
//     console.log("MongoDB connected");
//   } catch (error) {
//     if (!shouldUseLocalFallback(mongoUri)) {
//       throw error;
//     }

//     console.log("Primary MongoDB connection failed, starting local fallback database...");
//     await ensureLocalMongo(mongoUri);
//     await mongoose.connect(mongoUri);
//     console.log("MongoDB connected using local fallback");
//   }
// };

// module.exports = connectDB;
