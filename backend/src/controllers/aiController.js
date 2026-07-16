const { generateJourneySummary, detectStuck } = require('../services/aiService');
const Journey = require('../models/Journey');
const { success, notFound } = require('../utils/apiResponse');

const getJourneySummary = async (req, res, next) => {
  try {
    const journeyId = req.params.journeyId;
    const journey = await Journey.findOne({ _id: journeyId, userId: req.user._id });
    if (!journey) return notFound(res, 'Journey not found');

    const summary = await generateJourneySummary(journeyId, req.user._id);
    return success(res, { summary });
  } catch (err) {
    next(err);
  }
};

const getStuckStatus = async (req, res, next) => {
  try {
    const journeyId = req.params.journeyId;
    const journey = await Journey.findOne({ _id: journeyId, userId: req.user._id });
    if (!journey) return notFound(res, 'Journey not found');

    const stuckMessage = await detectStuck(journeyId, req.user._id);
    return success(res, { stuck: !!stuckMessage, message: stuckMessage });
  } catch (err) {
    next(err);
  }
};

module.exports = { getJourneySummary, getStuckStatus };
