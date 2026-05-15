import { Request, Response } from 'express';
import prisma from '../../prisma';

export async function listCoursesController(_req: Request, res: Response) {
  const courses = await prisma.course.findMany({
    include: { instructor: { select: { id: true, user: { select: { name: true } } } } }
  });
  res.json({ success: true, data: courses });
}

export async function getCourseController(req: Request, res: Response) {
  const { id } = req.params;
  const course = await prisma.course.findUnique({
    where: { id },
    include: { instructor: { select: { id: true, user: { select: { name: true } } } }, enrollments: true, certificates: true }
  });

  if (!course) {
    return res.status(404).json({ success: false, message: 'Course not found' });
  }

  res.json({ success: true, data: course });
}
