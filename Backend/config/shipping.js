import productModel from '../models/productModel.js';

// Delivery pricing. Keep in sync with Frontend/src/assets/shipping.js.
export const SHIPPING_FEE = 79;
export const FREE_SHIPPING_MIN = 1500;

export const shippingFor = (subtotal) =>
    subtotal <= 0 || subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;

// Prices an order from the database (never trusts prices or totals sent by the browser).
// items: [{ _id, quantity, ... }]  ->  { subtotal, shipping, amount, priceOf }
export const priceOrder = async (items = []) => {
    if (!Array.isArray(items) || items.length === 0) throw new Error('Your cart is empty');
    const ids = [...new Set(items.map(item => String(item._id)))];
    const docs = await productModel.find({ _id: { $in: ids } }, 'price');
    const priceOf = Object.fromEntries(docs.map(doc => [String(doc._id), doc.price]));

    let subtotal = 0;
    for (const item of items) {
        const price = priceOf[String(item._id)];
        const quantity = Number(item.quantity);
        if (price === undefined) throw new Error('A product in your cart is no longer available');
        if (!Number.isInteger(quantity) || quantity < 1) throw new Error('Invalid quantity in cart');
        subtotal += price * quantity;
    }
    const shipping = shippingFor(subtotal);
    return { subtotal, shipping, amount: subtotal + shipping, priceOf };
};
