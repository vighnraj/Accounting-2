// src/routes/subgroup.routes.js
import express from 'express';
import { 
  createSubgroup, 
  getAllSubgroups, 
  getSubgroupById, 
  updateSubgroup, 
  deleteSubgroup 
} from '../controllers/subgroup.controller.js';

const router = express.Router();

// Create a new subgroup
router.post('/', createSubgroup);

// Get all subgroups for a specific company
router.get('/company/:company_id', getAllSubgroups);

// Get a specific subgroup by ID and company ID
router.get('/:id/company/:company_id', getSubgroupById);

// Update a subgroup by ID and company ID
router.put('/:id/company/:company_id', updateSubgroup);

// Delete a subgroup by ID and company ID
router.delete('/:id/company/:company_id', deleteSubgroup);

export default router;