import React, { useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Title from './Title';
import { STORE } from '../assets/store';

export const POLICY_LINKS = [
  { to: '/shipping', label: 'Shipping Information' },
  { to: '/returns', label: 'Returns Policy' },
  { to: '/privacy-policy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms & Conditions' },
];

/**
 * Shared layout for the footer's help & policy pages.
 * sections: [{ heading, body }] where body is any JSX.
 */
const PolicyPage = ({ title1, title2, intro, updated = '1 December 2026', sections = [] }) => {
  useEffect(() => { window.scrollTo(0, 0); }, [title2]);

  return (
    <div className="border-t pt-10 sm:pt-14 pb-16">
      <div className="text-2xl">
        <Title text1={title1} text2={title2} />
      </div>
      <p className="text-sm text-gray-500">Last updated: {updated}</p>

      {/* Policy tabs */}
      <nav aria-label="Help and policies" className="mt-6 -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {POLICY_LINKS.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                isActive ? 'border-gray-900 bg-gray-900 !text-white' : 'border-gray-300 bg-white !text-gray-700 hover:border-gray-500'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <article className="mt-6 rounded-xl border border-gray-200 bg-white p-5 sm:p-8 lg:p-10">
        {intro && <p className="max-w-3xl text-base leading-relaxed text-gray-700">{intro}</p>}

        <div className="mt-2 flex flex-col">
          {sections.map((section, i) => (
            <section key={section.heading} className={`py-6 ${i > 0 ? 'border-t border-gray-100' : ''}`}>
              <h2 className="text-lg font-semibold text-gray-900">{section.heading}</h2>
              <div className="mt-3 max-w-3xl space-y-3 text-[15px] leading-relaxed text-gray-600 [&_ul]:ml-5 [&_ul]:list-disc [&_ol]:ml-5 [&_ol]:list-decimal [&_li]:pl-1 [&_ul]:space-y-1.5 [&_ol]:space-y-1.5 [&_b]:font-semibold [&_b]:text-gray-800">
                {section.body}
              </div>
            </section>
          ))}
        </div>
      </article>

      {/* Help box */}
      <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-xl border border-gray-200 bg-white p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="font-semibold text-gray-900">Still have questions?</p>
          <p className="text-sm text-gray-600">Our team replies within 24 hours, {STORE.hours}.</p>
        </div>
        <Link to="/contact" className="whitespace-nowrap rounded-full bg-black px-6 py-2.5 text-sm font-semibold !text-white hover:bg-gray-800">
          Contact Us
        </Link>
      </div>
    </div>
  );
};

export default PolicyPage;
