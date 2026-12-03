import express from "express";
import { Form, ContactForm,RegisterForm,ImageSchema,Service,VideoSchema} from "./schema.js";
import multer from 'multer';
import verifyAdmin from "./middlewares/adminAuth.js";

const router = express.Router();

const storage = multer.memoryStorage(); 

const upload = multer({ storage });

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}


router.post('/submit-form',async(req,res)=>{
  try {
    const {name,email,phone,district} = req.body;
    const newForm = new Form({name,email,phone,district});
    await newForm.save()

    res.status(200).json({message:'Form data saved successfully'})
  } catch (error) {
    console.error('Form submission error:',error)
    res.status(500).json({message:'server error'})
  }
})

router.post('/contact-form',async(req,res)=>{
  try {
    const {name,phone,message} = req.body;
    const newcontactForm = new ContactForm({name,phone,message});
    await newcontactForm.save()

    res.status(200).json({message:'ContactForm data saved successfully'})
  } catch (error) {
    console.error('ContactForm submission error:',error)
    res.status(500).json({message:'server error'})
  }
})

router.post('/register-form',async(req,res)=>{
  try {
    const {name,place,localbody,district,mobile,email,center,heardfrom} = req.body
    const newregisterForm = new RegisterForm({name,place,localbody,district,mobile,email,center,heardfrom})
    await newregisterForm.save()
    res.status(200).json({message:'RegisterForm data saved successfully'})

  } catch (error) {
        console.error('RegisterForm submission error:',error)
    res.status(500).json({message:'server error'})
  }
})

router.post('/uploads', verifyAdmin, upload.single('image'), async (req, res) => {
  try {
    const { page, position, title, description } = req.body;

    if (!page || !position || !req.file) {
      return res.status(400).json({ error: 'Page, position, and image are required' });
    }

    const newImage = new ImageSchema({
      page,
      position,
      title,
      description,
      image: {
        data: req.file.buffer,
        contentType: req.file.mimetype,
      }
    });

    await newImage.save();
    res.status(201).json({ message: 'Image uploaded successfully' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to upload image' });
  }
});



router.get('/uploads', async (req, res) => {
  try {
    const { page, position, title } = req.query;

    const query = {};
    if (page) query.page = page;
    if (position) query.position = position;
    if (title) query.title = { $regex: escapeRegex(title), $options: 'i' }; 

    const images = await ImageSchema.find(query).select('-image.data');

    const formattedImages = images.map(img => ({
      _id: img._id,
      page: img.page,
      position: img.position,
      title: img.title,
      description: img.description,
      image: `${req.protocol}://${req.get('host')}/api/uploads/image/${img._id}`
    }));

    res.status(200).json(formattedImages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch filtered images' });
  }
});

// Serve individual image
router.get('/uploads/image/:id', async (req, res) => {
  try {
    const image = await ImageSchema.findById(req.params.id).select('image');
    if (!image || !image.image?.data) {
      return res.status(404).send('Image not found');
    }

    res.set('Content-Type', image.image.contentType);
    res.set('Cache-Control', 'public, max-age=86400');
    res.send(image.image.data);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error fetching image');
  }
});



router.post("/services", verifyAdmin, upload.single("image"), async (req, res) => {
  try {
    const { name, title } = req.body;
    let subServices = req.body.subservices;

    // Ensure subservices is an array
    if (typeof subServices === "string") {
      subServices = [subServices];
    }

    // Store image as buffer instead of base64
    let imageData = null;
    if (req.file) {
      imageData = {
        data: req.file.buffer,
        contentType: req.file.mimetype
      };
    }

    // Check if category exists
    let existingCategory = await Service.findOne({ name });

    if (existingCategory) {
      existingCategory.services.push({
        title,
        image: imageData,
        subServices: subServices.map((s) => ({ name: s }))
      });
      await existingCategory.save();
      return res.status(200).json({ message: "Service added to existing category", data: existingCategory });
    } else {
      const newCategory = new Service({
        name,
        services: [
          {
            title,
            image: imageData,
            subServices: subServices.map((s) => ({ name: s }))
          }
        ]
      });
      await newCategory.save();
      return res.status(201).json({ message: "New category created", data: newCategory });
    }
  } catch (error) {
    console.error("Error adding/updating service:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET: Fetch all categories
router.get("/services", async (req, res) => {
  try {
    const categories = await Service.find().select('-services.image.data');
    
    // Transform categories with image URLs
    const transformedCategories = categories.map(category => ({
      _id: category._id,
      name: category.name,
      services: category.services.map(service => ({
        _id: service._id,
        title: service.title,
        image: service.image?.contentType ? `${req.protocol}://${req.get('host')}/api/services/image/${category._id}/${service._id}` : null,
        subServices: service.subServices
      }))
    }));
    
    res.json(transformedCategories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve individual service image
router.get('/services/image/:categoryId/:serviceId', async (req, res) => {
  try {
    const { categoryId, serviceId } = req.params;
    const category = await Service.findById(categoryId);
    
    if (!category) {
      return res.status(404).send('Category not found');
    }
    
    const service = category.services.id(serviceId);
    if (!service?.image?.data) {
      return res.status(404).send('Image not found');
    }

    res.set('Content-Type', service.image.contentType);
    res.set('Cache-Control', 'public, max-age=86400');
    res.send(service.image.data);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error fetching image');
  }
});


router.post("/videos", verifyAdmin, upload.single("video"),  async (req, res) => {

  try {
    if (!req.file) {
      return res.status(400).json({ message: "No video uploaded" });
    }

    const newVideo = new VideoSchema({
      page: req.body.page,
      title: req.body.title || "",
      video: {
        data: req.file.buffer,
        contentType: req.file.mimetype
      }
    });

    await newVideo.save();
    res.json({ message: "Video uploaded successfully", video: newVideo });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/videos", async (req, res) => {
  try {
    const { page } = req.query; // Get ?page=Why-mithram from URL

    const query = page ? { page } : {};
    const videos = await VideoSchema.find(query);

    // Convert binary data to Base64 so it can be sent to frontend
    const formattedVideos = videos.map(v => ({
      _id: v._id,
      page: v.page,
      title: v.title,
      video: {
        contentType: v.video.contentType,
        data: v.video.data.toString("base64")
      }
    }));

    res.json(formattedVideos);
  } catch (err) {
    console.error("Error fetching videos:", err);
    res.status(500).json({ message: "Server error" });
  }
});


// Delete image
router.delete('/uploads/:id', verifyAdmin, async (req, res) => {
  try {
    const deletedImage = await ImageSchema.findByIdAndDelete(req.params.id);
    
    if (!deletedImage) {
      return res.status(404).json({ success: false, message: 'Image not found' });
    }

    res.status(200).json({ success: true, message: 'Image deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error deleting image' });
  }
});

export default router;


