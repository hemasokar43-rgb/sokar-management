import { Request, Response } from 'express';
import prisma from '../../prisma';

export async function analyticsController(_req: Request, res: Response) {
  const totalStudents = await prisma.student.count();
  const totalCourses = await prisma.course.count();
  const totalRevenue = await prisma.payment.aggregate({
    _sum: { amount: true }
  });
  const activeLeads = await prisma.lead.count({ where: { status: { not: 'CONVERTED' } } });

  res.json({
    success: true,
    data: {
      totalStudents,
      totalCourses,
      totalRevenue: totalRevenue._sum.amount ?? 0,
      activeLeads
    }
  });
}
