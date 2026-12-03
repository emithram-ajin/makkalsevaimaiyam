import jwt from "jsonwebtoken";
import User, { SharedUser } from "../models/user.js";
import { requireJwtSecret } from "./security.js";

export const verifyUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];

    // Verify token
    const decoded = jwt.verify(token, requireJwtSecret());

    // Find user - check shared DB first, then local DB
    let user = await SharedUser.findById(decoded.id).select("-password");
    if (!user) {
      user = await User.findById(decoded.id).select("-password");
    }
    
    if (!user) {
      return res.status(401).json({ success: false, message: "User not found" });
    }

    if (!user.activeSessions.find(s => s.token === token)) {
      return res.status(401).json({ msg: "Session expired or removed" });
    }

    req.user = user; // Attach user to request
    next();

  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
};
