import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

let client;
let clientPromise;

if (!uri) {
  throw new Error("MONGODB_URI is not defined");
}

client = new MongoClient(uri);
clientPromise = client.connect();

export async function connectDB() {
  const client = await clientPromise;

  return client.db("mongol_ondooshil");
}