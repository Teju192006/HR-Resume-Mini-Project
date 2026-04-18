import { Request, Response } from 'express';
import { db } from '../config/database';

export const getAllPlacements = async (_req: Request, res: Response) => {
  try {
    const placements = await db('placement_statuses as ps')
      .join('student_profiles as sp', 'ps.student_id', 'sp.id')
      .join('recruiter_companies as rc', 'ps.company_id', 'rc.id')
      .select('ps.*', 'sp.full_name as student_name', 'sp.cgpa', 'sp.department', 'rc.company_name', 'rc.industry')
      .orderBy('ps.updated_at', 'desc');
    res.json({ success: true, data: placements });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const upsertPlacementStatus = async (req: Request, res: Response) => {
  try {
    const { student_id, company_id, ...rest } = req.body;
    const existing = await db('placement_statuses').where({ student_id, company_id }).first();
    let result;
    if (existing) {
      [result] = await db('placement_statuses')
        .where({ student_id, company_id })
        .update({ ...rest, updated_at: db.fn.now() })
        .returning('*');
    } else {
      [result] = await db('placement_statuses').insert({ student_id, company_id, ...rest }).returning('*');
    }
    // Update student is_placed flag if offer accepted
    if (rest.status === 'offer_accepted') {
      await db('student_profiles').where({ id: student_id }).update({ is_placed: true, placed_company_id: company_id });
    }
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const getPlacementStats = async (_req: Request, res: Response) => {
  try {
    const total = await db('student_profiles').count('id as count').first();
    const placed = await db('student_profiles').where({ is_placed: true }).count('id as count').first();
    const byStatus = await db('placement_statuses').select('status').count('id as count').groupBy('status');
    const byCompany = await db('placement_statuses as ps')
      .join('recruiter_companies as rc', 'ps.company_id', 'rc.id')
      .select('rc.company_name')
      .count('ps.id as count')
      .groupBy('rc.company_name')
      .orderBy('count', 'desc')
      .limit(10);
    res.json({ success: true, data: { total: total?.count, placed: placed?.count, byStatus, topCompanies: byCompany } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};
