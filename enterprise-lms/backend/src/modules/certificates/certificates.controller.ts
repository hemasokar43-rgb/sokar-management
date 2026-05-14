import { Request, Response } from 'express';
import prisma from '../../prisma';

export async function listCertificatesController(_req: Request, res: Response) {
  const certificates = await prisma.certificate.findMany({
    include: { course: true, student: { select: { id: true, user: { select: { name: true } } } } }
  });
  res.json({ success: true, data: certificates });
}
