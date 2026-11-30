// Seeds the products collection with the demo catalogue from Frontend/src/assets/assets.js.
// Images are uploaded to Cloudinary (same as the admin "Add product" flow).
// Usage (from Backend/):  node scripts/seedProducts.js          -> only if collection is empty
//                         node scripts/seedProducts.js --force  -> wipe products and re-seed
//                         node scripts/seedProducts.js --ratings -> add demo ratings / M.R.P. to products missing them
//                         node scripts/seedProducts.js --prices  -> set realistic prices + M.R.P. on the demo products
//                         node scripts/seedProducts.js --colors  -> set colour options from the photo colours
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';
import productModel from '../models/productModel.js';
import { connectWithDnsFallback } from '../config/mongodb.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assetsDir = path.resolve(__dirname, '../../Frontend/src/assets');
const source = fs.readFileSync(path.join(assetsDir, 'assets.js'), 'utf8');

// Map each `import name from './file.png'` to its file path.
const imports = {};
for (const [, name, file] of source.matchAll(/^import\s+(\w+)\s+from\s+['"]\.\/(.+?)['"]/gm)) {
    imports[name] = path.join(assetsDir, file);
}

// Evaluate the `products` array with image identifiers bound to file paths.
const arrayText = source.slice(source.indexOf('export const products'))
    .replace(/^export const products\s*=\s*/, '');
const products = new Function(...Object.keys(imports), `return ${arrayText.replace(/;\s*$/, '')}`)(
    ...Object.values(imports)
);

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_SECRET_KEY,
});

const uploaded = {};
const upload = async (file) => {
    if (!uploaded[file]) {
        const res = await cloudinary.uploader.upload(file, {
            resource_type: 'image',
            folder: 'kana-demo',
            public_id: path.parse(file).name,
            overwrite: false,
        });
        uploaded[file] = res.secure_url;
    }
    return uploaded[file];
};

// Deterministic demo ratings (3.6 - 4.9) and review counts so every run gives the same values.
const demoRating = (i) => Math.round((3.6 + ((i * 37) % 14) / 10) * 10) / 10;
const demoReviewCount = (i) => 12 + ((i * 53) % 480);
// Realistic INR selling-price ranges per product type (typical Indian online fashion pricing).
const PRICE_RANGES = [
    [/palazzo/i, 899, 1299],
    [/jacket/i, /^men/i, 1999, 3299],
    [/jacket/i, 1799, 2999],
    [/shirt/i, /printed/i, 1099, 1499],
    [/trouser/i, /^kid/i, 599, 899],
    [/trouser/i, 1199, 1799],
    [/^girls/i, 399, 699],
    [/^boy/i, 349, 649],
    [/^women/i, 549, 899],
    [/t-shirt/i, 499, 999],
];
const rangeFor = (name) => {
    for (const rule of PRICE_RANGES) {
        const tests = rule.filter(r => r instanceof RegExp);
        const [lo, hi] = rule.filter(r => typeof r === 'number');
        if (tests.every(t => t.test(name))) return [lo, hi];
    }
    return [499, 999];
};
// Round to a retail-looking price ending in 49 or 99 (e.g. 812 -> 799, 1180 -> 1199).
const retail = (v) => Math.max(Math.round(v / 50) * 50 - 1, 99);

