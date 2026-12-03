import express from "express";
import multer from "multer";
import Certificate from "../models/certificate.js";
import User from "../models/user.js";
import PDFDocument from "pdfkit";
import { verifyUser } from "../middlewares/userAuth.js";
import verifyAdmin from "../middlewares/adminAuth.js";
import axios from "axios";

const storage = multer.memoryStorage();
const upload = multer({ storage });

const certificateRouter = express.Router();

/* POST - Upload Certificate Template (with fields)*/

certificateRouter.post(
  "/certificate",
  verifyAdmin,
  upload.fields([
    { name: "certificateImage", maxCount: 1 },
    { name: "stampImage", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const newCertificate = new Certificate({
        certificateImage: {
          data: req.files["certificateImage"][0].buffer,
          contentType: req.files["certificateImage"][0].mimetype,
        },
        stampImage: {
          data: req.files["stampImage"][0].buffer,
          contentType: req.files["stampImage"][0].mimetype,
        },
      });

      await newCertificate.save();
      res
        .status(200)
        .json({ success: true, message: "Certificate added successfully" });
    } catch (error) {
      console.error(error);
      res
        .status(500)
        .json({ success: false, message: "Certificate add failed" });
    }
  }
);

certificateRouter.put(
  "/certificate",
  verifyAdmin,
  upload.fields([
    { name: "certificateImage", maxCount: 1 },
    { name: "stampImage", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const cert = await Certificate.findOne().sort({ createdAt: -1 });

      if (!cert) {
        return res.status(404).json({
          success: false,
          message: "No certificate template found",
        });
      }

      // Update certificate image if uploaded
      if (req.files["certificateImage"]) {
        cert.certificateImage = {
          data: req.files["certificateImage"][0].buffer,
          contentType: req.files["certificateImage"][0].mimetype,
        };
      }

      // Update stamp image if uploaded
      if (req.files["stampImage"]) {
        cert.stampImage = {
          data: req.files["stampImage"][0].buffer,
          contentType: req.files["stampImage"][0].mimetype,
        };
      }

      await cert.save();

      res.status(200).json({
        success: true,
        message: "Certificate updated successfully",
      });

    } catch (error) {
      console.error("CERTIFICATE UPDATE ERROR:", error);

      res.status(500).json({
        success: false,
        message: "Failed to update certificate",
        error: error.message,
      });
    }
  }
);



certificateRouter.get("/certificate", verifyUser, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).send("User not found");

    const profilePicBuffer = user.profile_pic?.data;
    const profilePicUrl = user.cloudinaryProfileUrl || (typeof user.profile_pic === 'string' ? user.profile_pic : null);

    if (!profilePicBuffer && !profilePicUrl) {
      return res.status(400).json({
        success: false,
        message: "Please upload your photo to download certificate",
      });
    }

    let imageBufferToUse;
    if (profilePicBuffer) {
      imageBufferToUse = Buffer.from(profilePicBuffer);
    } else {
      try {
        const response = await axios.get(profilePicUrl, { responseType: "arraybuffer" });
        imageBufferToUse = Buffer.from(response.data);
      } catch (err) {
        console.error("Error fetching profile pic from URL:", err);
        return res.status(500).json({ success: false, message: "Could not load profile photo" });
      }
    }

    // Fetch latest certificate template
    const certTemplate = await Certificate.findOne().sort({ createdAt: -1 });
    if (!certTemplate)
      return res.status(404).send("No certificate template found");

    const doc = new PDFDocument({ size: "A4", layout: "landscape" });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `inline; filename=${user.name}_certificate.pdf`
    );

    doc.pipe(res);

    // === Background image ===
    if (certTemplate.certificateImage?.data) {
      doc.image(Buffer.from(certTemplate.certificateImage.data), 0, 0, {
        width: 842,
        height: 595,
      });
    }

    // Function to format date as DD-MM-YYYY
    const formatDate = (date) => {
      if (!date) return "";
      const d = new Date(date);
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${day}-${month}-${year}`;
    };

    const expiryDate = formatDate(user.expiry_date);
    const createdDate = formatDate(user.created_at);

    // === Dynamic text fields ===
    doc.fontSize(14).fillColor("red").text(`${user.centre_id || ""}`, 140, 66);

    doc.fontSize(16).fillColor("red").text(user.name?.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase()), 322, 222);
    doc.fontSize(16).fillColor("red").text(
        `${user.location.place || ""}, ${user.location.district || ""}, ${user.location.state || ""
        }`,
        165,
        242,
        { width: 300 }
      );

    // Created date


    if (imageBufferToUse) {
      doc.image(imageBufferToUse, 630, 370, {
        width: 140,
        height: 140, // Center vertically within the box
      });
    }

    if (certTemplate.stampImage?.data) {
      doc.image(Buffer.from(certTemplate.stampImage.data), 585, 420, {
        width: 90,
      });
    }
    // Created date
    doc.fontSize(13).fillColor("red").text(createdDate, 208, 531, {
      lineBreak: false,
      continued: false
    });

    // Expiry date
    doc.fontSize(13).fillColor("red").text(expiryDate, 658, 531, {
      lineBreak: false,
      continued: false
    });


    doc.end();
  } catch (err) {
    console.error(err);
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: "Error generating certificate" });
    }
  }
});

export default certificateRouter;
