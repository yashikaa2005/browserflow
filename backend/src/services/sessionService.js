const JourneySession = require('../models/JourneySession');
const PageVisit = require('../models/PageVisit');

/** Gap in milliseconds that triggers a new session (30 minutes) */
const SESSION_GAP_MS = 30 * 60 * 1000;

/**
 * Determines which session a new page visit belongs to, or creates a new session.
 *
 * Algorithm:
 *  1. Find the most recent session for this journey.
 *  2. Find the most recent page visit in that session.
 *  3. If gap between last visit and new visit >= SESSION_GAP_MS → create new session.
 *  4. Otherwise → return the existing session (and update its endedAt + counters).
 *
 * @param {string} journeyId
 * @param {string} userId
 * @param {Date} visitedAt - timestamp of the new page visit
 * @returns {JourneySession} the session this visit belongs to
 */
const resolveSession = async (journeyId, userId, visitedAt) => {
  const lastSession = await JourneySession.findOne({ journeyId }).sort({ sessionNumber: -1 });

  if (!lastSession) {
    // First ever visit for this journey → create Session 1
    return createSession(journeyId, userId, 1, visitedAt);
  }

  // Find the most recent page visit in the last session
  const lastVisit = await PageVisit.findOne({ sessionId: lastSession._id }).sort({ visitedAt: -1 });

  const lastVisitTime = lastVisit ? lastVisit.visitedAt.getTime() : lastSession.startedAt.getTime();
  const gap = new Date(visitedAt).getTime() - lastVisitTime;

  if (gap >= SESSION_GAP_MS) {
    // Gap exceeded → start a new session
    const newNumber = lastSession.sessionNumber + 1;
    return createSession(journeyId, userId, newNumber, visitedAt);
  }

  // Still in the same session → update its endedAt
  lastSession.endedAt = visitedAt;
  lastSession.pageCount += 1;
  await lastSession.save();
  return lastSession;
};

/**
 * Creates a new JourneySession with a human-readable label.
 * Label logic:
 *  - "Day 1", "Day 2" ... based on calendar day relative to journey start.
 *  - If multiple sessions on the same calendar day: "Day 2 · Session 2"
 *
 * @param {string} journeyId
 * @param {string} userId
 * @param {number} sessionNumber
 * @param {Date} startedAt
 * @returns {JourneySession}
 */
const createSession = async (journeyId, userId, sessionNumber, startedAt) => {
  const label = await buildLabel(journeyId, sessionNumber, startedAt);
  return JourneySession.create({
    journeyId,
    userId,
    sessionNumber,
    label,
    startedAt,
    endedAt: startedAt,
    pageCount: 1,
    timeSpentSeconds: 0,
  });
};

/**
 * Builds a human-readable label for a session.
 * Counts existing sessions that started on the same calendar day.
 */
const buildLabel = async (journeyId, sessionNumber, startedAt) => {
  const Journey = require('../models/Journey');
  const journey = await Journey.findById(journeyId);
  if (!journey) return `Session ${sessionNumber}`;

  const journeyStart = journey.startedAt || journey.createdAt;
  const dayNumber = getDayNumber(journeyStart, startedAt);

  // Count sessions that started on the same calendar day
  const dayStart = new Date(startedAt);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(startedAt);
  dayEnd.setHours(23, 59, 59, 999);

  const sessionsOnSameDay = await JourneySession.countDocuments({
    journeyId,
    startedAt: { $gte: dayStart, $lte: dayEnd },
  });

  if (sessionsOnSameDay <= 1) {
    return `Day ${dayNumber}`;
  }
  return `Day ${dayNumber} · Session ${sessionsOnSameDay + 1}`;
};

/**
 * Returns the 1-based day number relative to the journey's start date.
 * Day 1 = any visit on the same calendar day as journey start.
 */
const getDayNumber = (journeyStart, visitDate) => {
  const start = new Date(journeyStart);
  start.setHours(0, 0, 0, 0);
  const visit = new Date(visitDate);
  visit.setHours(0, 0, 0, 0);
  const diffMs = visit.getTime() - start.getTime();
  return Math.floor(diffMs / (24 * 60 * 60 * 1000)) + 1;
};

/**
 * Updates a session's total time spent (called after each page visit sync).
 * @param {string} sessionId
 * @param {number} additionalSeconds
 */
const addTimeToSession = async (sessionId, additionalSeconds) => {
  await JourneySession.findByIdAndUpdate(sessionId, {
    $inc: { timeSpentSeconds: additionalSeconds },
  });
};

module.exports = { resolveSession, addTimeToSession };
