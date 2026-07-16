const mongoose = require('mongoose');

const decisionSnapshotSchema = new mongoose.Schema(
  {
    journeyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Journey',
      required: true,
      unique: true, // One snapshot per journey
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    /**
     * What the user ultimately chose.
     * e.g. "MacBook Air M2"
     */
    chosenItem: {
      type: String,
      required: [true, 'Chosen item is required'],
      trim: true,
      maxlength: [500],
    },
    /**
     * Other options that were considered but not chosen.
     */
    alternatives: {
      type: [String],
      default: [],
    },
    /**
     * Why this choice was made.
     */
    reason: {
      type: String,
      trim: true,
      maxlength: [2000],
      default: null,
    },
    /**
     * Price paid or quoted (free-form string to support any currency).
     */
    price: {
      type: String,
      trim: true,
      maxlength: [100],
      default: null,
    },
    purchaseLink: {
      type: String,
      maxlength: [2048],
      default: null,
    },
    /**
     * User's confidence at time of decision. Values: 25, 50, 75, 100.
     */
    confidence: {
      type: Number,
      enum: [25, 50, 75, 100],
      required: true,
    },
    userNotes: {
      type: String,
      maxlength: [3000],
      default: null,
    },
    decidedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('DecisionSnapshot', decisionSnapshotSchema);
