const mongoose = require('mongoose');
const PageVisit = require('../models/PageVisit');
const JourneySession = require('../models/JourneySession');

/**
 * Returns full analytics for a journey, computed via MongoDB aggregations.
 * No separate JourneyAnalytics collection — always fresh from PageVisits.
 *
 * @param {string} journeyId
 * @returns {object} analytics payload
 */
const getJourneyAnalytics = async (journeyId) => {
  const [
    totals,
    domainBreakdown,
    sessionStats,
    mostRevisited,
  ] = await Promise.all([
    // Total pages and total time
    PageVisit.aggregate([
      { $match: { journeyId: toObjectId(journeyId) } },
      {
        $group: {
          _id: null,
          totalPages: { $sum: 1 },
          totalTimeSeconds: { $sum: '$timeSpentSeconds' },
        },
      },
    ]),

    // Domain breakdown: visit count + time per domain
    PageVisit.aggregate([
      { $match: { journeyId: toObjectId(journeyId) } },
      {
        $group: {
          _id: '$domain',
          visitCount: { $sum: 1 },
          totalTimeSeconds: { $sum: '$timeSpentSeconds' },
        },
      },
      { $sort: { visitCount: -1 } },
      { $limit: 10 },
      {
        $project: {
          domain: '$_id',
          visitCount: 1,
          totalTimeSeconds: 1,
          _id: 0,
        },
      },
    ]),

    // Session count + average session length
    JourneySession.aggregate([
      { $match: { journeyId: toObjectId(journeyId) } },
      {
        $group: {
          _id: null,
          sessionCount: { $sum: 1 },
          avgSessionTime: { $avg: '$timeSpentSeconds' },
          totalSessionTime: { $sum: '$timeSpentSeconds' },
        },
      },
    ]),

    // Most revisited pages (same domain appearing multiple times)
    PageVisit.aggregate([
      { $match: { journeyId: toObjectId(journeyId) } },
      {
        $group: {
          _id: '$domain',
          visitCount: { $sum: 1 },
          lastTitle: { $last: '$title' },
          lastFavicon: { $last: '$favicon' },
        },
      },
      { $match: { visitCount: { $gt: 1 } } },
      { $sort: { visitCount: -1 } },
      { $limit: 5 },
      {
        $project: {
          domain: '$_id',
          visitCount: 1,
          lastTitle: 1,
          lastFavicon: 1,
          _id: 0,
        },
      },
    ]),
  ]);

  const t = totals[0] || { totalPages: 0, totalTimeSeconds: 0 };
  const s = sessionStats[0] || { sessionCount: 0, avgSessionTime: 0, totalSessionTime: 0 };

  const topDomain = domainBreakdown[0] || null;

  return {
    totalPages: t.totalPages,
    totalTimeSeconds: t.totalTimeSeconds,
    sessionCount: s.sessionCount,
    avgSessionTimeSeconds: Math.round(s.avgSessionTime || 0),
    mostVisitedDomain: topDomain ? topDomain.domain : null,
    domainBreakdown,
    mostRevisitedPages: mostRevisited,
  };
};

/** Converts a string ID to Mongoose ObjectId */
const toObjectId = (id) => {
  return new mongoose.Types.ObjectId(id);
};

module.exports = { getJourneyAnalytics };
