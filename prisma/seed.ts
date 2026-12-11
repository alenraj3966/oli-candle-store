import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { JAR_SIZES } from "../src/lib/sizes";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Add it to your .env file.");
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

type CategorySeed = {
  slug: string;
  name: string;
  blurb: string;
  gradient: string;
  sortOrder: number;
};

type ProductSeed = {
  slug: string;
  name: string;
  shortNotes: string;
  category: string;
  price: number;
  burnTime: number;
  jarColor: string;
  waxColor: string;
  rating: number;
  reviewCount: number;
  isBestseller: boolean;
  description: string;
  topNotes: string[];
  heartNotes: string[];
  baseNotes: string[];
  /** Stock per jar size: Petite, Classic, Grand */
  stock: [number, number, number];
};

const categories: CategorySeed[] = [
  {
    slug: "woody",
    name: "Sandal & Woody",
    blurb: "Sandalwood, cedar & khus — grounding and meditative.",
    gradient: "linear-gradient(160deg,#5A2A1E,#2E120C)",
    sortOrder: 1,
  },
  {
    slug: "floral",
    name: "Crimson Floral",
    blurb: "Tuberose, rose & mogra — luminous and romantic.",
    gradient: "linear-gradient(160deg,#A8343A,#631216)",
    sortOrder: 2,
  },
  {
    slug: "spiced",
    name: "Amber & Spiced",
    blurb: "Saffron, clove & cardamom — warm and enveloping.",
    gradient: "linear-gradient(160deg,#9A6A2A,#5A2E12)",
    sortOrder: 3,
  },
];

const products: ProductSeed[] = [
  {
    slug: "mysore-sandalwood", name: "Mysore Sandalwood & Oud", shortNotes: "Sandal · Oud", category: "woody",
    price: 2450, burnTime: 60, jarColor: "#8B1E24", waxColor: "#EFE2C8", rating: 4.9, reviewCount: 412, isBestseller: true,
    description: "Our signature pour. Creamy Mysore sandalwood folded into smoky Assam oud and resinous amber — a slow, meditative scent that fills a room the way temple incense fills a courtyard.",
    topNotes: ["Pink Pepper", "Bergamot"], heartNotes: ["Damask Rose", "Saffron"], baseNotes: ["Mysore Sandalwood", "Oud", "Amber"],
    stock: [40, 60, 25],
  },
  {
    slug: "cedar-ember", name: "Cedar Ember", shortNotes: "Cedar · Smoke", category: "woody",
    price: 2150, burnTime: 55, jarColor: "#3B2A24", waxColor: "#E8DCC6", rating: 4.7, reviewCount: 198, isBestseller: false,
    description: "Himalayan cedar logs crackling on a cold night. Dry, smoky and grounding, softened by a whisper of vanilla bean.",
    topNotes: ["Juniper", "Black Pepper"], heartNotes: ["Himalayan Cedar", "Cypress"], baseNotes: ["Birch Tar", "Vanilla", "Vetiver"],
    stock: [30, 45, 20],
  },
  {
    slug: "monsoon-vetiver", name: "Monsoon Vetiver", shortNotes: "Khus · Earth", category: "woody",
    price: 2250, burnTime: 58, jarColor: "#4C3B2A", waxColor: "#EDE4D0", rating: 4.8, reviewCount: 236, isBestseller: true,
    description: "The first rain on parched earth. Cooling khus roots, petrichor and green cardamom capture the exhale of a summer afternoon.",
    topNotes: ["Petrichor", "Green Cardamom"], heartNotes: ["Khus", "Lotus Leaf"], baseNotes: ["Vetiver", "Patchouli", "Musk"],
    stock: [35, 50, 20],
  },
  {
    slug: "rajnigandha-nights", name: "Rajnigandha Nights", shortNotes: "Tuberose · Musk", category: "floral",
    price: 2350, burnTime: 60, jarColor: "#EFE4D0", waxColor: "#FBF4E6", rating: 4.9, reviewCount: 351, isBestseller: true,
    description: "Night-blooming tuberose strung into wedding garlands, heady and luminous, resting on a skin-soft bed of white musk.",
    topNotes: ["Mandarin", "Green Leaves"], heartNotes: ["Tuberose", "Ylang Ylang"], baseNotes: ["White Musk", "Sandalwood", "Benzoin"],
    stock: [40, 55, 25],
  },
  {
    slug: "gulab-attar", name: "Gulab Attar", shortNotes: "Rose · Honey", category: "floral",
    price: 2550, burnTime: 62, jarColor: "#C98F86", waxColor: "#F6E5DC", rating: 4.8, reviewCount: 174, isBestseller: false,
    description: "Distilled from Kannauj rose attar — jammy, honeyed and deeply romantic, with a dry woody finish that keeps it from turning sweet.",
    topNotes: ["Lychee", "Pink Pepper"], heartNotes: ["Kannauj Rose", "Geranium"], baseNotes: ["Honey", "Agarwood", "Cashmeran"],
    stock: [25, 40, 15],
  },
  {
    slug: "mogra-moonlight", name: "Mogra Moonlight", shortNotes: "Jasmine · Neroli", category: "floral",
    price: 1950, burnTime: 50, jarColor: "#D9C9A8", waxColor: "#FDF7EA", rating: 4.6, reviewCount: 129, isBestseller: false,
    description: "Fresh mogra tucked behind the ear on a balmy evening. Bright neroli and jasmine sambac over a clean cotton-musk base.",
    topNotes: ["Neroli", "Lime Zest"], heartNotes: ["Mogra Jasmine", "Orange Blossom"], baseNotes: ["Cotton Musk", "Tonka"],
    stock: [30, 40, 15],
  },
  {
    slug: "kesar-chai", name: "Kesar Chai", shortNotes: "Saffron · Ginger", category: "spiced",
    price: 2050, burnTime: 55, jarColor: "#A86B2D", waxColor: "#F1DFC0", rating: 4.9, reviewCount: 389, isBestseller: true,
    description: "Masala chai simmering on a winter stove — ginger, black tea and crushed cardamom, finished with threads of Kashmiri saffron and warm milk.",
    topNotes: ["Ginger", "Black Tea"], heartNotes: ["Cardamom", "Kashmiri Saffron"], baseNotes: ["Milk Accord", "Tonka", "Cinnamon Bark"],
    stock: [45, 60, 30],
  },
  {
    slug: "clove-amber", name: "Clove & Smoked Amber", shortNotes: "Clove · Amber", category: "spiced",
    price: 2350, burnTime: 60, jarColor: "#631216", waxColor: "#EADCC2", rating: 4.7, reviewCount: 156, isBestseller: false,
    description: "Dark and enveloping. Studded clove and nutmeg over smouldering amber resin — the scent of an old spice-merchant's trunk.",
    topNotes: ["Clove Bud", "Blood Orange"], heartNotes: ["Nutmeg", "Labdanum"], baseNotes: ["Smoked Amber", "Tobacco Leaf", "Vanilla"],
    stock: [25, 40, 15],
  },
  {
    slug: "cardamom-fig", name: "Cardamom & Fig", shortNotes: "Fig · Elaichi", category: "spiced",
    price: 1850, burnTime: 48, jarColor: "#7D5A3C", waxColor: "#F3E7D2", rating: 4.6, reviewCount: 97, isBestseller: false,
    description: "Ripe figs warmed in the sun, sprinkled with crushed green elaichi. Gourmand, green and quietly addictive.",
    topNotes: ["Green Fig", "Cardamom"], heartNotes: ["Fig Leaf", "Coconut Milk"], baseNotes: ["Cedarwood", "Brown Sugar"],
    stock: [30, 40, 15],
  },
];

