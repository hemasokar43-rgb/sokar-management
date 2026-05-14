import { Router } from 'express';
import { listStudentsController, getStudentController } from './student.controller';
import { authenticateToken, authorizeRoles } from '@middleware/auth';
import { UserRole } from '@prisma/client';

const router = Router();

router.get('/', authenticateToken, authorizeRoles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.INSTRUCTOR, UserRole.SALES), listStudentsController);
router.get('/:id', authenticateToken, authorizeRoles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.INSTRUCTOR), getStudentController);

export default router;
