import mongoose from "mongoose";
import { sharedConnection } from "../config/sharedDb.js";

const trainingSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    trainer:{ type: mongoose.Schema.Types.ObjectId, ref: "User" },
    status: { type: String, enum: ['pending','completed'], default: 'pending' },
    feedback:String,
    rate:Number,

    // Denormalized Customer Fields for Unified Staff Portal
    portal: { type: String, enum: ['makkalsevaimaiyam', 'emitram', 'digigramam', 'digimitram'] },
    customerName: String,
    customerMobile: String,
    customerEmail: String,
    customerCentre: String,
    customerLocation: mongoose.Schema.Types.Mixed,
    customerPlace: String,
    customerDistrict: String,
    customerState: String,
    customerProfilePic: String
}, { timestamps: true });

const Training = sharedConnection.models.Training || sharedConnection.model("Training", trainingSchema);
export default Training;
