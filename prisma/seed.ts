import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required to seed the database");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg(connectionString),
});

type SeedProduct = {
  name: string;
  slug: string;
  category: string;
  brand: string;
  price: number;
  compareAt?: number;
  short: string;
  description: string;
  images: string[];
  colors: { name: string; hex: string }[];
  sizes?: string[];
  tags: string[];
  features: string[];
  specs: Record<string, string>;
  rating: number;
  ratingCount: number;
  sold: number;
  featured?: boolean;
  trending?: boolean;
  newArrival?: boolean;
  warranty?: string;
};

const categories = [
  {
    name: "Women",
    slug: "women",
    image: `/images/editorial/women.jpg`,
    description: "Elevated everyday pieces and statement silhouettes.",
    featured: true,
  },
  {
    name: "Men",
    slug: "men",
    image: `/images/editorial/men.jpg`,
    description: "Modern tailoring, streetwear and performance essentials.",
    featured: true,
  },
  {
    name: "Footwear",
    slug: "footwear",
    image: `/images/editorial/footwear.jpg`,
    description: "Sneakers, boots and sculptural heels built for motion.",
    featured: true,
  },
  {
    name: "Tech",
    slug: "tech",
    image: `/images/editorial/tech.jpg`,
    description: "Audio, wearables and computing for a connected life.",
    featured: true,
  },
  {
    name: "Accessories",
    slug: "accessories",
    image: `/images/editorial/accessories.jpg`,
    description: "Bags, eyewear and objects that finish the look.",
    featured: true,
  },
  {
    name: "Beauty",
    slug: "beauty",
    image: `/images/editorial/beauty.jpg`,
    description: "Clean formulas and cult-favourite rituals.",
    featured: false,
  },
];

const brands = [
  { name: "Aether", slug: "aether", description: "Technical essentials for modern movement." },
  { name: "NOVA Studio", slug: "nova-studio", description: "Architectural fashion with a digital soul." },
  { name: "Lumen", slug: "lumen", description: "Light-led audio and wearable technology." },
  { name: "Kinetik", slug: "kinetik", description: "Performance footwear engineered in motion." },
  { name: "Terra", slug: "terra", description: "Considered objects, responsibly made." },
  { name: "Atelier 9", slug: "atelier-9", description: "Small-batch luxury and clean beauty." },
];

