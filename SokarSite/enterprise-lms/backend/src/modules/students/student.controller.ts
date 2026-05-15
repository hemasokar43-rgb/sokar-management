import { Request, Response } from 'express';
import prisma from '../../prisma';

export async function listStudentsController(_req: Request, res: Response) {
  const students = await prisma.student.findMany({
    include: { user: { select: { id: true, name: true, email: true } }, enrollments: true }
  });
  res.json({ success: true, data: students });
}

export async function getStudentController(req: Request, res: Response) {
  const { id } = req.params;
  const student = await prisma.student.findUnique({
    where: { id },
    include: { user: true, enrollments: { include: { course: true } }, attendance: true, grades: true }
  });

  if (!student) {
    return res.status(404).json({ success: false, message: 'Student not found' });
  }

  res.json({ success: true, data: student });
}
