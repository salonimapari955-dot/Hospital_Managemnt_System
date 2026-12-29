import * as departmentService from '../services/department.service.js';

export async function createDepartment(req, res) {
  const department = await departmentService.createDepartment(req.user, req.body);

  return res.status(201).json({
    success: true,
    message: 'Department created successfully',
    data: {
      department,
    },
  });
}

export async function listDepartments(req, res) {
  const result = await departmentService.listDepartments(req.validatedQuery);

  return res.status(200).json({
    success: true,
    data: result,
  });
}

export async function getDepartmentById(req, res) {
  const department = await departmentService.getDepartmentById(req.params.id);

  return res.status(200).json({
    success: true,
    data: {
      department,
    },
  });
}

export async function updateDepartment(req, res) {
  const department = await departmentService.updateDepartment(
    req.params.id,
    req.body,
  );

  return res.status(200).json({
    success: true,
    message: 'Department updated successfully',
    data: {
      department,
    },
  });
}

export async function updateDepartmentStatus(req, res) {
  const department = await departmentService.updateDepartmentStatus(
    req.params.id,
    req.body.status,
  );

  return res.status(200).json({
    success: true,
    message: 'Department status updated successfully',
    data: {
      department,
    },
  });
}

export async function getDepartmentDoctors(req, res) {
  const result = await departmentService.getDepartmentDoctors(req.params.id);

  return res.status(200).json({
    success: true,
    data: result,
  });
}
