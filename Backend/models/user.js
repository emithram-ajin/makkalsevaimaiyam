import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { type } from 'os';
import { sharedConnection } from '../config/sharedDb.js';

const userSchema = new mongoose.Schema({
  name: String,
  password: { type: String },
  centre_id: String,
  location: {
    state: { type: String },
    district: { type: String },
    place: { type: String },
    pin: { type: String }

  },
  mobile: { type: String, unique: true, trim: true, required: true },
  email: String,
  source: String,
  profile_pic: {
    data: Buffer,
    contentType: String
  },
  cloudinaryProfileUrl: String,
  cloudinaryProfilePublicId: String,
  created_at: { type: Date, default: Date.now },
  expiry_date: { type: Date },
  status: { type: String, enum: ['new', 'active', 'inactive'], default: 'new' },
  role: { type: String, enum: ['admin', 'user', 'staff'], default: 'user' },
  franchise_fee: String,
  bdo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  secondary_mobile: String,
  remarks: String,
  maxLogins: { type: Number, default: 2 },
  activeSessions: [
    {
      token: String,
      createdAt: { type: Date, default: Date.now },
    }
  ],
  agreementSigned: { type: Boolean, default: false },
  agreement: {
    fathersName: String,
    dob: String,
    permanentAddress: String,
    signature: {
      data: Buffer,
      contentType: String
    },
    signedAt: { type: Date, default: Date.now },
    otp: String,
    otpExpires: Date,
    otpVerified: { type: Boolean, default: false },
  },
  address: String,
  active_services: [
    {
      service_name: String,
      createdAt: { type: Date, default: Date.now },
    }
  ],
  package_feature: String,
  verification: { type: Boolean, default: false },
  location_link: {
    lat: String,
    lng: String
  },
  proof: {
    type: {
      type: String,
    },
    data: {
      type: String,
    }
  },
  favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: "servicelink" }],
  trainingScheduled: { type: Boolean, default: false },
  packageName: { type: String, enum: ['digimitram', 'digigramam'] },
  region: { type: String, enum: ['india', 'gcc'], default: "india" },
  address1: { type: String },
  address2: { type: String },

  posterNumber: {
    type: String,
    default: ""
  },
  posterPlace: {
    type: String,
    default: ""
  },

});

// ✅ Hash password before saving
userSchema.pre('save', async function (next) {

  if (!this.isModified('password')) return next();
  // If password is already a bcrypt hash (starts with $2a$, $2b$, or $2y$), do not hash again
  if (this.password && /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(this.password)) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});
userSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  }
});
userSchema.methods.comparePassword = function (plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};


const User = mongoose.models.User || mongoose.model('User', userSchema);
const SharedUser = sharedConnection.models.User || sharedConnection.model('User', userSchema);

export { SharedUser };
export default User;
