import { Router } from 'express';
import { listUsersController } from './users.controller';

const router = Router();

router.get('/', listUsersController);

export default router;
