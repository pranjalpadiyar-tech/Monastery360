const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/festivals?monasteryId= — list festivals
router.get('/', async (req, res, next) => {
  try {
    const { monasteryId } = req.query;

    const where = {};
    if (monasteryId && monasteryId.trim()) {
      let m = await db.monastery.findUnique({ where: { id: monasteryId.trim() } });
      if (!m) {
        m = await db.monastery.findUnique({ where: { slug: monasteryId.trim() } });
      }
      if (m) {
        where.monasteryId = m.id;
      } else {
        where.monasteryId = monasteryId.trim();
      }
    }

    const festivals = await db.festival.findMany({
      where: Object.keys(where).length > 0 ? where : undefined,
      orderBy: { date: 'asc' }
    });

    return res.json({
      count: festivals.length,
      festivals
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
