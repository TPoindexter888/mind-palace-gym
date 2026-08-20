import * as SQLite from "expo-sqlite";
import { SCHEMA } from "./schema";

let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function getDb() {
  if (!dbInstance) {
    dbInstance = await SQLite.openDatabaseAsync("mindpalace.db");
    await dbInstance.execAsync(SCHEMA);
  }
  return dbInstance;
}
