import mongoose from "mongoose";

export async function connectDB(uri) {
  if (!uri) {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    const mem = await MongoMemoryServer.create();
    uri = mem.getUri();
    console.log("No MONGODB_URI set, using in-memory MongoDB (data resets on restart)");
  }
  await mongoose.connect(uri);
}
