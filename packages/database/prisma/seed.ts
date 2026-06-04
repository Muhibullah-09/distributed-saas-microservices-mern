import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const products = [
  {
    id: "wireless-headphones",
    name: "Wireless Headphones",
    description: "Comfortable over-ear headphones with clear sound and long battery life.",
    price: 129.99,
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80",
    stock: 25,
  },
  {
    id: "mechanical-keyboard",
    name: "Mechanical Keyboard",
    description: "Compact mechanical keyboard with tactile switches and warm backlighting.",
    price: 89.99,
    imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1200&q=80",
    stock: 18,
  },
  {
    id: "smart-watch",
    name: "Smart Watch",
    description: "Everyday fitness tracking, notifications, and a bright always-on display.",
    price: 199.99,
    imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80",
    stock: 12,
  },
  {
    id: "portable-speaker",
    name: "Portable Speaker",
    description: "Water-resistant Bluetooth speaker with balanced room-filling sound.",
    price: 74.99,
    imageUrl: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=1200&q=80",
    stock: 30,
  },
  {
    id: "usb-c-hub",
    name: "USB-C Hub",
    description: "Seven-port aluminum hub with HDMI, USB, SD card, and power delivery.",
    price: 49.99,
    imageUrl: "https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=1200&q=80",
    stock: 40,
  },
];

async function main(): Promise<void> {
  for (const product of products) {
    await prisma.product.upsert({
      where: { id: product.id },
      update: product,
      create: product,
    });
  }

  console.log(`Seeded ${products.length} products`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
