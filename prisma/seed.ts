import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Admin (com role ADMIN)
  await prisma.admin.upsert({
    where: { email: "admin@shop.pt" },
    update: {},
    create: {
      email: "admin@shop.pt",
      name: "Admin",
      passwordHash: await bcrypt.hash("admin123", 10),
      role: "ADMIN",
    },
  });

  // Categorias
  const catDecor = await prisma.category.upsert({
    where: { name: "Decoração" },
    update: {},
    create: { name: "Decoração", slug: "decoracao" },
  });

  await prisma.category.upsert({
    where: { name: "Brinquedos" },
    update: {},
    create: { name: "Brinquedos", slug: "brinquedos" },
  });

  await prisma.category.upsert({
    where: { name: "Utilitários" },
    update: {},
    create: { name: "Utilitários", slug: "utilitarios" },
  });

  // Cores
  const colors = await Promise.all([
    prisma.color.create({
      data: { name: "Preto", hex: "#000000", material: "PLA", inStock: true },
    }),
    prisma.color.create({
      data: { name: "Branco", hex: "#FFFFFF", material: "PLA", inStock: true },
    }),
    prisma.color.create({
      data: { name: "Azul", hex: "#1E40AF", material: "PLA", inStock: true },
    }),
    prisma.color.create({
      data: {
        name: "Vermelho",
        hex: "#DC2626",
        material: "PETG",
        extraCost: 2,
        inStock: true,
      },
    }),
  ]);

  // Produto exemplo
  await prisma.product.create({
    data: {
      slug: "vaso-geometrico",
      title: "Vaso Geométrico",
      description: "Vaso decorativo com padrão geométrico.",
      categoryId: catDecor.id, // 🔑 agora é categoryId (CUID da categoria)
      basePrice: 25,
      printTimeH: 6,
      images: JSON.stringify([]),
      modelUrl: "https://modelviewer.dev/shared-assets/models/Astronaut.glb",
      maxSizeCm: 26,
      sizes: {
        create: [
          { label: "Pequeno", extraCost: 0 },
          { label: "Médio", extraCost: 10 },
          { label: "Grande", extraCost: 20 },
        ],
      },
      colors: { create: colors.map((c) => ({ colorId: c.id })) },
    },
  });

  console.log("✅ Seed concluído");
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());