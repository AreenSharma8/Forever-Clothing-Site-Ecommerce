import React from 'react';
import { Link } from 'react-router-dom';
import PolicyPage from '../components/PolicyPage';
import { SHIPPING_FEE, FREE_SHIPPING_MIN } from '../assets/shipping';

const inr = (n) => '₹' + n.toLocaleString('en-IN');

const Shipping = () => (
  <PolicyPage
    title1="SHIPPING"
    title2="INFORMATION"
    intro="Everything you need to know about how and when your Kana order reaches you."
    sections={[
      {
        heading: 'Delivery charges',
        body: (
          <>
            <ul>
              <li>Orders of <b>{inr(FREE_SHIPPING_MIN)} or more</b> ship <b>free</b>.</li>
              <li>Orders below {inr(FREE_SHIPPING_MIN)} have a flat delivery fee of <b>{inr(SHIPPING_FEE)}</b>.</li>
            </ul>
            <p>The delivery fee is shown in your cart and at checkout before you pay.</p>
          </>
        ),
      },
      {
        heading: 'Delivery timelines',
        body: (
          <ul>
            <li>Orders are packed and dispatched within <b>1–2 business days</b>.</li>
            <li>Delivery usually takes <b>3–7 business days</b> after dispatch, depending on your location.</li>
            <li>Remote areas, sale periods and public holidays may take a little longer.</li>
          </ul>
        ),
      },
      {
        heading: 'Where we ship',
        body: <p>We currently deliver to addresses across <b>India</b>. Please make sure your PIN code and phone number are correct so our courier partner can reach you.</p>,
      },
      {
        heading: 'Tracking your order',
        body: (
          <>
            <p>You can follow every step — Order Placed, Packing, Shipped, Out for Delivery and Delivered — on your <Link to="/orders" className="font-medium !text-secondary underline underline-offset-2">My Orders</Link> page.</p>
            <p>Tap <b>Track Order</b> on any order to see its latest status.</p>
          </>
        ),
      },
      {
        heading: 'Cash on Delivery',
        body: <p>Cash on Delivery is available on all orders. Please keep the exact amount (or UPI) ready when the courier arrives.</p>,
      },
    ]}
  />
);

export default Shipping;
