const express = require('express');
const router = express.Router();
const { z } = require('zod');
const db = require('../db');
const { validate } = require('../middleware/validate.middleware');
const { authenticateToken, requireRole } = require('../middleware/auth.middleware');

const monasterySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  slug: z.string().min(2, 'Slug must be at least 2 characters').regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  history: z.string().min(10, 'History must be at least 10 characters'),
  sect: z.string().min(2, 'Sect is required'),
  era: z.string().min(2, 'Era is required'),
  latitude: z.number().or(z.string().regex(/^-?\d+(\.\d+)?$/).transform(Number)),
  longitude: z.number().or(z.string().regex(/^-?\d+(\.\d+)?$/).transform(Number)),
  address: z.string().min(5, 'Address is required'),
  timings: z.string().min(3, 'Timings are required'),
  images: z.array(z.string().url()).optional().default([]),
  nearbyAttractions: z.array(z.any()).optional().default([])
});

const monasteryUpdateSchema = monasterySchema.partial();

// GET /api/monasteries — list with filters (sect, district, search)
router.get('/', async (req, res, next) => {
  try {
    const { sect, district, search } = req.query;

    const where = {};

    if (sect && sect.trim()) {
      where.sect = sect.trim();
    }

    if (district && district.trim()) {
      where.address = { contains: district.trim(), mode: 'insensitive' };
    }

    if (search && search.trim()) {
      where.OR = [
        { name: { contains: search.trim(), mode: 'insensitive' } },
        { description: { contains: search.trim(), mode: 'insensitive' } }
      ];
    }

    const monasteries = await db.monastery.findMany({
      where: Object.keys(where).length > 0 ? where : undefined,
      include: { virtualTours: true },
      orderBy: { name: 'asc' }
    });

    return res.json({
      count: monasteries.length,
      monasteries
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/monasteries/:slug — detail with related tours/festivals
router.get('/:slug', async (req, res, next) => {
  try {
    const { slug } = req.params;

    const monastery = await db.monastery.findUnique({
      where: { slug },
      include: {
        virtualTours: true,
        festivals: true,
        archiveItems: true
      }
    });

    if (!monastery) {
      return res.status(404).json({ error: `Monastery with slug '${slug}' not found` });
    }

    return res.json(monastery);
  } catch (err) {
    next(err);
  }
});

// GET /api/monasteries/:id/tours — get 360° tour data
router.get('/:id/tours', async (req, res, next) => {
  try {
    const { id } = req.params;

    let monastery = await db.monastery.findUnique({ where: { id } });
    if (!monastery) {
      monastery = await db.monastery.findUnique({ where: { slug: id } });
    }

    if (!monastery) {
      return res.status(404).json({ error: 'Monastery not found' });
    }

    const tours = await db.virtualTour.findMany({
      where: { monasteryId: monastery.id }
    });

    return res.json({
      monasteryId: monastery.id,
      monasteryName: monastery.name,
      tours
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/monasteries — admin only
router.post(
  '/',
  authenticateToken,
  requireRole('ADMIN'),
  validate(monasterySchema),
  async (req, res, next) => {
    try {
      const existing = await db.monastery.findUnique({
        where: { slug: req.body.slug }
      });

      if (existing) {
        return res.status(409).json({ error: `Monastery with slug '${req.body.slug}' already exists` });
      }

      const created = await db.monastery.create({
        data: req.body
      });

      return res.status(201).json({
        message: 'Monastery created successfully',
        monastery: created
      });
    } catch (err) {
      next(err);
    }
  }
);

// PUT /api/monasteries/:id — admin only
router.put(
  '/:id',
  authenticateToken,
  requireRole('ADMIN'),
  validate(monasteryUpdateSchema),
  async (req, res, next) => {
    try {
      const { id } = req.params;

      const existing = await db.monastery.findUnique({
        where: { id }
      });

      if (!existing) {
        return res.status(404).json({ error: 'Monastery not found' });
      }

      const updated = await db.monastery.update({
        where: { id },
        data: req.body
      });

      return res.json({
        message: 'Monastery updated successfully',
        monastery: updated
      });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/monasteries/:id — admin only
router.delete(
  '/:id',
  authenticateToken,
  requireRole('ADMIN'),
  async (req, res, next) => {
    try {
      const { id } = req.params;

      const existing = await db.monastery.findUnique({
        where: { id }
      });

      if (!existing) {
        return res.status(404).json({ error: 'Monastery not found' });
      }

      await db.monastery.delete({
        where: { id }
      });

      return res.json({
        message: `Monastery '${existing.name}' deleted successfully`
      });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
