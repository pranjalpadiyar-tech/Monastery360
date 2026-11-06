const express = require('express');
const router = express.Router();
const { z } = require('zod');
const db = require('../db');

const feedbackSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Valid email required'),
  monasterySlug: z.string().optional().nullable(),
  rating: z.number().min(1).max(5).default(5),
  comment: z.string().min(5, 'Feedback comment must be at least 5 characters'),
  visitDate: z.string().optional()
});

// GET /api/feedback
router.get('/', async (req, res, next) => {
  try {
    const { monasterySlug } = req.query;
    const feedbacks = await db.feedback.findMany({
      where: monasterySlug ? { monasterySlug } : undefined
    });
    return res.json({ count: feedbacks.length, feedbacks });
  } catch (err) {
    next(err);
  }
});

// POST /api/feedback
router.post('/', async (req, res, next) => {
  try {
    const parsed = feedbackSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.errors });
    }
    const created = await db.feedback.create({ data: parsed.data });
    return res.status(201).json({ message: 'Thank you for your valuable feedback and heritage pledge!', feedback: created });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
