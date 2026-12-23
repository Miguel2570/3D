import { prisma } from "@/lib/prisma";
import { OrderSchema } from "@/lib/validators";
import { ok, err, handleError } from "@/lib/api-helpers";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const data = OrderSchema.parse(await req.json());

    const items: {
      productId: string;
      productTitle: string;
      colorId: string;
      colorName: string;
      sizeId: string | null;
      sizeLabel: string | null;
      sizeXcm: number | null;
      sizeYcm: number | null;
      sizeZcm: number | null;
      quantity: number;
      unitPrice: number;
      subtotal: number;
    }[] = [];

    for (const it of data.items) {
      const product = await prisma.product.findUnique({
        where: { id: it.productId },
      });
      if (!product || !product.active) return err("Produto inválido", 400);

      const color = await prisma.color.findUnique({
        where: { id: it.colorId },
      });
      if (!color || !color.inStock) return err("Cor indisponível", 400);

      const maxCm = product.maxSizeCm ?? 26;
      const maxVolume = maxCm ** 3;

      let volumeRatio = 1;
      if (it.sizeXcm && it.sizeYcm && it.sizeZcm) {
        if (it.sizeXcm > maxCm || it.sizeYcm > maxCm || it.sizeZcm > maxCm)
          return err(`Dimensão máxima excedida (${maxCm} cm)`, 400);
        const volume = it.sizeXcm * it.sizeYcm * it.sizeZcm;
        volumeRatio = volume / maxVolume;
      }

      const unitPrice = product.basePrice * volumeRatio + color.extraCost;

      items.push({
        productId: product.id,
        productTitle: product.title,
        colorId: color.id,
        colorName: `${color.name} (${color.material})`,
        sizeId: null,
        sizeLabel: null,
        sizeXcm: it.sizeXcm ?? null,
        sizeYcm: it.sizeYcm ?? null,
        sizeZcm: it.sizeZcm ?? null,
        quantity: it.quantity,
        unitPrice,
        subtotal: unitPrice * it.quantity,
      });
    }

    const reference =
      "ORC-" +
      Date.now().toString(36).toUpperCase() +
      Math.random().toString(36).slice(2, 6).toUpperCase();

    const order = await prisma.order.create({
      data: {
        reference,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        address: data.address,
        notes: data.notes,
        total: 0,
        items: { create: items },
      },
      include: { items: true },
    });

    return ok(order, 201);
  } catch (e) {
    return handleError(e);
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const orders = await prisma.order.findMany({
      where: status ? { status } : {},
      include: {
        items: {
          include: {
            product: {
              select: { images: true, modelUrl: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return ok(orders);
  } catch (e) {
    return handleError(e);
  }
}