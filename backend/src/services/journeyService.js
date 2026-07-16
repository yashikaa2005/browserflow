const Note = require('../models/Note');
const Highlight = require('../models/Highlight');
const PageVisit = require('../models/PageVisit');
const JourneySession = require('../models/JourneySession');

/**
 * Computes the Journey Score (0-100) from live data.
 *
 * Formula:
 *   pages      → up to 30 pts (capped at 20 pages)
 *   notes      → up to 30 pts (capped at 5 notes)
 *   highlights → up to 25 pts (capped at 10 highlights)
 *   decision   → 15 pts if a DecisionSnapshot exists
 *
 * @param {string} journeyId
 * @param {boolean} hasDecision - whether a DecisionSnapshot exists
 * @returns {number} score 0-100
 */
const computeScore = async (journeyId, hasDecision = false) => {
  const [pageCount, noteCount, highlightCount] = await Promise.all([
    PageVisit.countDocuments({ journeyId }),
    Note.countDocuments({ journeyId }),
    Highlight.countDocuments({ journeyId }),
  ]);

  const pageScore = (Math.min(pageCount, 20) / 20) * 30;
  const noteScore = (Math.min(noteCount, 5) / 5) * 30;
  const highlightScore = (Math.min(highlightCount, 10) / 10) * 25;
  const decisionScore = hasDecision ? 15 : 0;

  return Math.round(pageScore + noteScore + highlightScore + decisionScore);
};

/**
 * Assembles the full timeline data for a journey.
 * Returns sessions with nested page visits, which contain nested notes and highlights.
 *
 * @param {string} journeyId
 * @returns {Array} Array of session objects with nested data
 */
const getTimelineData = async (journeyId) => {
  const sessions = await JourneySession.find({ journeyId }).sort({
    sessionNumber: 1,
  });

  const sessionData = await Promise.all(
    sessions.map(async (session) => {
      const pages = await PageVisit.find({ sessionId: session._id }).sort({ visitedAt: 1 });

      const pagesWithDetails = await Promise.all(
        pages.map(async (page) => {
          const [notes, highlights] = await Promise.all([
            Note.find({ pageVisitId: page._id }),
            Highlight.find({ pageVisitId: page._id }),
          ]);
          return { ...page.toObject(), notes, highlights };
        })
      );

      return { session: session.toObject(), pages: pagesWithDetails };
    })
  );

  return sessionData;
};

module.exports = { computeScore, getTimelineData };
