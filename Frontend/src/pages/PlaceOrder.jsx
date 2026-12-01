import React, { useContext, useState } from 'react'
import Title from '../components/Title'
import CartTotal from '../components/CartTotal'
import { assets } from '../assets/assets'
import { useNavigate } from 'react-router-dom'
import { ShopContext } from '../context/ShopContext'
import axios from 'axios'
import { toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import usePersistentState from '../hooks/usePersistentState'

const PlaceOrder = () => {
  // The form and payment choice survive a refresh (this tab only) and are cleared once the order is placed.
  const [method, setMethod, clearMethod] = usePersistentState('kana:checkout:method', 'cod');
  const [placing, setPlacing] = useState(false);
  const navigate = useNavigate();
  const { backendUrl, token, cartItems, setCartItems, getCartAmount, getDeliveryFee, products } = useContext(ShopContext);

  const [formData, setFormData, clearForm] = usePersistentState('kana:checkout:address', {
    firstName: '',
    lastName: '',
    email: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
    phone: ''
  });

  const clearCheckoutDraft = () => { clearForm(); clearMethod(); };

  const onChangeHandler = (event) => {
    const name = event.target.name;
    let value = event.target.value;
    if (name === 'phone' || name === 'pincode') value = value.replace(/\D/g, ''); // digits only
    setFormData(data => ({ ...data, [name]: value }))
  }

  const initPay = (order) => {
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency,
      name: 'Order Payment',
      description: 'Order Payment',
      order_id: order.id,
      receipt: order.receipt,
      handler: async (response) => {
        try {
          const verifyPayload = {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature
          };

          const { data } = await axios.post(backendUrl + '/api/order/verifyRazorPay', verifyPayload, { headers: { token } });

          if (data.success) {
            setCartItems({});
            clearCheckoutDraft();
            navigate('/orders');
          } else {
            toast.error(data.message || "Payment verification failed");
          }
        } catch (error) {
          toast.error(error.message);
        }
      }
    };
    const rzpay = new window.Razorpay(options);
    rzpay.open();
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    if (placing) return;
    setPlacing(true);
    try {
      let orderItems = [];

      for (const items in cartItems) {
        for (const item in cartItems[items]) {
          if (cartItems[items][item] > 0) {
            const itemInfo = structuredClone(products.find(product => product._id === items));
            if (itemInfo) {
              itemInfo.size = item;
              itemInfo.quantity = cartItems[items][item];
              orderItems.push(itemInfo);
            }
          }
        }
      }

      let orderData = {
        address: formData,
        items: orderItems,
        amount: getCartAmount() + getDeliveryFee() // backend re-checks this
      }

      switch (method) {
        case 'cod':
          const response = await axios.post(`${backendUrl}/api/order/placeorder`, orderData, { headers: { token } });
          if (response.data.success) {
            setCartItems({});
            clearCheckoutDraft();
            navigate('/orders');
          } else {
            toast.error(response.data.message);
          }
          break;

        case 'stripe':
          const responseStripe = await axios.post(`${backendUrl}/api/order/placeorderstripe`, orderData, { headers: { token } });
          if (responseStripe.data.success) {
            const { session_url } = responseStripe.data;
            window.location.replace(session_url)
          } else {
            toast.error(responseStripe.data.message)
          }
          break;

        case 'razorpay':
          const responseRazorpay = await axios.post(backendUrl + '/api/order/placeorderrazorpay', orderData, { headers: { token } });
          if (responseRazorpay.data.success) {
            initPay(responseRazorpay.data.order);
          } else {
            toast.error(responseRazorpay.data.message || 'Could not start Razorpay payment');
          }
          break;

        default:
          break;
      }

    } catch (error) {
      toast.error(error.message);
    } finally {
      setPlacing(false);
    }
  }

  // Lines in the cart, for the mini item list in the summary.
  const lines = [];
  for (const id in cartItems) {
    const product = products.find(p => p._id === id);
    if (!product) continue;
    for (const size in cartItems[id]) {
      if (cartItems[id][size] > 0) lines.push({ id, size, quantity: cartItems[id][size], product });
    }
  }
  const total = getCartAmount() + getDeliveryFee();

  const PAYMENT_METHODS = [
    { id: 'cod', label: 'Cash on Delivery', hint: 'Pay with cash or UPI when your order arrives', icon: <CashIcon /> },
    { id: 'razorpay', label: 'Razorpay', hint: 'UPI, cards, net banking & wallets', logo: assets.razorpay_logo },
    { id: 'stripe', label: 'Stripe', hint: 'Credit & debit cards', logo: assets.stripe_logo },
  ];

  return (
    <form onSubmit={onSubmitHandler} className='border-t pt-10 sm:pt-14 pb-16'>
      <div className='text-2xl'>
        <Title text1={'DELIVERY'} text2={'INFORMATION'} />
      </div>

      <div className='mt-2 grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-10'>
        {/* Left: address form */}
        <div className='flex flex-col gap-6 rounded-xl border border-gray-200 bg-white p-5 sm:p-7 h-fit'>
          <fieldset className='flex flex-col gap-4'>
            <legend className='mb-4 text-base font-semibold text-gray-900'>Contact details</legend>
            <div className='grid gap-4 sm:grid-cols-2'>
              <Field label='First name' name='firstName' autoComplete='given-name' value={formData.firstName} onChange={onChangeHandler} />
              <Field label='Last name' name='lastName' autoComplete='family-name' value={formData.lastName} onChange={onChangeHandler} />
            </div>
            <div className='grid gap-4 sm:grid-cols-2'>
              <Field label='Email address' name='email' type='email' autoComplete='email' value={formData.email} onChange={onChangeHandler} />
              <Field label='Phone number' name='phone' type='tel' inputMode='numeric' autoComplete='tel-national' pattern='[6-9][0-9]{9}' maxLength={10} title='10-digit mobile number' prefix='+91' value={formData.phone} onChange={onChangeHandler} />
            </div>
          </fieldset>

          <hr className='border-gray-200' />

          <fieldset className='flex flex-col gap-4'>
            <legend className='mb-4 text-base font-semibold text-gray-900'>Shipping address</legend>
            <Field label='House no., building, street, area' name='street' autoComplete='street-address' value={formData.street} onChange={onChangeHandler} />
            <div className='grid gap-4 sm:grid-cols-2'>
              <Field label='City' name='city' autoComplete='address-level2' value={formData.city} onChange={onChangeHandler} />
              <Field label='State' name='state' autoComplete='address-level1' value={formData.state} onChange={onChangeHandler} />
            </div>
            <div className='grid gap-4 sm:grid-cols-2'>
              <Field label='PIN code' name='pincode' inputMode='numeric' autoComplete='postal-code' pattern='[1-9][0-9]{5}' maxLength={6} title='6-digit PIN code' value={formData.pincode} onChange={onChangeHandler} />
              <Field label='Country' name='country' autoComplete='country-name' value={formData.country} onChange={onChangeHandler} />
            </div>
          </fieldset>
        </div>

        {/* Right: summary + payment */}
        <aside className='flex flex-col gap-6 lg:sticky lg:top-6 h-fit'>
          <div className='rounded-xl border border-gray-200 bg-white p-5 sm:p-6'>
            {lines.length > 0 && (
              <ul className='mb-5 flex flex-col gap-3 border-b border-gray-200 pb-5'>
                {lines.map(({ id, size, quantity, product }) => (
                  <li key={`${id}-${size}`} className='flex items-center gap-3'>
                    <div className='relative shrink-0'>
                      <img src={product.image[0]} alt='' className='h-16 w-12 rounded-md bg-[#f4f2ee] object-cover object-top' />
                      <span className='absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-gray-800 px-1 text-[11px] font-semibold text-white'>{quantity}</span>
                    </div>
                    <div className='min-w-0 flex-1'>
                      <p className='truncate text-sm font-medium text-gray-900'>{product.name}</p>
                      <p className='text-xs text-gray-500'>Size {size}</p>
                    </div>
                    <p className='text-sm font-medium text-gray-900'>₹{(product.price * quantity).toLocaleString('en-IN')}</p>
                  </li>
                ))}
              </ul>
            )}
            <CartTotal />
          </div>

          <div className='rounded-xl border border-gray-200 bg-white p-5 sm:p-6'>
            <h2 className='text-lg font-semibold text-gray-900'>Payment method</h2>
            <div role='radiogroup' aria-label='Payment method' className='mt-4 flex flex-col gap-3'>
              {PAYMENT_METHODS.map(m => {
                const selected = method === m.id;
                return (
                  <label
                    key={m.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-colors ${selected ? 'border-gray-900 bg-gray-50 ring-1 ring-gray-900' : 'border-gray-200 hover:border-gray-400'}`}
                  >
                    <input type='radio' name='payment' value={m.id} checked={selected} onChange={() => setMethod(m.id)} aria-label={`${m.label}: ${m.hint}`} className='sr-only' />
                    <span aria-hidden='true' className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${selected ? 'border-gray-900' : 'border-gray-300'}`}>
                      {selected && <span className='h-2.5 w-2.5 rounded-full bg-gray-900' />}
                    </span>
                    <span className='min-w-0 flex-1'>
                      <span className='block text-sm font-semibold text-gray-900'>{m.label}</span>
                      <span className='block text-xs text-gray-500'>{m.hint}</span>
                    </span>
                    <span className='flex h-8 w-20 shrink-0 items-center justify-end'>
                      {m.logo ? <img src={m.logo} alt='' className='max-h-5 max-w-full object-contain' /> : m.icon}
                    </span>
                  </label>
                );
              })}
            </div>

            <button
              type='submit'
              disabled={placing || lines.length === 0}
              className='mt-6 w-full rounded-full !bg-black py-3.5 text-sm font-semibold !text-white transition-colors hover:!bg-secondary disabled:cursor-not-allowed disabled:opacity-50'
            >
              {placing ? 'Placing your order…' : `Place Order · ₹${total.toLocaleString('en-IN')}`}
            </button>
            <p className='mt-3 flex items-center justify-center gap-1.5 text-xs text-gray-500'>
              <svg viewBox='0 0 24 24' className='h-3.5 w-3.5' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                <rect x='5' y='11' width='14' height='9' rx='2' /><path d='M8 11V8a4 4 0 0 1 8 0v3' />
              </svg>
              Payments are secure and encrypted
            </p>
          </div>
        </aside>
      </div>
    </form>
  )
}

// Labelled text input used by the delivery form.
const Field = ({ label, name, type = 'text', prefix, ...rest }) => (
  <div className='flex flex-col gap-1.5'>
    <label htmlFor={`checkout-${name}`} className='text-sm font-medium text-gray-700'>{label}</label>
    <div className='flex items-stretch overflow-hidden rounded-lg border border-gray-300 bg-white focus-within:border-gray-900 focus-within:ring-1 focus-within:ring-gray-900'>
      {prefix && <span aria-hidden='true' className='flex items-center border-r border-gray-200 bg-gray-50 px-3 text-sm text-gray-500'>{prefix}</span>}
      <input id={`checkout-${name}`} required name={name} type={type} className='w-full min-w-0 bg-transparent px-3.5 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400' {...rest} />
    </div>
  </div>
)

const CashIcon = () => (
  <svg viewBox='0 0 24 24' className='h-6 w-6 text-gray-700' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
    <rect x='2.5' y='6' width='19' height='12' rx='2' /><circle cx='12' cy='12' r='2.5' /><path d='M6 9.5v5M18 9.5v5' />
  </svg>
)

export default PlaceOrder
