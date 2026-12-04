import { Router } from 'express';
import apiRoutes from './api/index.js';

const router = Router();

// /api
router.use('/api', apiRoutes);

/*
  catch-all for /api paths that matched no route above
  only runs when nothing in apiRoutes sent a response
*/
router.use('/api', (req, res) => {
  // req.method is GET, POST, etc.; req.originalUrl is the full path that was requested
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

export default router;