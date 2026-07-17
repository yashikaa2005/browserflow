const { syncEvents } = require('../services/syncService');
const Journey = require('../models/Journey');
const { success, notFound } = require('../utils/apiResponse');

/**
 * Handles batch synchronization of page visits from the extension's offline queue.
 */
const sync = async (req, res, next) => {
  try {
    const { journeyId, events } = req.body;
    
    // The syncService handles verification, session resolution, and insertion.
    const createdVisits = await syncEvents(journeyId, req.user._id, events);
    
    return success(res, { 
      message: `Successfully synced ${createdVisits.length} events`,
      syncedCount: createdVisits.length,
      visits: createdVisits.map(v => ({ _id: v._id, url: v.url, visitedAt: v.visitedAt }))
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Returns the user's currently active journey for the extension popup.
 * "Active" means status is 'Researching' or 'Comparing' or 'Shortlisted'.
 * Returns the most recently updated active journey if multiple exist.
 */
const getActiveJourney = async (req, res, next) => {
  try {
    const activeJourney = await Journey.findOne({
      userId: req.user._id,
      status: { $in: ['Researching', 'Comparing', 'Shortlisted'] }
    }).sort({ updatedAt: -1 });

    if (!activeJourney) {
      return success(res, { activeJourney: null });
    }

    return success(res, { activeJourney });
  } catch (err) {
    next(err);
  }
};

module.exports = { sync, getActiveJourney };
