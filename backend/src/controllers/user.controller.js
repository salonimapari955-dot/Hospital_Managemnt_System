import * as userService from '../services/user.service.js';

export async function createUser(req, res) {
  const user = await userService.createUser(req.user, req.body);

  return res.status(201).json({
    success: true,
    message: 'User created successfully',
    data: {
      user,
    },
  });
}

export async function listUsers(req, res) {
  const result = await userService.listUsers(req.validatedQuery);

  return res.status(200).json({
    success: true,
    data: result,
  });
}

export async function getUserById(req, res) {
  const user = await userService.getUserById(req.params.id);

  return res.status(200).json({
    success: true,
    data: {
      user,
    },
  });
}

export async function updateUser(req, res) {
  const user = await userService.updateUser(req.user, req.params.id, req.body);

  return res.status(200).json({
    success: true,
    message: 'User updated successfully',
    data: {
      user,
    },
  });
}

export async function updateUserStatus(req, res) {
  const user = await userService.updateUserStatus(
    req.user,
    req.params.id,
    req.body.status,
  );

  return res.status(200).json({
    success: true,
    message: 'User status updated successfully',
    data: {
      user,
    },
  });
}
