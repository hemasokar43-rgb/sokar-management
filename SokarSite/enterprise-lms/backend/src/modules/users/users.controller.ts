import { Request, Response } from 'express';

export async function listUsersController(_req: Request, res: Response) {
  const users = [
    { id: 'user-123', name: 'Omar Admin', email: 'omar@company.com', role: 'SUPER_ADMIN' },
    { id: 'user-456', name: 'Sara Instructor', email: 'sara@company.com', role: 'INSTRUCTOR' }
  ];
  res.json({ success: true, data: users });
}
