import { Router } from 'express';
import { listCertificatesController } from './certificates.controller';
import { authenticateToken, authorizeRoles } from '@middleware/auth';
import { UserRole } from '@prisma/client';

const router = Router();

router.get('/', authenticateToken, authorizeRoles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.INSTRUCTOR), listCertificatesController);

export default router;
