import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL ?? "";

// Use { prepare: false } for Supabase transaction pooling mode
// Connection will fail at query time if DATABASE_URL is not set,
// but this prevents build-time errors when env vars aren't available.
const client = postgres(connectionString, { prepare: false });

export const db = drizzle(client, { schema });
