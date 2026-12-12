import mongoose from 'mongoose';

const WorkspaceSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      trim: true,
      default: 'Default Workspace',
    },
    plan: {
      type: String,
      enum: ['starter'],
      default: 'starter',
    },
    subscriptionStatus: {
      type: String,
      enum: [
        'inactive',
        'pending_checkout',
        'active',
        'trialing',
        'past_due',
        'canceled',
        'incomplete',
      ],
      default: 'inactive',
      index: true,
    },
    stripeCustomerId: {
      type: String,
      sparse: true,
      unique: true,
    },
    stripeSubscriptionId: {
      type: String,
      sparse: true,
      unique: true,
    },
    stripeBasePriceId: {
      type: String,
      default: null,
    },
    stripeMeteredPriceId: {
      type: String,
      default: null,
    },
    stripeCheckoutSessionId: {
      type: String,
      default: null,
    },
    currentPeriodStart: {
      type: Date,
      default: null,
    },
    currentPeriodEnd: {
      type: Date,
      default: null,
    },
    aiRemediationEnabled: {
      type: Boolean,
      default: true,
    },
    maxPagesPerJob: {
      type: Number,
      default: 1,
      min: 1,
      max: 3,
    },
  },
  {
    timestamps: true,
  }
);

export const Workspace =
  mongoose.models.Workspace || mongoose.model('Workspace', WorkspaceSchema);
