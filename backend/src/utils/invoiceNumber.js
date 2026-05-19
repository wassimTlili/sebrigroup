import prisma from '../config/db.js';

export async function generateInvoiceNumber(attempt = 0) {
  const year = new Date().getFullYear();
  const prefix = `FAC-${year}-`;

  const factures = await prisma.facture.findMany({
    where: { numeroFacture: { startsWith: prefix } },
    select: { numeroFacture: true },
  });

  let maxNumber = 0;
  for (const f of factures) {
    const n = parseInt(f.numeroFacture.slice(prefix.length), 10);
    if (Number.isFinite(n) && n > maxNumber) maxNumber = n;
  }

  const next = maxNumber + 1 + attempt;
  return `${prefix}${String(next).padStart(5, '0')}`;
}
