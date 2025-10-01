// lib/db.js (drop-in)
import mongoose from "mongoose";

// Accept both variable names
const URI = process.env.MONGO_URI || process.env.MONGODB_URI;
if (!URI) {
  throw new Error("Please define MONGO_URI (or MONGODB_URI) in your .env");
}

// cache across HMR/serverless invocations
let cached = global._mongoose;
if (!cached) cached = global._mongoose = { conn: null, promise: null };

export default async function dbConnect() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
      // If you prefer to keep DB name outside the URI, uncomment next line and set DATABASE_NAME in .env:
      // dbName: process.env.DATABASE_NAME,
    };

    cached.promise = mongoose.connect(URI, opts).then((m) => {
      console.log("✅ DB connected");
      return m.connection;            // <-- return the connection!
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }
  return cached.conn;
}