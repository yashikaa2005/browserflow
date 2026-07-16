const mongoose = require('mongoose');

const pageVisitSchema = new mongoose.Schema(
  {
    journeyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Journey',
      required: true,
      index: true,
    },
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JourneySession',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    url: {
      type: String,
      required: true,
      maxlength: [2048, 'URL too long'],
    },
    title: {
      type: String,
      trim: true,
      maxlength: [500, 'Title too long'],
      default: 'Untitled Page',
    },
    domain: {
      type: String,
      trim: true,
      maxlength: [253, 'Domain too long'],
    },
    favicon: {
      type: String,
      default: null,
    },
    visitedAt: {
      type: Date,
      required: true,
      index: true,
    },
    timeSpentSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// For timeline queries (sorted by time within a journey)
pageVisitSchema.index({ journeyId: 1, visitedAt: 1 });
// For session-grouped queries
pageVisitSchema.index({ sessionId: 1, visitedAt: 1 });
// For domain-based analytics aggregations
pageVisitSchema.index({ journeyId: 1, domain: 1 });

module.exports = mongoose.model('PageVisit', pageVisitSchema);
