import userModel from "../models/userModel.js";

// The signed-in user comes from the login token (set by the authUser middleware).
// The old code read userId from the request body, which the site never sent, so every
// cart change silently failed and a page refresh loaded an empty cart.
const userIdFrom = (req) => req.user?.id;

const MAX_QTY = 10;

// Keeps only well-formed entries: { productId: { size: positiveInteger } }.
const cleanCart = (cart) => {
  const out = {};
  if (!cart || typeof cart !== 'object') return out;
  for (const [itemId, sizes] of Object.entries(cart)) {
    if (!sizes || typeof sizes !== 'object') continue;
    for (const [size, qty] of Object.entries(sizes)) {
      const n = Math.min(Math.floor(Number(qty)), MAX_QTY);
      if (Number.isFinite(n) && n > 0) {
        out[itemId] = out[itemId] || {};
        out[itemId][size] = n;
      }
    }
  }
  return out;
};

const addToCart = async (req, res) => {
  try {
    const { itemId, size } = req.body;
    if (!itemId || !size) {
      return res.status(400).json({ success: false, message: "Invalid input" });
    }

    const userData = await userModel.findById(userIdFrom(req));
    if (!userData) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const cartData = userData.cartData || {};
    cartData[itemId] = cartData[itemId] || {};
    cartData[itemId][size] = Math.min((cartData[itemId][size] || 0) + 1, MAX_QTY);

    await userModel.findByIdAndUpdate(userData._id, { $set: { cartData } });
    res.json({ success: true, message: "Item Added Successfully to Cart" });

  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message });
  }
}

const updateCart = async (req, res) => {
  try {
    const { itemId, size, quantity } = req.body;

    if (!itemId || !size || quantity === undefined) {
      return res.status(400).json({ success: false, message: "Invalid input" });
    }

    const userData = await userModel.findById(userIdFrom(req));
    if (!userData) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const cartData = userData.cartData || {};
    const qty = Math.min(Math.floor(Number(quantity)), MAX_QTY);

    if (!(qty > 0)) {
      if (cartData[itemId]) {
        delete cartData[itemId][size];
        if (Object.keys(cartData[itemId]).length === 0) delete cartData[itemId];
      }
    } else {
      cartData[itemId] = cartData[itemId] || {};
      cartData[itemId][size] = qty;
    }

    await userModel.findByIdAndUpdate(userData._id, { $set: { cartData } });
    res.status(200).json({ success: true, message: "Cart Updated Successfully" });

  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Replaces the whole saved cart (used to sync the browser's cart after sign-in or a refresh).
const setCart = async (req, res) => {
  try {
    const cartData = cleanCart(req.body.cartData);
    const user = await userModel.findByIdAndUpdate(userIdFrom(req), { $set: { cartData } }, { new: true });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    res.json({ success: true, cartData });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const getUserCart = async (req, res) => {
  try {
    const userData = await userModel.findById(userIdFrom(req));

    if (!userData) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, cartData: cleanCart(userData.cartData) });

  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message });
  }
}

export { addToCart, updateCart, getUserCart, setCart };
