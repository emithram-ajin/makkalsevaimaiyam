import express from "express";
import { PosterSchema } from "../models/poster.js";
import sharp from "sharp";
import User from "../models/user.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import verifyAdmin from "../middlewares/adminAuth.js";
import { verifyUser } from "../middlewares/userAuth.js";
import { upload } from "../middlewares/upload.js";
import cloudinary from "../config/cloudinary.js";
import axios from "axios";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// go up one folder (..), then into uploads (prefer Makkal Sevai Maiyam logo if added, fallback to existing logo)
const customLogoPath = path.join(__dirname, "../uploads", "Makkal Sevai Maiyam Logo.svg");
const legacyLogoPath = path.join(__dirname, "../uploads", "Digimithram Logo.svg");
const logoPath = fs.existsSync(customLogoPath) ? customLogoPath : legacyLogoPath;

const logoBase64 = fs.readFileSync(logoPath).toString("base64");

// stamp path
const stampPath = logoPath;

// read and convert to buffer
const stampBuffer = fs.readFileSync(stampPath);

const posterRouter = express.Router();


/**
 * 🔧 Helper: wrap text into lines (for SVG <tspan>)
 */
function wrapText(text, maxChars = 25) {
  if (!text) return [];
  const lines = [];

  const words = text.split(/\s+/);

  let currentLine = "";


  for (let word of words) {
    while (word.length > 0) {
      const spaceLeft = maxChars - currentLine.length - (currentLine ? 1 : 0);

      if (word.length <= spaceLeft) {
        currentLine = currentLine ? currentLine + " " + word : word;
        break; // Word is completely added
      } else {
        if (currentLine !== "") {
          lines.push(currentLine);
          currentLine = "";
        } else {
          // Word itself is longer than maxChars
          let breakIndex = word.lastIndexOf(",", maxChars - 1);
          if (breakIndex !== -1) {
            currentLine = word.substring(0, breakIndex + 1);
            lines.push(currentLine);
            word = word.substring(breakIndex + 1);
            currentLine = "";
          } else {
            // Hard break
            currentLine = word.substring(0, maxChars);
            lines.push(currentLine);
            word = word.substring(maxChars);
            currentLine = "";
          }
        }
      }
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}


// Escape XML special chars to safely embed user text into SVG
function escapeXml(unsafe) {
  if (unsafe === undefined || unsafe === null) return "";
  return String(unsafe)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * 🔧 Helper function to generate final poster with text + footer
 */
async function generateFullPoster(
  buffer,
  text = "",
  fontSize = 48,
  x = 50,
  y = 60,
  userInfo = {}
) {
  const baseImage = sharp(buffer);
  const metadata = await baseImage.metadata();
  const stampResized = await sharp(stampBuffer, { density: 100 }) // high quality
    // Resize stamp to at most 400px wide but never larger than poster width
    .resize({ width: Math.min(400, metadata.width), fit: 'inside' })
    .toBuffer();

  const stampMeta = await sharp(stampResized).metadata();
  // Compute safe position so stamp doesn't extend outside the base image
  let stampLeft = 600;
  let stampTop = 420;
  if (stampLeft + stampMeta.width > metadata.width) {
    stampLeft = Math.max(0, metadata.width - stampMeta.width);
  }
  if (stampTop + stampMeta.height > metadata.height) {
    stampTop = Math.max(0, metadata.height - stampMeta.height);
  }

  // --- Text overlay (centre_id in poster body)
  const textSvg = `
  <svg width="${metadata.width}" height="${metadata.height}">
    <text
      x="690"   
      y="520"
      font-size="33"
      fill="black"
      opacity="0.2"
      font-family="Arial"
      font-weight="bold"
    >
      ${escapeXml(text)}
    </text>
  </svg>
`;


  // --- Wrap address into tspans
  let addressFontSize = 22;
  let addressLineHeight = 26;
  let maxAddressChars = 35;
  let wrappedAddress = wrapText(userInfo.address || "Unknown Address", maxAddressChars);

  if (wrappedAddress.length > 3) {
    addressFontSize = 18;
    addressLineHeight = 22;
    maxAddressChars = 45;
    wrappedAddress = wrapText(userInfo.address || "Unknown Address", maxAddressChars);
  }

  const addressTotalHeight = wrappedAddress.length * addressLineHeight;
  const addressStartY = 110 + (90 - addressTotalHeight) / 2 + addressFontSize * 0.8;

  let addressTspans = "";
  wrappedAddress.forEach((line, i) => {
    addressTspans += `<tspan x="${metadata.width - 430}" dy="${i === 0 ? 0 : addressLineHeight}">${line.trim()}</tspan>`;
  });

  const placeText = userInfo.place || "Unknown Place";
  let placeFontSize = 36;

  let placeLineHeight = 42;
  let maxPlaceChars = 20;

  if (placeText.length > 20) {
    placeFontSize = 26;
    placeLineHeight = 32;
    maxPlaceChars = 28;
  }

  let wrappedPlace = wrapText(placeText, maxPlaceChars);

  if (wrappedPlace.length > 3) {
    placeFontSize = 20;
    placeLineHeight = 26;
    maxPlaceChars = 38;
    wrappedPlace = wrapText(placeText, maxPlaceChars);
  }

  const placeTotalHeight = wrappedPlace.length * placeLineHeight;
  const placeY = (110 - placeTotalHeight) / 2 + placeFontSize * 0.8;

  let placeTspans = "";
  const placeX = metadata.width - 400; // Give more width space on the right

  wrappedPlace.forEach((line, i) => {
    placeTspans += `<tspan x="${placeX}" dy="${i === 0 ? 0 : placeLineHeight}">${line.trim()}</tspan>`;
  });


  // --- Footer (logo + © + user info)
  const footerHeight = 200;
  const footerSvg = `
  <svg width="${metadata.width}" height="${footerHeight}" xmlns="http://www.w3.org/2000/svg">

    <!-- Background -->
    <rect width="100%" height="100%" fill="white" />

    <!-- Top Row -->
    <image href="data:image/svg+xml;base64,${logoBase64}"
           x="45" y="10" height="90" width="90" />
    <text x="150" y="54" font-size="34" font-weight="bold" font-family="Arial" fill="#593004">
      Makkal Sevai Maiyam
    </text>
    <text x="150" y="84" font-size="18" font-weight="bold" font-family="Arial" fill="#8B5A19">
      Digital &amp; Citizen Service Center
    </text>

           <svg viewBox="0 0 10 100" xmlns="http://www.w3.org/2000/svg" style="width:20px; height:100px;" x="670" y="15">
  <line x1="5" y1="0" x2="5" y2="70" stroke="#593004" stroke-width="3" stroke-linecap="round" />
</svg>


  <text x="${metadata.width - 350}" y="70"
      font-size="36" font-weight="bold"
      font-family="Arial" fill="#593004"
      textLength="400" lengthAdjust="spacingAndGlyphs" >
  ${escapeXml(userInfo.place || "Unknown Place")}
</text>


    <!-- Divider line -->
    <line x1="0" y1="110" x2="${metadata.width}" y2="110" stroke="#FFC107" stroke-width="3" />

    <!-- Bottom Row Background -->
    <rect x="0" y="110" width="100%" height="90" fill="#593004" />

    <!-- Phone Section -->
    <circle cx="80" cy="155" r="25" fill="#FFC107" />
    <svg xmlns="http://www.w3.org/2000/svg" x="68" y="140" width="26" height="26" 
         viewBox="0 0 24 24" fill="none" stroke="#593004" stroke-width="2.5" 
         stroke-linecap="round" stroke-linejoin="round">
      <path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>
    </svg>
    <text x="120" y="150" font-size="18" font-family="Arial" fill="#FFC107" font-weight="bold">For More Info</text>
    <text x="120" y="177" font-size="30" font-family="Arial" font-weight="bold" fill="white" letter-spacing="2">
      ${escapeXml(userInfo.phone || "+91 00000 00000")}
    </text>

    <!-- Location Section -->
    <circle cx="${metadata.width - 470}" cy="155" r="25" fill="#FFC107" />
    <svg xmlns="http://www.w3.org/2000/svg" x="${597}" y="140" width="26" height="26" 
         viewBox="0 0 24 24" fill="none" stroke="#593004" stroke-width="2.5" 
         stroke-linecap="round" stroke-linejoin="round">
      <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/>
      <circle cx="12" cy="10" r="3"/>
    </svg>
    <text x="${metadata.width - 430}" y="${addressStartY}" font-size="${addressFontSize}" font-family="Arial" fill="white" font-weight="bold">
      ${addressTspans}
    </text>
  </svg>
`;

  return await sharp({
    create: {
      width: metadata.width,
      height: metadata.height + footerHeight,
      channels: 4,
      background: "white",
    },
  })
    .composite([
      { input: buffer, top: 0, left: 0 },
      { input: Buffer.from(textSvg), top: 0, left: 0 },
      { input: Buffer.from(footerSvg), top: metadata.height, left: 0 },
      {
        input: stampResized,
        top: stampTop,
        left: stampLeft,
        blend: "overlay",
        opacity: 0.3,
      },
    ])
    .png()
    .toBuffer();
}

// ---------------- Routes ----------------

// Upload poster
posterRouter.post("/posters", verifyAdmin, upload.single("posterImage"), async (req, res) => {
  try {
    const { title, priority, category } = req.body;

    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Poster image is required" });
    }

    const newPoster = new PosterSchema({
      title,
      priority,
      category,
      cloudinaryUrl: req.file.path, // Cloudinary URL
      cloudinaryPublicId: req.file.filename, // For deletion
    });

    await newPoster.save();

    res.status(200).json({
      success: true,
      message: "Poster uploaded successfully",
      data: newPoster,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error uploading poster",
      error: error.message,
    });
  }
});

// Get list of posters
posterRouter.get("/posters", verifyUser, async (req, res) => {
  try {
    const posters = await PosterSchema.find()
      .populate("category", "name")
      .sort({ createdAt: -1 })
      .lean();

    const postersData = posters.map((poster) => ({
      _id: poster._id,
      title: poster.title,
      priority: poster.priority,
      category: poster.category?.name || null,
      imageUrl: poster.cloudinaryUrl || `${req.protocol}://${req.get('host')}/api/poster/image/${poster._id}`,
      contentType: poster.file?.contentType,
      createdAt: poster.createdAt,
    }));

    res.status(200).json({ success: true, data: postersData });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching posters",
      error: error.message,
    });
  }
});

