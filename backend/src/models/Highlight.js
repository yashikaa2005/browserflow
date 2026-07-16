const mongoose = require('mongoose');

const highlightSchema = new mongoose.Schema(
  {
    journeyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Journey',
      required: true,
      index: true,
    },
    pageVisitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PageVisit',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    /**
     * The selected text captured by the content script.
     */
    text: {
      type: String,
      required: [true, 'Highlight text is required'],
      maxlength: [5000, 'Highlight text cannot exceed 5,000 characters'],
    },
    color: {
      type: String,
      enum: ['yellow', 'green', 'blue', 'pink'],
      default: 'yellow',
    },
  },
  {
    timestamps: true,
  }
);

// For search: full-text index on captured text
highlightSchema.index({ text: 'text' });
highlightSchema.index({ journeyId: 1, createdAt: -1 });

module.exports = mongoose.model('Highlight', highlightSchema);
