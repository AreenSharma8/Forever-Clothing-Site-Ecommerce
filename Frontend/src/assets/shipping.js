// Delivery pricing. Keep in sync with Backend/config/shipping.js (the backend recalculates the
// order total with the same rule, so these values only drive what the shopper sees).
export const SHIPPING_FEE = 79;
export const FREE_SHIPPING_MIN = 1500;

// Delivery fee for a cart subtotal: free on an empty cart or from FREE_SHIPPING_MIN upwards.
export const shippingFor = (subtotal) =>
  subtotal <= 0 || subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
