
import bcrypt from "bcrypt";
import { db } from "./db";
import { users } from "../shared/schema";

async function seed() {
  try {
    console.log("🌱 Seeding database...");
    
    // Create admin user
    const hashedPassword = await bcrypt.hash("admin123", 12);
    
    await db.insert(users).values({
      handle: "admin",
      email: "admin@thecueroom.com",
      passwordHash: hashedPassword,
      role: "admin",
      verified: true,
      bio: "System Administrator",
      avatar: null,
    }).onConflictDoNothing();
    
    console.log("✅ Admin user created:");
    console.log("   Handle: admin");
    console.log("   Password: admin123");
    console.log("   Role: admin");
    
    console.log("🎉 Database seeded successfully!");
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

seed();
