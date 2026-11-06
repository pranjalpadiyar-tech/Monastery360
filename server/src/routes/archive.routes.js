const express = require('express');
const router = express.Router();
const multer = require('multer');
const { z } = require('zod');
const cloudinary = require('cloudinary').v2;
const db = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth.middleware');

// Configure Cloudinary if credentials are provided
if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
}

// Multer memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

const archiveSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters'),
  category: z.enum(['MANUSCRIPT', 'MURAL', 'ARTIFACT', 'PHOTO', 'DOCUMENT']),
  description: z.string().min(5, 'Description is required'),
  fileUrl: z.string().url().optional(),
  fileType: z.string().optional().default('image/jpeg'),
  monasteryId: z.string().min(1, 'monasteryId is required')
});

// GET /api/archive?monasteryId=&category= — browse archive
router.get('/', async (req, res, next) => {
  try {
    const { monasteryId, category } = req.query;

    const where = {};
    if (monasteryId && monasteryId.trim()) {
      where.monasteryId = monasteryId.trim();
    }
    if (category && category.trim()) {
      where.category = category.trim().toUpperCase();
    }

    const items = await db.archiveItem.findMany({
      where: Object.keys(where).length > 0 ? where : undefined,
      include: { monastery: true }
    });

    return res.json({
      count: items.length,
      archiveItems: items
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/archive — admin upload
router.post(
  '/',
  authenticateToken,
  requireRole('ADMIN'),
  upload.single('file'),
  async (req, res, next) => {
    try {
      const { title, category, description, monasteryId } = req.body;
      let fileUrl = req.body.fileUrl;
      let fileType = req.body.fileType || 'image/jpeg';

      // Check monastery exists
      let monastery = await db.monastery.findUnique({ where: { id: monasteryId } });
      if (!monastery) {
        monastery = await db.monastery.findUnique({ where: { slug: monasteryId } });
      }
      if (!monastery) {
        return res.status(404).json({ error: 'Referenced monastery not found' });
      }

      // If a file was uploaded via multipart/form-data
      if (req.file) {
        fileType = req.file.mimetype;
        if (process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_KEY !== 'demo_key') {
          // Upload to Cloudinary
          const uploadPromise = new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
              { folder: 'monastery360/archive', resource_type: 'auto' },
              (error, result) => {
                if (error) reject(error);
                else resolve(result.secure_url);
              }
            );
            stream.end(req.file.buffer);
          });
          fileUrl = await uploadPromise;
        } else {
          // Data URL fallback for local demonstration
          const base64 = req.file.buffer.toString('base64');
          fileUrl = `data:${req.file.mimetype};base64,${base64}`;
        }
      }

      if (!fileUrl) {
        fileUrl = 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80';
      }

      // Validate data
      const validated = archiveSchema.parse({
        title,
        category,
        description,
        fileUrl,
        fileType,
        monasteryId: monastery.id
      });

      const item = await db.archiveItem.create({
        data: validated,
        include: { monastery: true }
      });

      return res.status(201).json({
        message: 'Archive item created successfully',
        archiveItem: item
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ error: 'Validation failed', details: err.errors });
      }
      next(err);
    }
  }
);

module.exports = router;
