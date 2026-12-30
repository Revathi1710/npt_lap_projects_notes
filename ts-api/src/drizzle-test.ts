import { db } from "./drizzle-db";
import { products } from "./schema";
import { asc } from "drizzle-orm";


async function main() {
const all = await db.select().from(products).orderBy(asc(products.id));
  console.log(all);
}

main().then(() => process.exit(0));