import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import router from "./route.js";
import authRouter from "./routes/authRoutes.js"
import uploadrouter from "./routes/uploadRoute.js";
import paymentsRouter from "./routes/paymentsRoutes.js";
import galleryRouter from "./routes/galleryRoutes.js";
import aboutbannerRouter from "./routes/aboutbannerRoutes.js";
import certificateRouter from "./routes/ceritificateRoutes.js";
import userRouter from "./routes/userRoutes.js"
import morgan from "morgan";
import adminService from "./routes/adminserviceRoute.js"
import userService from "./routes/userService.js";
import categoryRouter from "./routes/categoryRoutes.js";
import messageRouter from "./routes/messageRoutes.js"
import NotificationBannerrouter from './routes/notificationbannerRoutes.js'
import StaffRouter from './routes/staffRoutes.js'
import dotenv from "dotenv";
import roleRouter from "./routes/rolesRoutes.js";
import designationRoutes from "./routes/designationRoutes.js";
import notification from "./routes/notificationRoutes.js"
import auth from "./routes/auth.js"
import "./services/expireUsers.js"
import posterRouter from "./routes/posterRoutes.js";
import favoriteRoutes from './routes/favorites.js'
import trainingRoutes from "./routes/trainingRoutes.js";
import path from "path";
import AgreementRoutes from "./routes/agreementRoutes.js"
import scrollRoutes from "./routes/scrollRoutes.js"
import ToolsRouter from './routes/sidebarRoutes.js'
import posterCategoryRouter from './routes/posterCategoryRouter.js'
import ratechartRoutes from './routes/ratechartRoute.js'
import { securityHeaders, sanitizeInput, createRateLimiter, getAllowedOrigins, requireJwtSecret } from "./middlewares/security.js";
dotenv.config();

requireJwtSecret();
if (!process.env.MONGO_URI) {
  throw new Error("MONGO_URI environment variable is required");
}

const isProduction = process.env.NODE_ENV === "production";
const app = express();
const PORT = process.env.PORT || 5004;

app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(securityHeaders);
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(sanitizeInput);

const allowedOrigins = getAllowedOrigins();
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("CORS origin not allowed"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
}));

const authLoginLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 25, message: "Too many login attempts. Please try again later." });
const authSensitiveLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 10, message: "Too many verification attempts. Please try again later." });
const publicFormLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 30, message: "Too many submissions. Please try again later." });

app.use("/api/auth/login", authLoginLimiter);
app.use("/api/auth/admin-login", authLoginLimiter);
app.use("/api/auth/forgot-password", authSensitiveLimiter);
app.use("/api/auth/verify-otp", authSensitiveLimiter);
app.use("/api/auth/reset-password", authSensitiveLimiter);
app.use("/api/auth/superuser", authSensitiveLimiter);
app.use("/api/auth/register", publicFormLimiter);
app.use("/api/submit-form", publicFormLimiter);
app.use("/api/contact-form", publicFormLimiter);
app.use("/api/register-form", publicFormLimiter);

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use(morgan(isProduction ? "combined" : "dev"));
app.use("/api", router);
app.use("/api/auth", authRouter);
app.use("/api", adminService);
app.use("/api", userService);
app.use('/api', uploadrouter)
app.use('/api', paymentsRouter)
app.use('/api', galleryRouter)
app.use('/api', aboutbannerRouter)
app.use('/api', certificateRouter)
app.use("/api/user", userRouter);
app.use('/api/category', categoryRouter)
app.use("/api", roleRouter);
app.use('/api/notification', messageRouter)
app.use('/api', NotificationBannerrouter)
app.use('/api/staff', StaffRouter)
app.use("/api/designation", designationRoutes);
app.use("/api/notifications", notification);
app.use('/api', posterRouter)
app.use("/api/auth", auth);
app.use("/api/training", trainingRoutes);
app.use("/api/agreement", AgreementRoutes);
app.use("/api/scroll", scrollRoutes);
app.use('/api/favorites', favoriteRoutes)
app.use('/api', ToolsRouter)
app.use('/api', posterCategoryRouter)
app.use('/api/ratechart', ratechartRoutes);


app.get("/", (req, res) => {
  res.send("API Working");
});

app.use("/api", (req, res) => {
  res.status(404).json({ success: false, message: "API route not found" });
});

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.message);
  if (err.message === "CORS origin not allowed") {
    return res.status(403).json({ success: false, message: "Origin not allowed" });
  }
  const status = err.status || 500;
  return res.status(status).json({
    success: false,
    message: isProduction && status >= 500 ? "Internal server error" : (err.message || "Internal server error"),
  });
});


const connectDb = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
  }
};

app.listen(PORT, async () => {
  await connectDb();
  console.log(`Server is running at http://localhost:${PORT}`);
});
