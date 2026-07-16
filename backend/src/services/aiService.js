const { GoogleGenerativeAI } = require('@google/generative-ai');
const PageVisit = require('../models/PageVisit');
const Journey = require('../models/Journey');

let genAI;

const getClient = () => {
  if (!genAI) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return genAI;
};

/**
 * Generates a plain-language summary of the journey.
 * Example output: "You spent 6 hours comparing 7 laptops. Most visited websites
 * were Reddit and Amazon. You finally chose MacBook Air."
 *
 * @param {string} journeyId
 * @param {string} userId
 * @returns {string} summary text
 */
const generateJourneySummary = async (journeyId, userId) => {
  const [journey, pages] = await Promise.all([
    Journey.findOne({ _id: journeyId, userId }),
    PageVisit.find({ journeyId }).sort({ visitedAt: 1 }).lean(),
  ]);

  if (!journey || pages.length === 0) {
    return 'Not enough data to generate a summary yet.';
  }

  // Build a compact context string (never include raw URLs — privacy)
  const domainCounts = {};
  let totalTime = 0;
  for (const p of pages) {
    domainCounts[p.domain] = (domainCounts[p.domain] || 0) + 1;
    totalTime += p.timeSpentSeconds || 0;
  }
  const topDomains = Object.entries(domainCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([d, c]) => `${d} (${c} visits)`)
    .join(', ');
  const hours = Math.floor(totalTime / 3600);
  const minutes = Math.floor((totalTime % 3600) / 60);
  const timeStr = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;

  const prompt = `
You are summarizing a user's browsing journey called "${journey.name}".
They visited ${pages.length} pages over ${timeStr}.
Top websites: ${topDomains}.
Journey status: ${journey.status}.

Write a 2-3 sentence human-friendly summary of this research journey.
Write in second person ("You spent..."). Be specific and insightful.
Do NOT invent facts. Keep it under 80 words.
`.trim();

  const model = getClient().getGenerativeModel({
    model: process.env.GEMINI_MODEL,
  });
  const result = await model.generateContent(prompt);
  return result.response.text().trim();
};

/**
 * Detects if the user is "stuck" — cycling through the same options.
 * Returns a human-friendly message or null if not stuck.
 *
 * @param {string} journeyId
 * @param {string} userId
 * @returns {string|null}
 */
const detectStuck = async (journeyId, userId) => {
  const pages = await PageVisit.find({ journeyId }).sort({ visitedAt: 1 }).lean();

  if (pages.length < 10) return null; // Not enough data

  // Count domain revisits
  const domainCounts = {};
  for (const p of pages) {
    domainCounts[p.domain] = (domainCounts[p.domain] || 0) + 1;
  }
  const topRevisited = Object.entries(domainCounts)
    .sort((a, b) => b[1] - a[1])
    .filter(([, count]) => count >= 3)
    .slice(0, 3);

  if (topRevisited.length === 0) return null;

  const topSites = topRevisited.map(([d, c]) => `${d} (${c} times)`).join(', ');

  const prompt = `
A user researching "${(await Journey.findById(journeyId))?.name}" has visited ${pages.length} pages.
They keep returning to: ${topSites}.

Write a single, friendly 1-2 sentence "stuck detection" message.
Acknowledge what they keep reviewing, and gently suggest it might be time to decide.
Max 50 words. Warm, not patronizing.
`.trim();

  const model = getClient().getGenerativeModel({
    model: process.env.GEMINI_MODEL,
  });
  const result = await model.generateContent(prompt);
  return result.response.text().trim();
};

module.exports = { generateJourneySummary, detectStuck };
