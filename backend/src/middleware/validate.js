const Joi = require('joi');
const { badRequest } = require('../utils/apiResponse');

/**
 * Creates a validation middleware from a Joi schema.
 * Validates req.body by default. Pass 'query' or 'params' to validate those instead.
 * @param {Joi.Schema} schema
 * @param {'body'|'query'|'params'} target
 */
const validate = (schema, target = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[target], { abortEarly: false });
    if (error) {
      const errors = error.details.map((d) => d.message.replace(/['"]/g, ''));
      return badRequest(res, 'Validation failed', errors);
    }
    req[target] = value;
    next();
  };
};

// ─── Auth Schemas ─────────────────────────────────────────────────────────────

const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().lowercase().required(),
  password: Joi.string().min(8).max(128).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().lowercase().required(),
  password: Joi.string().required(),
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().lowercase().required(),
});

// ─── Journey Schemas ──────────────────────────────────────────────────────────

const createJourneySchema = Joi.object({
  name: Joi.string().trim().min(1).max(150).required(),
  emoji: Joi.string().max(10).default(''),
  coverColor: Joi.string()
    .pattern(/^#[0-9A-Fa-f]{6}$/)
    .default('#6366f1'),
  template: Joi.string()
    .valid(
      'buy_product',
      'housing_search',
      'trip_plan',
      'career_education',
      'entertainment_plan',
      'custom'
    )
    .default('custom'),
});

const updateJourneySchema = Joi.object({
  name: Joi.string().trim().min(1).max(150),
  emoji: Joi.string().max(10),
  coverColor: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/),
  template: Joi.string().valid(
    'buy_product',
    'housing_search',
    'trip_plan',
    'career_education',
    'entertainment_plan',
    'custom'
  ),
  decisionConfidence: Joi.number().valid(25, 50, 75, 100).allow(null),
});

const updateStatusSchema = Joi.object({
  status: Joi.string()
    .valid('Researching', 'Comparing', 'Shortlisted', 'Purchased', 'Completed', 'Abandoned', 'Paused')
    .required(),
});

// ─── Note Schemas ─────────────────────────────────────────────────────────────

const createNoteSchema = Joi.object({
  journeyId: Joi.string().hex().length(24).required(),
  pageVisitId: Joi.string().hex().length(24).required(),
  content: Joi.string().min(1).max(10000).required(),
});

const updateNoteSchema = Joi.object({
  content: Joi.string().min(1).max(10000).required(),
});

// ─── Highlight Schemas ────────────────────────────────────────────────────────

const createHighlightSchema = Joi.object({
  journeyId: Joi.string().hex().length(24).required(),
  pageVisitId: Joi.string().hex().length(24).required(),
  text: Joi.string().min(1).max(5000).required(),
  color: Joi.string().valid('yellow', 'green', 'blue', 'pink').default('yellow'),
});

// ─── Decision Snapshot Schemas ────────────────────────────────────────────────

const createDecisionSchema = Joi.object({
  chosenItem: Joi.string().trim().min(1).max(500).required(),
  alternatives: Joi.array().items(Joi.string().max(200)).default([]),
  reason: Joi.string().max(2000).allow(null, '').default(null),
  price: Joi.string().max(100).allow(null, '').default(null),
  purchaseLink: Joi.string().uri().max(2048).allow(null, '').default(null),
  confidence: Joi.number().valid(25, 50, 75, 100).required(),
  userNotes: Joi.string().max(3000).allow(null, '').default(null),
});

// ─── Extension Sync Schema ────────────────────────────────────────────────────

const syncSchema = Joi.object({
  journeyId: Joi.string().hex().length(24).required(),
  events: Joi.array()
    .items(
      Joi.object({
        url: Joi.string().uri().max(2048).required(),
        title: Joi.string().max(500).default('Untitled Page'),
        domain: Joi.string().max(253).required(),
        favicon: Joi.string().allow(null, '').default(null),
        visitedAt: Joi.date().iso().required(),
        timeSpentSeconds: Joi.number().min(0).default(0),
        tags: Joi.array().items(Joi.string()).default([]),
      })
    )
    .min(1)
    .required()
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(6).max(100).required(),
});

module.exports = {
  validate,
  schemas: {
    register: registerSchema,
    login: loginSchema,
    forgotPassword: forgotPasswordSchema,
    createJourney: createJourneySchema,
    updateJourney: updateJourneySchema,
    updateStatus: updateStatusSchema,
    createNote: createNoteSchema,
    updateNote: updateNoteSchema,
    createHighlight: createHighlightSchema,
    createDecision: createDecisionSchema,
    sync: syncSchema,
    changePassword: changePasswordSchema,
  },
};
