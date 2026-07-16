const PageVisit = require('../models/PageVisit');

const { success, notFound, forbidden } = require('../utils/apiResponse');

const assertOwnership = (doc, userId) => doc && doc.userId.toString() === userId.toString();

const getPageVisits = async (req, res, next) => {
  try {
    const { journeyId, sessionId } = req.query;
    const filter = { userId: req.user._id };
    if (journeyId) filter.journeyId = journeyId;
    if (sessionId) filter.sessionId = sessionId;

    const pageVisits = await PageVisit.find(filter).sort({ visitedAt: -1 });
    return success(res, { pageVisits });
  } catch (err) {
    next(err);
  }
};

const deletePageVisit = async (req, res, next) => {
  try {
    const pageVisit = await PageVisit.findById(req.params.id);
    if (!assertOwnership(pageVisit, req.user._id)) return notFound(res);

    await PageVisit.deleteOne({ _id: pageVisit._id });
    return success(res, { message: 'Page visit deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getPageVisits, deletePageVisit };
