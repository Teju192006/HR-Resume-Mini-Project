import { Request, Response } from 'express';
import { db } from '../config/database';

export const getAllStudents = async (_req: Request, res: Response) => {
  try {
    const students = await db('student_profiles as sp')
      .leftJoin('student_skills as ss', 'sp.id', 'ss.student_id')
      .leftJoin('recruiter_companies as rc', 'sp.placed_company_id', 'rc.id')
      .select(
        'sp.*',
        db.raw("json_agg(json_build_object('skill', ss.skill_name, 'level', ss.proficiency)) FILTER (WHERE ss.id IS NOT NULL) as skills"),
        'rc.company_name as placed_company_name'
      )
      .groupBy('sp.id', 'rc.company_name')
      .orderBy('sp.created_at', 'desc');
    res.json({ success: true, data: students });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const getStudentById = async (req: Request, res: Response): Promise<void> => {
  try {
    const student = await db('student_profiles').where({ id: req.params.id }).first();
    if (!student) { res.status(404).json({ success: false, error: 'Student not found' }); return; }
    const skills = await db('student_skills').where({ student_id: req.params.id });
    const placements = await db('placement_statuses as ps')
      .join('recruiter_companies as rc', 'ps.company_id', 'rc.id')
      .where('ps.student_id', req.params.id)
      .select('ps.*', 'rc.company_name');
    res.json({ success: true, data: { ...student, skills, placements } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const createStudent = async (req: Request, res: Response) => {
  const trx = await db.transaction();
  try {
    const { skills, ...profileData } = req.body;
    const [student] = await trx('student_profiles').insert(profileData).returning('*');
    if (skills?.length) {
      await trx('student_skills').insert(skills.map((s: any) => ({ student_id: student.id, ...s })));
    }
    await trx.commit();
    res.status(201).json({ success: true, data: student });
  } catch (err: any) {
    await trx.rollback();
    res.status(500).json({ success: false, error: err.message });
  }
};

export const updateStudent = async (req: Request, res: Response): Promise<void> => {
  const trx = await db.transaction();
  try {
    const { skills, ...profileData } = req.body;
    const [student] = await trx('student_profiles')
      .where({ id: req.params.id })
      .update({ ...profileData, updated_at: db.fn.now() })
      .returning('*');
    if (!student) { await trx.rollback(); res.status(404).json({ success: false, error: 'Student not found' }); return; }
    if (skills) {
      await trx('student_skills').where({ student_id: req.params.id }).delete();
      if (skills.length) await trx('student_skills').insert(skills.map((s: any) => ({ student_id: req.params.id, ...s })));
    }
    await trx.commit();
    res.json({ success: true, data: student });
  } catch (err: any) {
    await trx.rollback();
    res.status(500).json({ success: false, error: err.message });
  }
};

export const deleteStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const deleted = await db('student_profiles').where({ id: req.params.id }).delete();
    if (!deleted) { res.status(404).json({ success: false, error: 'Student not found' }); return; }
    res.json({ success: true, message: 'Student deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const filterStudents = async (req: Request, res: Response) => {
  try {
    const { cgpa_min, cgpa_max, skill, proficiency, status, is_placed, department } = req.query;
    let query = db('student_profiles as sp')
      .leftJoin('student_skills as ss', 'sp.id', 'ss.student_id')
      .select('sp.*', db.raw("json_agg(json_build_object('skill', ss.skill_name, 'level', ss.proficiency)) FILTER (WHERE ss.id IS NOT NULL) as skills"))
      .groupBy('sp.id');

    if (cgpa_min) query = query.where('sp.cgpa', '>=', Number(cgpa_min));
    if (cgpa_max) query = query.where('sp.cgpa', '<=', Number(cgpa_max));
    if (status) query = query.where('sp.status', status as string);
    if (is_placed !== undefined) query = query.where('sp.is_placed', is_placed === 'true');
    if (department) query = query.where('sp.department', 'ilike', `%${department}%`);
    if (skill) query = query.where('ss.skill_name', 'ilike', `%${skill}%`);
    if (proficiency) query = query.where('ss.proficiency', proficiency as string);

    const students = await query.orderBy('sp.cgpa', 'desc');
    res.json({ success: true, data: students, count: students.length });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};
