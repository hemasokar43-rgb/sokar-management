import { Router } from 'express';
import { listLeadsController } from './crm.controller';
import { authenticateToken, authorizeRoles } from '@middleware/auth';
import { UserRole } from '@prisma/client';

const router = Router();

router.get('/leads', authenticateToken, authorizeRoles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.SALES), listLeadsController);

export default router;
