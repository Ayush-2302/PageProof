import mongoose from 'mongoose';

const UsageEventSchema = new mongoose.Schema(
  {
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true,
    },
    scanJobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ScanJob',
      required: true,
      index: true,
    },
    reportId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Report',
      required: true,
      unique: true,
    },
    identifier: {
      type: String,
      required: true,
      unique: true,
    },
    eventName: {
      type: String,
      required: true,
    },
    stripeCustomerId: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      default: 1,
    },
    unitAmountCents: {
      type: Number,
      default: 5,
    },
    status: {
      type: String,
      enum: ['recorded', 'failed'],
      required: true,
    },
    stripeResponseTimestamp: {
      type: Date,
      default: null,
    },
    errorMessage: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

UsageEventSchema.index({ workspaceId: 1, createdAt: -1 });

export const UsageEvent =
  mongoose.models.UsageEvent || mongoose.model('UsageEvent', UsageEventSchema);
