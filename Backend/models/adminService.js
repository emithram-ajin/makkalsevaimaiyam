import mongoose from "mongoose"

const Serviceschema = new mongoose.Schema({
    name: { type: String },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'category',
        required: true
    },
    link: { type: String },
    priority: { type: Number },
    package: { type: String },
    icon: {
        data: Buffer,
        contentType: String,
    },
    region: {
    type: [String],   
    default: []
  },
  isGlobal: {
    type: Boolean,
    default: false    
  },
    createdAt: { type: Date, default: Date.now },

})
export const adminService = mongoose.model("servicelink", Serviceschema);
