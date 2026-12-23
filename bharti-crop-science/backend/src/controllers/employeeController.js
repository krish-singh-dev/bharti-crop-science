import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { recordAuditLog } from '../services/auditService.js';

export async function createEmployee(req, res) {
  const { employeeId, name, email, phone, department, password, role } = req.body;

  const normalizedEmpId = employeeId.trim().toUpperCase();
  const normalizedEmail = email ? email.trim().toLowerCase() : undefined;

  const existing = await User.findOne({
    $or: [
      { employeeId: normalizedEmpId },
      ...(normalizedEmail ? [{ email: normalizedEmail }] : []),
    ],
  });

  if (existing) {
    throw new AppError('Employee ID or email already exists', 409, 'DUPLICATE_EMPLOYEE');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    employeeId: normalizedEmpId,
    name: name.trim(),
    ...(normalizedEmail ? { email: normalizedEmail } : {}),
    phone: phone?.trim() || '',
    department: department?.trim() || '',
    passwordHash,
    role: role || 'employee',
    isActive: true,
  });

  await recordAuditLog({
    actorId: req.user._id,
    action: 'EMPLOYEE_CREATED',
    entityType: 'User',
    entityId: user._id,
    reason: 'Admin created employee account',
    after: {
      employeeId: user.employeeId,
      name: user.name,
      role: user.role,
      isActive: user.isActive,
    },
  });

  return sendSuccess(res, { employee: user.toJSON() }, 'Employee created successfully', 201);
}

export async function listEmployees(req, res) {
  const { search, isActive, role, page, limit } = req.query;
  const filter = {};

  if (role !== 'all') {
    filter.role = role;
  }
  if (isActive !== 'all') {
    filter.isActive = isActive === 'true';
  }
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { employeeId: regex }, { email: regex }, { department: regex }];
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  return sendSuccess(
    res,
    { employees: items },
    'Employees fetched',
    200,
    {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    }
  );
}

export async function getEmployeeById(req, res) {
  const employee = await User.findById(req.params.id);
  if (!employee) {
    throw new AppError('Employee not found', 404, 'NOT_FOUND');
  }
  return sendSuccess(res, { employee }, 'Employee fetched');
}

export async function updateEmployee(req, res) {
  const employee = await User.findById(req.params.id);
  if (!employee) {
    throw new AppError('Employee not found', 404, 'NOT_FOUND');
  }

  const before = {
    name: employee.name,
    email: employee.email,
    phone: employee.phone,
    department: employee.department,
  };

  const { name, email, phone, department, password } = req.body;
  if (name !== undefined) employee.name = name.trim();
  if (email !== undefined) employee.email = email ? email.trim().toLowerCase() : undefined;
  if (phone !== undefined) employee.phone = phone.trim();
  if (department !== undefined) employee.department = department.trim();
  if (password) {
    employee.passwordHash = await bcrypt.hash(password, 12);
  }

  await employee.save();

  await recordAuditLog({
    actorId: req.user._id,
    action: 'EMPLOYEE_UPDATED',
    entityType: 'User',
    entityId: employee._id,
    reason: 'Admin updated employee profile',
    before,
    after: {
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      department: employee.department,
    },
  });

  return sendSuccess(res, { employee: employee.toJSON() }, 'Employee updated successfully');
}

export async function updateEmployeeStatus(req, res) {
  const employee = await User.findById(req.params.id);
  if (!employee) {
    throw new AppError('Employee not found', 404, 'NOT_FOUND');
  }

  if (employee._id.toString() === req.user._id.toString() && !req.body.isActive) {
    throw new AppError('You cannot deactivate your own account', 400, 'SELF_DEACTIVATION_DENIED');
  }

  const before = { isActive: employee.isActive };
  employee.isActive = req.body.isActive;
  await employee.save();

  await recordAuditLog({
    actorId: req.user._id,
    action: employee.isActive ? 'EMPLOYEE_ACTIVATED' : 'EMPLOYEE_DEACTIVATED',
    entityType: 'User',
    entityId: employee._id,
    reason: `Admin ${employee.isActive ? 'activated' : 'deactivated'} employee`,
    before,
    after: { isActive: employee.isActive },
  });

  return sendSuccess(
    res,
    { employee: employee.toJSON() },
    `Employee ${employee.isActive ? 'activated' : 'deactivated'} successfully`
  );
}
