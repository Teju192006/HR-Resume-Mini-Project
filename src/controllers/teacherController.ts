import { Request, Response } from 'express';
import { db } from '../config/database';

export const getAllTeachers = async (_req: Request, res: Response) => {
  try {
    const teachers = await db('teacher_profiles').orderBy('created_at', 'desc');
    res.json({ success: true, data: teachers });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const getTeacherById = async (req: Request, res: Response): Promise<void> => {
  try {
    const teacher = await db('teacher_profiles').where({ id: req.params.id }).first();
    if (!teacher) { res.status(404).json({ success: false, error: 'Teacher not found' }); return; }
    res.json({ success: true, data: teacher });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const createTeacher = async (req: Request, res: Response): Promise<void> => {
  try {
    const [teacher] = await db('teacher_profiles').insert(req.body).returning('*');
    res.status(201).json({ success: true, data: teacher });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const updateTeacher = async (req: Request, res: Response): Promise<void> => {
  try {
    const [teacher] = await db('teacher_profiles')
      .where({ id: req.params.id })
      .update({ ...req.body, updated_at: db.fn.now() })
      .returning('*');
    if (!teacher) { res.status(404).json({ success: false, error: 'Teacher not found' }); return; }
    res.json({ success: true, data: teacher });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const deleteTeacher = async (req: Request, res: Response): Promise<void> => {
  try {
    const deleted = await db('teacher_profiles').where({ id: req.params.id }).delete();
    if (!deleted) { res.status(404).json({ success: false, error: 'Teacher not found' }); return; }
    res.json({ success: true, message: 'Teacher deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};
