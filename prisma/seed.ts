import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.inventory.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.product.deleteMany();
  await prisma.warehouse.deleteMany();

  const warehouse1 = await prisma.warehouse.create({
    data: {
      name: "Bangalore Warehouse",
      location: "Bangalore",
    },
  });

  const warehouse2 = await prisma.warehouse.create({
    data: {
      name: "Hyderabad Warehouse",
      location: "Hyderabad",
    },
  });

  const iphone = await prisma.product.create({
    data: {
      name: "iPhone 15",
      sku: "IPHONE15",
    },
  });

  const macbook = await prisma.product.create({
    data: {
      name: "MacBook Pro",
      sku: "MACBOOKPRO",
    },
  });

  await prisma.inventory.createMany({
    data: [
      {
        productId: iphone.id,
        warehouseId: warehouse1.id,
        totalUnits: 10,
      },
      {
        productId: iphone.id,
        warehouseId: warehouse2.id,
        totalUnits: 5,
      },
      {
        productId: macbook.id,
        warehouseId: warehouse1.id,
        totalUnits: 7,
      },
      {
        productId: macbook.id,
        warehouseId: warehouse2.id,
        totalUnits: 3,
      },
    ],
  });

  console.log("Seed complete");
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });