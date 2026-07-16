const dns = require("node:dns");
dns.setServers([
  "1.1.1.1",
  "8.8.8.8",
]);

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Import models
const User = require('../src/models/User');
const Journey = require('../src/models/Journey');
const JourneySession = require('../src/models/JourneySession');
const PageVisit = require('../src/models/PageVisit');
const Note = require('../src/models/Note');
const Highlight = require('../src/models/Highlight');
const DecisionSnapshot = require('../src/models/DecisionSnapshot');

// Import services
const { computeScore } = require('../src/services/journeyService');

const DEMO_EMAIL = 'demo@browserflow.com';

const seed = async () => {
  // 1. Environment Safety Check
  if (process.env.NODE_ENV === 'production') {
    console.error('[ERROR] SEED SCRIPT REJECTED: Cannot run in production.');
    process.exit(1);
  }

  try {
    // 2. Connect to Database
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing from .env');
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log('[INFO] Connected to MongoDB');

    // 3. Clean up existing demo data (Idempotency)
    const existingDemoUser = await User.findOne({ email: DEMO_EMAIL });
    if (existingDemoUser) {
      const userId = existingDemoUser._id;
      console.log('[INFO] Removing existing demo user and associated data...');
      await Promise.all([
        Journey.deleteMany({ userId }),
        JourneySession.deleteMany({ userId }),
        PageVisit.deleteMany({ userId }),
        Note.deleteMany({ userId }),
        Highlight.deleteMany({ userId }),
        DecisionSnapshot.deleteMany({ userId }),
        User.deleteOne({ _id: userId }),
      ]);
    }

    // 4. Create Demo User
    const passwordHash = await bcrypt.hash('password123', 12);
    const demoUser = await User.create({
      name: 'Demo User',
      email: DEMO_EMAIL,
      passwordHash,
    });
    console.log('[INFO] Created Demo User (demo@browserflow.com / password123)');

    // 5. Create Journeys
    console.log('[INFO] Creating Journeys...');
    
    // Journey 1: Completed
    const laptopJourney = await Journey.create({
      userId: demoUser._id,
      name: 'Buying a Laptop',
      emoji: '',
      coverColor: '#10b981', // green
      template: 'buying_laptop',
      status: 'Completed',
      startedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    });

    // Journey 2: Researching
    const japanJourney = await Journey.create({
      userId: demoUser._id,
      name: 'Planning Japan Trip',
      emoji: '',
      coverColor: '#ef4444', // red
      template: 'trip_planning',
      status: 'Researching',
      startedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    });

    // Journey 3: Paused
    const apartmentJourney = await Journey.create({
      userId: demoUser._id,
      name: 'Apartment Hunting in SF',
      emoji: '',
      coverColor: '#3b82f6', // blue
      template: 'house_hunting',
      status: 'Paused',
      startedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
      pausedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000), // 8 days ago
    });

    // 6. Create Sessions and Page Visits for "Buying a Laptop"
    console.log('[INFO] Creating Page Visits & Sessions...');

    // Laptop Session 1 (Day 1)
    const session1Time = new Date(laptopJourney.startedAt.getTime() + 1000 * 60 * 5); // +5 mins
    const laptopSession1 = await JourneySession.create({
      journeyId: laptopJourney._id,
      userId: demoUser._id,
      sessionNumber: 1,
      label: 'Day 1',
      startedAt: session1Time,
      endedAt: new Date(session1Time.getTime() + 1000 * 60 * 45), // +45 mins
      pageCount: 6,
      timeSpentSeconds: 45 * 60,
    });

    const laptopPagesS1 = [
      { url: 'https://www.reddit.com/r/macbook/', title: 'Which MacBook should I buy in 2024? : r/macbook', domain: 'reddit.com', favicon: 'https://www.redditstatic.com/desktop2x/img/favicon/favicon-96x96.png', time: 10 * 60, offset: 0 },
      { url: 'https://www.amazon.com/macbook-air-m2', title: 'Amazon.com: 2022 Apple MacBook Air Laptop with M2 chip', domain: 'amazon.com', favicon: 'https://www.amazon.com/favicon.ico', time: 15 * 60, offset: 12 },
      { url: 'https://www.youtube.com/watch?v=123', title: 'M2 MacBook Air - 6 Months Later! - YouTube', domain: 'youtube.com', favicon: 'https://www.youtube.com/s/desktop/10004351/img/favicon_96x96.png', time: 8 * 60, offset: 20 },
      { url: 'https://www.apple.com/macbook-air-m2/', title: 'MacBook Air with M2 chip - Apple', domain: 'apple.com', favicon: 'https://www.apple.com/favicon.ico', time: 5 * 60, offset: 30 },
      { url: 'https://www.bestbuy.com/macbook-air', title: 'MacBook Air 13.6" Laptop - Apple M2 chip - Best Buy', domain: 'bestbuy.com', favicon: 'https://www.bestbuy.com/favicon.ico', time: 4 * 60, offset: 38 },
      { url: 'https://www.reddit.com/r/macbookair/', title: 'M2 Air Base Model vs 16GB RAM? : r/macbookair', domain: 'reddit.com', favicon: 'https://www.redditstatic.com/desktop2x/img/favicon/favicon-96x96.png', time: 3 * 60, offset: 42 },
    ];

    for (const p of laptopPagesS1) {
      const visitTime = new Date(session1Time.getTime() + p.offset * 60 * 1000);
      const pv = await PageVisit.create({
        journeyId: laptopJourney._id,
        sessionId: laptopSession1._id,
        userId: demoUser._id,
        url: p.url,
        title: p.title,
        domain: p.domain,
        favicon: p.favicon,
        visitedAt: visitTime,
        timeSpentSeconds: p.time,
        tags: p.domain === 'youtube.com' ? ['video'] : [],
      });

      // Add a note to the YouTube video
      if (p.domain === 'youtube.com') {
        await Note.create({
          journeyId: laptopJourney._id,
          pageVisitId: pv._id,
          userId: demoUser._id,
          content: 'Reviewer mentions the base model SSD is slower, but mostly unnoticeable for daily tasks. Screen is amazing.',
        });
      }

      // Add a highlight to Apple's site
      if (p.domain === 'apple.com') {
        await Highlight.create({
          journeyId: laptopJourney._id,
          pageVisitId: pv._id,
          userId: demoUser._id,
          text: 'Up to 18 hours of battery life',
          color: 'green',
        });
      }
    }

    // Laptop Session 2 (Day 2)
    const session2Time = new Date(laptopJourney.startedAt.getTime() + 1000 * 60 * 60 * 24); // next day
    const laptopSession2 = await JourneySession.create({
      journeyId: laptopJourney._id,
      userId: demoUser._id,
      sessionNumber: 2,
      label: 'Day 2',
      startedAt: session2Time,
      endedAt: new Date(session2Time.getTime() + 1000 * 60 * 30),
      pageCount: 6,
      timeSpentSeconds: 30 * 60,
    });

    const laptopPagesS2 = [
      { url: 'https://www.dell.com/xps-13', title: 'XPS 13 Laptop - Dell', domain: 'dell.com', favicon: 'https://www.dell.com/favicon.ico', time: 6 * 60, offset: 0 },
      { url: 'https://www.youtube.com/watch?v=456', title: 'XPS 13 vs MacBook Air M2 - YouTube', domain: 'youtube.com', favicon: 'https://www.youtube.com/s/desktop/10004351/img/favicon_96x96.png', time: 10 * 60, offset: 8 },
      { url: 'https://www.amazon.com/macbook-air-m2', title: 'Amazon.com: 2022 Apple MacBook Air Laptop with M2 chip', domain: 'amazon.com', favicon: 'https://www.amazon.com/favicon.ico', time: 5 * 60, offset: 20 },
      { url: 'https://www.flipkart.com/apple-macbook-air-m2', title: 'Apple MacBook Air M2 - Flipkart.com', domain: 'flipkart.com', favicon: 'https://www.flipkart.com/favicon.ico', time: 4 * 60, offset: 26 },
      { url: 'https://www.reddit.com/r/laptops/', title: 'Is the Dell XPS 13 worth it in 2024? : r/laptops', domain: 'reddit.com', favicon: 'https://www.redditstatic.com/desktop2x/img/favicon/favicon-96x96.png', time: 2 * 60, offset: 32 },
      { url: 'https://www.amazon.com/macbook-air-m2-checkout', title: 'Amazon Checkout', domain: 'amazon.com', favicon: 'https://www.amazon.com/favicon.ico', time: 3 * 60, offset: 35 },
    ];

    for (const p of laptopPagesS2) {
      const visitTime = new Date(session2Time.getTime() + p.offset * 60 * 1000);
      const pv = await PageVisit.create({
        journeyId: laptopJourney._id,
        sessionId: laptopSession2._id,
        userId: demoUser._id,
        url: p.url,
        title: p.title,
        domain: p.domain,
        favicon: p.favicon,
        visitedAt: visitTime,
        timeSpentSeconds: p.time,
      });

      // Highlight on Dell
      if (p.domain === 'dell.com') {
        await Highlight.create({
          journeyId: laptopJourney._id,
          pageVisitId: pv._id,
          userId: demoUser._id,
          text: 'Starting at $999',
          color: 'pink',
        });
      }
    }

    // 7. Create Decision Snapshot for Laptop Journey
    await DecisionSnapshot.create({
      journeyId: laptopJourney._id,
      userId: demoUser._id,
      chosenItem: 'MacBook Air M2 (16GB/256GB)',
      alternatives: ['Dell XPS 13', 'MacBook Pro 14"'],
      reason: 'The battery life on the M2 is unbeatable, and I need something fanless and silent. Found a great discount on Amazon.',
      price: '$1,049.00',
      purchaseLink: 'https://www.amazon.com/macbook-air-m2',
      confidence: 100,
      userNotes: 'Opted for 16GB RAM because Reddit convinced me 8GB wasn\'t future-proof enough for development.',
      decidedAt: new Date(session2Time.getTime() + 1000 * 60 * 40), // 40 mins after Day 2 started
    });

    laptopJourney.decisionConfidence = 100;
    laptopJourney.score = await computeScore(laptopJourney._id, true);
    await laptopJourney.save();

    // 8. Add some dummy pages for the other journeys
    console.log('[INFO] Generating data for Japan Trip Journey...');
    const japanS1Time = new Date(japanJourney.startedAt.getTime() + 1000 * 60);
    const japanSession = await JourneySession.create({
      journeyId: japanJourney._id,
      userId: demoUser._id,
      sessionNumber: 1,
      label: 'Day 1',
      startedAt: japanS1Time,
      endedAt: new Date(japanS1Time.getTime() + 1000 * 60 * 30),
      pageCount: 5,
      timeSpentSeconds: 30 * 60,
    });

    const japanUrls = ['google.com/flights', 'airbnb.com', 'japan-guide.com', 'reddit.com/r/japantravel', 'youtube.com'];
    for (let i=0; i<japanUrls.length; i++) {
      await PageVisit.create({
        journeyId: japanJourney._id,
        sessionId: japanSession._id,
        userId: demoUser._id,
        url: `https://${japanUrls[i]}`,
        title: `Planning on ${japanUrls[i]}`,
        domain: japanUrls[i].split('/')[0],
        visitedAt: new Date(japanS1Time.getTime() + i * 5 * 60 * 1000),
        timeSpentSeconds: 5 * 60,
      });
    }
    japanJourney.score = await computeScore(japanJourney._id, false);
    await japanJourney.save();

    console.log('[INFO] Generating data for Apartment Journey...');
    const aptS1Time = new Date(apartmentJourney.startedAt.getTime() + 1000 * 60);
    const aptSession = await JourneySession.create({
      journeyId: apartmentJourney._id,
      userId: demoUser._id,
      sessionNumber: 1,
      label: 'Day 1',
      startedAt: aptS1Time,
      endedAt: new Date(aptS1Time.getTime() + 1000 * 60 * 20),
      pageCount: 3,
      timeSpentSeconds: 20 * 60,
    });

    const aptUrls = ['zillow.com', 'apartments.com', 'craigslist.org'];
    for (let i=0; i<aptUrls.length; i++) {
      await PageVisit.create({
        journeyId: apartmentJourney._id,
        sessionId: aptSession._id,
        userId: demoUser._id,
        url: `https://${aptUrls[i]}`,
        title: `Searching on ${aptUrls[i]}`,
        domain: aptUrls[i],
        visitedAt: new Date(aptS1Time.getTime() + i * 6 * 60 * 1000),
        timeSpentSeconds: 6 * 60,
      });
    }
    apartmentJourney.score = await computeScore(apartmentJourney._id, false);
    await apartmentJourney.save();

    console.log('\n[INFO] Seed complete! Demo data is ready.');
    console.log('[INFO] Login with -> demo@browserflow.com / password123');
    process.exit(0);
  } catch (error) {
    console.error('[ERROR] Seeding failed:', error);
    process.exit(1);
  }
};

seed();
