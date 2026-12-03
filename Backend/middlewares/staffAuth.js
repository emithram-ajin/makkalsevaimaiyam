import jwt from "jsonwebtoken";
import User, { SharedUser } from "../models/user.js"
import dotenv from "dotenv";
import { requireJwtSecret } from "./security.js";
dotenv.config();

const verifyStaffAdmin = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1]; // Bearer <token>
    if (!token) {
      return res.status(401).json({ message: "Access token missing" });
    }

    const decoded = jwt.verify(token, requireJwtSecret());

    // Find the user in DB - check shared DB first, then local DB
    let user = await SharedUser.findById(decoded.id);
    if (!user) {
      user = await User.findById(decoded.id);
    }

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if admin
    if (user.role === "user") {

      return res.status(403).json({ message: "Access denied. Authorities only." });
    }

    req.user = user; // attach user to request
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

export default verifyStaffAdmin;
