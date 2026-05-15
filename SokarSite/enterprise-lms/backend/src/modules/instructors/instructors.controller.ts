import { Request, Response } from 'express';
import prisma from '../../prisma';

export async function listInstructorsController(_req: Request, res: Response) {
  const instructors = await prisma.instructor.findMany({
    include: { user: { select: { id: true, name: true, email: true } }, courses: true }
  });
  res.json({ success: true, data: instructors });
}
