import React, { useContext, useEffect, useState, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { ShopContext } from '../context/ShopContext';
import RelatedProducts from '../components/RelatedProducts';
import StarRating from '../components/StarRating';
import { colorHex, isLightColor } from '../assets/colors';
import usePersistentState from '../hooks/usePersistentState';

// Example reviews shown on every product (not stored anywhere).
const SAMPLE_REVIEWS = [
  { id: 1, name: "Kiran Sarkar", comment: "Good quality, fabric and fit.", rating: 4, image: null, date: "28 June 2025", size: "L", color: "White" },
  { id: 2, name: "Yash", comment: "Good Product for this Price, decent fit. Description is Regular Fit but mentioned Slim Fit on product, but actual fit is Regular.", rating: 4, image: null, date: "15 July 2025", size: "XL", color: "Nautical" },
  { id: 3, name: "Lithin Siddhu", comment: "Super bro mind blowing quality. Worth of money u will satisfy", rating: 5, image: null, date: "16 June 2025", size: "2XL", color: "Nautical" },
];

// Helper for date formatting as "20 July 2025"
function formatReviewDate(date = new Date()) {
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
}

// Shrinks a photo to a small JPEG data URL so it can be saved with the review and survive a refresh
// (a temporary blob: link from URL.createObjectURL stops working after reload).
const shrinkImage = (file, maxSize = 400) => new Promise((resolve, reject) => {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    resolve(canvas.toDataURL('image/jpeg', 0.8));
  };
  img.onerror = (err) => { URL.revokeObjectURL(url); reject(err); };
  img.src = url;
});

