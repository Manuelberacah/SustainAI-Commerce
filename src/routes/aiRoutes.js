import { Router } from 'express';
import { generateCatalogController } from '../controllers/catalogController.js';
import { generateImpactController } from '../controllers/impactController.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateBody } from '../middleware/validate.js';
import { catalogRequestSchema, impactRequestSchema } from '../validators/aiValidators.js';

const router = Router();

router.post('/catalog/generate', validateBody(catalogRequestSchema), asyncHandler(generateCatalogController));
router.post('/impact/report', validateBody(impactRequestSchema), asyncHandler(generateImpactController));

export default router;
