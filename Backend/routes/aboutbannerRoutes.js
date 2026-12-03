import express from 'express';
import { AboutbannerSchema } from '../models/aboutbanner.js';
import multer from 'multer';
import { verifyUser } from '../middlewares/userAuth.js';
import verifyAdmin from '../middlewares/adminAuth.js';

const storage = multer.memoryStorage();
const upload = multer({ storage });

const aboutbannerRouter = express.Router();

aboutbannerRouter.post('/aboutbanner', verifyAdmin, upload.single('image'), async (req, res) => {
  try {
    const { heading, subheading, sentence } = req.body;

    const newBanner = new AboutbannerSchema({
      heading,
      subheading,
      sentence,
      image: req.file
        ? {
            data: req.file.buffer,
            contentType: req.file.mimetype
          }
        : null
    });

    await newBanner.save();
    res.status(201).json({ success: true, message: "Banner saved" });
  } catch (error) {
    console.error("Error saving about banner:", error);
    res.status(500).json({ success: false, error: "Server error" });
  }
});


aboutbannerRouter.get("/aboutbanner", async (req, res) => {
  try {
    const banners = await AboutbannerSchema.find().select('heading subheading sentence image.contentType');

    const bannersWithUrls = banners.map(banner => ({
      _id: banner._id,
      heading: banner.heading,
      sentence: banner.sentence,
      subheading: banner.subheading,
      image: banner.image?.contentType ? `${req.protocol}://${req.get('host')}/api/aboutbanner/image/${banner._id}` : ""
    }));

    res.json(bannersWithUrls);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve individual banner image
aboutbannerRouter.get("/aboutbanner/image/:id", async (req, res) => {
  try {
    const banner = await AboutbannerSchema.findById(req.params.id).select('image');
    if (!banner || !banner.image?.data) {
      return res.status(404).send('Image not found');
    }

    res.set('Content-Type', banner.image.contentType);
    res.set('Cache-Control', 'public, max-age=86400');
    res.send(banner.image.data);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error fetching image');
  }
});

aboutbannerRouter.put("/aboutbanner/:id", verifyAdmin, upload.single("image"), async (req, res) => {
  try {
    const { heading, subheading, sentence } = req.body;
    const updateData = { heading, subheading, sentence };

    // If new image is uploaded
    if (req.file) {
      updateData.image = {
        data: req.file.buffer,
        contentType: req.file.mimetype
      };
    }

    const updatedBanner = await AboutbannerSchema.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).select('-image.data');

    if (!updatedBanner) {
      return res.status(404).json({ success: false, message: "Banner not found" });
    }

    res.json({
      _id: updatedBanner._id,
      heading: updatedBanner.heading,
      subheading: updatedBanner.subheading,
      sentence: updatedBanner.sentence,
      image: updatedBanner.image?.data ? `${req.protocol}://${req.get('host')}/api/aboutbanner/image/${updatedBanner._id}` : ""
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});




aboutbannerRouter.delete("/aboutbanner/:id", verifyAdmin, async (req, res) => {
  try {
    const deletedBanner = await AboutbannerSchema.findByIdAndDelete(req.params.id);
    
    if (!deletedBanner) {
      return res.status(404).json({ success: false, message: "Banner not found" });
    }

    res.status(200).json({ success: true, message: "Banner deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Error deleting banner" });
  }
});

export default aboutbannerRouter;
