import { Router } from 'express';
import * as userController from '../controllers/user.controller.js';
import {
  authenticateUser,
  authorizeRoles,
} from '../middleware/auth.middleware.js';
import {
  validateBody,
  validateQuery,
} from '../middleware/validate.middleware.js';
import { ROLES } from '../utils/roles.js';
import {
  createUserSchema,
  listUsersQuerySchema,
  updateUserSchema,
  updateUserStatusSchema,
} from '../validators/user.validator.js';

const router = Router();

router.use(
  authenticateUser,
  authorizeRoles(ROLES.SUPER_ADMIN, ROLES.HOSPITAL_ADMIN),
);

router
  .route('/')
  .post(validateBody(createUserSchema), userController.createUser)
  .get(validateQuery(listUsersQuerySchema), userController.listUsers);

router
  .route('/:id')
  .get(userController.getUserById)
  .patch(validateBody(updateUserSchema), userController.updateUser);

router.patch(
  '/:id/status',
  validateBody(updateUserStatusSchema),
  userController.updateUserStatus,
);

export default router;
