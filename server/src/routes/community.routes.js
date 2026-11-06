const express = require('express');
const router = express.Router();
const communityData = require('../data/communityData');

// GET /api/community/all
router.get('/all', (req, res) => {
  res.json(communityData);
});

// GET /api/community/homestays?monasterySlug=
router.get('/homestays', (req, res) => {
  const { monasterySlug } = req.query;
  let items = communityData.homestays;
  if (monasterySlug) {
    items = items.filter(h => h.monasterySlug === monasterySlug);
  }
  res.json({ count: items.length, homestays: items });
});

// GET /api/community/guides?region=
router.get('/guides', (req, res) => {
  const { region } = req.query;
  let items = communityData.guides;
  if (region) {
    items = items.filter(g => g.region.toLowerCase().includes(region.toLowerCase()));
  }
  res.json({ count: items.length, guides: items });
});

// GET /api/community/artisans
router.get('/artisans', (req, res) => {
  res.json({ count: communityData.artisans.length, artisans: communityData.artisans });
});

// GET /api/community/transport
router.get('/transport', (req, res) => {
  res.json({ count: communityData.transport.length, transport: communityData.transport });
});

// POST /api/community/inquire — Booking / Guide Inquiry
router.post('/inquire', (req, res) => {
  const { name, email, phone, serviceType, targetId, notes } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required for booking inquiry' });
  }
  // Store or mock confirmation
  res.status(200).json({
    message: `Thank you ${name}! Your booking inquiry for ${serviceType || 'community service'} has been forwarded directly to the local host/guild. They will contact you shortly at ${phone || email}.`,
    referenceId: `INQ_${Date.now()}`
  });
});

module.exports = router;
