import { Router } from 'express';
import { getAllStudents, getStudentById, createStudent, updateStudent, deleteStudent, filterStudents } from '../controllers/studentController';

const router = Router();

router.get('/', getAllStudents);
router.get('/filter', filterStudents);
router.get('/:id', getStudentById);
router.post('/', createStudent);
router.put('/:id', updateStudent);
router.delete('/:id', deleteStudent);

export default router;
