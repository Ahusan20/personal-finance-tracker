import request from 'supertest';
import { beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('../src/services/authService.js', async () => {
  const jwt = await import('jsonwebtoken');
  const user = {
    id: 'user-1',
    name: 'Test User',
    email: 'test@example.com',
    monthlyReportEnabled: true,
  };
  return {
    createToken: () => jwt.sign({}, process.env.JWT_SECRET!, {
      subject: user.id,
      expiresIn: '15m',
    }),
    register: vi.fn().mockResolvedValue(user),
    login: vi.fn().mockResolvedValue(user),
    findUserById: vi.fn().mockResolvedValue(user),
    updateMonthlyReportPreference: vi.fn().mockResolvedValue(user),
  };
});

vi.mock('../src/services/transactionService.js', () => ({
  createTransaction: vi.fn().mockResolvedValue({
    _id: 'transaction-1',
    type: 'expense',
    amountInMinorUnits: 1250,
    category: 'Food',
    note: 'Groceries',
    date: '2026-12-15T12:00:00.000Z',
  }),
  listTransactions: vi.fn().mockResolvedValue({
    items: [{
      _id: 'transaction-1',
      type: 'expense',
      amountInMinorUnits: 1250,
      category: 'Food',
      note: 'Groceries',
      date: '2026-12-15T12:00:00.000Z',
    }],
    pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
  }),
  updateTransaction: vi.fn(),
  deleteTransaction: vi.fn(),
  dashboardSummary: vi.fn(),
}));

vi.mock('../src/services/contactService.js', () => ({
  createContactSubmission: vi.fn().mockResolvedValue({
    _id: 'contact-1',
    status: 'new',
  }),
  sendContactEmail: vi.fn().mockResolvedValue(undefined),
  updateContactEmailStatus: vi.fn().mockResolvedValue(undefined),
}));

let app: typeof import('../src/app.js').app;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/test';
  process.env.JWT_SECRET = 'test-secret-that-is-long-enough';
  process.env.CLIENT_ORIGIN = 'http://localhost:5173';
  ({ app } = await import('../src/app.js'));
});

describe('Personal Finance API', () => {
  it('registers, authenticates, creates, and lists a transaction', async () => {
    const agent = request.agent(app);
    const register = await agent.post('/api/auth/register').send({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    });
    expect(register.status).toBe(201);
    expect(register.body.user.email).toBe('test@example.com');

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);

    const create = await agent.post('/api/transactions').send({
      type: 'expense',
      amountInMinorUnits: 1250,
      category: 'Food',
      note: 'Groceries',
      date: '2026-12-15T12:00:00.000Z',
    });
    expect(create.status).toBe(201);

    const list = await agent.get('/api/transactions');
    expect(list.status).toBe(200);
    expect(list.body.items).toHaveLength(1);
    expect(list.body.items[0].note).toBe('Groceries');
  });

  it('rejects protected routes without authentication', async () => {
    const response = await request(app).get('/api/transactions');
    expect(response.status).toBe(401);
  });

  it('stores a public contact submission', async () => {
    const response = await request(app).post('/api/contact').send({
      name: 'Contact User',
      email: 'contact@example.com',
      subject: 'Question about budgets',
      message: 'How do monthly budgets calculate progress?',
      website: '',
    });
    expect(response.status).toBe(201);
    expect(response.body.message).toContain('sent');
  });

  it('exports transactions as CSV', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      name: 'Export User',
      email: 'export@example.com',
      password: 'password123',
    });
    const response = await agent.get('/api/transactions/export.csv');
    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('text/csv');
    expect(response.text).toContain('Groceries');
  });

  it('exports transactions as PDF', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      name: 'PDF Export User',
      email: 'pdf-export@example.com',
      password: 'password123',
    });
    const response = await agent.get('/api/transactions/export.pdf');
    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('application/pdf');
  });

  it('updates the monthly report preference', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      name: 'Report Preference User',
      email: 'report-preference@example.com',
      password: 'password123',
    });
    const response = await agent.patch('/api/auth/monthly-report').send({
      enabled: false,
    });
    expect(response.status).toBe(200);
    expect(response.body.user.monthlyReportEnabled).toBe(true);
  });
});
