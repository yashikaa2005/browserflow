const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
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
     * Markdown-supported note content.
     */
    content: {
      type: String,
      required: [true, 'Note content is required'],
      maxlength: [10000, 'Note cannot exceed 10,000 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// For search: full-text index on content
noteSchema.index({ content: 'text' });
noteSchema.index({ journeyId: 1, createdAt: -1 });

module.exports = mongoose.model('Note', noteSchema);
