import React from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Title from '../components/Title'
import { assets } from '../assets/assets'
import NewsletterBox from '../components/NewsletterBox'
import { STORE } from '../assets/store'
import { POLICY_LINKS } from '../components/PolicyPage'

const Icon = ({ children }) => (
  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary/10 text-secondary">
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  </span>
)

const Contact = () => {
  const [params] = useSearchParams()
  const order = params.get('order')          // e.g. "#097C3260" when coming from My Orders → Need Help?
  const placed = params.get('placed')

  const orderMail = order
    ? `mailto:${STORE.email}?subject=${encodeURIComponent(`Help with order ${order}`)}&body=${encodeURIComponent(
        `Hi Kana team,\n\nI need help with my order ${order}${placed ? ` placed on ${placed}` : ''}.\n\nIssue: \n\n`
      )}`
    : `mailto:${STORE.email}`

  return (
    <div className="border-t pt-10 sm:pt-14">
      <div className="text-center text-2xl">
        <Title text1={'CONTACT'} text2={'US'} />
      </div>

      {/* Order help (shown when arriving from My Orders) */}
      {order && (
        <div className="mx-auto mt-4 max-w-3xl rounded-xl border-2 border-secondary/30 bg-white p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">Order help</p>
          <h2 className="mt-1 text-xl font-semibold text-gray-900">Need help with order {order}?</h2>
          <p className="mt-1 text-sm text-gray-600">
            {placed ? `Placed on ${placed}. ` : ''}Send us a message and mention your order number — we&apos;ll get back to you within 24 hours.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a href={orderMail} className="inline-flex items-center gap-2 rounded-full bg-black px-5 py-2.5 text-sm font-semibold !text-white hover:bg-gray-800">
              Email us about this order
            </a>
            <a href={STORE.phoneHref} className="inline-flex items-center gap-2 rounded-full border border-gray-900 bg-white px-5 py-2.5 text-sm font-semibold !text-gray-900 hover:bg-gray-50">
              Call {STORE.phone}
            </a>
          </div>
          <p className="mt-4 text-xs text-gray-500">
            Want to return or exchange an item? See our <Link to="/returns" className="font-medium !text-secondary underline underline-offset-2">Returns Policy</Link>.
          </p>
        </div>
      )}

      <div className="my-10 flex flex-col gap-10 md:flex-row md:items-center md:gap-8 lg:gap-12">
        <img className="w-full rounded-xl object-cover md:w-1/2 lg:w-auto lg:max-w-[480px]" src={assets.contact_img} alt="" />

        <div className="flex flex-col gap-5 md:flex-1">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">We&apos;re here to help</h2>
            <p className="mt-1 text-gray-600">Questions about an order, sizing or our collection? Reach out any time.</p>
          </div>

          <ul className="flex flex-col gap-4">
            <li className="flex items-center gap-3">
              <Icon><path d="M3 7l9 6 9-6" /><rect x="3" y="5" width="18" height="14" rx="2" /></Icon>
              <div>
                <p className="text-xs text-gray-500">Email</p>
                <a href={orderMail} className="font-medium !text-gray-900 hover:!text-secondary">{STORE.email}</a>
              </div>
            </li>
            <li className="flex items-center gap-3">
              <Icon><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></Icon>
              <div>
                <p className="text-xs text-gray-500">Phone</p>
                <a href={STORE.phoneHref} className="font-medium !text-gray-900 hover:!text-secondary">{STORE.phone}</a>
              </div>
            </li>
            <li className="flex items-center gap-3">
              <Icon><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z" /><circle cx="12" cy="9" r="2.5" /></Icon>
              <div>
                <p className="text-xs text-gray-500">Location</p>
                <p className="font-medium text-gray-900">{STORE.location}</p>
              </div>
            </li>
            <li className="flex items-center gap-3">
              <Icon><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Icon>
              <div>
                <p className="text-xs text-gray-500">Support hours</p>
                <p className="font-medium text-gray-900">{STORE.hours}</p>
              </div>
            </li>
          </ul>

          <div className="flex flex-wrap gap-2 pt-1">
            {POLICY_LINKS.map(link => (
              <Link key={link.to} to={link.to} className="rounded-full border border-gray-300 bg-white px-3.5 py-1.5 text-xs font-medium !text-gray-700 hover:border-gray-500">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <NewsletterBox />
    </div>
  )
}

export default Contact
