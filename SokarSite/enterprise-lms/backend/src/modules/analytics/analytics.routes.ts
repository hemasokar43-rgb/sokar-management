import { Router } from 'express';
import { analyticsController } from './analytics.controller';
import { authenticateToken, authorizeRoles } from '@middleware/auth';
import { UserRole } from '@prisma/client';

const router = Router();

router.get('/', authenticateToken, authorizeRoles(UserRole.SUPER_ADMIN, UserRole.ADMIN), analyticsController);

export default router;
