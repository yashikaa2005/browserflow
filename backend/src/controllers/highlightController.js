const Highlight = require('../models/Highlight');
const PageVisit = require('../models/PageVisit');
const Journey = require('../models/Journey');
const { success, created, notFound } = require('../utils/apiResponse');

const assertOwnership = (doc, userId) => doc && doc.userId.toString() === userId.toString();

const getHighlights = async (req, res, next) => {
  try {
    const { journeyId, pageVisitId } = req.query;
    const filter = { userId: req.user._id };
    if (journeyId) filter.journeyId = journeyId;
    if (pageVisitId) filter.pageVisitId = pageVisitId;

    const highlights = await Highlight.find(filter).sort({ createdAt: -1 });
    return success(res, { highlights });
  } catch (err) {
    next(err);
  }
};

const createHighlight = async (req, res, next) => {
  try {
    const { journeyId, pageVisitId, text, color } = req.body;

    const journey = await Journey.findOne({ _id: journeyId, userId: req.user._id });
    if (!journey) return notFound(res, 'Journey not found');

    const pageVisit = await PageVisit.findOne({ _id: pageVisitId, journeyId });
    if (!pageVisit) return notFound(res, 'Page visit not found');

    const highlight = await Highlight.create({
      journeyId,
      pageVisitId,
      userId: req.user._id,
      text,
      color: color || 'yellow',
    });
    return created(res, { highlight });
  } catch (err) {
    next(err);
  }
};

const deleteHighlight = async (req, res, next) => {
  try {
    const highlight = await Highlight.findById(req.params.id);
    if (!assertOwnership(highlight, req.user._id)) return notFound(res);

    await Highlight.deleteOne({ _id: highlight._id });
    return success(res, { message: 'Highlight deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getHighlights, createHighlight, deleteHighlight };
