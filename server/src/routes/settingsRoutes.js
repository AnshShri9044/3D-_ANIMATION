import { Router } from 'express';
import {
  saveSettings,
  getSettings,
  getLatestSettings,
  deleteSettings,
} from '../controllers/settingsController.js';

const router = Router();

router.post('/', saveSettings);
router.get('/', getSettings);
router.get('/latest', getLatestSettings);
router.delete('/:id', deleteSettings);

export default router;
