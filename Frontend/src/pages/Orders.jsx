import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import Title from '../components/Title';
import { assets } from '../assets/assets';
import { ShopContext } from '../context/ShopContext';


// Order statuses in the order the admin panel moves through them.
const STEPS = ['Order Placed', 'Packing', 'Shipped', 'Out for Delivery', 'Delivered'];

const STATUS_STYLE = {
  'Order Placed': 'bg-blue-50 text-blue-700',
  'Packing': 'bg-amber-50 text-amber-700',
  'Shipped': 'bg-violet-50 text-violet-700',
  'Out for Delivery': 'bg-orange-50 text-orange-700',
  'Delivered': 'bg-green-50 text-green-700',
};

const STATUS_NOTE = {
  'Order Placed': "We've received your order",
  'Packing': 'Your order is being packed',
  'Shipped': 'Your order is on its way',
  'Out for Delivery': 'Arriving today',
  'Delivered': 'Delivered — enjoy your purchase!',
};

const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
const orderNo = (id = '') => '#' + String(id).slice(-8).toUpperCase();
const formatDate = (ms) => new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const paymentLabel = (order) => {
  if (order.payment) return { text: `Paid · ${order.paymentMethod}`, cls: 'bg-green-50 text-green-700' };
  if (order.paymentMethod === 'COD') return { text: 'Pay on delivery · COD', cls: 'bg-gray-100 text-gray-700' };
  return { text: `Payment pending · ${order.paymentMethod}`, cls: 'bg-amber-50 text-amber-700' };
};

