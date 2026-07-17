require('dotenv').config();
const mongoose = require('mongoose');
const Highlight = require('../src/models/Highlight');
const PageVisit = require('../src/models/PageVisit');

const check = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/browserflow');
  console.log('Connected to MongoDB.');
  
  const highlights = await Highlight.find({});
  console.log(`Found ${highlights.length} highlights in the database:`);
  for (const h of highlights) {
    const page = await PageVisit.findById(h.pageVisitId);
    console.log(`- Text: "${h.text}" on page: ${page?.title || 'Unknown page'} (${page?.url || 'No URL'})`);
  }
  
  process.exit(0);
};

check().catch(err => {
  console.error(err);
  process.exit(1);
});
