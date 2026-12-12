import mongoose from 'mongoose';

const WebsiteSchema = new mongoose.Schema(
  {
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    hostname: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    label: {
      type: String,
      trim: true,
      default: '',
    },
    lastScanJobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ScanJob',
      default: null,
    },
    lastScannedAt: {
      type: Date,
      default: null,
    },
    lastStatus: {
      type: String,
      enum: ['never_scanned', 'running', 'completed', 'partial', 'failed'],
      default: 'never_scanned',
    },
    totalScans: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

WebsiteSchema.index({ workspaceId: 1, url: 1 }, { unique: true });

export const Website =
  mongoose.models.Website || mongoose.model('Website', WebsiteSchema);