// Map each demo product's original price onto its type's range, keeping the relative order within the type.
const groupBounds = {};
for (const p of products) {
    const g = groupBounds[p.name] ||= { min: Infinity, max: -Infinity };
    g.min = Math.min(g.min, p.price); g.max = Math.max(g.max, p.price);
}
const realisticPrice = (p) => {
    const [lo, hi] = rangeFor(p.name);
    const { min, max } = groupBounds[p.name];
    const t = max > min ? (p.price - min) / (max - min) : 0.5;
    return retail(lo + t * (hi - lo));
};
// Main garment colour of each demo photo (detected from the image, then checked by eye).
const IMAGE_COLOR = {
    p_img1: 'Lavender', p_img2_1: 'Pink', p_img3: 'White', p_img4: 'Black', p_img5: 'Black', p_img6: 'Pink',
    p_img7: 'Black', p_img8: 'Cream', p_img9: 'Sky Blue', p_img10: 'Grey', p_img11: 'Beige', p_img12: 'White',
    p_img13: 'Sky Blue', p_img14: 'Navy', p_img15: 'Navy', p_img16: 'Cream', p_img17: 'Black', p_img18: 'White',
    p_img19: 'Black', p_img20: 'White', p_img21: 'Maroon', p_img22: 'Blue', p_img23: 'Red', p_img24: 'White',
    p_img25: 'Pink', p_img26: 'Blue', p_img27: 'White', p_img28: 'Yellow', p_img29: 'Black', p_img30: 'Pink',
    p_img31: 'White', p_img32: 'Cream', p_img33: 'Sky Blue', p_img34: 'Grey', p_img35: 'Teal', p_img36: 'Pink',
    p_img37: 'Sky Blue', p_img38: 'Navy', p_img39: 'Cream', p_img40: 'Black', p_img41: 'Navy', p_img42: 'White',
    p_img43: 'Blue', p_img44: 'Pink', p_img45: 'Olive', p_img46: 'Navy', p_img47: 'Pink', p_img48: 'Blue',
    p_img49: 'Black', p_img50: 'Mint', p_img51: 'Peach', p_img52: 'Navy',
};
// Popular extra shades per product type, offered after the photo's own colour.
const COLOR_FAMILIES = [
    [/palazzo/i, ['Black', 'Navy', 'White', 'Beige']],
    [/jacket/i, /^women/i, ['Black', 'Maroon', 'Pink', 'Cream', 'Teal']],
    [/jacket/i, ['Navy', 'Black', 'Blue', 'Olive', 'Grey']],
    [/trouser/i, /^kid/i, ['Navy', 'Black', 'Pink', 'Mint', 'Blue']],
    [/trouser/i, ['Black', 'Navy', 'Grey', 'Beige', 'Olive']],
    [/^girls/i, ['Pink', 'White', 'Lavender', 'Sky Blue', 'Yellow']],
    [/^boy/i, ['Navy', 'White', 'Black', 'Red', 'Grey']],
    [/^women/i, ['Black', 'White', 'Lavender', 'Pink', 'Sky Blue']],
    [/./, ['Black', 'White', 'Navy', 'Grey', 'Olive']],
];
// Colour options: the photo's colour first (default), then 2 popular shades for that product type.
const colorOptions = (name, imageFile, i) => {
    const main = IMAGE_COLOR[path.parse(String(imageFile)).name];
    const rule = COLOR_FAMILIES.find(r => r.filter(x => x instanceof RegExp).every(t => t.test(name)));
    const family = rule.find(x => Array.isArray(x)).filter(c => c !== main);
    const extras = [family[i % family.length], family[(i + 1) % family.length]];
    return [...new Set([main, ...extras].filter(Boolean))];
};
// Demo M.R.P. 25-60% above price, rounded to end in 99 (e.g. 799 -> 1199).
const demoMrp = (price, i) => Math.ceil((price * (1.25 + ((i * 7) % 8) * 0.05)) / 100) * 100 - 1;

await connectWithDnsFallback(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });

// --colors: set colour options on every product whose first image is a known demo photo.
if (process.argv.includes('--colors')) {
    const docs = await productModel.find().sort({ date: 1 });
    let updated = 0;
    for (const [i, doc] of docs.entries()) {
        const file = String(doc.image[0] || '').split('/').pop();
        if (!IMAGE_COLOR[path.parse(file).name]) continue;
        await productModel.updateOne({ _id: doc._id }, { colors: colorOptions(doc.name, file, i) });
        updated++;
    }
    console.log(`Set colours on ${updated} of ${docs.length} products.`);
    process.exit(0);
}

// --prices: set realistic price + M.R.P. on the seeded demo products (matched by image file name).
if (process.argv.includes('--prices')) {
    const byImage = Object.fromEntries(products.map(p => [path.parse(p.image[0]).name, p]));
    const docs = await productModel.find().sort({ date: 1 });
    let updated = 0;
    for (const [i, doc] of docs.entries()) {
        const key = path.parse(String(doc.image[0] || '')).name;
        const demo = byImage[key];
        if (!demo) continue; // not a demo product (e.g. added via admin) - leave untouched
        const price = realisticPrice(demo);
        await productModel.updateOne({ _id: doc._id }, { price, mrp: demoMrp(price, i) });
        updated++;
    }
    console.log(`Updated prices on ${updated} of ${docs.length} products.`);
    process.exit(0);
}

// --ratings: only backfill rating/reviewCount/mrp on products that don't have them yet.
if (process.argv.includes('--ratings')) {
    const missing = await productModel.find({ $or: [{ rating: { $exists: false } }, { rating: 0 }] }).sort({ date: 1 });
    for (const [i, p] of missing.entries()) {
        await productModel.updateOne({ _id: p._id }, { rating: demoRating(i), reviewCount: demoReviewCount(i) });
    }
    const noMrp = await productModel.find({ mrp: { $exists: false } }).sort({ date: 1 });
    for (const [i, p] of noMrp.entries()) {
        await productModel.updateOne({ _id: p._id }, { mrp: demoMrp(p.price, i) });
    }
    console.log(`Added ratings to ${missing.length} and M.R.P. to ${noMrp.length} products.`);
    process.exit(0);
}

const existing = await productModel.countDocuments();
if (existing && !process.argv.includes('--force')) {
    console.log(`products already has ${existing} documents - skipping (use --force to re-seed)`);
    process.exit(0);
}
if (existing) await productModel.deleteMany({});

let n = 0;
for (const p of products) {
    const { _id, ...rest } = p;
    const image = await Promise.all(p.image.map(upload));
    const price = realisticPrice(p);
    await productModel.create({ ...rest, image, price, rating: demoRating(n), reviewCount: demoReviewCount(n), mrp: demoMrp(price, n), colors: colorOptions(p.name, p.image[0], n) });
    console.log(`${++n}/${products.length} ${p.name}`);
}
console.log('Done.');
await mongoose.disconnect();
