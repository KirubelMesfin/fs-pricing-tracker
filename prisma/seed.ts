import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const SKUS = [
  'QSFP28-LR4','QSFP28-LR4-I','QSFPDD-LR4','QSFP28-CWDM4','SFPP-TUNE-80',
  'SFP10G-LR-I','QSFP100G-AOC-3M-AQ-I','QSFP28-ER4','QSFPDD-DR4++','QSFPDD-FR4-3'
];

async function main() {
  for (const internalSku of SKUS) {
    await prisma.skuRecord.upsert({
      where: { internalSku },
      create: { internalSku },
      update: {}
    });
  }
}

main().finally(async () => prisma.$disconnect());
