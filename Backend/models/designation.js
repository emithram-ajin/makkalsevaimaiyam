import mongoose from "mongoose";
import { sharedConnection } from "../config/sharedDb.js";

const designationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true, 
    trim: true
  },
  role: {
  type: String,
  enum: ["Trainer", "Staff"],
  required: true
}
}, { timestamps: true });

const Designation = sharedConnection.models.Designation || sharedConnection.model("Designation", designationSchema);
export default Designation;
