import crypto from 'crypto';
import { Order } from '../models/Order.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { getBusinessDate } from '../utils/dateUtils.js';
import { toMinorUnits } from '../utils/moneyUtils.js';

function generateOrderNumber(businessDate) {
  const datePart = businessDate.replace(/-/g, '');
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `ORD-${datePart}-${randPart}`;
}

export async function createOrder(req, res) {
  const { customerName, customerPhone, customerAddress, items, remarks } = req.body;
  const businessDate = getBusinessDate();

  let totalAmountMinor = 0;
  const computedItems = items.map((item) => {
    const unitPriceMinor = toMinorUnits(item.unitPrice);
    const lineTotalMinor = Math.round(item.quantity * unitPriceMinor);
    totalAmountMinor += lineTotalMinor;
    return {
      productName: item.productName.trim(),
      quantity: item.quantity,
      unit: item.unit?.trim() || 'unit',
      unitPriceMinor,
      lineTotalMinor,
    };
  });

  const order = await Order.create({
    orderNumber: generateOrderNumber(businessDate),
    employeeId: req.user._id,
    customerName: customerName.trim(),
    customerPhone: customerPhone?.trim() || '',
    customerAddress: customerAddress?.trim() || '',
    items: computedItems,
    totalAmountMinor,
    businessDate,
    remarks: remarks?.trim() || '',
  });

  return sendSuccess(res, { order }, 'Order created successfully', 201);
}

function buildOrderFilter(query, forcedEmployeeId = null) {
  const { startDate, endDate, employeeId, customerName, productName } = query;
  const filter = {};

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

  if (productName) {
    filter['items.productName'] = new RegExp(
      productName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      'i'
    );
  }

  return filter;
}

export async function getMyOrders(req, res) {
  const { page, limit } = req.query;
  const filter = buildOrderFilter(req.query, req.user._id);
  const skip = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);

  return sendSuccess(res, { orders }, 'My orders fetched', 200, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
  });
}

export async function listAllOrders(req, res) {
  const { page, limit } = req.query;
  const filter = buildOrderFilter(req.query);
  const skip = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('employeeId', 'employeeId name department')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments(filter),
  ]);

  return sendSuccess(res, { orders }, 'Orders register fetched', 200, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
  });
}

export async function getOrderById(req, res) {
  const order = await Order.findById(req.params.id).populate(
    'employeeId',
    'employeeId name department'
  );
  if (!order) {
    throw new AppError('Order not found', 404, 'NOT_FOUND');
  }

  const ownerId = order.employeeId?._id?.toString() || order.employeeId?.toString();
  if (req.user.role !== 'admin' && ownerId !== req.user._id.toString()) {
    throw new AppError('You do not have permission to view this order', 403, 'FORBIDDEN');
  }

  return sendSuccess(res, { order }, 'Order details fetched');
}
