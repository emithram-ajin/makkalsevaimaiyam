import bcrypt from "bcryptjs";
import User, { SharedUser } from "../models/user.js";

/**
 * Safely hashes a plain-text password using bcrypt after trimming.
 * @param {string} plainPassword 
 * @returns {Promise<string|null>} Hashed password string or null if empty
 */
export async function hashPassword(plainPassword) {
  if (!plainPassword || typeof plainPassword !== "string") return null;
  const trimmed = plainPassword.trim();
  if (!trimmed) return null;
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(trimmed, salt);
}

/**
 * Updates a user's password in both User and SharedUser collections to ensure consistency.
 * @param {string|object} identifier - User _id or mobile number or query object
 * @param {string} newPassword - Plain-text new password
 * @returns {Promise<{ success: boolean, updatedUser: object|null }>} Result of update
 */
export async function updateUserPassword(identifier, newPassword) {
  const hashedPassword = await hashPassword(newPassword);
  if (!hashedPassword) {
    throw new Error("Password cannot be empty");
  }

  let filter = {};
  if (typeof identifier === "string") {
    // Check if valid ObjectId string (24 hex characters)
    if (/^[0-9a-fA-F]{24}$/.test(identifier)) {
      filter = { _id: identifier };
    } else {
      filter = { mobile: identifier.trim() };
    }
  } else if (typeof identifier === "object") {
    filter = identifier;
  }

  let updatedUser = null;

  // 1. Update in local User collection
  const localUpdated = await User.findOneAndUpdate(
    filter,
    { $set: { password: hashedPassword } },
    { new: true }
  ).select("-profile_pic");
  if (localUpdated) updatedUser = localUpdated;

  // 2. Update in SharedUser collection
  const sharedUpdated = await SharedUser.findOneAndUpdate(
    filter,
    { $set: { password: hashedPassword } },
    { new: true }
  ).select("-profile_pic");
  if (sharedUpdated && !updatedUser) updatedUser = sharedUpdated;

  if (!localUpdated && !sharedUpdated) {
    return { success: false, updatedUser: null };
  }

  return { success: true, updatedUser };
}