// Get single poster image (for list view)
posterRouter.get("/poster/image/:id", async (req, res) => {
  try {
    const poster = await PosterSchema.findById(req.params.id).select("file");
    if (!poster || !poster.file?.data) {
      return res.status(404).send("Poster not found");
    }

    res.set("Content-Type", poster.file.contentType);
    res.set("Cache-Control", "public, max-age=86400");
    res.send(poster.file.data);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching poster image");
  }
});



// View poster directly in browser
posterRouter.get("/poster/full/:id", async (req, res) => {
  try {
    const { userId, fontSize = 20, x = 855, y = 255 } = req.query;

    const poster = await PosterSchema.findById(req.params.id);
    if (!poster) {
      return res.status(404).send("Poster not found");
    }

    const user = await User.findById(userId);

    const capitalize = (str) => {
      if (!str) return "";
      return str.charAt(0).toUpperCase() + str.slice(1);
    };

    const rawPlaceFallback = user?.location?.place || user?.place || "";
    const effectivePlaceRaw = (user?.posterPlace && user.posterPlace.trim())
      ? user.posterPlace.trim()
      : rawPlaceFallback;

    const place = capitalize(effectivePlaceRaw);
    const district = capitalize(user?.location?.district);
    const state = capitalize(user?.location?.state);

    const text = place || "NO_place";

    const effectivePhone = (user?.posterNumber && user.posterNumber.trim())
      ? user.posterNumber.trim()
      : (user?.mobile || user?.phone || "N/A");

    let addressParts = [];
    if (place) addressParts.push(place);
    if (district) addressParts.push(district);
    if (state) addressParts.push(state);

    const userInfo = {
      address: addressParts.length > 0 ? addressParts.join(", ") : "Unknown Address",
      phone: effectivePhone,
      place: place || "Location Not Found",
    };

    // Fetch image from Cloudinary
    let imageBuffer;
    if (poster.cloudinaryUrl) {
      const response = await axios.get(poster.cloudinaryUrl, { responseType: 'arraybuffer' });
      imageBuffer = Buffer.from(response.data);
    } else if (poster.file?.data) {
      imageBuffer = poster.file.data;
    } else {
      return res.status(404).send("Poster image not found");
    }

    const finalImage = await generateFullPoster(
      imageBuffer,
      text,
      fontSize,
      x,
      y,
      userInfo
    );

    res.set("Content-Type", "image/png");
    res.send(finalImage);
  } catch (err) {
    console.error(err.stack || err);
    // In development return the error details to help debugging.
    if (process.env.NODE_ENV !== "production") {
      return res.status(500).json({
        success: false,
        message: "Error generating poster with text + footer",
        error: err.message,
        stack: err.stack,
      });
    }

    res.status(500).send("Error generating poster with text + footer");
  }
});

