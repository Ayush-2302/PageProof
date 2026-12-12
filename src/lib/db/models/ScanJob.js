import mongoose from 'mongoose';

const ScanJobSchema = new mongoose.Schema(
  {
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true,
    },
    websiteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Website',
      required: true,
      index: true,
    },
    targetUrl: {
      type: String,
      required: true,
      trim: true,
    },
    requestedPages: {
      type: Number,
      default: 1,
      min: 1,
      max: 3,
    },
    requestKey: {
      type: String,
      default: undefined,
    },
    status: {
      type: String,
      enum: ['running', 'completed', 'partial', 'failed'],
      default: 'running',
      index: true,
    },
    completedPages: {
      type: Number,
      default: 0,
    },
    failedPages: {
      type: Number,
      default: 0,
    },
    billableEventsRecorded: {
      type: Number,
      default: 0,
    },
    errorCode: {
      type: String,
      default: null,
    },
    errorMessage: {
      type: String,
      default: null,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    finishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

ScanJobSchema.index(
  { workspaceId: 1, requestKey: 1 },
  { unique: true, sparse: true }
);
ScanJobSchema.index({ workspaceId: 1, createdAt: -1 });

export const ScanJob =
  mongoose.models.ScanJob || mongoose.model('ScanJob', ScanJobSchema);
