import { Router } from 'express';
import { listInstructorsController } from './instructors.controller';
import { authenticateToken, authorizeRoles } from '@middleware/auth';
import { UserRole } from '@prisma/client';

const router = Router();

router.get('/', authenticateToken, authorizeRoles(UserRole.SUPER_ADMIN, UserRole.ADMIN), listInstructorsController);

export default router;
