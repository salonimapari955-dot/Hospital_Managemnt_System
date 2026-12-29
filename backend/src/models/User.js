import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ROLE_VALUES, ROLES, USER_STATUS_VALUES, USER_STATUS } from '../utils/roles.js';

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [120, 'Full name cannot exceed 120 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [254, 'Email cannot exceed 254 characters'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      maxlength: [72, 'Password cannot exceed 72 characters'],
      select: false,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
      maxlength: [20, 'Phone number cannot exceed 20 characters'],
    },
    role: {
      type: String,
      enum: {
        values: ROLE_VALUES,
        message: 'Invalid role',
      },
      default: ROLES.RECEPTIONIST,
      required: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      default: null,
    },
    profileImage: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Profile image URL cannot exceed 500 characters'],
    },
    status: {
      type: String,
      enum: {
        values: USER_STATUS_VALUES,
        message: 'Invalid user status',
      },
      default: USER_STATUS.ACTIVE,
    },
  },
  {
    timestamps: true,
  },
);

userSchema.index(
  { role: 1 },
  {
    unique: true,
    partialFilterExpression: { role: ROLES.SUPER_ADMIN },
    name: 'unique_super_admin',
  },
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;
