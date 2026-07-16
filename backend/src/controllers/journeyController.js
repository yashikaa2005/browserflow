const Journey = require('../models/Journey');
const JourneySession = require('../models/JourneySession');
const PageVisit = require('../models/PageVisit');
const Note = require('../models/Note');
const Highlight = require('../models/Highlight');
const DecisionSnapshot = require('../models/DecisionSnapshot');
const { computeScore, getTimelineData } = require('../services/journeyService');
const { success, created, notFound, forbidden, badRequest } = require('../utils/apiResponse');

// ─── Helpers ──────────────────────────────────────────────────────────────────

const assertOwnership = (journey, userId) => {
  if (!journey || journey.userId.toString() !== userId.toString()) return false;
  return true;
};

// ─── CRUD ─────────────────────────────────────────────────────────────────────

const listJourneys = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = { userId: req.user._id };
    if (status) filter.status = status;

    const journeys = await Journey.find(filter).sort({ createdAt: -1 });
    return success(res, { journeys });
  } catch (err) {
    next(err);
  }
};

const createJourney = async (req, res, next) => {
  try {
    const journey = await Journey.create({ ...req.body, userId: req.user._id });
    return created(res, { journey });
  } catch (err) {
    next(err);
  }
};

const getJourney = async (req, res, next) => {
  try {
    const journey = await Journey.findById(req.params.id);
    if (!assertOwnership(journey, req.user._id)) return notFound(res);

    // Check if 6-month reflection should be triggered
    const shouldPromptReflection = checkReflectionPrompt(journey);

    return success(res, { journey, shouldPromptReflection });
  } catch (err) {
    next(err);
  }
};

const updateJourney = async (req, res, next) => {
  try {
    const journey = await Journey.findById(req.params.id);
    if (!assertOwnership(journey, req.user._id)) return notFound(res);

    Object.assign(journey, req.body);
    await journey.save();
    return success(res, { journey });
  } catch (err) {
    next(err);
  }
};

const deleteJourney = async (req, res, next) => {
  try {
    const journey = await Journey.findById(req.params.id);
    if (!assertOwnership(journey, req.user._id)) return notFound(res);

    const journeyId = journey._id;

    // Cascade delete all related data
    await Promise.all([
      Journey.deleteOne({ _id: journeyId }),
      JourneySession.deleteMany({ journeyId }),
      PageVisit.deleteMany({ journeyId }),
      Note.deleteMany({ journeyId }),
      Highlight.deleteMany({ journeyId }),
      DecisionSnapshot.deleteOne({ journeyId }),
    ]);

    return success(res, { message: 'Journey and all associated data deleted' });
  } catch (err) {
    next(err);
  }
};

// ─── Status ───────────────────────────────────────────────────────────────────

const updateStatus = async (req, res, next) => {
  try {
    const journey = await Journey.findById(req.params.id);
    if (!assertOwnership(journey, req.user._id)) return notFound(res);

    const { status } = req.body;
    journey.status = status;

    // Record transition timestamps
    if (status === 'Paused') journey.pausedAt = new Date();
    if (status === 'Completed') journey.completedAt = new Date();
    if (status === 'Abandoned') journey.abandonedAt = new Date();
    // Resume from Paused: clear pausedAt
    if (status === 'Researching' && journey.pausedAt) journey.pausedAt = null;

    await journey.save();
    return success(res, { journey });
  } catch (err) {
    next(err);
  }
};

// ─── Timeline (sorted PageVisits) ─────────────────────────────────────────────

const getTimeline = async (req, res, next) => {
  try {
    const journey = await Journey.findById(req.params.id);
    if (!assertOwnership(journey, req.user._id)) return notFound(res);

    const sessions = await getTimelineData(req.params.id);

    return success(res, { sessions });
  } catch (err) {
    next(err);
  }
};

// ─── Sessions ─────────────────────────────────────────────────────────────────

const getSessions = async (req, res, next) => {
  try {
    const journey = await Journey.findById(req.params.id);
    if (!assertOwnership(journey, req.user._id)) return notFound(res);

    const sessions = await JourneySession.find({ journeyId: req.params.id }).sort({
      sessionNumber: 1,
    });
    return success(res, { sessions });
  } catch (err) {
    next(err);
  }
};

// ─── Analytics ────────────────────────────────────────────────────────────────

const getAnalytics = async (req, res, next) => {
  try {
    const journey = await Journey.findById(req.params.id);
    if (!assertOwnership(journey, req.user._id)) return notFound(res);

    const { getJourneyAnalytics } = require('../services/analyticsService');
    const analytics = await getJourneyAnalytics(req.params.id);
    return success(res, { analytics });
  } catch (err) {
    next(err);
  }
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Returns true if the journey was completed > 6 months ago
 * and the user hasn't reflected yet (or reflected > 6 months ago).
 */
const checkReflectionPrompt = (journey) => {
  if (journey.status !== 'Completed' || !journey.completedAt) return false;
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const isOldEnough = journey.completedAt < sixMonthsAgo;
  const hasNotReflectedRecently =
    !journey.decisionReflectedAt || journey.decisionReflectedAt < sixMonthsAgo;

  return isOldEnough && hasNotReflectedRecently;
};

module.exports = {
  listJourneys,
  createJourney,
  getJourney,
  updateJourney,
  deleteJourney,
  updateStatus,
  getTimeline,
  getSessions,
  getAnalytics,
};
