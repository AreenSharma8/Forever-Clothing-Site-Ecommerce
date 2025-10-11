import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShopContext } from '../context/ShopContext';
import { assets } from '../assets/assets';

const ProfileOption = ({ icon, title, description, to }) => (
  <Link 
    to={to}
    className="p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 hover:bg-primary group">
    <div className="flex items-start gap-4">
      <div className="w-12 h-12 flex items-center justify-center bg-primary rounded-full group-hover:bg-white transition-all duration-200">
        <img src={icon} alt={title} className="w-6 h-6 object-contain" />
      </div>
      <div>
        <h3 className="text-lg font-medium text-textColor">{title}</h3>
        <p className="text-sm text-gray-600 mt-1">{description}</p>
      </div>
    </div>
  </Link>
);

const Profile = () => {
  const { token, user } = useContext(ShopContext);
  const navigate = useNavigate();



  // Redirect to login if not authenticated
  React.useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);

  const profileOptions = [
    {
      icon: assets.order_icon,
      title: 'Your Orders',
      description: 'Track orders and view order history',
      to: '/orders'
    },
    {
      icon: assets.lock, 
      title: 'Login & Security', 
      description: 'Update personal info and password', 
      to: '/profile/security' 
    },
    {
      icon: assets.support_img,
      title: 'Help & Support',
      description: 'Contact customer service for assistance',
      to: '/contact'
    }
  ];

  return (
    <div className="min-h-screen bg-primary/30">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex items-center gap-6 mb-12 bg-white p-8 rounded-2xl shadow-sm">
          <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center">
            <img
              src={assets.profile_icon}
              alt="Profile"
              className="w-10 h-10"
            />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-textColor prata-regular">Your Account</h1>
            <p className="text-gray-600 text-lg mt-1">
              {user?.name ? `Welcome, ${user.name}` : 'Welcome!'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {profileOptions.map((option, index) => (
            <ProfileOption key={index} {...option} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Profile;
