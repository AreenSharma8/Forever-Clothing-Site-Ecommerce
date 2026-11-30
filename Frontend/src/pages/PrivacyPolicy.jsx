import React from 'react';
import PolicyPage from '../components/PolicyPage';
import { STORE } from '../assets/store';

const PrivacyPolicy = () => (
  <PolicyPage
    title1="PRIVACY"
    title2="POLICY"
    intro={`At ${STORE.name}, your privacy is important to us. This policy explains what information we collect, how we use it and how we keep it safe.`}
    sections={[
      {
        heading: 'Information we collect',
        body: (
          <ul>
            <li>Account details such as your name, email address and password (stored securely, never in plain text).</li>
            <li>Delivery details such as your address and phone number.</li>
            <li>Order history and payment status. Card and UPI details are handled by our payment partners (Razorpay, Stripe) — we never see or store them.</li>
            <li>Basic browsing data, such as the items in your cart.</li>
          </ul>
        ),
      },
      {
        heading: 'How we use your information',
        body: (
          <ul>
            <li>To process, deliver and support your orders.</li>
            <li>To improve our products and website.</li>
            <li>To send order updates and, if you choose, offers and newsletters. You can opt out at any time.</li>
          </ul>
        ),
      },
      {
        heading: 'Sharing your information',
        body: <p>We do not sell your personal information. We share only what is needed with trusted partners who help us run the store — such as payment providers and delivery couriers — or when required by law.</p>,
      },
      {
        heading: 'Keeping your data safe',
        body: <p>We use secure connections and industry-standard measures to protect your information. Please keep your password private and log out on shared devices.</p>,
      },
      {
        heading: 'Your rights',
        body: <p>You can ask to see, update or delete your personal information at any time by writing to us at <a href={`mailto:${STORE.email}`} className="font-medium !text-secondary underline underline-offset-2">{STORE.email}</a>.</p>,
      },
    ]}
  />
);

export default PrivacyPolicy;
