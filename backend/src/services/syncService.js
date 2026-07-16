const PageVisit = require('../models/PageVisit');
const Journey = require('../models/Journey');
const { resolveSession, addTimeToSession } = require('./sessionService');

/**
 * Processes a batch of page visit events from the extension's offline queue.
 * Events must be sorted by visitedAt ascending before calling this function
 * (the extension guarantees this).
 *
 * For each event:
 *  1. Resolve the correct session (or create a new one).
 *  2. Create the PageVisit document.
 *  3. Update the session's time counter.
 *
 * @param {string} journeyId
 * @param {string} userId
 * @param {Array} events - validated page visit events from the extension
 * @returns {Array<PageVisit>} created page visits
 */
const syncEvents = async (journeyId, userId, events) => {
  // Verify journey belongs to user and is not Abandoned
  const journey = await Journey.findOne({ _id: journeyId, userId });
  if (!journey) {
    const err = new Error('Journey not found');
    err.statusCode = 404;
    throw err;
  }
  if (journey.status === 'Abandoned') {
    const err = new Error('Cannot sync to an Abandoned journey');
    err.statusCode = 400;
    throw err;
  }

  // Sort events by visitedAt (ascending) to ensure correct session assignment
  const sorted = [...events].sort(
    (a, b) => new Date(a.visitedAt).getTime() - new Date(b.visitedAt).getTime()
  );

  const created = [];

  for (const event of sorted) {
    const visitedAt = new Date(event.visitedAt);

    // Resolve or create the session for this visit
    const session = await resolveSession(journeyId, userId, visitedAt);

    // Create the page visit
    const pageVisit = await PageVisit.create({
      journeyId,
      sessionId: session._id,
      userId,
      url: event.url,
      title: event.title || 'Untitled Page',
      domain: event.domain,
      favicon: event.favicon || null,
      visitedAt,
      timeSpentSeconds: event.timeSpentSeconds || 0,
      tags: event.tags || [],
    });

    // Add time to session aggregate
    if (event.timeSpentSeconds > 0) {
      await addTimeToSession(session._id, event.timeSpentSeconds);
    }

    created.push(pageVisit);
  }

  return created;
};

module.exports = { syncEvents };
