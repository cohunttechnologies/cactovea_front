import { config } from "dotenv";
import { Pool } from "pg";

config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL! });

const imagePool = [
    "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1590874102907-73548774ff09?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1624913503273-5f9c4e980dba?auto=format&fit=crop&q=80&w=800",
];

function randomId(prefix: string) {
    return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

function slugify(str: string) {
    return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function randomSixDigit() {
    return String(Math.floor(100000 + Math.random() * 900000));
}

async function main() {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        console.log("Creating Combo parent category...");

        // Insert parent category "Combo"
        const parentSlug = "combo";
        const parentRes = await client.query(
            `INSERT INTO "Category" (id, name, slug, description, "createdAt", "updatedAt")
             VALUES ($1, $2, $3, $4, NOW(), NOW())
             ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
             RETURNING id`,
            [randomId("cat"), "Combo", parentSlug, "Combo sets and bundles for gifting and everyday use"]
        );
        const parentId = parentRes.rows[0].id;
        console.log(`  Parent category ID: ${parentId}`);

        // Sub-categories
        const subCategories = [
            { name: "Gift Set", slug: "combo-gift-set", description: "Curated gift sets for every occasion" },
            { name: "Bag + Wallet", slug: "combo-bag-wallet", description: "Matching bag and wallet combo sets" },
            { name: "Bag + Belt", slug: "combo-bag-belt", description: "Stylish bag and belt bundles" },
            { name: "Travel Set", slug: "combo-travel-set", description: "Complete travel companion sets" },
            { name: "Office Set", slug: "combo-office-set", description: "Professional office combo sets" },
        ];

        const subCatIds: Record<string, string> = {};

        for (const sub of subCategories) {
            console.log(`  Creating sub-category: ${sub.name}`);
            const res = await client.query(
                `INSERT INTO "Category" (id, name, slug, description, "parentId", "createdAt", "updatedAt")
                 VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
                 ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, "parentId" = EXCLUDED."parentId"
                 RETURNING id`,
                [randomId("cat"), sub.name, sub.slug, sub.description, parentId]
            );
            subCatIds[sub.slug] = res.rows[0].id;
        }

        // Demo products
        const products = [
            // Gift Set
            {
                name: "Festive Gift Combo",
                slug: "festive-gift-combo",
                productId: randomSixDigit(),
                categorySlug: "combo-gift-set",
                basePrice: 4999,
                originalPrice: 6500,
                tags: ["SALE"],
                images: [imagePool[0], imagePool[1]],
            },
            {
                name: "Classic Gift Bundle",
                slug: "classic-gift-bundle",
                productId: randomSixDigit(),
                categorySlug: "combo-gift-set",
                basePrice: 5999,
                originalPrice: null,
                tags: ["BESTSELLER"],
                images: [imagePool[2], imagePool[3]],
            },
            // Bag + Wallet
            {
                name: "Signature Bag & Wallet Set",
                slug: "signature-bag-wallet-set",
                productId: randomSixDigit(),
                categorySlug: "combo-bag-wallet",
                basePrice: 7499,
                originalPrice: 9000,
                tags: ["SALE"],
                images: [imagePool[1], imagePool[4]],
            },
            {
                name: "Midnight Duo Set",
                slug: "midnight-duo-set",
                productId: randomSixDigit(),
                categorySlug: "combo-bag-wallet",
                basePrice: 6999,
                originalPrice: null,
                tags: ["NEW"],
                images: [imagePool[5], imagePool[0]],
            },
            // Bag + Belt
            {
                name: "Urban Belt & Bag Combo",
                slug: "urban-belt-bag-combo",
                productId: randomSixDigit(),
                categorySlug: "combo-bag-belt",
                basePrice: 5499,
                originalPrice: 7000,
                tags: ["SALE"],
                images: [imagePool[3], imagePool[6]],
            },
            // Travel Set
            {
                name: "Wanderlust Travel Set",
                slug: "wanderlust-travel-set",
                productId: randomSixDigit(),
                categorySlug: "combo-travel-set",
                basePrice: 8999,
                originalPrice: null,
                tags: ["BESTSELLER"],
                images: [imagePool[6], imagePool[2]],
            },
            {
                name: "Weekend Getaway Combo",
                slug: "weekend-getaway-combo",
                productId: randomSixDigit(),
                categorySlug: "combo-travel-set",
                basePrice: 7999,
                originalPrice: 10000,
                tags: ["SALE"],
                images: [imagePool[7], imagePool[1]],
            },
            // Office Set
            {
                name: "Executive Office Bundle",
                slug: "executive-office-bundle",
                productId: randomSixDigit(),
                categorySlug: "combo-office-set",
                basePrice: 9499,
                originalPrice: null,
                tags: ["NEW"],
                images: [imagePool[4], imagePool[7]],
            },
        ];

        for (const p of products) {
            console.log(`  Creating product: ${p.name}`);
            const catId = subCatIds[p.categorySlug];

            const prodRes = await client.query(
                `INSERT INTO "Product" (id, "productId", name, slug, "basePrice", "originalPrice", rating, "reviewCount", "categoryId", tags, features, "createdAt", "updatedAt")
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW(), NOW())
                 ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
                 RETURNING id`,
                [
                    randomId("prod"),
                    p.productId,
                    p.name,
                    p.slug,
                    p.basePrice,
                    p.originalPrice,
                    (4.0 + Math.random() * 0.9).toFixed(1),
                    Math.floor(10 + Math.random() * 90),
                    catId,
                    p.tags,
                    [],
                ]
            );
            const prodId = prodRes.rows[0].id;

            // Insert images
            for (const url of p.images) {
                await client.query(
                    `INSERT INTO "ProductImage" (id, url, "productId") VALUES ($1, $2, $3)
                     ON CONFLICT DO NOTHING`,
                    [randomId("img"), url, prodId]
                );
            }
        }

        await client.query("COMMIT");
        console.log("\nDone! Combo categories and products added successfully.");
    } catch (err) {
        await client.query("ROLLBACK");
        console.error("Error:", err);
        throw err;
    } finally {
        client.release();
        await pool.end();
    }
}

main();
