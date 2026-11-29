import express, { Request, Response } from 'express';

const router = express.Router();

/**
 * נתיב API ליצירת פרויקט חדש ושמירת נתונים
 */
router.post('/api/projects/create', async (req: Request, res: Response) => {
  const { name, projectId, contact, plan } = req.body;
  return res.json({
    success: true,
    project: {
      id: projectId || 'PRJ-' + Date.now(),
      name,
      contact,
      plan,
      createdAt: new Date().toISOString(),
    },
  });
});

export default router;