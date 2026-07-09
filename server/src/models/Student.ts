import { Schema, model, Document, Types } from 'mongoose';
import bcrypt from 'bcryptjs';
import { FACULTY_NAME } from '../config/constants';

export interface StudentDoc extends Document {
  _id: Types.ObjectId;
  fullName: string;
  email?: string;
  registrationNumber: string; // normalized, unique
  department: string;
  level?: string;
  faculty: string;
  phone?: string;

  // Account fields (populated only after a student self-registers)
  password?: string;
  isVerified: boolean; // email/identity verified (reserved for OTP flow)
  isEligible: boolean; // admin can toggle voter eligibility
  hasRegistered: boolean; // has an account been created?

  // Password reset
  resetTokenHash?: string;
  resetTokenExpires?: Date;

  importBatchId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

const studentSchema = new Schema<StudentDoc>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 160 },
    email: { type: String, trim: true, lowercase: true, sparse: true },
    registrationNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    department: { type: String, required: true, trim: true },
    level: { type: String, trim: true },
    faculty: { type: String, default: FACULTY_NAME },
    phone: { type: String, trim: true },

    password: { type: String, select: false },
    isVerified: { type: Boolean, default: false },
    isEligible: { type: Boolean, default: true },
    hasRegistered: { type: Boolean, default: false },

    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },

    importBatchId: { type: Schema.Types.ObjectId, ref: 'ImportHistory' },
  },
  { timestamps: true },
);

// Unique email only when present (accounts). Imported records may lack email.
studentSchema.index({ email: 1 }, { unique: true, sparse: true });

studentSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

studentSchema.methods.comparePassword = function compare(candidate: string) {
  if (!this.password) return Promise.resolve(false);
  return bcrypt.compare(candidate, this.password);
};

studentSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.resetTokenHash;
    delete ret.resetTokenExpires;
    return ret;
  },
});

export const Student = model<StudentDoc>('Student', studentSchema);
