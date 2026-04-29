import { db } from "./index"; 
import { sql } from "drizzle-orm";

async function reset() {
  console.log("Повне очищення бази для Likes...");
  try {
    
    await db.execute(sql`DROP TABLE IF EXISTS likes CASCADE;`); 
    await db.execute(sql`DROP TABLE IF EXISTS comments CASCADE;`);
    await db.execute(sql`DROP TABLE IF EXISTS posts CASCADE;`);
    await db.execute(sql`DROP TABLE IF EXISTS users CASCADE;`);
    await db.execute(sql`DROP TABLE IF EXISTS "__drizzle_migrations" CASCADE;`);
    
    console.log("База порожня! Тепер push точно спрацює.");
  } catch (error) {
    console.error("Помилка:", error);
  }
  process.exit();
}

reset();