// Update poster
posterRouter.put("/posters/:id", verifyAdmin, upload.single("image"), async (req, res) => {
  try {
    const poster = await PosterSchema.findById(req.params.id);
    if (!poster) {
      return res.status(404).json({ success: false, message: "Poster not found" });
    }

    const updateData = { title: req.body.title };

    if (req.file) {
      // Delete old image from Cloudinary
      if (poster.cloudinaryPublicId) {
        await cloudinary.uploader.destroy(poster.cloudinaryPublicId);
      }
      // Add new Cloudinary URL
      updateData.cloudinaryUrl = req.file.path;
      updateData.cloudinaryPublicId = req.file.filename;
    }

    const updatedPoster = await PosterSchema.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: "Poster updated successfully",
      data: updatedPoster,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating poster",
      error: error.message,
    });
  }
});

// Delete poster
posterRouter.delete("/posters/:id", verifyAdmin, async (req, res) => {
  try {
    const poster = await PosterSchema.findById(req.params.id);

    if (!poster) {
      return res.status(404).json({ success: false, message: "Poster not found" });
    }

    // Delete from Cloudinary if exists
    if (poster.cloudinaryPublicId) {
      await cloudinary.uploader.destroy(poster.cloudinaryPublicId);
    }

    await PosterSchema.deleteOne({ _id: req.params.id });

    res.status(200).json({ success: true, message: "Poster deleted successfully" });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting poster",
      error: error.message,
    });
  }
});


export default posterRouter;