const products: SeedProduct[] = [
  {
    name: "Aether Halo Oversized Hoodie",
    slug: "aether-halo-oversized-hoodie",
    category: "women",
    brand: "aether",
    price: 349900,
    compareAt: 499900,
    short: "Cloud-soft oversized hoodie with a sculpted hem.",
    description:
      "Cut from heavyweight brushed organic cotton, the Halo hoodie pairs a relaxed shoulder with a sculpted hem for a silhouette that feels both cocooned and deliberate. Garment-dyed for depth of colour and finished with tonal embroidery.",
    images: [
      `/images/products/aether-halo-oversized-hoodie.jpg`,
      `/images/editorial/women.jpg`,
    ],
    colors: [
      { name: "Midnight", hex: "#10172A" },
      { name: "Sand", hex: "#D8C3A5" },
      { name: "Indigo", hex: "#6658F5" },
    ],
    sizes: ["S", "M", "L", "XL"],
    tags: ["hoodie", "oversized", "cotton"],
    features: ["420 GSM brushed organic cotton", "Sculpted hem", "Tonal embroidery", "Unisex fit"],
    specs: { Material: "100% organic cotton", Fit: "Oversized", Care: "Cold wash" },
    rating: 4.7,
    ratingCount: 218,
    sold: 1240,
    featured: true,
    trending: true,
  },
  {
    name: "NOVA Sculpt Blazer",
    slug: "nova-sculpt-blazer",
    category: "women",
    brand: "nova-studio",
    price: 899900,
    compareAt: 1199900,
    short: "Sharp-shouldered blazer with a fluid drape.",
    description:
      "A study in contrast: structured shoulders, a nipped waist and a fluid viscose blend that moves with you. Fully lined with a satin-touch finish and finished with horn-effect buttons.",
    images: [
      `/images/products/nova-sculpt-blazer.jpg`,
      `/images/editorial/women.jpg`,
    ],
    colors: [
      { name: "Ink", hex: "#1B1F2A" },
      { name: "Ivory", hex: "#F4F0E6" },
    ],
    sizes: ["XS", "S", "M", "L"],
    tags: ["blazer", "tailored", "occasion"],
    features: ["Structured shoulder", "Satin lining", "Horn-effect buttons", "Back vent"],
    specs: { Material: "Viscose blend", Fit: "Tailored", Lining: "100% satin" },
    rating: 4.8,
    ratingCount: 96,
    sold: 420,
    featured: true,
    newArrival: true,
  },
  {
    name: "Aether Motion Tech Jacket",
    slug: "aether-motion-tech-jacket",
    category: "men",
    brand: "aether",
    price: 649900,
    compareAt: 849900,
    short: "Weatherproof shell with articulated sleeves.",
    description:
      "Built for shifting conditions, the Motion Tech Jacket uses a three-layer recycled shell with taped seams and articulated sleeves. Pit-zips regulate heat while a hidden hood packs into the collar.",
    images: [
      `/images/products/aether-motion-tech-jacket.jpg`,
      `/images/editorial/men.jpg`,
    ],
    colors: [
      { name: "Graphite", hex: "#2E3440" },
      { name: "Cyan", hex: "#52D6D8" },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    tags: ["jacket", "tech", "waterproof"],
    features: ["3-layer recycled shell", "10K waterproof rating", "Taped seams", "Packable hood"],
    specs: { Material: "Recycled polyester", Waterproof: "10,000 mm", Fit: "Regular" },
    rating: 4.6,
    ratingCount: 154,
    sold: 890,
    trending: true,
  },
  {
    name: "NOVA Structured Tee",
    slug: "nova-structured-tee",
    category: "men",
    brand: "nova-studio",
    price: 129900,
    compareAt: 169900,
    short: "Heavyweight tee with a clean, boxy line.",
    description:
      "An everyday anchor cut from 260 GSM combed cotton. The boxy body, ribbed neck and slightly dropped shoulder hold their shape wash after wash.",
    images: [
      `/images/products/nova-structured-tee.jpg`,
      `/images/editorial/men.jpg`,
    ],
    colors: [
      { name: "White", hex: "#FFFFFF" },
      { name: "Charcoal", hex: "#202536" },
      { name: "Sage", hex: "#A3B18A" },
    ],
    sizes: ["S", "M", "L", "XL"],
    tags: ["tshirt", "essentials", "cotton"],
    features: ["260 GSM combed cotton", "Ribbed neck", "Dropped shoulder", "Pre-shrunk"],
    specs: { Material: "100% combed cotton", Fit: "Boxy", Care: "Machine wash" },
    rating: 4.5,
    ratingCount: 311,
    sold: 2100,
    trending: true,
    newArrival: true,
  },
  {
    name: "Kinetik Aero Runner",
    slug: "kinetik-aero-runner",
    category: "footwear",
    brand: "kinetik",
    price: 549900,
    compareAt: 749900,
    short: "Carbon-plated runner with a featherlight upper.",
    description:
      "A daily trainer with a carbon-infused plate, responsive nitrogen foam and a woven upper that disappears on foot. Designed for tempo runs, long walks and everything between.",
    images: [
      `/images/products/kinetik-aero-runner.jpg`,
      `/images/editorial/footwear.jpg`,
    ],
    colors: [
      { name: "Solar Red", hex: "#E5484D" },
      { name: "Midnight", hex: "#10172A" },
      { name: "Cloud", hex: "#F1F3F9" },
    ],
    sizes: ["6", "7", "8", "9", "10", "11"],
    tags: ["sneakers", "running", "performance"],
    features: ["Carbon-infused plate", "Nitrogen foam midsole", "Woven upper", "Reflective details"],
    specs: { Drop: "8 mm", Weight: "232 g", Upper: "Recycled woven mesh" },
    rating: 4.8,
    ratingCount: 402,
    sold: 3120,
    featured: true,
    trending: true,
  },
  {
    name: "Kinetik Form Low Sneaker",
    slug: "kinetik-form-low-sneaker",
    category: "footwear",
    brand: "kinetik",
    price: 429900,
    compareAt: 549900,
    short: "Minimal leather sneaker with a sculpted sole.",
    description:
      "Clean lines, premium leather and a sculpted rubber sole. The Form Low is the quiet flex that works with tailoring and denim alike.",
    images: [
      `/images/products/kinetik-form-low-sneaker.jpg`,
      `/images/editorial/footwear.jpg`,
    ],
    colors: [
      { name: "Bone", hex: "#EFE9DD" },
      { name: "Black", hex: "#0B0B0D" },
    ],
    sizes: ["6", "7", "8", "9", "10", "11"],
    tags: ["sneakers", "leather", "minimal"],
    features: ["Full-grain leather", "Sculpted rubber sole", "Memory foam insole", "Vegan options"],
    specs: { Upper: "Full-grain leather", Sole: "Rubber", Closure: "Lace-up" },
    rating: 4.6,
    ratingCount: 187,
    sold: 940,
    newArrival: true,
  },
  {
    name: "Lumen Pulse ANC Headphones",
    slug: "lumen-pulse-anc-headphones",
    category: "tech",
    brand: "lumen",
    price: 2499900,
    compareAt: 3299900,
    short: "Adaptive noise cancelling with spatial audio.",
    description:
      "Pulse reads the room 48,000 times a second and adapts its noise cancelling in real time. Custom 40 mm drivers, spatial audio and 40-hour battery make it a companion for focus and travel.",
    images: [
      `/images/products/lumen-pulse-anc-headphones.jpg`,
      `/images/editorial/tech.jpg`,
    ],
    colors: [
      { name: "Midnight", hex: "#10172A" },
      { name: "Silver", hex: "#D7DAE0" },
    ],
    tags: ["headphones", "audio", "anc"],
    features: ["Adaptive ANC", "40-hour battery", "Spatial audio", "Multipoint Bluetooth 5.4"],
    specs: { Drivers: "40 mm", Battery: "40 hours", Connectivity: "Bluetooth 5.4", Weight: "254 g" },
    rating: 4.7,
    ratingCount: 531,
    sold: 1870,
    featured: true,
    trending: true,
    warranty: "2-year warranty",
  },
  {
    name: "Lumen Halo Smartwatch",
    slug: "lumen-halo-smartwatch",
    category: "tech",
    brand: "lumen",
    price: 1899900,
    compareAt: 2499900,
    short: "AMOLED health companion with 14-day battery.",
    description:
      "A titanium-framed smartwatch with a bright AMOLED display, dual-band GPS and a health suite covering sleep, heart rate variability, SpO2 and recovery. Two weeks of battery with always-on display.",
    images: [
      `/images/products/lumen-halo-smartwatch.jpg`,
      `/images/editorial/tech.jpg`,
    ],
    colors: [
      { name: "Titanium", hex: "#8A8F98" },
      { name: "Midnight", hex: "#10172A" },
    ],
    tags: ["smartwatch", "wearable", "fitness"],
    features: ["AMOLED display", "Dual-band GPS", "14-day battery", "5 ATM water resistance"],
    specs: { Display: "1.43 in AMOLED", Battery: "14 days", Frame: "Titanium", Water: "5 ATM" },
    rating: 4.5,
    ratingCount: 289,
    sold: 1320,
    newArrival: true,
    warranty: "1-year warranty",
  },
  {
    name: "Lumen Orbis Speaker",
    slug: "lumen-orbis-speaker",
    category: "tech",
    brand: "lumen",
    price: 1299900,
    compareAt: 1699900,
    short: "360° room speaker with room-aware tuning.",
    description:
      "Orbis fills a room with a 360-degree soundstage and tunes itself to its surroundings. A machined aluminium body and woven acoustic fabric make it an object worth leaving out.",
    images: [
      `/images/products/lumen-orbis-speaker.jpg`,
      `/images/editorial/tech.jpg`,
    ],
    colors: [
      { name: "Graphite", hex: "#31343B" },
      { name: "Chalk", hex: "#EAE7E0" },
    ],
    tags: ["speaker", "audio", "home"],
    features: ["360° sound", "Room-aware tuning", "Wi-Fi + Bluetooth", "Multi-room sync"],
    specs: { Output: "60 W", Connectivity: "Wi-Fi 6, Bluetooth 5.3", Height: "210 mm" },
    rating: 4.6,
    ratingCount: 142,
    sold: 610,
    featured: true,
    warranty: "2-year warranty",
  },
  {
    name: "Lumen Slate Pro Laptop",
    slug: "lumen-slate-pro-laptop",
    category: "tech",
    brand: "lumen",
    price: 12999900,
    compareAt: 14999900,
    short: "14-inch creator laptop with an OLED display.",
    description:
      "A 14-inch workstation with a 3K OLED display, 32 GB of unified memory and all-day battery. Built for design, code and creative work without the noise.",
    images: [
      `/images/products/lumen-slate-pro-laptop.jpg`,
      `/images/editorial/tech.jpg`,
    ],
    colors: [
      { name: "Space Grey", hex: "#6E7278" },
      { name: "Silver", hex: "#DDE1E6" },
    ],
    tags: ["laptop", "computing", "creator"],
    features: ["3K OLED display", "32 GB unified memory", "1 TB SSD", "18-hour battery"],
    specs: { Display: "14.2 in 3K OLED", Memory: "32 GB", Storage: "1 TB SSD", Weight: "1.38 kg" },
    rating: 4.8,
    ratingCount: 87,
    sold: 210,
    newArrival: true,
    warranty: "1-year warranty",
  },
  {
    name: "Terra Nomad Backpack",
    slug: "terra-nomad-backpack",
    category: "accessories",
    brand: "terra",
    price: 319900,
    compareAt: 449900,
    short: "Weatherproof 22L pack with a laptop cradle.",
    description:
      "A 22-litre commuter pack in recycled ballistic nylon, with a suspended laptop cradle, magnetic quick-access pocket and a luggage pass-through. Designed to disappear on the back.",
    images: [
      `/images/products/terra-nomad-backpack.jpg`,
      `/images/editorial/accessories.jpg`,
    ],
    colors: [
      { name: "Charcoal", hex: "#2B2F36" },
      { name: "Olive", hex: "#5C6650" },
    ],
    tags: ["backpack", "travel", "work"],
    features: ["22 L capacity", "Recycled ballistic nylon", "16-inch laptop cradle", "Luggage pass-through"],
    specs: { Capacity: "22 L", Material: "Recycled nylon", Laptop: "Up to 16 in" },
    rating: 4.7,
    ratingCount: 203,
    sold: 780,
    featured: true,
  },
  {
    name: "Terra Arc Sunglasses",
    slug: "terra-arc-sunglasses",
    category: "accessories",
    brand: "terra",
    price: 189900,
    compareAt: 249900,
    short: "Bio-acetate frames with polarised lenses.",
    description:
      "Wide, architectural frames made from bio-acetate with polarised, category-3 lenses. Lightweight enough for all-day wear and bold enough to carry a look.",
    images: [
      `/images/products/terra-arc-sunglasses.jpg`,
      `/images/editorial/accessories.jpg`,
    ],
    colors: [
      { name: "Tortoise", hex: "#6B4A2F" },
      { name: "Black", hex: "#0B0B0D" },
    ],
    tags: ["sunglasses", "eyewear", "summer"],
    features: ["Polarised lenses", "Bio-acetate frame", "UV400", "Includes case"],
    specs: { Frame: "Bio-acetate", Lens: "Polarised CR-39", Protection: "UV400" },
    rating: 4.4,
    ratingCount: 118,
    sold: 520,
    newArrival: true,
  },
  {
    name: "Atelier 9 Saffron Eau de Parfum",
    slug: "atelier-9-saffron-eau-de-parfum",
    category: "beauty",
    brand: "atelier-9",
    price: 449900,
    compareAt: 599900,
    short: "Saffron, rose and amber in a warm signature.",
    description:
      "An amber-floral built around saffron, Turkish rose and a base of labdanum and vanilla. Long-wearing and intimate, blended in small batches.",
    images: [
      `/images/products/atelier-9-saffron-eau-de-parfum.jpg`,
      `/images/editorial/beauty.jpg`,
    ],
    colors: [{ name: "50 ml", hex: "#C58B3A" }],
    tags: ["perfume", "fragrance", "gift"],
    features: ["Saffron and rose", "Amber base", "Small-batch", "Cruelty-free"],
    specs: { Volume: "50 ml", Family: "Amber floral", Concentration: "Eau de parfum" },
    rating: 4.8,
    ratingCount: 156,
    sold: 430,
    featured: true,
  },
  {
    name: "Atelier 9 Glass Skin Serum",
    slug: "atelier-9-glass-skin-serum",
    category: "beauty",
    brand: "atelier-9",
    price: 149900,
    compareAt: 199900,
    short: "Niacinamide and peptide serum for a lit-from-within finish.",
    description:
      "A weightless serum with 10% niacinamide, multi-peptides and hyaluronic acid to smooth texture and support the skin barrier. Fragrance-free and suitable for daily use.",
    images: [
      `/images/products/atelier-9-glass-skin-serum.jpg`,
      `/images/editorial/beauty.jpg`,
    ],
    colors: [{ name: "30 ml", hex: "#DCEAF2" }],
    tags: ["skincare", "serum", "clean"],
    features: ["10% niacinamide", "Multi-peptide complex", "Fragrance-free", "Dermatologist tested"],
    specs: { Volume: "30 ml", Skin: "All skin types", Free: "Fragrance, parabens" },
    rating: 4.6,
    ratingCount: 244,
    sold: 1560,
    trending: true,
  },
  {
    name: "Lumen Étude Aviator",
    slug: "lumen-etude-aviator",
    category: "accessories",
    brand: "lumen",
    price: 1099900,
    compareAt: 1399900,
    short: "Titanium aviators with blue-light filtering lenses.",
    description:
      "Ultra-light titanium aviators with a double bridge and blue-light filtering lenses, designed for screen-heavy days and city light.",
    images: [
      `/images/products/lumen-etude-aviator.jpg`,
      `/images/editorial/accessories.jpg`,
    ],
    colors: [
      { name: "Gunmetal", hex: "#4A4E55" },
      { name: "Gold", hex: "#C8A24A" },
    ],
    tags: ["eyewear", "titanium", "screen"],
    features: ["Titanium frame", "Blue-light filter", "Adjustable nose pads", "Ultralight"],
    specs: { Frame: "Titanium", Lens: "Blue-light filtering", Weight: "18 g" },
    rating: 4.3,
    ratingCount: 74,
    sold: 190,
    newArrival: true,
  },
  {
    name: "Kinetik Tempo Training Set",
    slug: "kinetik-tempo-training-set",
    category: "men",
    brand: "kinetik",
    price: 399900,
    compareAt: 529900,
    short: "Breathable training tee and short set.",
    description:
      "A two-piece training set in four-way stretch fabric with laser-cut ventilation. The tee has a relaxed athletic cut; the shorts have a secure phone pocket and 7-inch inseam.",
    images: [
      `/images/products/kinetik-tempo-training-set.jpg`,
      `/images/editorial/men.jpg`,
    ],
    colors: [
      { name: "Black", hex: "#0B0B0D" },
      { name: "Slate", hex: "#4A5060" },
    ],
    sizes: ["S", "M", "L", "XL"],
    tags: ["training", "activewear", "set"],
    features: ["Four-way stretch", "Laser-cut ventilation", "Secure phone pocket", "7-inch inseam"],
    specs: { Material: "Recycled poly-spandex", Fit: "Athletic", Pieces: "2" },
    rating: 4.5,
    ratingCount: 132,
    sold: 640,
    trending: true,
  },
  {
    name: "NOVA Silk Slip Dress",
    slug: "nova-silk-slip-dress",
    category: "women",
    brand: "nova-studio",
    price: 749900,
    compareAt: 999900,
    short: "Bias-cut silk slip with an adjustable back.",
    description:
      "A bias-cut slip in sandwashed silk that skims the body and catches the light. Adjustable straps and a low back make it equally at home layered or alone.",
    images: [
      `/images/products/nova-silk-slip-dress.jpg`,
      `/images/editorial/women.jpg`,
    ],
    colors: [
      { name: "Champagne", hex: "#E6D3B3" },
      { name: "Midnight", hex: "#10172A" },
      { name: "Rose", hex: "#C98B8B" },
    ],
    sizes: ["XS", "S", "M", "L"],
    tags: ["dress", "silk", "occasion"],
    features: ["Sandwashed silk", "Bias cut", "Adjustable straps", "Low back"],
    specs: { Material: "100% silk", Fit: "Bias cut", Care: "Dry clean" },
    rating: 4.7,
    ratingCount: 89,
    sold: 260,
    featured: true,
    newArrival: true,
  },
  {
    name: "Terra Everyday Tote",
    slug: "terra-everyday-tote",
    category: "accessories",
    brand: "terra",
    price: 279900,
    compareAt: 369900,
    short: "Structured leather tote with a laptop sleeve.",
    description:
      "A structured tote in vegetable-tanned leather with a padded 14-inch laptop sleeve, magnetic closure and interior organisation. Ages beautifully with use.",
    images: [
      `/images/products/terra-everyday-tote.jpg`,
      `/images/editorial/accessories.jpg`,
    ],
    colors: [
      { name: "Tan", hex: "#A9743F" },
      { name: "Black", hex: "#0B0B0D" },
    ],
    tags: ["bag", "tote", "leather"],
    features: ["Vegetable-tanned leather", "14-inch laptop sleeve", "Magnetic closure", "Interior pockets"],
    specs: { Material: "Leather", Laptop: "Up to 14 in", Capacity: "14 L" },
    rating: 4.6,
    ratingCount: 167,
    sold: 410,
  },
  {
    name: "Lumen Studio Buds",
    slug: "lumen-studio-buds",
    category: "tech",
    brand: "lumen",
    price: 899900,
    compareAt: 1199900,
    short: "Compact ANC earbuds with studio tuning.",
    description:
      "Tiny earbuds with big sound: adaptive ANC, a transparency mode that sounds natural, and a pocketable case with wireless charging. Up to 32 hours total playback.",
    images: [
      `/images/products/lumen-studio-buds.jpg`,
      `/images/editorial/tech.jpg`,
    ],
    colors: [
      { name: "White", hex: "#F7F7F7" },
      { name: "Graphite", hex: "#2E3440" },
    ],
    tags: ["earbuds", "audio", "anc"],
    features: ["Adaptive ANC", "32-hour total battery", "Wireless charging", "IPX4"],
    specs: { Battery: "8 h + 24 h case", Connectivity: "Bluetooth 5.4", Water: "IPX4" },
    rating: 4.5,
    ratingCount: 376,
    sold: 1480,
    trending: true,
    warranty: "1-year warranty",
  },
  {
    name: "Aether Cloud Knit Cardigan",
    slug: "aether-cloud-knit-cardigan",
    category: "women",
    brand: "aether",
    price: 459900,
    compareAt: 599900,
    short: "Airy mohair-blend cardigan with a dropped shoulder.",
    description:
      "A featherlight cardigan knitted from a mohair-wool blend with a soft halo and a relaxed dropped shoulder. Layer it over slips and tees through the season.",
    images: [
      `/images/products/aether-cloud-knit-cardigan.jpg`,
      `/images/editorial/women.jpg`,
    ],
    colors: [
      { name: "Oat", hex: "#D9CBB6" },
      { name: "Cyan Mist", hex: "#BFE9EA" },
    ],
    sizes: ["S", "M", "L"],
    tags: ["cardigan", "knitwear", "layer"],
    features: ["Mohair-wool blend", "Dropped shoulder", "Horn buttons", "Relaxed fit"],
    specs: { Material: "Mohair-wool blend", Fit: "Relaxed", Care: "Hand wash" },
    rating: 4.4,
    ratingCount: 63,
    sold: 180,
    newArrival: true,
  },
];

async function main() {
  console.log("Resetting VELORA data…");

  await prisma.$executeRawUnsafe(`
    TRUNCATE TABLE
      "users", "accounts", "sessions", "verification_tokens",
      "categories", "brands", "products", "product_images", "product_variants", "inventory_logs",
      "carts", "cart_items", "wishlist_items", "recently_viewed",
      "addresses", "orders", "order_items", "order_events", "payments",
      "coupons", "coupon_redemptions", "loyalty_transactions",
      "flash_sales", "flash_sale_items", "product_bundles",
      "reviews", "review_images", "notifications", "return_requests"
    RESTART IDENTITY CASCADE;
  `);

  const passwordHash = await bcrypt.hash("Velora@123", 10);

  await prisma.user.create({
    data: {
      name: "Aarav Mehta",
      email: "admin@velora.shop",
      passwordHash,
      role: "ADMIN",
      emailVerified: new Date(),
      loyaltyPoints: 0,
      loyaltyTier: "PLATINUM",
    },
  });

  const customer = await prisma.user.create({
    data: {
      name: "Ishita Rao",
      email: "customer@velora.shop",
      passwordHash,
      role: "CUSTOMER",
      emailVerified: new Date(),
      phone: "+91 98765 43210",
      loyaltyPoints: 1840,
      loyaltyTier: "GOLD",
      addresses: {
        create: [
          {
            label: "Home",
            fullName: "Ishita Rao",
            phone: "+91 98765 43210",
            line1: "14, Palm Grove Residency",
            line2: "Linking Road, Bandra West",
            city: "Mumbai",
            state: "Maharashtra",
            postalCode: "400050",
            isDefault: true,
          },
          {
            label: "Studio",
            fullName: "Ishita Rao",
            phone: "+91 98765 43210",
            line1: "WeWork, 12th Floor",
            line2: "BKC",
            city: "Mumbai",
            state: "Maharashtra",
            postalCode: "400051",
          },
        ],
      },
    },
    include: { addresses: true },
  });

  const reviewers = [];
  for (const [index, name] of ["Kabir Shah", "Meera Nair", "Rohan Das"].entries()) {
    reviewers.push(
      await prisma.user.create({
        data: {
          name,
          email: `${name.toLowerCase().replace(/\s+/g, ".")}@example.com`,
          passwordHash,
          emailVerified: new Date(),
          loyaltyPoints: 120 + index * 80,
        },
      }),
    );
  }

  const categoryRecords = new Map<string, string>();
  for (const [index, category] of categories.entries()) {
    const record = await prisma.category.create({
      data: {
        name: category.name,
        slug: category.slug,
        description: category.description,
        image: category.image,
        sortOrder: index,
        isFeatured: category.featured,
      },
    });
    categoryRecords.set(category.slug, record.id);
  }

  const brandRecords = new Map<string, string>();
  for (const brand of brands) {
    const record = await prisma.brand.create({ data: brand });
    brandRecords.set(brand.slug, record.id);
  }

  const productRecords: {
    id: string;
    slug: string;
    name: string;
    variants: { id: string; price: number; size: string | null; color: string | null }[];
  }[] = [];

  for (const item of products) {
    const created = await prisma.product.create({
      data: {
        name: item.name,
        slug: item.slug,
        description: item.description,
        shortDescription: item.short,
        categoryId: categoryRecords.get(item.category)!,
        brandId: brandRecords.get(item.brand)!,
        basePrice: item.price,
        compareAtPrice: item.compareAt,
        isFeatured: item.featured ?? false,
        isTrending: item.trending ?? false,
        isNewArrival: item.newArrival ?? false,
        ratingAvg: item.rating,
        ratingCount: item.ratingCount,
        soldCount: item.sold,
        tags: item.tags,
        features: item.features,
        specs: item.specs,
        warranty: item.warranty,
        images: {
          create: item.images.map((url, index) => ({
            url,
            alt: `${item.name} image ${index + 1}`,
            sortOrder: index,
          })),
        },
        variants: {
          create: item.colors.flatMap((color, colorIndex) => {
            const sizes = item.sizes ?? ["One Size"];
            return sizes.map((size, sizeIndex) => ({
              sku: `${item.slug}-${color.name.toLowerCase().replace(/\s+/g, "-")}-${size.toLowerCase()}`,
              size: item.sizes ? size : null,
              color: color.name,
              colorHex: color.hex,
              price: item.price + sizeIndex * 1000,
              stock: 6 + ((colorIndex + sizeIndex) % 5) * 9,
            }));
          }),
        },
      },
      include: { variants: true },
    });

    productRecords.push({
      id: created.id,
      slug: created.slug,
      name: created.name,
      variants: created.variants.map((variant) => ({
        id: variant.id,
        price: variant.price,
        size: variant.size,
        color: variant.color,
      })),
    });

    const reviewCount = Math.min(3, 1 + (item.sold % 3));
    for (let i = 0; i < reviewCount; i += 1) {
      const reviewer = reviewers[i % reviewers.length];
      await prisma.review.create({
        data: {
          productId: created.id,
          userId: reviewer.id,
          rating: i === 0 ? 5 : i === 1 ? 4 : 5,
          title: i === 0 ? "Genuinely premium" : i === 1 ? "Lives up to the photos" : "Would buy again",
          comment:
            i === 0
              ? "The quality is immediately noticeable. Packaging, finish and fit all feel considered. Worth the price."
              : i === 1
                ? "Fits true to size and the colour is accurate. Shipping was quick and the unboxing felt special."
                : "Bought this after comparing a few options and I am impressed. The details make it feel expensive.",
          isVerified: i !== 2,
        },
      });
    }
  }

  const coupons = await Promise.all([
    prisma.coupon.create({
      data: {
        code: "VELORA10",
        description: "10% off your order",
        type: "PERCENTAGE",
        value: 10,
        minOrderValue: 199900,
        maxDiscount: 150000,
        usageLimit: 500,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 60),
      },
    }),
    prisma.coupon.create({
      data: {
        code: "WELCOME200",
        description: "₹200 off orders above ₹1,999",
        type: "FIXED",
        value: 20000,
        minOrderValue: 199900,
        usageLimit: 1000,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 90),
      },
    }),
    prisma.coupon.create({
      data: {
        code: "FREESHIP",
        description: "Free express shipping",
        type: "FIXED",
        value: 9900,
        minOrderValue: 99900,
        usageLimit: 2000,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
      },
    }),
  ]);

  const flashSale = await prisma.flashSale.create({
    data: {
      title: "Midnight Drop",
      slug: "midnight-drop",
      description: "48 hours only. Extra 20% off selected icons.",
      discountPercent: 20,
      startsAt: new Date(Date.now() - 1000 * 60 * 60 * 6),
      endsAt: new Date(Date.now() + 1000 * 60 * 60 * 42),
      items: {
        create: productRecords.slice(0, 8).map((product, index) => ({
          productId: product.id,
          salePrice: Math.round(product.variants[0].price * 0.8),
          stockLimit: 40,
          sold: 12 + index * 3,
        })),
      },
    },
  });

  const bundlePairs = [
    [0, 3],
    [4, 10],
    [6, 18],
    [12, 13],
  ];
  for (const [sourceIndex, targetIndex] of bundlePairs) {
    const source = products[sourceIndex];
    const target = products[targetIndex];
    await prisma.productBundle.create({
      data: {
        name: `${source.name} + ${target.name}`,
        slug: `${source.slug}-bundle-${target.slug}`.slice(0, 120),
        description: "Complete the look and save when you buy the set.",
        productId: productRecords[sourceIndex].id,
        bundledProductId: productRecords[targetIndex].id,
        discountPercent: 12,
      },
    });
  }

  await prisma.wishlistItem.createMany({
    data: [
      { userId: customer.id, productId: productRecords[0].id, priceAtAdd: products[0].price },
      { userId: customer.id, productId: productRecords[6].id, priceAtAdd: products[6].price },
      { userId: customer.id, productId: productRecords[17].id, priceAtAdd: products[17].price },
    ],
  });

  await prisma.recentlyViewed.createMany({
    data: productRecords.slice(0, 5).map((product) => ({
      userId: customer.id,
      productId: product.id,
    })),
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: customer.id,
        type: "ORDER",
        title: "Your order is on the way",
        message: "Order VEL-1042 has been shipped and will arrive in 2 days.",
        href: "/account/orders",
      },
      {
        userId: customer.id,
        type: "PRICE_DROP",
        title: "A wishlist item just dropped",
        message: "Lumen Pulse ANC Headphones is now 24% off.",
        href: "/wishlist",
      },
      {
        userId: customer.id,
        type: "LOYALTY",
        title: "You are 160 points from Platinum",
        message: "Earn 160 more points to unlock free express shipping for a year.",
        href: "/account/rewards",
      },
    ],
  });

  const statuses = [
    "DELIVERED",
    "DELIVERED",
    "DELIVERED",
    "SHIPPED",
    "PROCESSING",
    "CONFIRMED",
    "DELIVERED",
    "CANCELLED",
    "DELIVERED",
    "OUT_FOR_DELIVERY",
    "PROCESSING",
    "DELIVERED",
  ] as const;

  const now = Date.now();
  for (let i = 0; i < 12; i += 1) {
    const product = productRecords[(i * 3) % productRecords.length];
    const variant = product.variants[i % product.variants.length];
    const quantity = 1 + (i % 2);
    const subtotal = variant.price * quantity;
    const discount = i % 4 === 0 ? Math.round(subtotal * 0.1) : 0;
    const shipping = subtotal > 99900 ? 0 : 9900;
    const tax = Math.round((subtotal - discount) * 0.05);
    const total = subtotal - discount + shipping + tax;
    const status = statuses[i];
    const paymentStatus = status === "CANCELLED" ? "REFUNDED" : "PAID";
    const placedAt = new Date(now - i * 1000 * 60 * 60 * 24 * 2 - 1000 * 60 * 60 * 3);
    const buyer = i % 3 === 0 ? customer : reviewers[i % reviewers.length];
    const address = i % 3 === 0 ? customer.addresses[0] : undefined;

    const order = await prisma.order.create({
      data: {
        orderNumber: `VEL-${1040 + i}`,
        userId: buyer.id,
        addressId: address?.id,
        status,
        paymentStatus,
        paymentMethod: i % 5 === 0 ? "COD" : "RAZORPAY",
        subtotal,
        discount,
        shipping,
        tax,
        total,
        couponId: discount > 0 ? coupons[0].id : undefined,
        placedAt,
        createdAt: placedAt,
        items: {
          create: [
            {
              productId: product.id,
              variantId: variant.id,
              productName: product.name,
              variantLabel: [variant.color, variant.size].filter(Boolean).join(" / "),
              unitPrice: variant.price,
              quantity,
              total: subtotal,
            },
          ],
        },
        events: {
          create: [
            { status: "CONFIRMED", note: "Payment confirmed", createdAt: placedAt },
            ...(status !== "CONFIRMED"
              ? [{ status: "PROCESSING" as const, note: "Packed at VELORA studio", createdAt: new Date(placedAt.getTime() + 1000 * 60 * 60 * 8) }]
              : []),
            ...(status === "SHIPPED" || status === "OUT_FOR_DELIVERY" || status === "DELIVERED"
              ? [{ status: "SHIPPED" as const, note: "Handed to courier", createdAt: new Date(placedAt.getTime() + 1000 * 60 * 60 * 24) }]
              : []),
            ...(status === "OUT_FOR_DELIVERY" || status === "DELIVERED"
              ? [{ status: "OUT_FOR_DELIVERY" as const, note: "Out for delivery", createdAt: new Date(placedAt.getTime() + 1000 * 60 * 60 * 40) }]
              : []),
            ...(status === "DELIVERED"
              ? [{ status: "DELIVERED" as const, note: "Delivered", createdAt: new Date(placedAt.getTime() + 1000 * 60 * 60 * 48) }]
              : []),
          ],
        },
        payments:
          i % 5 === 0
            ? {
                create: {
                  provider: "COD",
                  amount: total,
                  status: "PENDING",
                  method: "Cash on delivery",
                },
              }
            : {
                create: {
                  provider: "MOCK",
                  providerOrderId: `mock_order_${1040 + i}`,
                  providerPaymentId: `mock_payment_${1040 + i}`,
                  amount: total,
                  status: paymentStatus === "REFUNDED" ? "REFUNDED" : "PAID",
                  method: "UPI",
                },
              },
      },
    });

    if (status === "DELIVERED") {
      await prisma.loyaltyTransaction.create({
        data: {
          userId: buyer.id,
          orderId: order.id,
          points: Math.floor(total / 10000),
          type: "EARNED",
          description: `Points earned on ${order.orderNumber}`,
        },
      });
    }
  }

  const deliveredOrder = await prisma.order.findFirst({
    where: { userId: customer.id, status: "DELIVERED" },
  });
  if (deliveredOrder) {
    await prisma.returnRequest.create({
      data: {
        orderId: deliveredOrder.id,
        userId: customer.id,
        reason: "Size did not fit",
        description: "Requesting a return for a smaller size.",
        status: "REQUESTED",
      },
    });
  }

  console.log(
    `Seeded ${productRecords.length} products, ${categories.length} categories, ${brands.length} brands, 12 orders.`,
  );
  console.log("Admin:    admin@velora.shop / Velora@123");
  console.log("Customer: customer@velora.shop / Velora@123");
  console.log(`Flash sale: ${flashSale.title}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
