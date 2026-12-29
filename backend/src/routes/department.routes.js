import { Router } from 'express';
import * as departmentController from '../controllers/department.controller.js';
import {
  authenticateUser,
  authorizeRoles,
} from '../middleware/auth.middleware.js';
import {
  validateBody,
  validateQuery,
} from '../middleware/validate.middleware.js';
import { ROLES, ROLE_VALUES } from '../utils/roles.js';
import {
  createDepartmentSchema,
  listDepartmentsQuerySchema,
  updateDepartmentSchema,
  updateDepartmentStatusSchema,
} from '../validators/department.validator.js';

const router = Router();

const requireDepartmentAdmin = authorizeRoles(
  ROLES.SUPER_ADMIN,
  ROLES.HOSPITAL_ADMIN,
);

router.use(authenticateUser, authorizeRoles(...ROLE_VALUES));

router
  .route('/')
  .post(
    requireDepartmentAdmin,
    validateBody(createDepartmentSchema),
    departmentController.createDepartment,
  )
  .get(
    validateQuery(listDepartmentsQuerySchema),
    departmentController.listDepartments,
  );

router.get('/:id/doctors', departmentController.getDepartmentDoctors);

router
  .route('/:id')
  .get(departmentController.getDepartmentById)
  .patch(
    requireDepartmentAdmin,
    validateBody(updateDepartmentSchema),
    departmentController.updateDepartment,
  );

router.patch(
  '/:id/status',
  requireDepartmentAdmin,
  validateBody(updateDepartmentStatusSchema),
  departmentController.updateDepartmentStatus,
);

export default router;
