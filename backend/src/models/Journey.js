const mongoose = require('mongoose');

const JOURNEY_STATUSES = [
  'Researching',
  'Comparing',
  'Shortlisted',
  'Purchased',
  'Completed',
  'Abandoned',
  'Paused',
];

const JOURNEY_TEMPLATES = [
  'buying_product',
  'house_hunting',
  'trip_planning',
  'buying_phone',
  'buying_laptop',
  'choosing_university',
  'buying_car',
  'custom',
];

const journeySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Journey name is required'],
      trim: true,
      maxlength: [150, 'Journey name cannot exceed 150 characters'],
    },
    emoji: {
      type: String,
      default: '',
    },
    coverColor: {
      type: String,
      default: '#6366f1',
    },
    template: {
      type: String,
      enum: JOURNEY_TEMPLATES,
      default: 'custom',
    },
    status: {
      type: String,
      enum: JOURNEY_STATUSES,
      default: 'Researching',
    },
    /**
     * Journey Score (0–100), computed by the scoring service.
     * Formula: pages(30) + notes(30) + highlights(25) + decision(15)
     */
    score: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    /**
     * Confidence recorded when journey is completed.
     * Values: 25, 50, 75, 100
     */
    decisionConfidence: {
      type: Number,
      enum: [25, 50, 75, 100],
      default: null,
    },
    /**
     * Timestamp of most recent 6-month reflection prompt.
     */
    decisionReflectedAt: {
      type: Date,
      default: null,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    pausedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    abandonedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient per-user queries
journeySchema.index({ userId: 1, createdAt: -1 });
journeySchema.index({ userId: 1, status: 1 });

module.exports = mongoose.model('Journey', journeySchema);
module.exports.JOURNEY_STATUSES = JOURNEY_STATUSES;
module.exports.JOURNEY_TEMPLATES = JOURNEY_TEMPLATES;
