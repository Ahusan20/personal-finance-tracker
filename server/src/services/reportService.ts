import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Transaction } from '../models/Transaction.js';
import { env } from '../config/env.js';
import { escapeHtml, sendMail } from './mailService.js';

export type MonthlySummary = {
  income: number;
  expenses: number;
  balance: number;
  categoryExpenses: Array<{ name: string; value: number }>;
};

export async function monthlySummary(
  userId: string,
  month: string,
): Promise<MonthlySummary> {
  const [year, monthNumber] = month.split('-').map(Number);
  const start = new Date(Date.UTC(year!, monthNumber! - 1, 1));
  const end = new Date(Date.UTC(year!, monthNumber!, 1));
  const objectId = new mongoose.Types.ObjectId(userId);

  const [summary] = await Transaction.aggregate([
    {
      $match: {
        userId: objectId,
        date: { $gte: start, $lt: end },
      },
    },
    {
      $group: {
        _id: null,
        income: {
          $sum: {
            $cond: [{ $eq: ['$type', 'income'] }, '$amountInMinorUnits', 0],
          },
        },
        expenses: {
          $sum: {
            $cond: [{ $eq: ['$type', 'expense'] }, '$amountInMinorUnits', 0],
          },
        },
      },
    },
  ]);

  const categoryExpenses = await Transaction.aggregate([
    {
      $match: {
        userId: objectId,
        type: 'expense',
        date: { $gte: start, $lt: end },
      },
    },
    { $group: { _id: '$category', value: { $sum: '$amountInMinorUnits' } } },
    { $sort: { value: -1 } },
  ]);

  const income = summary?.income ?? 0;
  const expenses = summary?.expenses ?? 0;
  return {
    income,
    expenses,
    balance: income - expenses,
    categoryExpenses: categoryExpenses.map((row) => ({
      name: row._id as string,
      value: row.value as number,
    })),
  };
}

export async function sendMonthlyReports(month: string) {
  const users = await User.find({ monthlyReportEnabled: true }).lean();
  let sent = 0;
  for (const user of users) {
    const summary = await monthlySummary(user._id.toString(), month);
    await sendMonthlyReportEmail(
      { name: user.name, email: user.email },
      summary,
      month,
    );
    sent += 1;
  }
  return { sent };
}

export async function sendMonthlyReportEmail(
  user: { name: string; email: string },
  summary: MonthlySummary,
  month: string,
) {
  if (!env.supportEmail) throw new Error('SUPPORT_EMAIL is not configured.');
  const money = (value: number) => `$${(value / 100).toFixed(2)}`;
  const categoryRows = summary.categoryExpenses
    .map(
      (item) =>
        `<li><strong>${escapeHtml(item.name)}:</strong> ${money(item.value)}</li>`,
    )
    .join('');

  await sendMail({
    to: user.email,
    subject: `Pennywise monthly report — ${month}`,
    text: [
      `Hi ${user.name},`,
      '',
      `Your Pennywise report for ${month}:`,
      `Income: ${money(summary.income)}`,
      `Expenses: ${money(summary.expenses)}`,
      `Balance: ${money(summary.balance)}`,
      '',
      'Category expenses:',
      ...summary.categoryExpenses.map(
        (item) => `${item.name}: ${money(item.value)}`,
      ),
    ].join('\n'),
    html: [
      `<p>Hi ${escapeHtml(user.name)},</p>`,
      `<h2>Pennywise report for ${escapeHtml(month)}</h2>`,
      `<p><strong>Income:</strong> ${money(summary.income)}<br/>`,
      `<strong>Expenses:</strong> ${money(summary.expenses)}<br/>`,
      `<strong>Balance:</strong> ${money(summary.balance)}</p>`,
      `<h3>Category expenses</h3><ul>${categoryRows}</ul>`,
    ].join(''),
  });
}
