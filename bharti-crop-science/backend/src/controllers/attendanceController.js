import { Attendance } from '../models/Attendance.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { getBusinessDate } from '../utils/dateUtils.js';
import { recordAuditLog } from '../services/auditService.js';

export async function markAttendance(req, res) {
  const { status } = req.body;
  const businessDate = getBusinessDate();

  const existing = await Attendance.findOne({
    employeeId: req.user._id,
    businessDate,
  });

  if (existing) {
    throw new AppError(
      `Attendance already marked as ${existing.status} for ${businessDate}`,
      409,
      'ATTENDANCE_ALREADY_MARKED'
    );
  }

  const record = await Attendance.create({
    employeeId: req.user._id,
    businessDate,
    status,
    approvalStatus: status === 'present' ? 'pending' : 'approved',
    markedAt: new Date(),
  });

  return sendSuccess(res, { attendance: record }, 'Attendance marked successfully', 201);
}

export async function getMyAttendance(req, res) {
  const { startDate, endDate, status, page, limit } = req.query;
  const filter = { employeeId: req.user._id };

  if (startDate || endDate) {
    filter.businessDate = {};
    if (startDate) filter.businessDate.$gte = startDate;
    if (endDate) filter.businessDate.$lte = endDate;
  }
  if (status && status !== 'all') {
    filter.status = status;
  }

  const today = getBusinessDate();
  const skip = (page - 1) * limit;

  const [records, total, todayRecord] = await Promise.all([
    Attendance.find(filter).sort({ businessDate: -1 }).skip(skip).limit(limit),
    Attendance.countDocuments(filter),
    Attendance.findOne({ employeeId: req.user._id, businessDate: today }),
  ]);

  return sendSuccess(
    res,
    {
      today: {
        businessDate: today,
        status: todayRecord ? todayRecord.status : 'not_marked',
        record: todayRecord || null,
      },
      records,
    },
    'Attendance history fetched',
    200,
    {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    }
  );
}

export async function listAllAttendance(req, res) {
  const { businessDate, startDate, endDate, employeeId, status, page, limit } = req.query;
  const filter = {};

  if (businessDate) {
    filter.businessDate = businessDate;
  } else if (startDate || endDate) {
    filter.businessDate = {};
    if (startDate) filter.businessDate.$gte = startDate;
    if (endDate) filter.businessDate.$lte = endDate;
  }

  if (employeeId) {
    filter.employeeId = employeeId;
  }
  if (status && status !== 'all') {
    filter.status = status;
  }

  const skip = (page - 1) * limit;
  const [records, total] = await Promise.all([
    Attendance.find(filter)
      .populate('employeeId', 'employeeId name department isActive')
      .populate('lastModifiedBy', 'employeeId name')
      .sort({ businessDate: -1, markedAt: -1 })
      .skip(skip)
      .limit(limit),
    Attendance.countDocuments(filter),
  ]);

  return sendSuccess(
    res,
    { records },
    'Attendance register fetched',
    200,
    {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    }
  );
}

export async function correctAttendance(req, res) {
  const { status, reason } = req.body;
  const record = await Attendance.findById(req.params.id);

  if (!record) {
    throw new AppError('Attendance record not found', 404, 'NOT_FOUND');
  }

  const before = {
    status: record.status,
    correctionReason: record.correctionReason,
  };

  record.status = status;
  record.lastModifiedBy = req.user._id;
  record.correctionReason = reason.trim();
  await record.save();

  await recordAuditLog({
    actorId: req.user._id,
    action: 'ATTENDANCE_CORRECTED',
    entityType: 'Attendance',
    entityId: record._id,
    reason: reason.trim(),
    before,
    after: {
      status: record.status,
      correctionReason: record.correctionReason,
    },
  });

  const populated = await Attendance.findById(record._id)
    .populate('employeeId', 'employeeId name department')
    .populate('lastModifiedBy', 'employeeId name');

  return sendSuccess(res, { attendance: populated }, 'Attendance corrected and audit-logged');
}

export async function approveAttendance(req, res) {
  const { approvalStatus, reason } = req.body;
  const record = await Attendance.findById(req.params.id);

  if (!record) {
    throw new AppError('Attendance record not found', 404, 'NOT_FOUND');
  }

  const before = {
    approvalStatus: record.approvalStatus,
    status: record.status,
  };

  record.approvalStatus = approvalStatus;
  record.approvedBy = req.user._id;
  record.approvedAt = new Date();
  if (reason) {
    record.correctionReason = reason.trim();
  }
  await record.save();

  await recordAuditLog({
    actorId: req.user._id,
    action: approvalStatus === 'approved' ? 'ATTENDANCE_APPROVED' : 'ATTENDANCE_REJECTED',
    entityType: 'Attendance',
    entityId: record._id,
    reason: reason?.trim() || `Admin ${approvalStatus} attendance`,
    before,
    after: {
      approvalStatus: record.approvalStatus,
      status: record.status,
    },
  });

  const populated = await Attendance.findById(record._id)
    .populate('employeeId', 'employeeId name department')
    .populate('approvedBy', 'employeeId name');

  return sendSuccess(res, { attendance: populated }, `Attendance ${approvalStatus}`);
}
