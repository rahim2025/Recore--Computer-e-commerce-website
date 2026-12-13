import "dotenv/config";
import { prisma } from "../src/server/db";
import { ensureAdmin } from "../src/server/services/users";

const categories = [
  { name: "Laptop", slug: "laptop" },
  { name: "Desktop", slug: "desktop" },
  { name: "Component", slug: "component" },
  { name: "Monitor", slug: "monitor" },
  { name: "Accessories", slug: "accessories" },
];

const brands = ["ASUS", "Acer", "HP", "Lenovo", "MSI", "Intel", "AMD", "Corsair"];

async function seedCatalog() {
  for (const c of categories) {
    await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: c });
  }
  for (const name of brands) {
    const slug = name.toLowerCase();
    await prisma.brand.upsert({ where: { slug }, update: {}, create: { name, slug } });
  }

  const laptop = await prisma.category.findUniqueOrThrow({ where: { slug: "laptop" } });
  const asus = await prisma.brand.findUniqueOrThrow({ where: { slug: "asus" } });

  await prisma.product.upsert({
    where: { sku: "ASUS-VB15-001" },
    update: {},
    create: {
      name: "ASUS VivoBook 15 (Ryzen 5, 16GB, 512GB SSD)",
      slug: "asus-vivobook-15-ryzen-5-16gb-512gb",
      sku: "ASUS-VB15-001",
      description: "Sample product created by the seed script.",
      price: 68000,
      salePrice: 64500,
      stock: 10,
      images: [],
      specs: { processor: "Ryzen 5", ram: "16GB", storage: "512GB SSD", display: '15.6" FHD' },
      categoryId: laptop.id,
      brandId: asus.id,
    },
  });
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.warn("ADMIN_EMAIL / ADMIN_PASSWORD not set; skipping admin user.");
    return;
  }
  if (password.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters");

  const admin = await ensureAdmin({ name: process.env.ADMIN_NAME?.trim() || "Admin", email, password });
  console.log(`Admin user ready: ${admin.email}`);
}

async function main() {
  await seedCatalog();
  await seedAdmin();
  console.log("Seed complete");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
