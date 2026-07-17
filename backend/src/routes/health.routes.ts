import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    res.json({
      success: true,
      data: {
        service: 'DaisyWallet API',
        status: 'ok',
        version: '1.0.0',
        phase: 1,
      },
    });
  }),
);

export default router;
