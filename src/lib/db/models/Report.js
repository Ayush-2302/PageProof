import mongoose from 'mongoose';

const ViolationNodeSchema = new mongoose.Schema(
  {
    target: { type: [String], default: [] },
    html: { type: String, default: '' },
    failureSummary: { type: String, default: '' },
  },
  { _id: false }
);

const ViolationSchema = new mongoose.Schema(
  {
    ruleId: { type: String, required: true },
    impact: {
      type: String,
      enum: ['critical', 'serious', 'moderate', 'minor'],
      required: true,
    },
    description: { type: String, default: '' },
    help: { type: String, default: '' },
    helpUrl: { type: String, default: '' },
    tags: { type: [String], default: [] },
    nodes: { type: [ViolationNodeSchema], default: [] },
    remediation: {
      summary: { type: String, default: null },
      steps: { type: [String], default: [] },
      codeExample: { type: String, default: null },
      wcagCriteria: { type: String, default: null },
    },
  },
  { _id: false }
);

const ReportSchema = new mongoose.Schema(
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
    scanJobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ScanJob',
      required: true,
      index: true,
    },
    pageIndex: {
      type: Number,
      required: true,
      min: 0,
      max: 2,
    },
    pageUrl: {
      type: String,
      required: true,
    },
    finalUrl: {
      type: String,
      default: null,
    },
    pageTitle: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['completed', 'failed'],
      required: true,
      index: true,
    },
    durationMs: {
      type: Number,
      default: 0,
    },
    summary: {
      critical: { type: Number, default: 0 },
      serious: { type: Number, default: 0 },
      moderate: { type: Number, default: 0 },
      minor: { type: Number, default: 0 },
      totalViolations: { type: Number, default: 0 },
      passes: { type: Number, default: 0 },
      incomplete: { type: Number, default: 0 },
    },
    violations: {
      type: [ViolationSchema],
      default: [],
    },
    aiRemediationStatus: {
      type: String,
      enum: ['skipped', 'generated', 'failed'],
      default: 'skipped',
    },
    aiModel: {
      type: String,
      default: null,
    },
    error: {
      code: { type: String, default: null },
      message: { type: String, default: null },
    },
    meterEventIdempotencyKey: {
      type: String,
      required: true,
      unique: true,
    },
    usageBilling: {
      status: {
        type: String,
        enum: ['not_applicable', 'pending', 'recorded', 'failed'],
        default: 'not_applicable',
      },
      stripeMeterEventIdentifier: { type: String, default: null },
      recordedAt: { type: Date, default: null },
      amountCents: { type: Number, default: 0 },
      error: { type: String, default: null },
    },
    disclaimer: {
      type: String,
      default:
        'Automated accessibility checks detect technical patterns and do not constitute legal accessibility compliance certification.',
    },
  },
  {
    timestamps: true,
  }
);

ReportSchema.index({ workspaceId: 1, createdAt: -1 });
ReportSchema.index({ scanJobId: 1, pageIndex: 1 }, { unique: true });

export const Report =
  mongoose.models.Report || mongoose.model('Report', ReportSchema);
