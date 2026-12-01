import React, { useContext, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ShopContext } from '../context/ShopContext'
import { assets } from '../assets/assets';
import Title from '../components/Title';
import ProductItem from '../components/ProductItem';

const CATEGORIES = ['Men', 'Women', 'Kids'];
const TYPES = ['Topwear', 'Bottomwear', 'Winterwear'];
const SORTS = { relevant: 'Sort by : Relevant', 'low-high': 'Sort by : Low - High', 'high-low': 'Sort by : High - Low' };

// Reads a comma-separated list from the page address, keeping only allowed values.
const readList = (params, key, allowed) =>
  (params.get(key) || '').split(',').filter(v => allowed.includes(v));

const Collection = () => {
  const { products, search, showSearch } = useContext(ShopContext);
  const [showFilter, setShowFilter] = useState(false);

  // Filters and sort live in the page address (e.g. ?category=Men&type=Topwear&sort=low-high),
  // so they survive a refresh, work with Back/Forward and can be shared as a link.
  const [params, setParams] = useSearchParams();
  const category = readList(params, 'category', CATEGORIES);
  const subCategory = readList(params, 'type', TYPES);
  const sortType = SORTS[params.get('sort')] ? params.get('sort') : 'relevant';

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (!value || (Array.isArray(value) && value.length === 0) || value === 'relevant') next.delete(key);
    else next.set(key, Array.isArray(value) ? value.join(',') : value);
    setParams(next, { replace: true });
  };

  const toggle = (key, list, value) =>
    updateParam(key, list.includes(value) ? list.filter(v => v !== value) : [...list, value]);

  const clearFilters = () => setParams(new URLSearchParams(), { replace: true });

  // Filter, then sort - recalculated whenever filters, sort, search or products change.
  const filterProduts = useMemo(() => {
    let list = products.slice();
    if (showSearch && search) {
      list = list.filter(item => item.name.toLowerCase().includes(search.toLowerCase()));
    }
    if (category.length > 0) list = list.filter(item => category.includes(item.category));
    if (subCategory.length > 0) list = list.filter(item => subCategory.includes(item.subCategory));
    if (sortType === 'low-high') list.sort((a, b) => a.price - b.price);
    if (sortType === 'high-low') list.sort((a, b) => b.price - a.price);
    return list;
  }, [products, search, showSearch, category.join(), subCategory.join(), sortType]);

  const activeCount = category.length + subCategory.length;

  return (
    <div className='flex flex-col sm:flex-row gap-1 sm:gap-6 lg:gap-10 pt-10 border-t'>

      {/* Filter Options */}
      <div className='sm:w-44 lg:w-60 shrink-0'>
        <div className='my-2 flex items-center justify-between gap-2'>
          <p onClick={() => setShowFilter(!showFilter)} className='text-xl flex items-center cursor-pointer gap-2'>
            FILTER{activeCount > 0 && <span className='text-sm text-secondary'>({activeCount})</span>}
            <img className={`h-3 sm:hidden ${showFilter ? 'rotate-90' : ''}`} src={assets.dropdown_icon} alt="" />
          </p>
          {activeCount > 0 && (
            <button type='button' onClick={clearFilters} className='text-xs font-medium !bg-transparent !text-secondary underline underline-offset-2'>
              Clear filters
            </button>
          )}
        </div>

        {/* Category Filter */}
        <div className={`border border-gray-300 pl-5 py-3 mt-6 rounded-md ${showFilter ? '' : 'hidden'} sm:block`}>
          <p className='mb-3 text-sm font-semibold text-black'>CATEGORIES</p>
          <div className='flex flex-col gap-3 text-sm font-normal text-gray-800'>
            {CATEGORIES.map((label) => (
              <label key={label} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  value={label}
                  checked={category.includes(label)}
                  onChange={() => toggle('category', category, label)}
                  className="accent-[#B22222]"
                />
                {label}
              </label>
            ))}
          </div>
        </div>

        {/* SubCategory Filter */}
        <div className={`border border-gray-300 pl-5 py-3 mt-6 rounded-md ${showFilter ? '' : 'hidden'} sm:block`}>
          <p className='mb-3 text-sm font-semibold text-black'>TYPE</p>
          <div className='flex flex-col gap-3 text-sm font-normal text-gray-800'>
            {TYPES.map((label) => (
              <label key={label} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  value={label}
                  checked={subCategory.includes(label)}
                  onChange={() => toggle('type', subCategory, label)}
                  className="accent-[#B22222]"
                />
                {label}
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side */}
      <div className='flex-1 min-w-0'>

        <div className='flex flex-wrap justify-between items-center gap-3 text-base sm:text-2xl mb-4'>
          <Title text1={'ALL'} text2={'COLLECTIONS'} />
          <select
            value={sortType}
            onChange={(e) => updateParam('sort', e.target.value)}
            aria-label="Sort products"
            className='border border-gray-300 px-3 py-1 text-sm rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#B22222]'
          >
            {Object.entries(SORTS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        {/* Product Grid or No Products Message */}
        {
          filterProduts.length > 0 ? (
            <div className='grid grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-5 gap-y-6 sm:gap-y-8'>
              {
                filterProduts.map((item, index) => (
                  <ProductItem key={index} name={item.name} id={item._id} price={item.price} image={item.image} rating={item.rating} reviewCount={item.reviewCount} bestseller={item.bestseller} description={item.description} mrp={item.mrp} colors={item.colors} />
                ))
              }
            </div>
          ) : (
            <div className='flex flex-col items-center justify-center text-center mt-10 text-gray-500'>
              <div className='mb-3'>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="64" height="64" color="#bb2222" fill="none">
                  <path d="M12 22C11.1818 22 10.4002 21.6708 8.83693 21.0123C4.94564 19.3734 3 18.5539 3 17.1754V7.54234M12 22C12.8182 22 13.5998 21.6708 15.1631 21.0123C19.0544 19.3734 21 18.5539 21 17.1754V7.54234M12 22V12.0292M21 7.54234C21 8.15478 20.1984 8.54152 18.5953 9.315L15.6741 10.7244C13.8712 11.5943 12.9697 12.0292 12 12.0292M21 7.54234C21 6.9299 20.1984 6.54316 18.5953 5.76969L17 5M3 7.54234C3 8.15478 3.80157 8.54152 5.40472 9.315L8.32592 10.7244C10.1288 11.5943 11.0303 12.0292 12 12.0292M3 7.54234C3 6.9299 3.80157 6.54317 5.40472 5.76969L7 5M6 13.0263L8 14.0234" stroke="#bb2222" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path>
                  <path d="M10 2L12 4M12 4L14 6M12 4L10 6M12 4L14 2" stroke="#bb2222" strokeWidth="1.5" strokeLinecap="round"></path>
                </svg>
              </div>
              <p className='text-base sm:text-lg font-medium text-red-700'>
                Sorry, no products are available right now!
              </p>
            </div>
          )
        }
      </div>
    </div>
  )
}

export default Collection
