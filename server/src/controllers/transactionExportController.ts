import type { NextFunction, Request, Response } from 'express';
import PDFDocument from 'pdfkit';
import { getAuthenticatedUserId } from '../utils/auth.js';
import { listTransactions } from '../services/transactionService.js';
import { dashboardQuerySchema } from '../utils/validation.js';

type ExportTransaction = {
  type: 'income' | 'expense';
  amountInMinorUnits: number;
  category: string;
  note: string;
  date: Date | string;
};

function csvValue(value: string | number): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

async function exportItems(req: Request): Promise<ExportTransaction[]> {
  const filters = dashboardQuerySchema.parse(req.query);
  const sort = req.query.sort === 'date_asc' ? 'date_asc' : 'date_desc';
  const result = await listTransactions(getAuthenticatedUserId(req), {
    ...filters,
    sort,
    page: 1,
    limit: 1000,
  });
  return result.items as ExportTransaction[];
}

export async function exportCsvController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const items = await exportItems(req);
    const rows = [
      ['Date', 'Type', 'Category', 'Amount', 'Note'],
      ...items.map((item) => [
        new Date(item.date).toISOString().slice(0, 10),
        item.type,
        item.category,
        (item.amountInMinorUnits / 100).toFixed(2),
        item.note,
      ]),
    ];
    const csv = rows.map((row) => row.map(csvValue).join(',')).join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="pennywise-transactions.csv"',
    );
    res.send(`\uFEFF${csv}`);
  } catch (error) {
    next(error);
  }
}

export async function exportPdfController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const items = await exportItems(req);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="pennywise-transactions.pdf"',
    );
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    doc.pipe(res);
    doc.fontSize(20).text('Pennywise Transaction Export', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(`Generated ${new Date().toISOString().slice(0, 10)}`);
    doc.moveDown();

    for (const item of items) {
      const sign = item.type === 'income' ? '+' : '-';
      doc
        .fontSize(11)
        .text(
          `${new Date(item.date).toISOString().slice(0, 10)}  ${item.category}`,
          { continued: true },
        )
        .text(
          `  ${sign}$${(item.amountInMinorUnits / 100).toFixed(2)}`,
          { align: 'right' },
        );
      if (item.note) doc.fontSize(9).fillColor('#64748b').text(item.note);
      doc.fillColor('#000000').moveDown(0.45);
    }
    doc.end();
  } catch (error) {
    next(error);
  }
}
