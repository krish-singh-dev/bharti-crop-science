import mongoose from 'mongoose';

const collectionSchema = new mongoose.Schema(
  {
    collectionNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    amountMinor: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: 'amountMinor must be a positive integer',
      },
    },
    paymentMode: {
      type: String,
      enum: ['cash', 'upi', 'bank_transfer', 'cheque'],
      required: true,
      index: true,
    },
    referenceNumber: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    businessDate: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
      index: true,
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    status: {
      type: String,
      enum: ['active', 'reversed'],
      default: 'active',
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

collectionSchema.index({ employeeId: 1, businessDate: -1 });
collectionSchema.index({ businessDate: -1, createdAt: -1 });

export const Collection = mongoose.model('Collection', collectionSchema);
