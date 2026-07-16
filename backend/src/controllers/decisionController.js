const DecisionSnapshot = require('../models/DecisionSnapshot');
const Journey = require('../models/Journey');
const { computeScore } = require('../services/journeyService');
const { success, created, notFound, badRequest } = require('../utils/apiResponse');

const getDecision = async (req, res, next) => {
  try {
    const journey = await Journey.findOne({ _id: req.params.journeyId, userId: req.user._id });
    if (!journey) return notFound(res, 'Journey not found');

    const snapshot = await DecisionSnapshot.findOne({ journeyId: journey._id });
    if (!snapshot) return notFound(res, 'No decision snapshot recorded yet');

    return success(res, { snapshot });
  } catch (err) {
    next(err);
  }
};

const createDecision = async (req, res, next) => {
  try {
    const journey = await Journey.findOne({ _id: req.params.journeyId, userId: req.user._id });
    if (!journey) return notFound(res, 'Journey not found');

    const existing = await DecisionSnapshot.findOne({ journeyId: journey._id });
    if (existing) {
      return badRequest(res, 'A decision snapshot already exists. Use PUT to update it.');
    }

    const snapshot = await DecisionSnapshot.create({
      journeyId: journey._id,
      userId: req.user._id,
      ...req.body,
    });

    // Store confidence on journey as well, and mark completed if not already
    journey.decisionConfidence = req.body.confidence;
    if (journey.status !== 'Completed') {
      journey.status = 'Completed';
      journey.completedAt = new Date();
    }

    // Recompute score now that a decision exists
    journey.score = await computeScore(journey._id, true);
    await journey.save();

    return created(res, { snapshot });
  } catch (err) {
    next(err);
  }
};

const updateDecision = async (req, res, next) => {
  try {
    const journey = await Journey.findOne({ _id: req.params.journeyId, userId: req.user._id });
    if (!journey) return notFound(res, 'Journey not found');

    const snapshot = await DecisionSnapshot.findOneAndUpdate(
      { journeyId: journey._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!snapshot) return notFound(res, 'No decision snapshot found');

    return success(res, { snapshot });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDecision, createDecision, updateDecision };
