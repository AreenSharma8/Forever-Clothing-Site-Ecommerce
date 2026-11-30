import React, { useContext, useEffect, useState } from 'react';
import { assets } from '../assets/assets';
import { Link, NavLink } from 'react-router-dom';
import SearchBar from './SearchBar';
import AnnouncementBar from './AnnouncementBar';
import { ShopContext } from '../context/ShopContext';

const Navbar = () => {
  const [visible, setVisible] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const {
    setShowSearch,
    getCartCount,
    navigate,
    token,
    setToken,
    setCartItems,
  } = useContext(ShopContext);

  const logout = () => {
    localStorage.removeItem('token');
    setToken('');
    setCartItems({});
    navigate('/login');
  };

  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);

  return (
    <>
      <SearchBar />

      {/* Offers bar (rotating deals; Cyber Monday shows on 1 Dec 2026 only) */}
      <AnnouncementBar />

      {/* ✅ Navbar Section */}
      <div className="bg-primary py-5 shadow-sm">
        <div className="px-4 sm:px-[5vw] md:px-[7vw] lg:px-[9vw] flex items-center justify-between font-medium">

          {/* Logo */}
          <Link to='/'>
            <img
              src={assets.logo1}
              className='w-40 h-auto object-contain'
              alt='Kana by Kavya'
            />
          </Link>

          {/* Nav Links */}
          <ul className='hidden sm:flex gap-6 text-sm text-textColor'>
            <NavLink to='/' className='flex flex-col items-center gap-1'>
              <p className='text-[16px]'>Home</p>
              <hr className='w-2/4 border-none h-[1.5px] bg-secondary hidden' />
            </NavLink>
            <NavLink to='/collection' className='flex flex-col items-center gap-1'>
              <p className='text-[16px]'>Collection</p>
              <hr className='w-2/4 border-none h-[1.5px] bg-secondary hidden' />
            </NavLink>
            <NavLink to='/about' className='flex flex-col items-center gap-1'>
              <p className='text-[16px]'>About</p>
              <hr className='w-2/4 border-none h-[1.5px] bg-secondary hidden' />
            </NavLink>
            <NavLink to='/contact' className='flex flex-col items-center gap-1'>
              <p className='text-[16px]'>Contact</p>
              <hr className='w-2/4 border-none h-[1.5px] bg-secondary hidden' />
            </NavLink>
          </ul>

          {/* Right Icons */}
          <div className='flex items-center gap-6'>
            <img
              onClick={() => setShowSearch(true)}
              src={assets.search_icon}
              className='w-5 cursor-pointer'
              alt='Search'
            />

            <div
              className='relative'
              onMouseEnter={() => setShowDropdown(true)}
              onMouseLeave={() => setShowDropdown(false)}
            >
              <img
                onClick={() => (token ? null : navigate('/login'))}
                src={assets.profile_icon}
                className='w-5 cursor-pointer'
                alt='Profile'
              />

              {token && showDropdown && (
                <div className='absolute right-0 pt-4 z-20'>
                  <div className='flex flex-col gap-2 w-36 py-3 px-5 bg-white text-gray-700 rounded shadow-lg'>
                    <p
                      onClick={() => navigate('/profile')}
                      className='cursor-pointer hover:text-secondary'
                    >
                      My Profile
                    </p>
                    <p
                      onClick={() => navigate('/orders')}
                      className='cursor-pointer hover:text-secondary'
                    >
                      Orders
                    </p>
                    <p
                      onClick={logout}
                      className='cursor-pointer hover:text-secondary'
                    >
                      Logout
                    </p>
                  </div>
                </div>
              )}
            </div>

            <Link to='/cart' className='relative'>
              <img src={assets.cart_icon} className='w-5 min-w-5' alt='Cart' />
              <p className='absolute right-[-5px] bottom-[-5px] w-4 text-center leading-4 bg-secondary text-white aspect-square rounded-full text-[8px]'>
                {getCartCount()}
              </p>
            </Link>

            <img
              onClick={() => setVisible(true)}
              src={assets.menu_icon}
              className='w-5 cursor-pointer sm:hidden'
              alt='Menu'
            />
          </div>
        </div>
      </div>

      {/* Sidebar for Mobile */}
      <div
        className={`fixed top-0 right-0 bottom-0 z-50 transition-all duration-300 ${
          visible ? 'w-full max-w-xs' : 'w-0'
        } bg-primary/95 shadow-lg overflow-hidden sm:hidden`}
        style={{ minWidth: visible ? '220px' : '0' }}
      >
        <div className='flex flex-col text-gray-700 h-full'>
          <div className='flex items-center gap-4 p-3 cursor-pointer border-b border-gray-200'>
            <img
              onClick={() => setVisible(false)}
              src={assets.dropdown_icon}
              className='h-4 rotate-180'
              alt='Back'
            />
            <p className='font-medium text-base'>Back</p>
          </div>

          {['Home', 'Collection', 'About', 'Contact'].map((item) => (
            <NavLink
              key={item}
              to={`/${item.toLowerCase() === 'home' ? '' : item.toLowerCase()}`}
              onClick={() => setVisible(false)}
              className={({ isActive }) =>
                `py-3 pl-6 border-b border-gray-200 font-medium transition-colors ${
                  isActive
                    ? 'text-secondary bg-white'
                    : 'text-gray-800 hover:bg-white/80'
                }`
              }
            >
              <span className='text-lg'>{item}</span>
            </NavLink>
          ))}
        </div>
      </div>
    </>
  );
};

export default Navbar;
