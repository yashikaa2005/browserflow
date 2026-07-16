const Note = require('../models/Note');
const PageVisit = require('../models/PageVisit');
const Journey = require('../models/Journey');
const { success, created, notFound, forbidden } = require('../utils/apiResponse');

const assertOwnership = (doc, userId) => doc && doc.userId.toString() === userId.toString();

const getNotes = async (req, res, next) => {
  try {
    const { journeyId, pageVisitId } = req.query;
    const filter = { userId: req.user._id };
    if (journeyId) filter.journeyId = journeyId;
    if (pageVisitId) filter.pageVisitId = pageVisitId;

    const notes = await Note.find(filter).sort({ createdAt: -1 });
    return success(res, { notes });
  } catch (err) {
    next(err);
  }
};

const createNote = async (req, res, next) => {
  try {
    const { journeyId, pageVisitId, content } = req.body;

    // Verify journey ownership
    const journey = await Journey.findOne({ _id: journeyId, userId: req.user._id });
    if (!journey) return notFound(res, 'Journey not found');

    // Verify page visit belongs to journey
    const pageVisit = await PageVisit.findOne({ _id: pageVisitId, journeyId });
    if (!pageVisit) return notFound(res, 'Page visit not found');

    const note = await Note.create({ journeyId, pageVisitId, userId: req.user._id, content });
    return created(res, { note });
  } catch (err) {
    next(err);
  }
};

const updateNote = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!assertOwnership(note, req.user._id)) return notFound(res);

    note.content = req.body.content;
    await note.save();
    return success(res, { note });
  } catch (err) {
    next(err);
  }
};

const deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!assertOwnership(note, req.user._id)) return notFound(res);

    await Note.deleteOne({ _id: note._id });
    return success(res, { message: 'Note deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getNotes, createNote, updateNote, deleteNote };
