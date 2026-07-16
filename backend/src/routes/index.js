const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const journeyRoutes = require('./journeyRoutes');
const noteRoutes = require('./noteRoutes');
const highlightRoutes = require('./highlightRoutes');
const decisionRoutes = require('./decisionRoutes');
const pageVisitRoutes = require('./pageVisitRoutes');
const extensionRoutes = require('./extensionRoutes');
const aiRoutes = require('./aiRoutes');

router.use('/auth', authRoutes);
router.use('/journeys', journeyRoutes);
router.use('/notes', noteRoutes);
router.use('/highlights', highlightRoutes);
router.use('/decisions', decisionRoutes);
router.use('/pages', pageVisitRoutes);
router.use('/extension', extensionRoutes);
router.use('/ai', aiRoutes);

module.exports = router;
