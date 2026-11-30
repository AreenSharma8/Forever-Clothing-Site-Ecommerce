import React from 'react';
import { Link } from 'react-router-dom';
import PolicyPage from '../components/PolicyPage';
import { STORE } from '../assets/store';

const Terms = () => (
  <PolicyPage
    title1="TERMS &"
    title2="CONDITIONS"
    intro={`By using the ${STORE.name} website and placing an order, you agree to the terms below. Please read them carefully.`}
    sections={[
      {
        heading: 'Using our website',
        body: (
          <ul>
            <li>You must provide accurate information when creating an account and placing orders.</li>
            <li>You are responsible for keeping your account password secure.</li>
            <li>Do not misuse the website or try to access it in ways we haven&apos;t allowed.</li>
          </ul>
        ),
      },
      {
        heading: 'Products & pricing',
        body: (
          <ul>
            <li>Prices are in Indian Rupees (₹) and include all taxes.</li>
            <li>We try to show colours accurately, but they may look slightly different on your screen.</li>
            <li>Prices and offers can change without notice. The price at checkout is the one you pay.</li>
          </ul>
        ),
      },
      {
        heading: 'Orders & payment',
        body: (
          <ul>
            <li>An order is confirmed once you receive an order confirmation and it appears in <Link to="/orders" className="font-medium !text-secondary underline underline-offset-2">My Orders</Link>.</li>
            <li>We accept Cash on Delivery, Razorpay (UPI, cards, net banking, wallets) and Stripe (cards).</li>
            <li>We may cancel an order if an item is out of stock or there is a pricing error. Any amount paid will be refunded in full.</li>
          </ul>
        ),
      },
      {
        heading: 'Shipping, returns & offers',
        body: (
          <p>
            Delivery is covered by our <Link to="/shipping" className="font-medium !text-secondary underline underline-offset-2">Shipping Information</Link> and
            returns by our <Link to="/returns" className="font-medium !text-secondary underline underline-offset-2">Returns Policy</Link>.
            Offers and discount codes are valid only for the stated period and cannot be combined unless stated.
          </p>
        ),
      },
      {
        heading: 'Intellectual property',
        body: <p>All content on this website — including the Kana logo, photos and text — belongs to {STORE.name} and may not be copied or used without permission.</p>,
      },
      {
        heading: 'Changes to these terms',
        body: <p>We may update these terms from time to time. The latest version will always be on this page, with the date it was last updated.</p>,
      },
    ]}
  />
);

export default Terms;
