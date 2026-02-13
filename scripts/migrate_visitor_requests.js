// backend/scripts/migrate_visitor_requests.js
require('dotenv').config();
const mongoose = require('mongoose');
const VisitorRequest = require('../Model/visitorsRequest');

async function migrate() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Connected to MongoDB');

    const cursor = VisitorRequest.find().cursor();
    let count = 0;

    for (let doc = await cursor.next(); doc != null; doc = await cursor.next()) {
      let changed = false;

      // Ensure history is an array
      if (!Array.isArray(doc.history)) {
        doc.history = [];
        changed = true;
      }

      // Ensure gatePassId field exists
      if (typeof doc.gatePassId === 'undefined') {
        doc.gatePassId = null;
        changed = true;
      }

      // Ensure checkInAt field exists
      if (typeof doc.checkInAt === 'undefined') {
        doc.checkInAt = null;
        changed = true;
      }

      // Ensure checkOutAt field exists
      if (typeof doc.checkOutAt === 'undefined') {
        doc.checkOutAt = null;
        changed = true;
      }

      if (changed) {
        await doc.save();
        count++;
      }
    }

    console.log(`✅ Migration complete. Updated ${count} documents.`);
    await mongoose.disconnect();
  } catch (err) {
    console.error('❌ Migration failed:', err);
    process.exit(1);
  }
}

migrate();
