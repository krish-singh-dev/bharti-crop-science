import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { createApp } from '../src/app.js';
import { User } from '../src/models/User.js';
import { AuditLog } from '../src/models/AuditLog.js';

let mongod;
let app;
let adminAgent;
let emp1Agent;
let emp2Agent;
let emp1Id;
let emp2Id;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDB(mongod.getUri());
  app = createApp();

  const passwordHash = await bcrypt.hash('Password@123', 10);
  await User.create({
    employeeId: 'BCS-ADM-01',
    name: 'Admin User',
    email: 'admin@test.local',
    passwordHash,
    role: 'admin',
    isActive: true,
  });

  const emp1 = await User.create({
    employeeId: 'BCS-EMP-01',
    name: 'Ramesh Kumar',
    email: 'ramesh@test.local',
    department: 'Sales',
    passwordHash,
    role: 'employee',
    isActive: true,
  });
  emp1Id = emp1._id.toString();

  const emp2 = await User.create({
    employeeId: 'BCS-EMP-02',
    name: 'Suresh Patel',
    email: 'suresh@test.local',
    department: 'Sales',
    passwordHash,
    role: 'employee',
    isActive: true,
  });
  emp2Id = emp2._id.toString();

  adminAgent = request.agent(app);
  await adminAgent.post('/api/auth/login').send({
    identifier: 'BCS-ADM-01',
    password: 'Password@123',
  });

  emp1Agent = request.agent(app);
  await emp1Agent.post('/api/auth/login').send({
    identifier: 'ramesh@test.local',
    password: 'Password@123',
  });

  emp2Agent = request.agent(app);
  await emp2Agent.post('/api/auth/login').send({
    identifier: 'BCS-EMP-02',
    password: 'Password@123',
  });
});

afterAll(async () => {
  await disconnectDB();
  if (mongod) {
    await mongod.stop();
  }
});

describe('Bharti Crop Science API', () => {
  it('returns health status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('blocks employee from admin routes', async () => {
    const res = await emp1Agent.get('/api/employees');
    expect(res.status).toBe(403);
  });

  it('enforces attendance once per day and allows admin correction with audit log', async () => {
    const mark1 = await emp1Agent.post('/api/attendance').send({ status: 'present' });
    expect(mark1.status).toBe(201);
    expect(mark1.body.data.attendance.status).toBe('present');

    const dup = await emp1Agent.post('/api/attendance').send({ status: 'absent' });
    expect(dup.status).toBe(409);

    const attId = mark1.body.data.attendance._id;
    const badCorrect = await adminAgent.patch(`/api/attendance/${attId}`).send({
      status: 'absent',
      reason: 'no',
    });
    expect(badCorrect.status).toBe(400);

    const correct = await adminAgent.patch(`/api/attendance/${attId}`).send({
      status: 'absent',
      reason: 'Employee was on field leave',
    });
    expect(correct.status).toBe(200);
    expect(correct.body.data.attendance.status).toBe('absent');

    const logs = await AuditLog.find({ entityId: attId });
    expect(logs.length).toBe(1);
    expect(logs[0].action).toBe('ATTENDANCE_CORRECTED');
  });

  it('calculates order totals server-side and enforces ownership', async () => {
    const createRes = await emp1Agent.post('/api/orders').send({
      customerName: 'Kisan Agro Center',
      items: [
        { productName: 'BioGrow 500ml', quantity: 2, unit: 'bottle', unitPrice: 250.5 },
        { productName: 'RootMax 1kg', quantity: 1, unit: 'pack', unitPrice: 100 },
      ],
    });
    expect(createRes.status).toBe(201);
    const order = createRes.body.data.order;
    expect(order.totalAmountMinor).toBe(60100); // 2 * 25050 + 1 * 10000 = 60100 paise

    // Emp2 cannot view Emp1's order
    const forbidden = await emp2Agent.get(`/api/orders/${order._id}`);
    expect(forbidden.status).toBe(403);

    // Admin can view Emp1's order
    const adminView = await adminAgent.get(`/api/orders/${order._id}`);
    expect(adminView.status).toBe(200);
  });

  it('records multiple collections and aggregates daily total accurately', async () => {
    const c1 = await emp1Agent.post('/api/collections').send({
      customerName: 'Kisan Agro Center',
      amount: 1500,
      paymentMode: 'upi',
      referenceNumber: 'UPI123',
    });
    expect(c1.status).toBe(201);

    const c2 = await emp1Agent.post('/api/collections').send({
      customerName: 'Green Valley Traders',
      amount: 500.25,
      paymentMode: 'cash',
    });
    expect(c2.status).toBe(201);

    const myCol = await emp1Agent.get('/api/collections/my');
    expect(myCol.status).toBe(200);
    expect(myCol.body.data.todaySummary.totalAmountMinor).toBe(200025);
    expect(myCol.body.data.todaySummary.count).toBe(2);

    // Emp2 cannot view Emp1's collection
    const forbidden = await emp2Agent.get(`/api/collections/${c1.body.data.collection._id}`);
    expect(forbidden.status).toBe(403);
  });

  it('blocks deactivated employee from logging in', async () => {
    const deactivate = await adminAgent
      .patch(`/api/employees/${emp2Id}/status`)
      .send({ isActive: false });
    expect(deactivate.status).toBe(200);

    const loginRes = await request(app).post('/api/auth/login').send({
      identifier: 'BCS-EMP-02',
      password: 'Password@123',
    });
    expect(loginRes.status).toBe(403);
  });
});
