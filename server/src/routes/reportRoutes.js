import express from 'express';
import {
  getAllReports,
  getReportById,
  createReport,
  updateReport,
  deleteReport,
} from '../controllers/reportControllers.js';
import { validateReport } from '../middlewares/validateReport.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

// === Définition des routes ===
router.get('/', getAllReports);
router.get('/:id', getReportById);
router.post('/',authenticateToken,validateReport, createReport);
router.put('/:id',authenticateToken,validateReport, updateReport);
router.delete('/:id',authenticateToken,deleteReport);

export default router;
