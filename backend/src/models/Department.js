import mongoose from 'mongoose';
import {
  DEPARTMENT_STATUS,
  DEPARTMENT_STATUS_VALUES,
} from '../utils/department.js';

function caseInsensitiveCollation() {
  return { locale: 'en', strength: 2 };
}

const departmentSchema = new mongoose.Schema(
  {
    departmentName: {
      type: String,
      required: [true, 'Department name is required'],
      trim: true,
      minlength: [2, 'Department name must be at least 2 characters'],
      maxlength: [100, 'Department name cannot exceed 100 characters'],
    },
    departmentCode: {
      type: String,
      required: [true, 'Department code is required'],
      trim: true,
      minlength: [2, 'Department code must be at least 2 characters'],
      maxlength: [30, 'Department code cannot exceed 30 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    headOfDepartment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    location: {
      type: String,
      trim: true,
      default: '',
      maxlength: [150, 'Location cannot exceed 150 characters'],
    },
    contactNumber: {
      type: String,
      trim: true,
      default: '',
      maxlength: [20, 'Contact number cannot exceed 20 characters'],
    },
    status: {
      type: String,
      enum: {
        values: DEPARTMENT_STATUS_VALUES,
        message: 'Invalid department status',
      },
      default: DEPARTMENT_STATUS.ACTIVE,
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator is required'],
    },
  },
  {
    timestamps: true,
  },
);

departmentSchema.index(
  { departmentName: 1 },
  {
    unique: true,
    collation: caseInsensitiveCollation(),
    name: 'unique_department_name_ci',
  },
);

departmentSchema.index(
  { departmentCode: 1 },
  {
    unique: true,
    collation: caseInsensitiveCollation(),
    name: 'unique_department_code_ci',
  },
);

departmentSchema.index(
  { status: 1, createdAt: -1 },
  { name: 'department_status_created' },
);

departmentSchema.index({ location: 1 }, { name: 'department_location' });

const Department = mongoose.model('Department', departmentSchema);

export default Department;
