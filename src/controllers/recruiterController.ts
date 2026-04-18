import { Request, Response } from 'express';
import { db } from '../config/database';

export const getAllCompanies = async (_req: Request, res: Response) => {
  try {
    const companies = await db('recruiter_companies').orderBy('created_at', 'desc');
    res.json({ success: true, data: companies });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const getCompanyById = async (req: Request, res: Response): Promise<void> => {
  try {
    const company = await db('recruiter_companies').where({ id: req.params.id }).first();
    if (!company) { res.status(404).json({ success: false, error: 'Company not found' }); return; }
    const placements = await db('placement_statuses as ps')
      .join('student_profiles as sp', 'ps.student_id', 'sp.id')
      .where('ps.company_id', req.params.id)
      .select('ps.*', 'sp.full_name as student_name', 'sp.cgpa', 'sp.department');
    res.json({ success: true, data: { ...company, placements } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const createCompany = async (req: Request, res: Response): Promise<void> => {
  try {
    const [company] = await db('recruiter_companies').insert(req.body).returning('*');
    res.status(201).json({ success: true, data: company });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const updateCompany = async (req: Request, res: Response): Promise<void> => {
  try {
    const [company] = await db('recruiter_companies')
      .where({ id: req.params.id })
      .update({ ...req.body, updated_at: db.fn.now() })
      .returning('*');
    if (!company) { res.status(404).json({ success: false, error: 'Company not found' }); return; }
    res.json({ success: true, data: company });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const updateCompanyStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, is_verified } = req.body;
    const [company] = await db('recruiter_companies')
      .where({ id: req.params.id })
      .update({ status, is_verified, verified_at: is_verified ? db.fn.now() : null, updated_at: db.fn.now() })
      .returning('*');
    if (!company) { res.status(404).json({ success: false, error: 'Company not found' }); return; }
    res.json({ success: true, data: company });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const deleteCompany = async (req: Request, res: Response): Promise<void> => {
  try {
    const deleted = await db('recruiter_companies').where({ id: req.params.id }).delete();
    if (!deleted) { res.status(404).json({ success: false, error: 'Company not found' }); return; }
    res.json({ success: true, message: 'Company deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};
