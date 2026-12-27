import { Router } from 'express';
import { uploadModelMiddleware } from '../middleware/upload.js';
import { uploadModel, listModels } from '../controllers/modelController.js';

const router = Router();

router.post('/upload', uploadModelMiddleware.single('model'), uploadModel);
router.get('/', listModels);

export default router;