const StatusPill = ({ status }) => (
  <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[status] || 'bg-gray-100 text-gray-700'}`}>
    <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
    {status}
  </span>
);

// 5-step tracker: green ticks for finished steps, an open ring for the current one.
const Stepper = ({ status }) => {
  const current = STEPS.indexOf(status);
  if (current === -1) return null;
  const delivered = status === 'Delivered';
  return (
    <ol className="mt-4 flex items-start" aria-label={`Order progress: ${status}`}>
      {STEPS.map((step, i) => {
        const done = i < current || delivered;
        const isCurrent = i === current && !delivered;
        return (
          <li key={step} className="relative flex-1 text-center" aria-current={i === current ? 'step' : undefined}>
            {i > 0 && (
              <span className={`absolute right-1/2 top-[10px] h-[3px] w-full ${i <= current ? 'bg-green-600' : 'bg-gray-200'}`} aria-hidden="true" />
            )}
            <span
              className={`relative z-10 mx-auto grid h-[22px] w-[22px] place-items-center rounded-full text-[11px] text-white ${
                done ? 'bg-green-600' : isCurrent ? 'border-[3px] border-green-600 bg-white' : 'bg-gray-200'
              }`}
            >
              {done && '✓'}
            </span>
            <span className={`mt-1.5 block px-0.5 text-[10px] leading-tight sm:text-[11px] ${isCurrent ? 'font-semibold text-gray-900' : done ? 'text-gray-800' : 'text-gray-400'}`}>
              {step}
            </span>
          </li>
        );
      })}
    </ol>
  );
};

const Orders = () => {
  const { backendUrl, token, addManyToCart, navigate } = useContext(ShopContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshingId, setRefreshingId] = useState(null);

  const loadOrderData = async () => {
    if (!token) { setLoading(false); return []; }
    try {
      const response = await axios.post(backendUrl + '/api/order/userorders', {}, { headers: { token } });
      if (response.data.success) {
        const sorted = [...response.data.orders].sort((a, b) => b.date - a.date); // newest first
        setOrders(sorted);
        return sorted;
      }
      toast.error(response.data.message || 'Could not load your orders');
    } catch (error) {
      console.error('Error fetching user orders:', error.message);
      toast.error('Could not load your orders');
    } finally {
      setLoading(false);
    }
    return [];
  };

  useEffect(() => {
    loadOrderData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Track Order: fetch the latest status for this order.
  const trackOrder = async (orderId) => {
    setRefreshingId(orderId);
    const fresh = await loadOrderData();
    setRefreshingId(null);
    const order = fresh.find(o => o._id === orderId);
    if (order) toast.info(`${orderNo(order._id)}: ${order.status}`);
  };

  const buyAgain = async (order) => {
    await addManyToCart(order.items.map(item => ({ itemId: item._id, size: item.size, quantity: item.quantity || 1 })));
    toast.success('Items added to your cart');
    navigate('/cart');
  };

  // Need Help? opens the Contact page with this order's number and date filled in.
  const helpLink = (order) =>
    `/contact?${new URLSearchParams({ order: orderNo(order._id), placed: formatDate(order.date) })}`;

  return (
    <div className="border-t pt-10 sm:pt-14 pb-16">
      <div className="text-2xl">
        <Title text1={'MY'} text2={'ORDERS'} />
      </div>

      {loading ? (
        <div className="mt-2 flex flex-col gap-4" aria-busy="true" aria-label="Loading orders">
          {[0, 1].map(i => <div key={i} className="h-48 animate-pulse rounded-xl bg-white/70" />)}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-4 rounded-xl border border-gray-200 bg-white px-6 py-14 text-center">
          <h2 className="text-xl font-semibold text-gray-900">No orders yet</h2>
          <p className="mt-2 text-gray-600">When you place an order, you can track it here.</p>
          <Link to="/collection" className="mt-6 inline-block rounded-full bg-black px-8 py-3 text-sm font-semibold !text-white hover:bg-gray-800">
            Start Shopping
          </Link>
        </div>
      ) : (
        <ul className="mt-2 flex flex-col gap-5">
          {orders.map(order => {
            const pay = paymentLabel(order);
            const delivered = order.status === 'Delivered';
            const itemCount = order.items.reduce((n, item) => n + (item.quantity || 1), 0);
            return (
              <li key={order._id} className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                {/* Header */}
                <div className="grid grid-cols-2 gap-x-6 gap-y-3 border-b border-gray-200 bg-stone-50 px-4 py-3.5 sm:px-5 md:grid-cols-[auto_auto_auto_auto_1fr] md:items-center">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-gray-500">Order</p>
                    <p className="text-sm font-semibold text-gray-900">{orderNo(order._id)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-gray-500">Placed on</p>
                    <p className="text-sm font-semibold text-gray-900">{formatDate(order.date)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-gray-500">Total</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {inr(order.amount)} <span className="font-normal text-gray-500">· {itemCount} {itemCount === 1 ? 'item' : 'items'}</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-gray-500">Payment</p>
                    <span className={`mt-0.5 inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${pay.cls}`}>{pay.text}</span>
                  </div>

                  {/* Actions */}
                  <div className="col-span-2 flex flex-wrap gap-2 md:col-span-1 md:justify-end">
                    <Link
                      to={helpLink(order)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-gray-900 bg-white px-4 py-2 text-sm font-semibold !text-gray-900 hover:bg-gray-50 md:flex-none"
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7" /><path d="M12 17h.01" />
                      </svg>
                      Need Help?
                    </Link>
                    {delivered ? (
                      <button
                        type="button"
                        onClick={() => buyAgain(order)}
                        className="inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-full !bg-black px-4 py-2 text-sm font-semibold !text-white hover:!bg-gray-800 md:flex-none"
                      >
                        Buy Again
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => trackOrder(order._id)}
                        disabled={refreshingId === order._id}
                        className="inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-full !bg-black px-4 py-2 text-sm font-semibold !text-white hover:!bg-gray-800 disabled:opacity-60 md:flex-none"
                      >
                        {refreshingId === order._id ? 'Checking…' : 'Track Order'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Body: items + tracker */}
                <div className="grid gap-5 px-4 py-4 sm:px-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-center lg:gap-8">
                  <ul className="flex flex-col gap-3">
                    {order.items.map((item, i) => (
                      <li key={`${item._id}-${item.size}-${i}`} className="flex items-center gap-3">
                        <Link to={`/product/${item._id}`} className="shrink-0">
                          <img
                            src={item.image?.[0] || assets.placeholder}
                            alt={item.name}
                            className="h-[74px] w-14 rounded-lg bg-[#f4f2ee] object-cover object-top"
                          />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <Link to={`/product/${item._id}`} className="line-clamp-2 text-sm font-semibold !text-gray-900 hover:!text-secondary">
                            {item.name}
                          </Link>
                          <p className="text-xs text-gray-500">Size {item.size} · Qty {item.quantity || 1}</p>
                        </div>
                        <p className="text-sm font-semibold text-gray-900">{inr(item.price * (item.quantity || 1))}</p>
                      </li>
                    ))}
                  </ul>

                  <div className="border-t border-gray-100 pt-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StatusPill status={order.status} />
                      <span className="text-xs font-semibold text-gray-700">{STATUS_NOTE[order.status] || ''}</span>
                    </div>
                    <Stepper status={order.status} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default Orders;
