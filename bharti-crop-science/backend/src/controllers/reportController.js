import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import { User } from '../models/User.js';
import { Attendance } from '../models/Attendance.js';
import { Order } from '../models/Order.js';
import { Collection } from '../models/Collection.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { getBusinessDate, getDateRangeList, getDefaultDateRange } from '../utils/dateUtils.js';
import { toMajorUnits, formatINR } from '../utils/moneyUtils.js';

export async function getAdminDashboard(req, res) {
  const defaultRange = getDefaultDateRange(14);
  const startDate = req.query.startDate || defaultRange.startDate;
  const endDate = req.query.endDate || defaultRange.endDate;
  const today = getBusinessDate();

  const [
    activeEmployeesCount,
    todayAttendanceList,
    orderAgg,
    collectionAgg,
    orderTrendAgg,
    collectionTrendAgg,
    empCollectionAgg,
    recentOrders,
    recentCollections,
  ] = await Promise.all([
    User.countDocuments({ role: 'employee', isActive: true }),
    Attendance.find({ businessDate: today }).select('status employeeId'),
    Order.aggregate([
      { $match: { businessDate: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          totalAmountMinor: { $sum: '$totalAmountMinor' },
        },
      },
    ]),
    Collection.aggregate([
      {
        $match: {
          businessDate: { $gte: startDate, $lte: endDate },
          status: 'active',
        },
      },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          totalAmountMinor: { $sum: '$amountMinor' },
        },
      },
    ]),
    Order.aggregate([
      { $match: { businessDate: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id: '$businessDate',
          count: { $sum: 1 },
          totalAmountMinor: { $sum: '$totalAmountMinor' },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Collection.aggregate([
      {
        $match: {
          businessDate: { $gte: startDate, $lte: endDate },
          status: 'active',
        },
      },
      {
        $group: {
          _id: '$businessDate',
          count: { $sum: 1 },
          totalAmountMinor: { $sum: '$amountMinor' },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Collection.aggregate([
      {
        $match: {
          businessDate: { $gte: startDate, $lte: endDate },
          status: 'active',
        },
      },
      {
        $group: {
          _id: '$employeeId',
          count: { $sum: 1 },
          totalAmountMinor: { $sum: '$amountMinor' },
        },
      },
      { $sort: { totalAmountMinor: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'employee',
        },
      },
      { $unwind: { path: '$employee', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          employeeId: '$_id',
          empCode: '$employee.employeeId',
          name: '$employee.name',
          count: 1,
          totalAmountMinor: 1,
        },
      },
    ]),
    Order.find({ businessDate: { $gte: startDate, $lte: endDate } })
      .populate('employeeId', 'employeeId name')
      .sort({ createdAt: -1 })
      .limit(5),
    Collection.find({
      businessDate: { $gte: startDate, $lte: endDate },
      status: 'active',
    })
      .populate('employeeId', 'employeeId name')
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  const presentToday = todayAttendanceList.filter((a) => a.status === 'present').length;
  const absentToday = todayAttendanceList.filter((a) => a.status === 'absent').length;
  const notMarkedToday = Math.max(0, activeEmployeesCount - (presentToday + absentToday));

  const dateList = getDateRangeList(startDate, endDate);
  const orderMap = new Map(orderTrendAgg.map((d) => [d._id, d]));
  const collectionMap = new Map(collectionTrendAgg.map((d) => [d._id, d]));

  const orderTrend = dateList.map((date) => ({
    businessDate: date,
    count: orderMap.get(date)?.count || 0,
    totalAmountMinor: orderMap.get(date)?.totalAmountMinor || 0,
    totalAmountRupees: toMajorUnits(orderMap.get(date)?.totalAmountMinor || 0),
  }));

  const collectionTrend = dateList.map((date) => ({
    businessDate: date,
    count: collectionMap.get(date)?.count || 0,
    totalAmountMinor: collectionMap.get(date)?.totalAmountMinor || 0,
    totalAmountRupees: toMajorUnits(collectionMap.get(date)?.totalAmountMinor || 0),
  }));

  return sendSuccess(
    res,
    {
      period: { startDate, endDate, today },
      cards: {
        activeEmployees: activeEmployeesCount,
        presentToday,
        absentToday,
        notMarkedToday,
        ordersCount: orderAgg[0]?.count || 0,
        orderValueMinor: orderAgg[0]?.totalAmountMinor || 0,
        collectionsCount: collectionAgg[0]?.count || 0,
        collectionTotalMinor: collectionAgg[0]?.totalAmountMinor || 0,
      },
      orderTrend,
      collectionTrend,
      employeeCollectionSummary: empCollectionAgg,
      recentOrders,
      recentCollections,
    },
    'Admin dashboard fetched'
  );
}

export async function getEmployeeDashboard(req, res) {
  const today = getBusinessDate();
  const employeeId = req.user._id;

  const [todayAttendance, todayOrdersAgg, todayCollectionsAgg, recentOrders, recentCollections] =
    await Promise.all([
      Attendance.findOne({ employeeId, businessDate: today }),
      Order.aggregate([
        { $match: { employeeId, businessDate: today } },
        {
          $group: {
            _id: null,
            count: { $sum: 1 },
            totalAmountMinor: { $sum: '$totalAmountMinor' },
          },
        },
      ]),
      Collection.aggregate([
        { $match: { employeeId, businessDate: today, status: 'active' } },
        {
          $group: {
            _id: null,
            count: { $sum: 1 },
            totalAmountMinor: { $sum: '$amountMinor' },
          },
        },
      ]),
      Order.find({ employeeId }).sort({ createdAt: -1 }).limit(5),
      Collection.find({ employeeId, status: 'active' }).sort({ createdAt: -1 }).limit(5),
    ]);

  return sendSuccess(
    res,
    {
      businessDate: today,
      employee: {
        id: req.user._id,
        employeeId: req.user.employeeId,
        name: req.user.name,
        department: req.user.department,
      },
      todayAttendance: todayAttendance ? todayAttendance.status : 'not_marked',
      todayOrdersCount: todayOrdersAgg[0]?.count || 0,
      todayOrderValueMinor: todayOrdersAgg[0]?.totalAmountMinor || 0,
      todayCollectionsCount: todayCollectionsAgg[0]?.count || 0,
      todayCollectionTotalMinor: todayCollectionsAgg[0]?.totalAmountMinor || 0,
      recentOrders,
      recentCollections,
    },
    'Employee dashboard fetched'
  );
}

async function sendExcelWorkbook(res, filename, sheetName, columns, rows) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(sheetName);
  sheet.columns = columns;
  sheet.getRow(1).font = { bold: true };
  rows.forEach((r) => sheet.addRow(r));

  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  await workbook.xlsx.write(res);
  res.end();
}

function sendPdfReport(res, filename, title, subtitle, headers, rows) {
  const doc = new PDFDocument({ margin: 36, size: 'A4', layout: 'landscape' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  doc.pipe(res);

  doc.fontSize(16).fillColor('#14532d').text('Bharti Crop Science', { align: 'left' });
  doc.fontSize(13).fillColor('#111827').text(title);
  if (subtitle) {
    doc.fontSize(9).fillColor('#4b5563').text(subtitle);
  }
  doc.moveDown(0.8);

  const colWidth = Math.floor((doc.page.width - 72) / headers.length);
  let y = doc.y;

  doc.fontSize(9).fillColor('#14532d');
  headers.forEach((h, i) => {
    doc.text(h, 36 + i * colWidth, y, { width: colWidth - 4, continued: false });
  });
  y += 16;
  doc.moveTo(36, y).lineTo(doc.page.width - 36, y).stroke('#d1d5db');
  y += 6;

  doc.fontSize(8.5).fillColor('#111827');
  rows.forEach((row) => {
    if (y > doc.page.height - 50) {
      doc.addPage();
      y = 36;
    }
    row.forEach((cell, i) => {
      doc.text(String(cell ?? ''), 36 + i * colWidth, y, { width: colWidth - 4 });
    });
    y += 16;
  });

  doc.end();
}

function buildDateFilter(query) {
  const filter = {};
  if (query.startDate || query.endDate) {
    filter.businessDate = {};
    if (query.startDate) filter.businessDate.$gte = query.startDate;
    if (query.endDate) filter.businessDate.$lte = query.endDate;
  }
  if (query.employeeId) {
    filter.employeeId = query.employeeId;
  }
  return filter;
}

export async function exportAttendanceReport(req, res) {
  const filter = buildDateFilter(req.query);
  if (req.query.status && req.query.status !== 'all') {
    filter.status = req.query.status;
  }
  const records = await Attendance.find(filter)
    .populate('employeeId', 'employeeId name department')
    .sort({ businessDate: -1 });

  const format = req.query.format || 'json';
  if (format === 'xlsx') {
    return sendExcelWorkbook(
      res,
      'attendance-report.xlsx',
      'Attendance',
      [
        { header: 'Date', key: 'businessDate', width: 14 },
        { header: 'Employee ID', key: 'empId', width: 16 },
        { header: 'Employee Name', key: 'name', width: 24 },
        { header: 'Department', key: 'department', width: 18 },
        { header: 'Status', key: 'status', width: 12 },
        { header: 'Correction Reason', key: 'reason', width: 30 },
      ],
      records.map((r) => ({
        businessDate: r.businessDate,
        empId: r.employeeId?.employeeId || '',
        name: r.employeeId?.name || '',
        department: r.employeeId?.department || '',
        status: r.status.toUpperCase(),
        reason: r.correctionReason || '',
      }))
    );
  }

  if (format === 'pdf') {
    return sendPdfReport(
      res,
      'attendance-report.pdf',
      'Attendance Report',
      `Generated on ${getBusinessDate()}`,
      ['Date', 'Employee ID', 'Name', 'Department', 'Status', 'Reason'],
      records.map((r) => [
        r.businessDate,
        r.employeeId?.employeeId || '',
        r.employeeId?.name || '',
        r.employeeId?.department || '',
        r.status.toUpperCase(),
        r.correctionReason || '-',
      ])
    );
  }

  return sendSuccess(res, { records }, 'Attendance report fetched');
}

export async function exportOrdersReport(req, res) {
  const filter = buildDateFilter(req.query);
  const orders = await Order.find(filter)
    .populate('employeeId', 'employeeId name')
    .sort({ createdAt: -1 });

  const format = req.query.format || 'json';
  if (format === 'xlsx') {
    return sendExcelWorkbook(
      res,
      'orders-report.xlsx',
      'Orders',
      [
        { header: 'Date', key: 'businessDate', width: 14 },
        { header: 'Order #', key: 'orderNumber', width: 22 },
        { header: 'Employee', key: 'employee', width: 24 },
        { header: 'Customer', key: 'customerName', width: 24 },
        { header: 'Items', key: 'itemCount', width: 10 },
        { header: 'Order Value (INR)', key: 'amount', width: 18 },
      ],
      orders.map((o) => ({
        businessDate: o.businessDate,
        orderNumber: o.orderNumber,
        employee: `${o.employeeId?.name || ''} (${o.employeeId?.employeeId || ''})`,
        customerName: o.customerName,
        itemCount: o.items.length,
        amount: toMajorUnits(o.totalAmountMinor),
      }))
    );
  }

  if (format === 'pdf') {
    return sendPdfReport(
      res,
      'orders-report.pdf',
      'Orders Report (Order Value - Not Collected Revenue)',
      `Generated on ${getBusinessDate()}`,
      ['Date', 'Order #', 'Employee', 'Customer', 'Items', 'Order Value'],
      orders.map((o) => [
        o.businessDate,
        o.orderNumber,
        o.employeeId?.name || '',
        o.customerName,
        o.items.length,
        formatINR(o.totalAmountMinor),
      ])
    );
  }

  return sendSuccess(res, { orders }, 'Orders report fetched');
}

export async function exportCollectionsReport(req, res) {
  const filter = { ...buildDateFilter(req.query), status: 'active' };
  if (req.query.paymentMode && req.query.paymentMode !== 'all') {
    filter.paymentMode = req.query.paymentMode;
  }

  const collections = await Collection.find(filter)
    .populate('employeeId', 'employeeId name')
    .sort({ createdAt: -1 });

  const format = req.query.format || 'json';
  if (format === 'xlsx') {
    return sendExcelWorkbook(
      res,
      'collections-report.xlsx',
      'Collections',
      [
        { header: 'Date', key: 'businessDate', width: 14 },
        { header: 'Collection #', key: 'collectionNumber', width: 22 },
        { header: 'Employee', key: 'employee', width: 24 },
        { header: 'Customer', key: 'customerName', width: 24 },
        { header: 'Payment Mode', key: 'paymentMode', width: 16 },
        { header: 'Reference', key: 'referenceNumber', width: 20 },
        { header: 'Amount (INR)', key: 'amount', width: 18 },
      ],
      collections.map((c) => ({
        businessDate: c.businessDate,
        collectionNumber: c.collectionNumber,
        employee: `${c.employeeId?.name || ''} (${c.employeeId?.employeeId || ''})`,
        customerName: c.customerName,
        paymentMode: c.paymentMode.toUpperCase(),
        referenceNumber: c.referenceNumber || '',
        amount: toMajorUnits(c.amountMinor),
      }))
    );
  }

  if (format === 'pdf') {
    return sendPdfReport(
      res,
      'collections-report.pdf',
      'Daily Collections Report',
      `Generated on ${getBusinessDate()}`,
      ['Date', 'Collection #', 'Employee', 'Customer', 'Mode', 'Amount'],
      collections.map((c) => [
        c.businessDate,
        c.collectionNumber,
        c.employeeId?.name || '',
        c.customerName,
        c.paymentMode.toUpperCase(),
        formatINR(c.amountMinor),
      ])
    );
  }

  return sendSuccess(res, { collections }, 'Collections report fetched');
}
