import mongoose from 'mongoose';

const staffSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    designation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Designation',
        required: true
    },
    official_phone: String,
    joining_date: { type: Date, default: Date.now },
    salary: String,
    id_proof: {
        data: Buffer,
        contentType: String
    },
    cloudinaryIdProofUrl: String,
    cloudinaryIdProofPublicId: String,
    id_type: String,
    id_number: String,
    staffId: String,
    lastLogin: {
        type: Date,
        default: null
    },
})

export default mongoose.model('Staff', staffSchema);
