import { MongoClient, type Db } from "mongodb";

// One client per server instance, reused across requests (and across hot reloads in dev).
const g = globalThis as typeof globalThis & { _mongo?: Promise<MongoClient> };

function client(uri: string) {
  g._mongo ??= new MongoClient(uri, { serverSelectionTimeoutMS: 5000 })
    .connect()
    .catch((err) => {
      g._mongo = undefined; // let the next request try again
      throw err;
    });
  return g._mongo;
}

/** The database named in MONGODB_URI, or null when MONGODB_URI is not set. */
export async function db(): Promise<Db | null> {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;
  return (await client(uri)).db();
}
