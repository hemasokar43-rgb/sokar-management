import { Request, Response } from 'express';
import prisma from '../../prisma';

export async function listPaymentsController(_req: Request, res: Response) {
  const payments = await prisma.payment.findMany({
    include: { student: { select: { id: true, user: { select: { name: true, email: true } } } } }
  });
  res.json({ success: true, data: payments });
}
