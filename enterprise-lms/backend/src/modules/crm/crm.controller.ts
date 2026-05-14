import { Request, Response } from 'express';
import prisma from '../../prisma';

export async function listLeadsController(_req: Request, res: Response) {
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ success: true, data: leads });
}
