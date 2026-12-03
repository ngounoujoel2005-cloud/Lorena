import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { CATEGORIES_META, LOGISTICS_REGIONS, PRODUCTS } from '../src/user/data/catalog';
import { DEFAULT_STOREFRONT_SECTIONS } from '../src/admin/shared/storefrontMerchandisingStore';
import { prisma } from '../src/lib/prisma';

async function main() {
  for (const category of CATEGORIES_META) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { nameFr: category.labelFr, nameEn: category.labelEn, active: true },
      create: { id: category.slug, slug: category.slug, nameFr: category.labelFr, nameEn: category.labelEn },
    });
  }

  for (const item of PRODUCTS) {
    await prisma.product.upsert({
      where: { sku: item.sku },
      update: {
        categoryId: item.category,
        nameFr: item.nameFr,
        nameEn: item.nameEn,
        brand: item.brand,
        descriptionFr: item.descriptionFr,
        descriptionEn: item.descriptionEn,
        imageUrl: item.image,
        priceXaf: Math.round(item.price),
        comparePriceXaf: item.oldPrice ? Math.round(item.oldPrice) : null,
        stock: item.stockQty,
        warrantyMonths: item.warrantyMonths,
        homeSections: item.sections,
        status: item.stockQty > 0 ? 'PUBLISHED' : 'HIDDEN',
        publishedAt: item.stockQty > 0 ? new Date() : null,
      },
      create: {
        id: item.id,
        sku: item.sku,
        categoryId: item.category,
        nameFr: item.nameFr,
        nameEn: item.nameEn,
        brand: item.brand,
        descriptionFr: item.descriptionFr,
        descriptionEn: item.descriptionEn,
        imageUrl: item.image,
        priceXaf: Math.round(item.price),
        comparePriceXaf: item.oldPrice ? Math.round(item.oldPrice) : null,
        stock: item.stockQty,
        warrantyMonths: item.warrantyMonths,
        homeSections: item.sections,
        status: item.stockQty > 0 ? 'PUBLISHED' : 'HIDDEN',
        publishedAt: item.stockQty > 0 ? new Date() : null,
      },
    });
  }

  for (const region of LOGISTICS_REGIONS) {
    for (const city of region.cities) {
      for (const quarter of city.quarters) {
        await prisma.deliveryZone.upsert({
          where: { city_name: { city: city.name, name: quarter.name } },
          update: { feeXaf: Math.round(quarter.fee), etaHours: 48, active: true },
          create: { city: city.name, name: quarter.name, feeXaf: Math.round(quarter.fee), etaHours: 48, active: true },
        });
      }
    }
  }

  const now = Date.now();
  for (const promo of [
    { code: 'LORENA10', title: 'Réduction de bienvenue', discountPct: 10, discountAmountXaf: null },
    { code: 'BIENVENUE', title: 'Avantage de bienvenue', discountPct: null, discountAmountXaf: 5000 },
  ]) {
    await prisma.promotion.upsert({
      where: { code: promo.code },
      update: { ...promo, startsAt: new Date(now - 86400000), endsAt: new Date(now + 365 * 86400000), active: true },
      create: { ...promo, startsAt: new Date(now - 86400000), endsAt: new Date(now + 365 * 86400000), active: true },
    });
  }

  for (const [sortOrder, definition] of DEFAULT_STOREFRONT_SECTIONS.entries()) {
    const slug = definition.id;
    const shelf = await prisma.storefrontSection.upsert({
      where: { slug },
      update: {},
      create: { slug, titleFr: definition.titleFr, titleEn: definition.titleEn, descriptionFr: definition.descriptionFr, descriptionEn: definition.descriptionEn, kind: definition.kind, active: definition.active, sortOrder, categoryIds: definition.categoryIds ?? [] },
    });
    const products = definition.productIds.filter((id) => PRODUCTS.some((product) => product.id === id));
    for (const [index, productId] of products.entries()) {
      await prisma.storefrontSectionItem.upsert({ where: { sectionId_productId: { sectionId: shelf.id, productId } }, update: {}, create: { sectionId: shelf.id, productId, sortOrder: index } });
    }
  }
  const adminEmail = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  if (adminEmail && adminPassword) {
    const password = await bcrypt.hash(adminPassword, 12);
    const admin = await prisma.user.upsert({
      where: { email: adminEmail },
      update: { role: 'ADMIN', status: 'ACTIVE', twoFactorEnabled: true, emailVerified: true },
      create: { name: process.env.ADMIN_BOOTSTRAP_NAME || 'Administrateur Lorena', email: adminEmail, role: 'ADMIN', status: 'ACTIVE', twoFactorEnabled: true, emailVerified: true },
    });
    await prisma.account.upsert({
      where: { providerId_accountId: { providerId: 'credential', accountId: admin.id } },
      update: { password },
      create: { id: crypto.randomUUID(), providerId: 'credential', accountId: admin.id, userId: admin.id, password },
    });
    await prisma.twoFactor.upsert({
      where: { userId: admin.id },
      update: { verified: true },
      create: { id: crypto.randomUUID(), userId: admin.id, secret: 'otp-only-admin-account', backupCodes: '[]', verified: true },
    });
  }
}

main()
  .then(async () => { await prisma.$disconnect(); })
  .catch(async (error) => { console.error('Prisma seed failed:', error); await prisma.$disconnect(); process.exitCode = 1; });
