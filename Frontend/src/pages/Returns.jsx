import React from 'react';
import { Link } from 'react-router-dom';
import PolicyPage from '../components/PolicyPage';

const Returns = () => (
  <PolicyPage
    title1="RETURNS"
    title2="POLICY"
    intro="Not quite right? You can return or exchange most items within 7 days of delivery."
    sections={[
      {
        heading: 'Return & exchange window',
        body: <p>You can request a return or exchange within <b>7 days</b> of your order being delivered.</p>,
      },
      {
        heading: 'Eligible items',
        body: (
          <ul>
            <li>Items must be <b>unused, unwashed</b> and in their original condition.</li>
            <li>All original tags and packaging must be attached.</li>
            <li>Items bought on final sale or marked non-returnable cannot be returned.</li>
          </ul>
        ),
      },
      {
        heading: 'How to request a return or exchange',
        body: (
          <ol>
            <li>Go to <Link to="/orders" className="font-medium !text-secondary underline underline-offset-2">My Orders</Link> and tap <b>Need Help?</b> on the order.</li>
            <li>Tell us which item you want to return or exchange, and why.</li>
            <li>We&apos;ll confirm and arrange a pickup, or share the return address.</li>
          </ol>
        ),
      },
      {
        heading: 'Refunds',
        body: (
          <ul>
            <li>Once we receive and check the item, refunds are processed within <b>5–7 business days</b>.</li>
            <li>Online payments (Razorpay, Stripe) are refunded to the original payment method.</li>
            <li>Cash on Delivery orders are refunded by bank transfer or UPI.</li>
            <li>Delivery charges are non-refundable unless the item arrived damaged or incorrect.</li>
          </ul>
        ),
      },
      {
        heading: 'Damaged or wrong item?',
        body: <p>If something arrives damaged or isn&apos;t what you ordered, contact us within <b>48 hours</b> of delivery with photos of the item and packaging, and we&apos;ll make it right at no extra cost.</p>,
      },
    ]}
  />
);

export default Returns;
