import express, { response } from "express";
import multer from "multer";
import bcrypt from "bcryptjs";
import cloudinary from "../config/cloudinary.js";
import User, { SharedUser } from '../models/user.js';
import { verifyUser } from "../middlewares/userAuth.js";
import verifyAdmin from "../middlewares/adminAuth.js";
import { Parser } from "json2csv";
import { generateCentreId } from "../services/generateCentreId.js";
import { generateGccCentreId } from "../services/generateGccCentreId.js";
import codes from "../services/stateDistrictCodes.json" with { type: "json" };
import Papa from "papaparse";
import verifyStaffAdmin from "../middlewares/staffAuth.js";
import { validatePhone } from "../utils/phone.js";
import Finance from '../models/financeReport.js'
import fs from "fs";
import path from "path";
import puppeteer from "puppeteer";
import Training from "../models/training.js";
import { extractLatLng } from "../services/parseLocation.js";
import { sendWelcomeEmail } from "../services/sendWelcome.js";
import { hashPassword, updateUserPassword } from "../utils/passwordHelper.js";

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

import { upload as cloudinaryUpload } from "../middlewares/upload.js";

router.get("/getAll", verifyStaffAdmin, async (req, res) => {
  try {
    const {
      status,
      created_at_fromDate, created_at_toDate,
      expiry_fromDate, expiry_toDate,
      centre_id, place, district, bdo, pin, role, days, packageName,
      search,           // 
      page = 1,         // 
      limit: limitParam = 10
    } = req.query;

    // Allow only 10, 20, or 50 as valid limit values
    const validLimits = [10, 20, 50];
    const limit = validLimits.includes(parseInt(limitParam)) ? parseInt(limitParam) : 10;
    const skip = (parseInt(page) - 1) * limit;

    let filter = {};

    //  Status filter
    if (status) {
      if (Array.isArray(status)) {
        filter.status = { $in: status };
      } else {
        filter.status = status;
      }
    }

    //  Created_at range
    if (created_at_fromDate || created_at_toDate) {
      filter.created_at = {};
      if (created_at_fromDate) filter.created_at.$gte = new Date(created_at_fromDate);
      if (created_at_toDate) filter.created_at.$lte = new Date(created_at_toDate);
    }

    //  Days filter
    if (days) {
      const daysInt = parseInt(days, 10);
      if (!isNaN(daysInt)) {
        const fromDate = new Date();
        fromDate.setDate(fromDate.getDate() - daysInt);
        filter.created_at = { $gte: fromDate };
      }
    }

    //  Expiry date range
    if (expiry_fromDate || expiry_toDate) {
      filter.expiry_date = {};
      if (expiry_fromDate) filter.expiry_date.$gte = new Date(expiry_fromDate);
      if (expiry_toDate) filter.expiry_date.$lte = new Date(expiry_toDate);
    }

    //  Other filters
    if (centre_id) {
      filter.centre_id = {
        $regex: centre_id,
        $options: "i"   // case-insensitive
      };
    }
    if (bdo) filter.bdo = bdo;
    if (place) filter["location.place"] = { $regex: `^${place}$`, $options: "i" };
    if (district) filter["location.district"] = { $regex: `^${district}$`, $options: "i" };
    if (pin) filter["location.pin"] = pin;
    if (role) filter.role = { $regex: `^${role}$`, $options: "i" };
    if (packageName) filter.packageName = { $regex: `^${packageName}$`, $options: "i" };

    //  Search filter
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { mobile: { $regex: search, $options: "i" } },
        { centre_id: { $regex: search, $options: "i" } },
        { "location.place": { $regex: search, $options: "i" } },
        { "location.district": { $regex: search, $options: "i" } },
      ];
    }

    let users = [];
    let totalUsers = 0;

    const isNewOnly = status === "new" || (Array.isArray(status) && status.length === 1 && status[0] === "new");

    if (isNewOnly) {
      filter.packageName = { $regex: `^${(process.env.PORTAL_NAME || "emitram").trim()}$`, $options: "i" };
      totalUsers = await SharedUser.countDocuments(filter);
      users = await SharedUser.find(filter)
        .populate({ path: "bdo", model: SharedUser })
        .select("-activeSessions -active_services -profile_pic -agreement")
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(limit);
    } else if (!status) {
      // Combine local (active/inactive) and shared pending (new) users
      const localUsersPromise = User.find(filter)
        .populate({ path: "bdo", model: SharedUser })
        .select("-activeSessions -active_services -profile_pic -agreement");

      const pendingFilter = { ...filter, status: "new", packageName: { $regex: `^${(process.env.PORTAL_NAME || "emitram").trim()}$`, $options: "i" } };
      delete pendingFilter.status;

      const pendingUsersPromise = SharedUser.find(pendingFilter)
        .populate({ path: "bdo", model: SharedUser })
        .select("-activeSessions -active_services -profile_pic -agreement");

      const [localUsers, pendingUsers] = await Promise.all([localUsersPromise, pendingUsersPromise]);
      const combined = [...localUsers, ...pendingUsers];
      combined.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));

      totalUsers = combined.length;
      users = combined.slice(skip, skip + limit);
    } else {
      totalUsers = await User.countDocuments(filter);
      users = await User.find(filter)
        .populate({ path: "bdo", model: SharedUser })
        .select("-activeSessions -active_services -profile_pic -agreement")
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(limit);
    }

    const capitalize = (str) => {
      if (!str) return "";
      return str.charAt(0).toUpperCase() + str.slice(1);
    };

    const formatted = users.map(u => {
      const userObj = u.toObject();
      if (userObj.location) {
        userObj.location.place = capitalize(userObj.location.place);
        userObj.location.district = capitalize(userObj.location.district);
        userObj.location.state = capitalize(userObj.location.state);
      }
      return userObj;
    });

    res.json({
      success: true,
      users: formatted,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalUsers / limit),
      totalUsers
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ✅ Approve Pending User (Admin only)
router.put("/approve/:id", verifyAdmin, async (req, res) => {
  try {
    const pendingUser = await SharedUser.findById(req.params.id);
    if (!pendingUser) return res.status(404).json({ success: false, message: "User not found in pending list" });

    // Move to local User collection as active
    const userData = pendingUser.toObject();
    delete userData._id;
    userData.status = "active";

    // Regenerate centre_id based on the local DB's actual active users count during approval
    if (userData.region === "india") {
      userData.centre_id = await generateCentreId(userData.location.state, userData.location.district, null, userData.packageName);
    } else {
      userData.centre_id = await generateGccCentreId(userData.address1, userData.address2, null, userData.packageName);
    }

    const newUser = new User(userData);
    await newUser.save();

    // Delete from pending list
    await SharedUser.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: "User approved successfully", user: newUser });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ✅ Reject Pending User (Admin only)
router.put("/reject/:id", verifyAdmin, async (req, res) => {
  try {
    const user = await SharedUser.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found in pending list" });
    res.json({ success: true, message: "User rejected and removed" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});


router.put("/update/:id", verifyUser, cloudinaryUpload.single("profile_pic"), async (req, res) => {
  try {
    const { id } = req.params;

    // Only allow update if:
    // 1. Admin is updating anyone
    // 2. User is updating their own account
    if (req.user.role === "admin" && req.user._id.toString() !== id) {
      return res.status(403).json({ success: false, message: "Not authorized to update this user" });
    }

    // Prepare update data
    let updateData = { ...req.body };
    var restrictedFields = ["password", "location", "proof"];
    // If NOT admin, remove restricted fields
    if (req.user.role !== "admin") {
      restrictedFields = ["expiry_date", "centre_id", "role", "status", ...restrictedFields];

    }
    restrictedFields.forEach(field => delete updateData[field]);

    if (typeof updateData.posterNumber === "string") updateData.posterNumber = updateData.posterNumber.trim();
    if (typeof updateData.posterPlace === "string") updateData.posterPlace = updateData.posterPlace.trim();

    // ✅ Parse location link if provided as a string (URL)
    if (req.body.location_link && typeof req.body.location_link === "string") {
      try {
        updateData.location_link = await extractLatLng(req.body.location_link);
      } catch (e) {
        console.error("Error parsing location link:", e);
        delete updateData.location_link;
      }
    }

    // If a new profile picture is uploaded
    if (req.file) {
      // ✅ Store Cloudinary details
      updateData.cloudinaryProfileUrl = req.file.path;
      updateData.cloudinaryProfilePublicId = req.file.filename;

      // ✅ Clear legacy MongoDB buffer data to save space
      updateData.profile_pic = {
        data: undefined,
        contentType: undefined
      };
    }
    if (typeof req.body.location === "string") {
      try {
        updateData.location = JSON.parse(req.body.location);
      } catch (e) {
        return res.status(400).json({
          success: false,
          message: "Invalid location format",
        });
      }
    }
    // ✅ Parse proof JSON if string
    if (typeof req.body.proof === "string") {
      try {
        updateData.proof = JSON.parse(req.body.proof);
      } catch (e) {
        return res.status(400).json({
          success: false,
          message: "Invalid proof format",
        });
      }
    }
    const updatedUser = await User.findByIdAndUpdate(id, updateData, { new: true }).select("-profile_pic");

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      message: "User updated successfully",
      user: updatedUser
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});


router.put("/change-password/:id", verifyUser, async (req, res) => {
  try {
    const { id } = req.params;
    const { password } = req.body;
    if (req.user.role !== "admin" && req.user._id.toString() !== id) {
      return res.status(403).json({ success: false, message: "Not authorized to update this user" });
    }
    if (!password) {
      return res.status(400).json({ success: false, message: "Password is required" });
    }

    const { success, updatedUser } = await updateUserPassword(id, password);

    if (!success || !updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      message: "User password updated successfully",
      user: updatedUser
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ✅ Delete user API
router.delete("/delete/:id", verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      message: "User deleted successfully",
      user: deletedUser
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});


router.get("/get-profile-pic", verifyUser, async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(404).send("User not found");
    }

    if (user.cloudinaryProfileUrl) {
      return res.redirect(user.cloudinaryProfileUrl);
    }

    if (typeof user.profile_pic === "string") {
      if (user.profile_pic.startsWith("http")) {
        return res.redirect(user.profile_pic);
      } else if (user.profile_pic.startsWith("data:")) {
        const matches = user.profile_pic.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
        if (matches && matches.length === 3) {
          const contentType = matches[1];
          const data = Buffer.from(matches[2], 'base64');
          res.set("Content-Type", contentType);
          return res.send(data);
        }
      }
    }

    if (user.profile_pic && user.profile_pic.data) {
      res.set("Content-Type", user.profile_pic.contentType || "image/jpeg");
      return res.send(user.profile_pic.data);
    }

    const svgPlaceholder = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#A0AEC0" width="128" height="128">
        <rect width="100%" height="100%" fill="#EDF2F7"/>
        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
      </svg>
    `;
    res.set("Content-Type", "image/svg+xml");
    return res.send(Buffer.from(svgPlaceholder.trim()));
  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.get("/get/:id", verifyStaffAdmin, async (req, res) => {
  try {
    const id = req.params.id
    const user = await User.findById(id).populate("bdo", "name email mobile").lean()
    if (!user) {
      return res.status(404).send({ success: false, message: "User not found" })
    }
    let profilePicBase64 = null;
    // Prioritize Cloudinary URL
    if (user.cloudinaryProfileUrl) {
      profilePicBase64 = user.cloudinaryProfileUrl;
    } else if (user.profile_pic && user.profile_pic.data) {
      profilePicBase64 = `data:${user.profile_pic.contentType};base64,${user.profile_pic.data.toString('base64')}`;
    }
    const capitalize = (str) => {
      if (!str) return "";
      return str.charAt(0).toUpperCase() + str.slice(1);
    };

    if (user.location) {
      user.location.place = capitalize(user.location.place);
      user.location.district = capitalize(user.location.district);
      user.location.state = capitalize(user.location.state);
    }

    res.status(200).send({ success: true, message: "Successfully fetched", user })
  }
  catch (err) {
    res.status(500).send({ success: false, message: err.message });
  }
})

router.put("/renew/:id", verifyAdmin, async (req, res) => {
  try {
    const { expiry_date, bdo, amount } = req.body;
    const userid = req.params.id;

    // Update expiry and status if expiry_date given
    if (expiry_date) {
      const updatedUser = await User.findByIdAndUpdate(
        userid,
        { expiry_date, status: "active" },
        { new: true }
      ).select("-profile_pic");

      if (!updatedUser) {
        return res.status(404).json({ success: false, message: "User not found" });
      }
    }

    // Add Finance record if bdo and amount given
    if (amount && Number(amount) !== 0) {
      const financeRecord = new Finance({ user: userid, bdo: bdo ?? undefined, amount, remarks: "Renewal" });
      await financeRecord.save();
    }

    return res.status(201).json({ success: true, message: "Updated successfully" });

  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});


router.get("/current-user", verifyUser, async (req, res) => {
  try {
    let user = await User.findById(req.user._id).populate("bdo", "name email mobile").lean();
    if (!user) {
      user = await SharedUser.findById(req.user._id).populate("bdo", "name email mobile").lean();
    }
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Prioritize Cloudinary URL for profile pic
    if (user.cloudinaryProfileUrl) {
      user.profile_pic = user.cloudinaryProfileUrl;
    } else if (user.profile_pic && user.profile_pic.data) {
      user.profile_pic = `data:${user.profile_pic.contentType};base64,${user.profile_pic.data.toString('base64')}`;
    }

    res.send({ success: true, message: "user fetched successfully", user });
  } catch (err) {
    res.status(500).send({ success: false, message: err.message });
  }
});

router.post("/new-user", verifyStaffAdmin, cloudinaryUpload.single("profile_pic"), async (req, res) => {
  try {
    let {
      name, password, location, mobile, email, source, expiry_date,
      franchise_fee, bdo, secondary_mobile, remarks, maxLogins, address, package_feature, location_link, proof, packageName, trainingScheduled, region, address1, address2
    } = req.body;

    const mobileCheck = validatePhone(mobile, { region: region || "india", required: true });
    if (!mobileCheck.ok) {
      return res.status(400).json({ success: false, message: mobileCheck.message });
    }
    mobile = mobileCheck.value;

    const secondaryMobileCheck = validatePhone(secondary_mobile, { region: region || "india", required: false });
    if (!secondaryMobileCheck.ok) {
      return res.status(400).json({ success: false, message: secondaryMobileCheck.message });
    }
    secondary_mobile = secondaryMobileCheck.value || undefined;

    // ✅ Parse location JSON if string
    if (location && typeof location === "string") {
      try {
        location = JSON.parse(location);
      } catch (e) {
        return res.status(400).json({
          success: false,
          message: "Invalid location format",
        });
      }
    }
    // ✅ Parse location JSON if string
    if (typeof proof === "string") {
      try {
        proof = JSON.parse(proof);
      } catch (e) {
        return res.status(400).json({
          success: false,
          message: "Invalid proof format",
        });
      }
    }

    // ✅ Validate required fields
    if (
      !name || !password || !mobile || !email ||
      ((!address1 || !address2) && (!location?.state || !location?.district)) || !location?.place || !packageName || !region
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be filled",
      });
    }

    // ✅ Check for duplicates
    const existingUser = await User.findOne({
      $or: [{ email }, { mobile }],
    });
    if (existingUser) {
      let conflictField = existingUser.email === email ? "Email" : "Mobile";
      return res.status(400).json({
        success: false,
        message: `${conflictField} already exists`,
      });
    }
    let centre_id = ""
    if (region === "india") {
      // ✅ Generate Centre ID
      centre_id = await generateCentreId(location.state, location.district, null, packageName);
    } else {
      centre_id = await generateGccCentreId(address1, address2, null, packageName);
    }

    let hashedPassword;
    if (password) {
      hashedPassword = await hashPassword(password);
    }
    let loc = undefined
    if (location_link) {
      loc = await extractLatLng(location_link);
    }

    const isPending = req.user.role !== "admin" && packageName !== "emitram";

    // ✅ Build new user data
    const userData = {
      name,
      password: hashedPassword || undefined,
      centre_id,
      location: location || undefined,
      mobile,
      email,
      source,
      expiry_date,
      franchise_fee,
      bdo,
      secondary_mobile,
      remarks,
      status: isPending ? "new" : "active",
      maxLogins,
      cloudinaryProfileUrl: req.file?.path,
      cloudinaryProfilePublicId: req.file?.filename,
      address,
      package_feature,
      location_link: loc,
      proof,
      packageName,
      trainingScheduled,
      region: region || "india",
      address1: address1 || undefined,
      address2: address2 || undefined,
      posterNumber: typeof req.body.posterNumber === "string" ? req.body.posterNumber.trim() : "",
      posterPlace: typeof req.body.posterPlace === "string" ? req.body.posterPlace.trim() : ""
    };

    let savedUser;
    if (isPending) {
      // Save to Shared DB for admins to approve later
      const newUser = new SharedUser(userData);
      savedUser = await newUser.save();
    } else {
      // Save to Local DB directly
      const newUser = new User(userData);
      savedUser = await newUser.save();
      // Clean up any stale pending entry with same mobile from SharedUser
      await SharedUser.deleteMany({ mobile });
    }

    if (franchise_fee) {
      const financeRecord = new Finance({ user: savedUser._id, bdo: bdo ?? undefined, amount: franchise_fee, remarks: "New franchise" });
      await financeRecord.save();
    }

    sendWelcomeEmail(savedUser._id)
      .then(res => console.log("Welcome email sent:", res))
      .catch(err => console.error("Welcome email error:", err));

    res.status(201).json({
      success: true,
      message: "New user created successfully",
      data: savedUser,
    });

  } catch (err) {
    // ✅ Handle Mongo duplicate key error
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue)[0];
      return res.status(400).json({
        success: false,
        message: `${field} already exists`,
      });
    }

    res.status(500).json({
      success: false,
      message: err.message || "Server error",
    });
  }
});



router.get("/counts", async (req, res) => {
  try {
    const now = new Date();

    // Utility function to calculate increments
    const getIncrements = async (status) => {
      const days = [30, 60, 120, 180, 365];
      const increments = {};

      for (let d of days) {
        const fromDate = new Date();
        fromDate.setDate(now.getDate() - d);

        let filter = { status, created_at: { $gte: fromDate } };

        if (status === "active") {
          filter = {
            status: "active",
            expiry_date: { $gte: now },
            created_at: { $gte: fromDate }
          };
        }

        if (status === "inactive") {
          filter = {
            $or: [
              { status: "inactive", created_at: { $gte: fromDate } },
              { expiry_date: { $lt: now, $gte: fromDate } }
            ]
          };
        }

        let countInRange;
        let totalStatusCount;

        if (status === "new") {
          filter.packageName = { $regex: `^${(process.env.PORTAL_NAME || "emitram").trim()}$`, $options: "i" };
          countInRange = await SharedUser.countDocuments(filter);
          totalStatusCount = await SharedUser.countDocuments({
            status: "new",
            packageName: { $regex: `^${(process.env.PORTAL_NAME || "emitram").trim()}$`, $options: "i" }
          });
        } else {
          countInRange = await User.countDocuments(filter);
          if (status === "active") {
            totalStatusCount = await User.countDocuments({
              status: "active",
              expiry_date: { $gte: now }
            });
          } else if (status === "inactive") {
            totalStatusCount = await User.countDocuments({
              $or: [
                { status: "inactive" },
                { expiry_date: { $lt: now } }
              ]
            });
          }
        }

        increments[`day_${d}`] =
          totalStatusCount > 0
            ? ((countInRange / totalStatusCount) * 100).toFixed(2)
            : 0;
      }

      return increments;
    };

    // Prepare counts
    const totalUsers = await User.countDocuments({ role: "user" });

    const activeUsers = await User.countDocuments({
      role: "user",
      status: "active",
      expiry_date: { $gte: now }
    });

    const inactiveUsers = await User.countDocuments({
      role: "user",
      $or: [
        { status: "inactive" },
        { expiry_date: { $lt: now } }
      ]
    });

    const newUsers = await SharedUser.countDocuments({
      status: "new",
      packageName: { $regex: `^${(process.env.PORTAL_NAME || "emitram").trim()}$`, $options: "i" }
    });

    // === FINANCE (Revenue) ===
    const days = [30, 60, 90, 180, 365];
    const amount = {};
    const increment = {};

    for (let d of days) {
      const fromDate = new Date();
      fromDate.setDate(now.getDate() - d);

      // total in range
      const revenueInRange = await Finance.aggregate([
        { $match: { created_at: { $gte: fromDate } } },
        { $group: { _id: null, total: { $sum: "$amount" } } }
      ]);

      amount[`day_${d}`] = revenueInRange.length > 0 ? revenueInRange[0].total : 0;

      // total revenue overall
      const totalRevenue = await Finance.aggregate([
        { $group: { _id: null, total: { $sum: "$amount" } } }
      ]);

      const total = totalRevenue.length > 0 ? totalRevenue[0].total : 0;

      increment[`day_${d}`] = total > 0
        ? ((amount[`day_${d}`] / total) * 100).toFixed(2)
        : 0;
    }

    // === FINAL RESPONSE ===
    let response = {
      success: true,
      totalUsers,
      active_users: {
        count: activeUsers,
        increment: await getIncrements("active")
      },
      inactive_users: {
        count: inactiveUsers,
        decrement: await getIncrements("inactive")
      },
      new_users: {
        count: newUsers,
        increment: await getIncrements("new")
      },
      revenue: {
        amount,
        increment
      }
    };

    res.status(200).json(response);
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

router.get("/graph", async (req, res) => {
  try {
    const { bdo } = req.query; // optional filter by BDO
    const matchStage = {};
    if (bdo) {
      matchStage.bdo = new mongoose.Types.ObjectId(bdo);
    }

    // === USERS aggregation ===
    const weeklyUsers = await User.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: { year: { $isoWeekYear: "$created_at" }, week: { $isoWeek: "$created_at" } },
          count: { $sum: 1 },
        },
      },
    ]);

    const monthlyUsers = await User.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: { year: { $year: "$created_at" }, month: { $month: "$created_at" } },
          count: { $sum: 1 },
        },
      },
    ]);

    // === REVENUE aggregation ===
    const weeklyRevenue = await Finance.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: { year: { $isoWeekYear: "$created_at" }, week: { $isoWeek: "$created_at" } },
          total: { $sum: "$amount" },
        },
      },
    ]);

    const monthlyRevenue = await Finance.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: { year: { $year: "$created_at" }, month: { $month: "$created_at" } },
          total: { $sum: "$amount" },
        },
      },
    ]);

    // === FORMAT RESULTS (fill missing with 0) ===
    const weeks = {};
    const weeksRevenue = {};
    for (let i = 1; i <= 12; i++) {
      weeks[`week_${i}`] = 0;
      weeksRevenue[`week_${i}`] = 0;
    }
    weeklyUsers.forEach((w, idx) => {
      // simple mapping: fill sequentially
      weeks[`week_${idx + 1}`] = w.count;
    });
    weeklyRevenue.forEach((w, idx) => {
      weeksRevenue[`week_${idx + 1}`] = w.total;
    });

    const monthNames = [
      "january",
      "february",
      "march",
      "april",
      "may",
      "june",
      "july",
      "august",
      "september",
      "october",
      "november",
      "december",
    ];

    const months = {};
    const monthsRevenue = {};
    monthNames.forEach((m) => {
      months[m] = 0;
      monthsRevenue[m] = 0;
    });

    monthlyUsers.forEach((m) => {
      months[monthNames[m._id.month - 1]] = m.count;
    });
    monthlyRevenue.forEach((m) => {
      monthsRevenue[monthNames[m._id.month - 1]] = m.total;
    });

    // === FINAL RESPONSE ===
    res.status(200).json({
      users: { weeks, months },
      revenue: { weeks: weeksRevenue, months: monthsRevenue },
    });
  } catch (err) {
    console.error("Error in /graph:", err);
    res.status(500).json({
      success: false,
      message: "Error generating graph data",
    });
  }
});


router.get("/export-users", verifyStaffAdmin, async (req, res) => {
  try {
    const {
      status,
      created_at_from,
      created_at_to,
      expiry_from,
      expiry_to,
      centre_id,
      place,
      district,
      bdo,
      pin,
      role, days, packageName
    } = req.query;

    let query = {};

    if (status) query.status = status;
    if (centre_id) query.centre_id = centre_id;
    if (place) query["location.place"] = place;
    if (district) query["location.district"] = district;
    if (bdo) query.bdo = bdo;
    if (role) query.role = role;
    if (pin) query["location.pin"] = pin;
    if (packageName) query.packageName = packageName;

    // ✅ Date filters
    if (created_at_from || created_at_to) {
      query.created_at = {};
      if (created_at_from) query.created_at.$gte = new Date(created_at_from);
      if (created_at_to) query.created_at.$lte = new Date(created_at_to);
    }

    if (expiry_from || expiry_to) {
      query.expiry_date = {};
      if (expiry_from) query.expiry_date.$gte = new Date(expiry_from);
      if (expiry_to) query.expiry_date.$lte = new Date(expiry_to);
    }
    if (days) {
      const daysInt = parseInt(days, 10);
      if (!isNaN(daysInt)) {
        const fromDate = new Date();
        fromDate.setDate(fromDate.getDate() - daysInt);
        query.created_at = { $gte: fromDate };
      }
    }
    // ✅ Fetch with bdo populated
    const users = await User.find(query)
      .populate("bdo", "name email mobile") // only pick fields you need
      .lean();

    if (!users || users.length === 0) {
      return res.status(404).json({ success: false, message: "No users found" });
    }

    // ✅ Add a safe "bdo_name" field
    const formattedUsers = users.map((u) => ({
      ...u,
      bdo_name: u.bdo?.name || "", // fallback empty if no BDO
      bdo_email: u.bdo?.email || "",
      bdo_mobile: u.bdo?.mobile || ""
    }));

    // ✅ Pick fields for CSV
    const fields = [
      { label: "User ID", value: "_id" },
      { label: "Centre ID", value: "centre_id" },
      { label: "Name", value: "name" },
      { label: "Email", value: "email" },
      { label: "Mobile", value: "mobile" },
      { label: "Secondary Mobile", value: "secondary_mobile" },
      { label: "State", value: "location.state" },
      { label: "District", value: "location.district" },
      { label: "Place", value: "location.place" },
      { label: "Pin", value: "location.pin" },
      { label: "Source", value: "source" },
      { label: "Franchise Fee", value: "franchise_fee" },
      { label: "BDO Name", value: "bdo_name" },
      { label: "Expiry Date", value: "expiry_date" },
      { label: "Remarks", value: "remarks" },
      { label: "Status", value: "status" },
      { label: "Created At", value: "created_at" },
      { label: "Package", value: "packageName" },
    ];

    const json2csvParser = new Parser({ fields });
    const csv = json2csvParser.parse(formattedUsers);

    res.header("Content-Type", "text/csv");
    res.attachment("users.csv");
    return res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to export CSV" });
  }
});

// reset-password route
router.put("/reset-password", verifyUser, async (req, res) => {
  try {
    const { oldPassword, newPassword, confirmPassword } = req.body;

    if (!oldPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, message: "Passwords do not match" });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, message: "Password must be at least 8 characters" });
    }

    let userModel = User;
    let user = await User.findById(req.user._id);
    if (!user) {
      user = await SharedUser.findById(req.user._id);
      userModel = SharedUser;
    }

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const isMatch = await bcrypt.compare(oldPassword.trim(), user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Old password is incorrect" });
    }

    await updateUserPassword(req.user._id, newPassword);

    return res.json({ success: true, message: "Password updated successfully" });
  }
  catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
});

// import-csv route
router.post("/import-csv", verifyStaffAdmin, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "CSV file is required" });
    }

    const fileContent = req.file.buffer.toString("utf8");
    const parsed = Papa.parse(fileContent, { header: true, skipEmptyLines: true });

    const rows = parsed.data;
    const failedRows = [];
    const validUsers = [];

    // ✅ Cache to track centre_id counters for each (state-district-package)
    const centreCounters = {};

    for (const row of rows) {
      try {
        // ✅ Required fields check
        if (!row.Name || !row.Password || !row.Mobile || !row.State || !row.District || !row["Package"]) {
          throw new Error("Missing required fields (Name, Password, Mobile, State, District, Package)");
        }

        const state = row.State.trim();
        const district = row.District.trim();
        const packageName = row["Package"].trim().toLowerCase();

        //  Validate state & district
        const stateInfo = codes[state];
        if (!stateInfo) throw new Error(`Invalid state: ${state}`);
        if (!stateInfo.districts[district]) {
          throw new Error(`Invalid district '${district}' for state '${state}'`);
        }

        if (!["digimitram", "digigramam"].includes(packageName)) {
          throw new Error(`Invalid package '${packageName}'`);
        }

        // Uniqueness checks
        const existsMobile = await User.findOne({ mobile: row.Mobile.trim() });
        if (existsMobile) throw new Error(`Mobile already exists: ${row.Mobile}`);

        if (row.Email?.trim()) {
          const existsEmail = await User.findOne({ email: row.Email.trim() });
          if (existsEmail) throw new Error(`Email already exists: ${row.Email}`);
        }

        // ✅ Handle Centre ID
        let centre_id;
        let center = null;

        if (row["Centre id"] && !isNaN(row["Centre id"].trim()) && row["Centre id"].trim() !== "") {
          // If CSV has centre id, use that
          center = Number(row["Centre id"].trim());
        }

        if (center !== null) {
          // Use provided number directly
          const stateCode = stateInfo.code;
          const districtCode = stateInfo.districts[district];
          let prefix = `${stateCode}/${districtCode}`;
          if (packageName === "digimitram") prefix += "/DM";
          else if (packageName === "digigramam") prefix += "/DG";
          centre_id = `${prefix}/${center}`;
        } else {
          // Auto-generate next number
          const key = `${state}-${district}-${packageName}`;
          if (!centreCounters[key]) {
            // Fetch last used number once for this combo
            const stateCode = stateInfo.code;
            const districtCode = stateInfo.districts[district];

            const suffix =
              packageName === "digimitram"
                ? "/DM/"
                : packageName === "digigramam"
                  ? "/DG/"
                  : "/";

            const regex = new RegExp(`^${stateCode}/${districtCode}${suffix}\\d+$`);

            const lastUser = await User.aggregate([
              { $match: { centre_id: { $regex: regex } } },
              {
                $project: {
                  num: { $toInt: { $arrayElemAt: [{ $split: ["$centre_id", "/"] }, -1] } },
                },
              },
              { $sort: { num: -1 } },
              { $limit: 1 },
            ]);

            centreCounters[key] = lastUser.length > 0 ? lastUser[0].num : 3000;
          }

          // Increment locally
          centreCounters[key]++;
          const nextNumber = centreCounters[key];

          const stateCode = stateInfo.code;
          const districtCode = stateInfo.districts[district];
          let prefix = `${stateCode}/${districtCode}`;
          if (packageName === "digimitram") prefix += "/DM";
          else if (packageName === "digigramam") prefix += "/DG";
          centre_id = `${prefix}/${nextNumber}`;
        }

        // ✅ Find BDO if any
        const bdo = await User.findOne({ mobile: row["BDO Number"]?.trim() });

        // ✅ Hash password
        const salt = await bcrypt.genSalt(10);
        const hashed = await bcrypt.hash(row.Password.trim(), salt);

        // ✅ Parse lat/lng
        const loc = row["Location Link"] ? await extractLatLng(row["Location Link"]) : undefined;

        // ✅ Parse training complete
        const trainingScheduled = row["Training Complete"]?.toString().toUpperCase() === "TRUE";
        const agreementSigned = row["Agreement Signed"]?.toString().toUpperCase() === "TRUE";

        // ✅ Parse and validate dates
        const createdAt = row["Created at"] ? parseCsvDate(row["Created at"]) : undefined;
        const expiryDate = row["Expiry Date"] ? parseCsvDate(row["Expiry Date"]) : null;
        if (createdAt && isNaN(createdAt)) throw new Error(`Invalid Created at: ${row["Created at"]}`);
        if (expiryDate && isNaN(expiryDate)) throw new Error(`Invalid Expiry Date: ${row["Expiry Date"]}`);

        // ✅ Construct User object
        validUsers.push({
          name: row.Name.trim(),
          password: hashed,
          centre_id,
          location: {
            state,
            district,
            place: row.Place || "",
            pin: row.Pin || "",
          },
          mobile: row.Mobile.trim(),
          email: row.Email?.trim() || "",
          secondary_mobile: row["Secondary Mobile"]?.trim(),
          source: row.Source || "",
          franchise_fee: row["Franchise Fee"] || "",
          remarks: row.Remarks || "",
          status: row.Status?.toLowerCase() || "new",
          expiry_date: expiryDate,
          bdo: bdo ? bdo._id : null,
          created_at: createdAt,
          packageName: row["Package"],
          address: row.Address || "",
          package_feature: row["Package Feature"] || "",
          location_link: loc,
          trainingScheduled,
          agreementSigned,
        });
      } catch (err) {
        failedRows.push({ ...row, Error: err.message });
      }
    }

    // ✅ Insert valid users (with robust error handling)
    let newUsers = [];
    if (validUsers.length > 0) {
      try {
        newUsers = await User.insertMany(validUsers, { ordered: false });
      } catch (bulkErr) {
        console.warn("Partial insert error:", bulkErr?.writeErrors?.length || 0, "errors");

        // ✅ Collect failed documents
        if (bulkErr?.writeErrors?.length) {
          bulkErr.writeErrors.forEach((e) => {
            const idx = e.index;
            failedRows.push({ ...validUsers[idx], Error: e.errmsg || e.message });
          });
        }

        // ✅ Recover successfully inserted users
        const failedMobiles = failedRows.map((f) => f.Mobile?.trim());
        const insertedMobiles = validUsers
          .map((u) => u.mobile)
          .filter((m) => !failedMobiles.includes(m));

        newUsers = await User.find({ mobile: { $in: insertedMobiles } });
      }

      // ✅ Finance records
      await Promise.all(
        newUsers.map(async (u) => {
          if (u.franchise_fee) {
            const financeRecord = new Finance({
              user: u._id,
              bdo: u.bdo ?? undefined,
              amount: u.franchise_fee,
              remarks: "New franchise",
            });
            await financeRecord.save();
          }
        })
      );
    }

    // ✅ Generate error CSV
    let errorCsv = null;
    if (failedRows.length > 0) {
      const parser = new Parser();
      errorCsv = parser.parse(failedRows);
    }

    res.status(200).json({
      success: true,
      message: "CSV processed",
      inserted: newUsers.length,
      failed: failedRows.length,
      errorCsv,
    });
  } catch (err) {
    console.error("Import CSV Error:", err);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message,
    });
  }
});

// router.get("/get/:id", verifyStaffAdmin, async (req, res) => {
//   try {
//     const user = await User.findById(req.params.id).populate("bdo", "name email mobile role").lean();
//     if (!user) return res.status(404).json({ success: false, message: "User not found" });

//     if(user.profile_pic && user.profile_pic.data){
//       user.profile_pic = `data:${user.profile_pic.contentType};base64,${user.profile_pic.data.toString('base64')}`;
//     }

//     res.json(user);
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });



router.put("/verification/:id", verifyAdmin, async (req, res) => {
  try {
    const id = req.params.id
    const user = await User.findById(id).select("-profile_pic")
    if (!user) {
      return res.status(500).json({ success: false, message: "User not found" });
    }
    const updateduser = await User.findByIdAndUpdate(
      id,
      { verification: !user.verification },
      { new: true }
    ).select("-profile_pic");
    res.status(201).json({ success: true, message: "Successfully updated", verification: updateduser.verification });
  }
  catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
})

router.put("/active-services/:id", verifyAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    const active_services = req.body;  // Expecting array of services

    if (!Array.isArray(active_services)) {
      return res.status(400).json({ success: false, message: "active_services should be an array" });
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { active_services },  // Overwrites the list
      { new: true }
    ).select("active_services");

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: "Active services updated successfully",
      active_services: updatedUser.active_services
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/active-services/:id", verifyUser, async (req, res) => {
  try {
    const id = req.params.id;

    const user = await User.findById(id).select("active_services");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      active_services: user.active_services
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put("/update-user/:id", verifyUser, cloudinaryUpload.single("profile_pic"), async (req, res) => {
  try {
    const id = req.params.id;
    let {
      name, location, mobile, email, source, expiry_date,
      franchise_fee, bdo, secondary_mobile, remarks,
      maxLogins, address, package_feature, location_link, proof, status, password, packageName, trainingScheduled,
      posterNumber, posterPlace
    } = req.body;

    // ✅ Parse location if sent as string
    if (typeof location === "string") {
      try {
        location = JSON.parse(location);
      } catch (e) {
        return res.status(400).json({
          success: false,
          message: "Invalid location format",
        });
      }
    }

    // ✅ Parse proof if sent as string
    if (typeof proof === "string") {
      try {
        proof = JSON.parse(proof);
      } catch (e) {
        return res.status(400).json({
          success: false,
          message: "Invalid proof format",
        });
      }
    }
    let hashedPassword;
    if (password) {
      hashedPassword = await hashPassword(password);
    }

    // ✅ Build update object dynamically
    const updateData = {
      name,
      location,
      mobile,
      email,
      source,
      expiry_date,
      franchise_fee,
      bdo: bdo || undefined,
      secondary_mobile,
      remarks,
      maxLogins,
      address,
      package_feature,
      proof,
      packageName,
      trainingScheduled,
      posterNumber: posterNumber !== undefined ? (typeof posterNumber === "string" ? posterNumber.trim() : posterNumber) : undefined,
      posterPlace: posterPlace !== undefined ? (typeof posterPlace === "string" ? posterPlace.trim() : posterPlace) : undefined
    };
    if (status) updateData.status = status
    if (password) updateData.password = hashedPassword
    if (location_link) {
      const loc = await extractLatLng(location_link);
      if (loc) {
        updateData.location_link = loc;
      }
    } else if (location_link === "") {
      updateData.location_link = null;
    }

    if (password) {
      await updateUserPassword(id, password);
    }

    // ✅ Fetch user first
    let user = await User.findById(req.params.id);
    if (!user) {
      const pendingUser = await SharedUser.findById(req.params.id);
      if (!pendingUser) {
        return res.status(404).json({ success: false, message: "User not found" });
      }

      // If status is active, move pending user to local active User collection
      if (status === "active" || updateData.status === "active") {
        const userData = { ...pendingUser.toObject(), ...updateData };
        delete userData._id;
        userData.status = "active";

        // Regenerate centre_id based on the local active database during approval
        if (userData.region === "india") {
          userData.centre_id = await generateCentreId(
            userData.location?.state,
            userData.location?.district,
            null,
            userData.packageName
          );
        } else {
          userData.centre_id = await generateGccCentreId(
            userData.address1,
            userData.address2,
            null,
            userData.packageName
          );
        }

        // Add profile_pic if uploaded to Cloudinary
        if (req.file) {
          userData.cloudinaryProfileUrl = req.file.path;
          userData.cloudinaryProfilePublicId = req.file.filename;
          userData.profile_pic = undefined;
        }

        const newUser = new User(userData);
        await newUser.save();

        if (franchise_fee) {
          const financeRecord = new Finance({
            user: newUser._id,
            bdo: bdo ?? undefined,
            amount: franchise_fee,
            remarks: "Renewal"
          });
          await financeRecord.save();
        }

        // Delete from pending list
        await SharedUser.findByIdAndDelete(req.params.id);

        return res.status(200).json({
          success: true,
          message: "User approved and updated successfully",
          data: newUser
        });
      } else {
        // Just update the pending user in SharedUser
        Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

        if (req.file) {
          if (pendingUser.cloudinaryProfilePublicId) {
            await cloudinary.uploader.destroy(pendingUser.cloudinaryProfilePublicId);
          }
          updateData.cloudinaryProfileUrl = req.file.path;
          updateData.cloudinaryProfilePublicId = req.file.filename;
          updateData.profile_pic = undefined;
        }

        const updatedPendingUser = await SharedUser.findByIdAndUpdate(
          id,
          { $set: updateData },
          { new: true }
        );

        return res.status(200).json({
          success: true,
          message: "Pending user updated successfully",
          data: updatedPendingUser
        });
      }
    }

    if (!user.centre_id && user.role === "user" && (user.packageName || packageName)) {
      const centre_id = await generateCentreId(
        (req.body.location?.state) ?? user.location.state,
        (req.body.location?.district) ?? user.location.district,
        null,
        packageName ?? user.packageName
      );

      updateData.centre_id = centre_id;
    }

    if (!user.franchise_fee && franchise_fee) {
      const financeRecord = new Finance({ user: user._id, bdo: bdo ?? user.bdo ?? undefined, amount: franchise_fee, remarks: "Renewal" });
      await financeRecord.save();
    }

    // Remove undefined fields (only update what is provided)
    Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

    // ✅ Add profile_pic if uploaded to Cloudinary
    if (req.file) {
      // Delete old Cloudinary image if exists
      if (user.cloudinaryProfilePublicId) {
        await cloudinary.uploader.destroy(user.cloudinaryProfilePublicId);
      }
      updateData.cloudinaryProfileUrl = req.file.path;
      updateData.cloudinaryProfilePublicId = req.file.filename;
      // Clear old buffer-based profile_pic
      updateData.profile_pic = undefined;
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: updatedUser
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message || "Server error",
    });
  }
});

router.get("/profile-export/:id", verifyStaffAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    let user = await User.findById(id).populate("bdo", "name");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const createdAtFormatted = user.created_at.toLocaleDateString('en-GB');
    const expiryDateFormatted = user.expiry_date
      ? user.expiry_date.toLocaleDateString('en-GB')
      : "N/A";

    const today = new Date();
    const expiryDate = user.expiry_date ? new Date(user.expiry_date) : null;

    let daysRemaining = "N/A";
    if (expiryDate) {
      const diffTime = expiryDate - today;
      daysRemaining = diffTime >= 0
        ? Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + " days"
        : "Expired";
    }

    const training = await Training.findOne({ user: user._id }).populate("trainer", "name")
    let tto = "Not Assigned"
    if (training) tto = training.trainer?.name

    const activeServicerows = user.active_services
      .map((obj) => {
        return `
              <span class="with-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                        class="lucide lucide-circle-check-big">
                        <path d="M21.801 10A10 10 0 1 1 17 3.335" />
                            <path d="m9 11 3 3L22 4" />
                  </svg>
                  <p>${obj.service_name}</p>
              </span>`;
      })
      .join("");


    // Load HTML Template & CSS
    const htmlTemplate = fs.readFileSync(
      path.join(process.cwd(), "templates", "UserProfile.html"),
      "utf-8"
    );
    const cssFile = path.join(process.cwd(), "templates", "UserProfile.css");

    const fullAddressLine2 = [
      user.address && user.address !== "N/A" ? user.address : "",
      user.location.district && user.location.district !== "N/A" ? user.location.district : "",
      user.location.state && user.location.state !== "N/A" ? user.location.state : ""
    ].filter(Boolean).join(", ") + (user.location.pin ? ` - ${user.location.pin}` : "");

    let html = htmlTemplate
      .replace("{{propic}}", user.cloudinaryProfileUrl
        ? `<img src="${user.cloudinaryProfileUrl}" alt="Profile Pic"/>`
        : user.profile_pic?.data
          ? `<img src="data:${user.profile_pic.contentType};base64,${user.profile_pic.data.toString('base64')}" alt="Profile Pic"/>`
          : `<img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRD41FVYIkCGUt1NV9V6FZ1vZx3NdcCK0QQPA&s" alt="Profile Pic"/>`)
      .replace("{{name}}", user.name || "N/A")
      .replace("{{address_line1}}", user.location.place || user.address || "N/A")
      .replace("{{address_line2}}", fullAddressLine2 || "N/A")
      .replace("{{email}}", user.email || "N/A")
      .replace("{{mobile}}", user.mobile || "N/A")
      .replace("{{bdo}}", user.bdo?.name || "NONE")
      .replace("{{centreid}}", user.centre_id || "N/A")
      .replace("{{status}}", user.status || "N/A")
      .replace("{{createdat}}", createdAtFormatted)
      .replace("{{expiry}}", expiryDateFormatted)
      .replace("{{package_feature}}", user.package_feature || "N/A")
      .replace("{{daysRemaining}}", daysRemaining)
      .replace("{{tto}}", tto)
      .replace("{{lat}}", user.location_link?.lat || "9.9663")
      .replace("{{lng}}", user.location_link?.lng || "76.3145")
      .replace("{{map_query}}", encodeURIComponent(user.location.place || user.location.district || "Kerala"))
      .replace("{{activeServicerows}}", activeServicerows)

    const browser = await puppeteer.launch();
    const page = await browser.newPage();


    await page.setContent(html, { waitUntil: "networkidle0" });
    await page.addStyleTag({ path: cssFile });

    // Wait a bit for map to load tiles
    await new Promise(resolve => setTimeout(resolve, 2000));

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
    });

    await browser.close();

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename=user-profile-${user._id}.pdf`,
    });

    res.send(pdfBuffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Error generating PDF" });
  }
});

router.get("/getAllLocation", verifyAdmin, async (req, res) => {
  try {
    const locations = await User.find({
      location_link: { $exists: true, $ne: null }, status: "active", role: "user"
    }).select("_id name mobile location location_link centre_id");

    return res.status(200).json({ success: true, message: "location fethed", locations });

  }
  catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
})
// ✅ Resolve Location Link API (for immediate frontend feedback)
router.post("/resolve-location", verifyUser, async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ success: false, message: "URL is required" });

    const coordinates = await extractLatLng(url);
    if (!coordinates) {
      return res.status(400).json({
        success: false,
        message: "Could not extract coordinates from this link. Try a different link or manual entry."
      });
    }

    res.status(200).json({ success: true, coordinates });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ✅ New Optimized Map API (includes Photos & All Statuses)
router.get("/get-map-data", verifyStaffAdmin, async (req, res) => {
  try {
    const locations = await User.find({
      location_link: { $exists: true, $ne: null },
      role: "user"
    })
      .select("_id name mobile location location_link centre_id cloudinaryProfileUrl status");

    return res.status(200).json({
      success: true,
      message: "Advanced map data fetched",
      locations
    });
  }
  catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ✅ Helper to safely parse DD/MM/YYYY or D/M/YYYY
function parseCsvDate(s) {
  if (!s) return null;
  const str = String(s).trim();
  const parts = str.split(/[\/.\-]/).map(p => p.trim());
  if (parts.length === 3) {
    let [d, m, y] = parts;
    if (y.length === 2) y = "20" + y;
    const dd = parseInt(d, 10);
    const mm = parseInt(m, 10);
    const yy = parseInt(y, 10);
    if (!Number.isFinite(dd) || !Number.isFinite(mm) || !Number.isFinite(yy))
      return new Date(str);
    return new Date(yy, mm - 1, dd); // month 0-based
  }
  return new Date(str);
}
router.get("/centreid", async (req, res) => {
  try {
    const center = await generateCentreId("Kerala", "Kannur", null, "digimitram")
    res.status(400).json({ success: true, center })
  }
  catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
})



export default router;
