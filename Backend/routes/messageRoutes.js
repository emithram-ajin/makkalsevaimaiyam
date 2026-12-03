import express from "express";
import multer from "multer";
import { Message } from "../models/message.js";
import { Notification } from "../models/notification.js";
import User from "../models/user.js";
import { verifyUser } from "../middlewares/userAuth.js";
import verifyAdmin from "../middlewares/adminAuth.js";

const router = express.Router();

// Multer setup
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post("/send-message", verifyAdmin, upload.single("image"), async (req, res) => {
  try {
    let { title, message, notifitcationtype, category } = req.body;

    if (!title || !message) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    if (typeof category === "string") {
      category = category.toLowerCase().trim().replace(/\s+/g, " ");
    }

    // Category filter
    let filter = {};
    switch (category) {
      case "pending renewal":
        filter.status = "inactive";
        break;
      case "active users":
        filter.status = "active";
        break;
      case "disabled users":
        filter.status = "disabled";
        break;
      case "all users":
        filter.status = { $in: ["active", "inactive", "disabled"] };
        break;
      default:
        filter.status = { $in: ["active", "inactive", "disabled"] };
    }

    // Get all users
    const users = await User.find(filter).select("_id");

    if (!users.length) {
      return res.status(404).json({ success: false, message: "No users match this category" });
    }

    // Create message
    const newMessage = new Message({
      title,
      message,
      notifitcationtype,
      image: req.file ? { data: req.file.buffer, contentType: req.file.mimetype } : null,
      createdAt: new Date(),
    });
    await newMessage.save();

    // Prepare bulk operations
    const ops = users.map((user) => ({
      updateOne: {
        filter: { userId: user._id },
        update: {
          $push: { messages: { message: newMessage._id, isRead: false } }
        },
        upsert: true,
      }
    }));

    // Execute bulk write
    await Notification.bulkWrite(ops);

    res.status(200).json({
      success: true,
      message: "Message sent successfully!",
      notifiedUsers: users.length,
    });

  } catch (error) {
    console.error("Send message error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


// Send message individually by userId
router.post("/send-message/:id", verifyAdmin, upload.single("image"), async (req, res) => {
  try {
    const { id } = req.params;
    const { message, title, notifitcationtype } = req.body;

    if (!message || !title) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    // Check if user exists
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Create message object
    const newMessage = new Message({
      title,
      message,
      notifitcationtype,
      image: req.file
        ? { data: req.file.buffer, contentType: req.file.mimetype }
        : null,
      createdAt: new Date(),
    });
    await newMessage.save();


    // Push message to this specific user's Notification
    await Notification.updateOne(
      { userId: user._id },
      { $push: { messages: { message: newMessage._id, isRead: false } } },
      { upsert: true }
    );

    res.status(200).json({
      success: true,
      message: "Message sent successfully to user",
      data: { userId: user._id, message, title, notifitcationtype },
    });
  } catch (error) {
    console.error("Send individual message error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


router.get("/notifications/:userId", verifyUser, async (req, res) => {
  try {
    const { userId } = req.params;
    if (req.user.role === "user" && req.user._id.toString() !== userId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    // Populate messages array with actual Message documents
    const notification = await Notification.findOne({ userId }).populate({
      path: "messages.message", // populate the 'message' field inside messages array
      model: "Message",
    });

    if (!notification) {
      return res.status(200).json({ success: false, message: "No notifications found" });
    }

    // Convert image Buffer to Base64 if present
    const messagesWithBase64 = notification.messages.map((msg) => {
      if (msg.message?.image?.data) {
        const imageBuffer = msg.message.image.data.data || msg.message.image.data;
        const base64Image = `data:${msg.message.image.contentType};base64,${Buffer.from(imageBuffer).toString("base64")}`;
        return {
          ...msg._doc,
          message: {
            ...msg.message._doc,
            image: base64Image,
          },
        };
      }
      return msg;
    });
    res.json({ success: true, messages: messagesWithBase64 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


router.patch('/notifications/:userId/mark-all-read', verifyUser, async (req, res) => {
  try {
    const { userId } = req.params;
    if (req.user.role === "user" && req.user._id.toString() !== userId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    // Find user's notification document
    const notification = await Notification.findOne({ userId });

    // If there's no document or no messages, treat as idempotent success
    if (!notification || !Array.isArray(notification.messages) || notification.messages.length === 0) {
      return res.json({ success: true, message: "No notifications to update" });
    }

    // If all messages already read, return success (idempotent)
    const hasUnread = notification.messages.some((m) => !m.isRead);
    if (!hasUnread) {
      return res.json({ success: true, message: "All notifications already read" });
    }

    // Mark all as read
    const result = await Notification.updateOne(
      { userId },
      { $set: { "messages.$[].isRead": true } }
    );

    res.json({ success: true, message: "All notifications marked as read", result });
  } catch (err) {
    console.error(" Mark all read error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.patch('/notifications/:userId/mark-read/:messageId', verifyUser, async (req, res) => {
  try {
    const { userId, messageId } = req.params;
    if (req.user.role === "user" && req.user._id.toString() !== userId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }
    // Try to find the notification entry by either the referenced Message id
    // or the notifications subdocument id. This makes the endpoint tolerant
    // to frontend sending either `msg.message._id` or the subdocument `msg._id`.
    const notification = await Notification.findOne({
      userId,
      $or: [ { "messages.message": messageId }, { "messages._id": messageId } ]
    });

    if (!notification) {
      return res.status(404).json({ success: false, message: "Notification not found" });
    }

    // Locate the particular message subdocument
    const msgDoc = notification.messages.find((m) => {
      const mMessageId = m.message ? m.message.toString() : null;
      const mSubId = m._id ? m._id.toString() : null;
      return mMessageId === messageId || mSubId === messageId;
    });

    if (!msgDoc) {
      return res.status(404).json({ success: false, message: "Notification message not found" });
    }

    if (msgDoc.isRead) {
      return res.json({ success: true, message: "Notification already read" });
    }

    // Update the specific subdocument to mark as read
    const result = await Notification.updateOne(
      { userId, "messages._id": msgDoc._id },
      { $set: { "messages.$.isRead": true } }
    );

    if (result.modifiedCount === 0) {
      return res.status(500).json({ success: false, message: "Failed to mark notification as read" });
    }

    res.json({ success: true, message: "Notification marked as read" });
  } catch (err) {
    console.error(" Mark single read error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});


// Clear all notifications (just empty the messages array for a user)
router.delete('/notifications/:userId/clear-all', verifyUser, async (req, res) => {
  try {
    const { userId } = req.params;
    if (req.user.role === "user" && req.user._id.toString() !== userId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    const result = await Notification.updateOne(
      { userId },
      { $set: { messages: [] } }
    );

    if (result.modifiedCount === 0) {
      return res.status(404).json({ success: false, message: "No notifications found" });
    }

    res.json({
      success: true,
      message: "All notifications cleared successfully",
    });
  } catch (err) {
    console.error("Clear all notifications error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.get('/count/:userId', verifyUser, async (req, res) => {
  try {
    const { userId } = req.params;
    if (req.user.role === "user" && req.user._id.toString() !== userId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    const notification = await Notification.findOne({ userId });

    if (!notification) {
      return res.json({ success: true, count: 0 });
    }

    const unreadcount = notification.messages.filter(msg => !msg.isRead).length;
    res.json({ success: true, count: unreadcount })

  }
  catch (error) {
    console.error("Count notifications error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }

});


// Get all messages (Admin)
router.get("/all-messages", verifyAdmin, async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 });

    if (!messages.length) {
      return res.status(200).json({ success: true, messages: [] });
    }

    // Convert MongoDB image buffer → Base64
    const formatted = messages.map(msg => {
      if (msg.image?.data) {
        const base64Image = `data:${msg.image.contentType};base64,${Buffer.from(
          msg.image.data
        ).toString("base64")}`;

        return {
          ...msg._doc,
          image: base64Image,
        };
      }

      return msg;
    });

    res.status(200).json({
      success: true,
      count: formatted.length,
      messages: formatted
    });

  } catch (error) {
    console.error("Get all messages error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// DELETE message
router.delete("/delete-message/:id", verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Message.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Message not found" });
    }

    // Remove from all notifications
    await Notification.updateMany(
      {},
      { $pull: { messages: { message: id } } }
    );

    res.json({ success: true, message: "Message deleted successfully" });

  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// EDIT message
router.patch("/edit-message/:id", verifyAdmin, upload.single("image"), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, message, notifitcationtype } = req.body;

    const updateData = {
      title,
      message,
      notifitcationtype,
      updatedAt: new Date(),
    };

    if (req.file) {
      updateData.image = {
        data: req.file.buffer,
        contentType: req.file.mimetype,
      };
    }

    const updated = await Message.findByIdAndUpdate(id, updateData, { new: true });

    if (!updated) {
      return res.status(404).json({ success: false, message: "Message not found" });
    }

    res.json({ success: true, message: "Message updated", data: updated });

  } catch (err) {
    console.error("Edit error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});



export default router;

