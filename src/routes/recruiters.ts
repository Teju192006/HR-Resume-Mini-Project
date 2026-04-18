import { Router } from 'express';
import { getAllCompanies, getCompanyById, createCompany, updateCompany, updateCompanyStatus, deleteCompany } from '../controllers/recruiterController';

const router = Router();

router.get('/', getAllCompanies);
router.get('/:id', getCompanyById);
router.post('/', createCompany);
router.put('/:id', updateCompany);
router.patch('/:id/status', updateCompanyStatus);
router.delete('/:id', deleteCompany);

export default router;
