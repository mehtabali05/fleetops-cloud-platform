
import { database } from "./src/configs/connection.config";
import { rentals, branches, rvListings } from "./src/schemas/schema";
import { sql, eq } from "drizzle-orm";

async function check() {
  const allBranches = await database.select().from(branches);
  console.log("Branches:", allBranches.map((b: any) => ({ id: b.id, name: b.name })));

  const rentalStats = await database.select({
    branchId: rentals.branchId,
    count: sql`count(*)`,
    total: sql`sum(total_amount)`
  }).from(rentals).groupBy(rentals.branchId);
  console.log("Rental Stats by Branch:", rentalStats);

  const saleStats = await database.select({
    branchId: rvListings.branchId,
    count: sql`count(*)`,
  }).from(rvListings).where(eq(rvListings.status, 'sold')).groupBy(rvListings.branchId);
  console.log("Sales Stats (Sold) by Branch:", saleStats);

  // @ts-ignore
  if (typeof process !== 'undefined') {
    // @ts-ignore
    process.exit(0);
  }
}

check().catch(err => {
  console.error(err);
  // @ts-ignore
  if (typeof process !== 'undefined') {
    // @ts-ignore
    process.exit(1);
  }
});