/** Same rounding rules as the original design: prices to ₹50, burn times to 5 h. */
const roundTo = (n: number, step: number) => Math.round(n / step) * step;

async function main() {
  console.log("🕯  Seeding Oli catalogue…");

  const categoryIds = new Map<string, string>();
  for (const c of categories) {
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, blurb: c.blurb, gradient: c.gradient, sortOrder: c.sortOrder },
      create: c,
    });
    categoryIds.set(c.slug, row.id);
  }

  for (const p of products) {
    const categoryId = categoryIds.get(p.category);
    if (!categoryId) throw new Error(`Unknown category "${p.category}" for ${p.slug}`);

    const data = {
      name: p.name,
      description: p.description,
      price: p.price,
      burnTime: p.burnTime,
      weight: "320 g",
      topNotes: p.topNotes,
      heartNotes: p.heartNotes,
      baseNotes: p.baseNotes,
      imageUrl: `/images/candles/${p.slug}.svg`,
      isBestseller: p.isBestseller,
      inStock: p.stock.some((n) => n > 0),
      shortNotes: p.shortNotes,
      jarColor: p.jarColor,
      waxColor: p.waxColor,
      rating: p.rating,
      reviewCount: p.reviewCount,
      categoryId,
    };

    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: data,
      create: { slug: p.slug, ...data },
    });

    for (const [i, size] of JAR_SIZES.entries()) {
      const variantPrice = roundTo(p.price * size.priceMultiplier, 50);
      const variant = {
        jarSize: size.jarSize,
        priceAdjustment: variantPrice - p.price,
        burnTime: roundTo(p.burnTime * size.burnMultiplier, 5),
        sku: `SJ-${p.slug.toUpperCase()}-${size.skuSuffix}`,
        stockCount: p.stock[i],
      };
      await prisma.productVariant.upsert({
        where: { productId_label: { productId: product.id, label: size.label } },
        update: variant,
        create: { productId: product.id, label: size.label, ...variant },
      });
    }
    console.log(`   ✓ ${p.name}`);
  }

  const [c, pr, v] = await Promise.all([
    prisma.category.count(),
    prisma.product.count(),
    prisma.productVariant.count(),
  ]);
  console.log(`✨ Done: ${c} categories, ${pr} candles, ${v} jar variants.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
