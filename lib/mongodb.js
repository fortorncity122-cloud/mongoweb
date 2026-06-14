import { MongoClient } from "mongodb";

const options = {
  tlsAllowInvalidCertificates: process.env.MONGO_TLS_ALLOW_INVALID === "true",
};

export default function getClientPromise() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;

  if (!uri) {
    throw new Error("Missing MONGODB_URI or MONGO_URI in .env.local");
  }

  if (process.env.NODE_ENV === "development") {
    if (!global._mongoClientPromise) {
      const client = new MongoClient(uri, options);
      global._mongoClientPromise = client.connect();
    }
    return global._mongoClientPromise;
  }

  const client = new MongoClient(uri, options);
  return client.connect();
}