// Review component
const ReviewSection = ({ productId, reviews, addReview, deleteReview, productSizes, productColors, overallRating, totalReviews }) => {
  // The unfinished review (rating, size, colour, text, photo) survives a refresh, per product.
  const emptyDraft = { comment: '', rating: 0, image: null, size: productSizes[0] || '', color: productColors[0] || 'Pink' };
  const [draft, setDraft, clearDraft] = usePersistentState(`kana:reviewDraft:${productId}`, emptyDraft);
  const { comment, rating, image } = draft;
  const selectedSize = productSizes.includes(draft.size) ? draft.size : (productSizes[0] || '');
  const selectedColor = productColors.includes(draft.color) ? draft.color : (productColors[0] || 'Pink');
  const update = (field, value) => setDraft(prev => ({ ...prev, [field]: value }));
  const setComment = (v) => update('comment', v);
  const setRating = (v) => update('rating', v);
  const setImage = (v) => update('image', v);
  const setSelectedSize = (v) => update('size', v);
  const setSelectedColor = (v) => update('color', v);
  const fileInput = useRef();

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      try {
        setImage(await shrinkImage(file));
      } catch {
        setImage(null);
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (comment && rating && selectedSize && selectedColor) {
      addReview({
        id: Date.now(),
        name: "You",
        comment,
        rating,
        image,
        date: formatReviewDate(),
        size: selectedSize,
        color: selectedColor
      });
      clearDraft();
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  return (
    <div className="w-full mt-12 flex flex-col gap-8">
      {/* Review summary */}
      <div className="flex flex-col md:flex-row gap-8">
        <div className="bg-white rounded-xl p-6 shadow flex-1">
          <h3 className="text-xl font-semibold mb-2">Customer reviews</h3>
          <div className="flex items-center gap-3 mb-1">
            <span className="text-4xl font-bold text-gray-900 leading-none">{overallRating.toFixed(1)}</span>
            <StarRating value={overallRating} size={22} />
          </div>
          <p className="text-gray-500 text-sm mb-4">
            {overallRating.toFixed(1)} out of 5 · {totalReviews.toLocaleString('en-IN')} global ratings
          </p>
          {/* Ratings breakdown */}
          <div className="flex flex-col gap-1">
            {[5,4,3,2,1].map(star=>(
              <div key={star} className="flex items-center gap-1">
                <span className="w-8 text-xs">{star} star</span>
                <div className="bg-gray-200 rounded h-2 w-32 relative">
                  <div className="bg-orange-400 absolute left-0 top-0 h-2 rounded"
                    style={{
                      width: `${reviews.length ? (reviews.filter(r=>r.rating===star).length/reviews.length)*100 : 0}%`
                    }}></div>
                </div>
                <span className="ml-2 text-xs">{reviews.filter(r=>r.rating===star).length}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow flex-1">
          <h4 className="font-semibold mb-3">Review this product</h4>
          <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <label className="text-sm font-medium">Your rating</label>
            <div className="flex gap-1 mb-2">
              {[1,2,3,4,5].map(i=>(
                <svg
                  key={i}
                  onClick={()=>setRating(i)}
                  className="cursor-pointer"
                  width="22" height="22"
                  fill={i<=rating ? "#ff9900" : "#e0e0e0"}
                  viewBox="0 0 20 20"
                >
                  <polygon points="10,1.5 12.8,7.6 19.4,8.2 14.1,12.8 15.7,19.2 10,15.8 4.3,19.2 5.9,12.8 0.6,8.2 7.2,7.6"/>
                </svg>
              ))}
            </div>
            <div className="flex gap-2 flex-wrap">
              <label className="text-sm font-medium flex flex-col">Size
                <select
                  value={selectedSize}
                  onChange={e => setSelectedSize(e.target.value)}
                  className="border rounded p-1 mt-1 text-sm"
                  required
                >
                  {productSizes.map((sz, idx) => (
                    <option key={idx} value={sz}>{sz}</option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-medium flex flex-col">Color
                <select
                  value={selectedColor}
                  onChange={e => setSelectedColor(e.target.value)}
                  className="border rounded p-1 mt-1 text-sm"
                  required
                >
                  {productColors.map((col, idx) => (
                    <option key={idx} value={col}>{col}</option>
                  ))}
                </select>
              </label>
            </div>
            <textarea
              className="border rounded p-2 text-sm mb-2"
              placeholder="Write your review..."
              value={comment}
              onChange={e=>setComment(e.target.value)}
              rows={3}
              required
            />
            <input
              type="file"
              accept="image/*"
              ref={fileInput}
              onChange={handleImageChange}
              className="mb-2"
            />
            {image && (
              <div className="mb-2 flex items-center gap-3">
                <img src={image} alt="Your review photo" className="w-20 h-20 object-cover rounded border" />
                <button
                  type="button"
                  onClick={() => { setImage(null); if (fileInput.current) fileInput.current.value = ''; }}
                  className="text-xs font-medium !bg-transparent !text-secondary underline underline-offset-2"
                >
                  Remove photo
                </button>
              </div>
            )}
            <button type="submit" className="w-fit px-4 py-2 text-sm rounded bg-black text-white hover:bg-gray-800 active:bg-gray-900">Submit Review</button>
          </form>
        </div>
      </div>
      {/* Review images */}
      {reviews.some(r=>r.image) && (
        <div>
          <h4 className="font-semibold mb-2">Reviews with images</h4>
          <div className="flex gap-3 overflow-x-auto py-2">
            {reviews.filter(r=>r.image).map((r,i)=>(
              <img key={i} src={r.image} alt="Review" className="h-24 w-24 object-cover rounded shadow"/>
            ))}
          </div>
        </div>
      )}
      {/* Top reviews */}
      <div>
        <h4 className="font-semibold mb-3">Top reviews</h4>
        <div className="flex flex-col gap-4">
          {reviews.map((r,i)=>(
            <div key={r.id} className="rounded-xl border p-4 bg-white/80 flex flex-col lg:flex-row gap-2 lg:gap-6 relative">
              <div className="flex items-center gap-2 mb-2 md:mb-0">
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-lg font-bold text-gray-500">{r.name?.charAt(0)}</div>
                <div>
                  <div className="flex items-center gap-1">
                    <span className="font-semibold">{r.name}</span>
                    <StarRating value={r.rating} size={15} />
                  </div>
                  <div className="text-xs text-gray-500">
                    Reviewed on {r.date} | Size: {r.size} | Colour: {r.color}
                  </div>
                </div>
              </div>
              <div className="flex-1">
                <div className="mb-2">{r.comment}</div>
                {r.image && <img src={r.image} alt="Review" className="w-24 h-24 object-cover rounded mb-2" />}
              </div>
              {r.name === "You" && (
                <button
                  onClick={() => deleteReview(r.id)}
                  className="absolute top-2 right-2 px-2 py-1 text-xs bg-red-100 text-red-600 rounded hover:bg-red-200"
                  title="Delete this review"
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
};

const Product = () => {
  const { productId } = useParams();
  const { products, currency, addToCart } = useContext(ShopContext);
  const [productData, setProductData] = useState(null);
  const [image, setImage] = useState('');
  // The size and colour you picked survive a refresh (this tab only), per product.
  const [size, setSize] = usePersistentState(`kana:pick:${productId}:size`, '');
  const [color, setColor] = usePersistentState(`kana:pick:${productId}:color`, '');
  // Reviews you post are kept in this browser (they are not sent to the server yet).
  const [myReviews, setMyReviews] = usePersistentState(`kana:reviews:${productId}`, [], 'local');
  const reviews = [...myReviews, ...SAMPLE_REVIEWS];

  useEffect(() => {
    const prod = products.find((item) => item._id === productId);
    if (prod) {
      setProductData(prod);
      setImage(prod.image[0]);
      // Keep a saved pick if it's still valid for this product, otherwise default to the first option.
      setSize(prev => (prod.sizes?.includes(prev) ? prev : (prod.sizes?.[0] || '')));
      setColor(prev => (prod.colors?.includes(prev) ? prev : (prod.colors?.[0] || 'Pink')));
    }
  }, [productId, products]);

  const addReview = (review) => {
    setMyReviews(prev => [review, ...prev]);
  };

  const deleteReview = (reviewId) => {
    setMyReviews(prev => prev.filter(r => r.id !== reviewId));
  };

  // Overall rating: the product's stored rating, blended with any reviews the shopper adds here.
  // Falls back to the average of the reviews shown when the product has no stored rating.
  const userReviews = reviews.filter(r => r.name === 'You');
  const baseRating = Number(productData?.rating) || 0;
  const baseCount = Number(productData?.reviewCount) || 0;
  const avg = (list) => list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0;
  let overallRating, totalReviews;
  if (baseRating > 0 && baseCount > 0) {
    totalReviews = baseCount + userReviews.length;
    overallRating = (baseRating * baseCount + userReviews.reduce((s, r) => s + r.rating, 0)) / totalReviews;
  } else {
    totalReviews = reviews.length;
    overallRating = avg(reviews);
  }

  // Helper for price section
  function calcDiscounted(mrp, discount) {
    if (!mrp || !discount) return null;
    return Math.round(mrp - (mrp * discount) / 100);
  }

  // Color options for product (default to Pink if not present)
  const colorOptions = productData?.colors && productData.colors.length > 0
    ? productData.colors
    : ["Pink"];

  return productData ? (
    <div className="border-t-2 pt-10 transition-opacity ease-in duration-200 opacity-100">
      <div className="flex gap-8 lg:gap-12 flex-col sm:flex-row">
        {/* Product Images: thumbnails under the photo on phone/tablet, beside it on desktop */}
        <div className="flex-1 min-w-0 self-start flex flex-col-reverse gap-3 lg:flex-row">
          <div className="flex lg:flex-col gap-2 lg:gap-3 overflow-x-auto lg:overflow-y-auto lg:w-[18.7%] w-full">
            {productData.image.map((item, index) => (
              <img
                onClick={() => setImage(item)}
                src={item}
                key={index}
                className={`w-[22%] lg:w-full aspect-[3/4] object-cover object-top rounded-md flex-shrink-0 cursor-pointer border ${item===image?'border-black':'border-transparent'}`}
                alt=""
              />
            ))}
          </div>
          <div className="w-full lg:w-[80%]">
            <img className="w-full aspect-[3/4] object-cover object-top rounded-xl bg-[#f4f2ee]" src={image} alt={productData.name} />
          </div>
        </div>
        {/* Product Info */}
        <div className="flex-1 min-w-0">
          <h1 className="font-medium text-xl md:text-2xl mt-2">{productData.name}</h1>
          <div className="flex items-center gap-2 mt-2 text-base">
            {overallRating > 0 ? (
              <StarRating value={overallRating} size={20} showValue count={totalReviews} />
            ) : (
              <span className="text-sm text-gray-400">No ratings yet</span>
            )}
          </div>
          {/* Price section */}
          <div className="mt-5 flex items-end gap-3 flex-wrap">
            <span className="text-3xl font-medium">{currency}{productData.price}</span>
            {productData.mrp > productData.price && (
              <>
                <span className="text-base text-gray-400">M.R.P: <span className="line-through">{currency}{productData.mrp}</span></span>
                <span className="text-base text-green-600 font-semibold">
                  ({productData.discount || Math.round((1 - productData.price / productData.mrp) * 100)}% off)
                </span>
              </>
            )}
          </div>
          <p className="mt-5 text-gray-500 lg:w-4/5">{productData.description}</p>
          {/* Color selector */}
          <div className="mt-5 flex items-center gap-2">
            <span className="font-medium text-base">Select Color:</span>
            <div className="flex gap-2">
              {colorOptions.map((col, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setColor(col)}
                  aria-label={col}
                  aria-pressed={color === col}
                  className={`w-9 h-9 rounded-full border flex items-center justify-center transition-shadow ${color === col ? 'ring-2 ring-offset-2 ring-black border-transparent' : 'border-gray-300 hover:ring-2 hover:ring-offset-2 hover:ring-gray-300'}`}
                  style={{ backgroundColor: colorHex(col) }}
                  title={col}
                >
                  {color === col && (
                    <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
                      <polyline points="5,11 9,15 15,7" stroke={isLightColor(col) ? '#111' : '#fff'} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
            <span className="ml-2 text-base font-medium">{color}</span>
          </div>
          {/* Size selector */}
          <div className="mt-8">
            <p className="mb-2 font-medium">Select Size</p>
            <div className="flex gap-2 flex-wrap">
              {productData.sizes.map((item, index) => (
                <button
                  onClick={() => setSize(item)}
                  className={`
                    px-5 py-2 rounded border transition
                    ${size === item
                      ? 'bg-black text-white border-black shadow'
                      : 'bg-white text-black border-gray-300 hover:bg-gray-100'}
                    text-base font-semibold
                  `}
                  key={index}
                  style={{minWidth: 50}}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={() => addToCart(productData._id, size)}
            className="bg-black text-white px-8 py-3 text-sm rounded mt-8 shadow active:bg-gray-700 hover:bg-red-800 transition-colors duration-200"
          >
            ADD TO CART
          </button>
          <hr className="mt-8 sm:w-4/5" />
          <div className="text-sm text-gray-500 mt-5 flex flex-col gap-1">
            <p>100% Original Product</p>
            <p>Cash on Delivery is Available</p>
            <p>Easy Return and Exchange Policy within 7 Days</p>
          </div>
        </div>
      </div>
      {/* Description & Review Section */}
      <div className="mt-20">
        <div className="flex flex-wrap">
          <b className="border px-5 py-3 text-sm bg-white rounded-tl-xl rounded-tr-xl shadow">Description</b>
          <b className="border px-5 py-3 text-sm bg-white ml-6 rounded-tl-xl rounded-tr-xl shadow">Reviews ({reviews.length})</b>
        </div>
        <div className="flex flex-col gap-4 border px-6 py-6 text-sm text-gray-500 bg-white/80 rounded-b-xl shadow">
          <p>{productData.description}</p>
          <p>E-commerce websites typically display products or services along with detailed descriptions, images, prices, and any available variations (e.g.: sizes, color, age)</p>
        </div>
        {/* Review section */}
        <ReviewSection
          productId={productId}
          reviews={reviews}
          addReview={addReview}
          deleteReview={deleteReview}
          productSizes={productData.sizes}
          productColors={colorOptions}
          overallRating={overallRating}
          totalReviews={totalReviews}
        />
      </div>
      {/* Related products */}
      <RelatedProducts category={productData.category} subCategory={productData.subCategory} productId={productData._id} />
    </div>
  ) : <div className="opacity-0"></div>
};

export default Product;