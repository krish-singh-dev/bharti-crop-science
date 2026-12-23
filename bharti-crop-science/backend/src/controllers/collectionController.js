import crypto from 'crypto';
import { Collection } from '../models/Collection.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { getBusinessDate } from '../utils/dateUtils.js';
import { toMinorUnits } from '../utils/moneyUtils.js';

function generateCollectionNumber(businessDate) {
  const datePart = businessDate.replace(/-/g, '');
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `COL-${datePart}-${randPart}`;
}

export async function createCollection(req, res) {
  const { customerName, amount, paymentMode, referenceNumber, remarks } = req.body;
  const businessDate = getBusinessDate();
  const amountMinor = toMinorUnits(amount);

  if (amountMinor <= 0) {
    throw new AppError('Collection amount must be greater than 0', 400, 'INVALID_AMOUNT');
  }

  const collection = await Collection.create({
    collectionNumber: generateCollectionNumber(businessDate),
    employeeId: req.user._id,
    customerName: customerName.trim(),
    amountMinor,
    paymentMode,
    referenceNumber: referenceNumber?.trim() || '',
    businessDate,
    remarks: remarks?.trim() || '',
    status: 'active',
  });

  return sendSuccess(res, { collection }, 'Collection recorded successfully', 201);
}

function buildCollectionFilter(query, forcedEmployeeId = null) {
  const { startDate, endDate, employeeId, customerName, paymentMode } = query;
  const filter = { status: 'active' };

  if (forcedEmployeeId) {
    filter.employeeId = forcedEmployeeId;
  } else if (employeeId) {
    filter.employeeId = employeeId;
  }

  if (startDate || endDate) {
    filter.businessDate = {};
    if (startDate) filter.businessDate.$gte = startDate;
    if (endDate) filter.businessDate.$lte = endDate;
  }

  if (customerName) {
    filter.customerName = new RegExp(customerName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }

  if (paymentMode && paymentMode !== 'all') {
    filter.paymentMode = paymentMode;
  }

  return filter;
}

export async function getMyCollections(req, res) {
  const { page, limit } = req.query;
  const filter = buildCollectionFilter(req.query, req.user._id);
  const skip = (page - 1) * limit;
  const today = getBusinessDate();

  const [collections, total, todayAgg] = await Promise.all([
    Collection.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Collection.countDocuments(filter),
    Collection.aggregate([
      {
        $match: {
          employeeId: req.user._id,
          businessDate: today,
          status: 'active',
        },
      },
      {
        $group: {
          _id: null,
          totalAmountMinor: { $sum: '$amountMinor' },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const todaySummary = todayAgg[0] || { totalAmountMinor: 0, count: 0 };

  return sendSuccess(
    res,
    {
      todaySummary: {
        businessDate: today,
        totalAmountMinor: todaySummary.totalAmountMinor,
        count: todaySummary.count,
      },
      collections,
    },
    'My collections fetched',
    200,
    {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    }
  );
}

export async function listAllCollections(req, res) {
  const { page, limit } = req.query;
  const filter = buildCollectionFilter(req.query);
  const skip = (page - 1) * limit;

  const [collections, total, totalAgg] = await Promise.all([
    Collection.find(filter)
      .populate('employeeId', 'employeeId name department')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Collection.countDocuments(filter),
    Collection.aggregate([
      { $match: filter },
      { $group: { _id: null, totalAmountMinor: { $sum: '$amountMinor' } } },
    ]),
  ]);

  return sendSuccess(
    res,
    {
      collections,
      summary: {
        totalAmountMinor: totalAgg[0]?.totalAmountMinor || 0,
      },
    },
    'Collections register fetched',
    200,
    {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    }
  );
}

export async function getCollectionById(req, res) {
  const collection = await Collection.findById(req.params.id).populate(
    'employeeId',
    'employeeId name department'
  );
  if (!collection) {
    throw new AppError('Collection not found', 404, 'NOT_FOUND');
  }

  const ownerId = collection.employeeId?._id?.toString() || collection.employeeId?.toString();
  if (req.user.role !== 'admin' && ownerId !== req.user._id.toString()) {
    throw new AppError('You do not have permission to view this collection', 403, 'FORBIDDEN');
  }

  return sendSuccess(res, { collection }, 'Collection details fetched');
}
