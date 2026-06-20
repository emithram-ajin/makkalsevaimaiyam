/**
 * Bulk fix script: finds ALL users with corrupted passwords (non-bcrypt hashes)
 * and re-hashes them using their mobile number as the new password.
 *
 * Run: node bulk-fix-passwords.mjs
 *
 * A bcrypt hash always starts with "$2b$" or "$2a$"
 * Corrupted passwords (from missing `await`) look like "[object Promise]"
 */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
dotenv.config();

const simpleSchema = new mongoose.Schema(
  { mobile: String, password: String, role: String, status: String, name: String },
  { strict: false }
);

async function fixDb(label, uri) {
  console.log(`\n========== ${label} ==========`);
  const conn = await mongoose.createConnection(uri).asPromise();
  const UserModel = conn.model("User", simpleSchema);

  const allUsers = await UserModel.find({ password: { $exists: true, $ne: null } });
  console.log(`Total users with password field: ${allUsers.length}`);

  const corrupted = allUsers.filter(
    (u) => u.password && !u.password.startsWith("$2b$") && !u.password.startsWith("$2a$")
  );

  console.log(`Corrupted passwords found: ${corrupted.length}`);

  if (corrupted.length === 0) {
    console.log("✅ No corrupted passwords. All good!");
    await conn.close();
    return;
  }

  for (const user of corrupted) {
    console.log(`\n  Fixing user: ${user.name || "?"} | mobile: ${user.mobile} | current pass: "${String(user.password).substring(0, 30)}"`);
    // Use mobile as default new password
    const newPassword = user.mobile;
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(newPassword, salt);
    await UserModel.updateOne({ _id: user._id }, { $set: { password: hashed } });
    console.log(`  ✅ Fixed — new password set to mobile number: ${user.mobile}`);
  }

  console.log(`\n✅ Done. Fixed ${corrupted.length} user(s) in ${label}.`);
  await conn.close();
}

async function run() {
  await fixDb("LOCAL DIGIMITRAM DB", process.env.MONGO_URI);
  await fixDb("SHARED EMITRAM DB", process.env.SHARED_MONGO_URI);
  console.log("\n🎉 All databases fixed!");
  process.exit(0);
}

run().catch((err) => {
  console.error("❌ Error:", err.message);
  process.exit(1);
});
