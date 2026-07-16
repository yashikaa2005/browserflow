const mongoose = require('mongoose');

/**
 * A JourneySession represents a continuous browsing period within a Journey.
 * A new session is created when there is a gap of >=30 minutes between page visits.
 * Sessions are labeled "Day 1", "Day 2", etc., based on calendar date.
 * If multiple sessions occur on the same calendar day, they are labeled "Day N, Session M".
 */
const journeySessionSchema = new mongoose.Schema(
  {
    journeyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Journey',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    /**
     * 1-based session number within the journey.
     */
    sessionNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    /**
     * Human-readable label, e.g. "Day 1", "Day 2", "Day 2 · Session 2"
     */
    label: {
      type: String,
      required: true,
    },
    startedAt: {
      type: Date,
      required: true,
    },
    endedAt: {
      type: Date,
      default: null,
    },
    pageCount: {
      type: Number,
      default: 0,
    },
    timeSpentSeconds: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

journeySessionSchema.index({ journeyId: 1, sessionNumber: 1 });

module.exports = mongoose.model('JourneySession', journeySessionSchema);
