import React, { useState, useContext } from 'react';
import { ShopContext } from '../context/ShopContext';
import { assets } from '../assets/assets';

const EditField = ({ label, value, onSave, type = "text", placeholder = "" }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [newValue, setNewValue] = useState(value);

  const handleSave = () => {
    onSave(newValue);
    setIsEditing(false);
  };

  return (
    <div className="p-4 bg-white rounded-lg mb-4 border border-gray-100">
      <div className="flex justify-between items-center mb-2">
        <label className="text-sm text-gray-600">{label}</label>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="text-secondary text-sm bg-transparent hover:bg-primary px-3 py-1 rounded"
        >
          {isEditing ? 'Cancel' : 'Edit'}
        </button>
      </div>
      {isEditing ? (
        <div className="flex gap-2">
          <input
            type={type}
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
            placeholder={placeholder}
            className="flex-1 p-2 border rounded focus:outline-none focus:border-secondary"
          />
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-secondary text-white rounded hover:opacity-90"
          >
            Save
          </button>
        </div>
      ) : (
        <p className="text-textColor">{value || 'Not set'}</p>
      )}
    </div>
  );
};

const Security = () => {
  const { user, token, backendUrl } = useContext(ShopContext);
  const [message, setMessage] = useState('');
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdateField = async (field, value) => {
    try {
      const response = await fetch(`${backendUrl}/api/users/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ [field]: value })
      });

      if (response.ok) {
        setMessage('Updated successfully!');
        setTimeout(() => setMessage(''), 3000);
      } else {
        const data = await response.json();
        setMessage(data.message || 'Failed to update. Please try again.');
      }
    } catch (error) {
      console.error('Error updating field:', error);
      setMessage('An error occurred. Please try again.');
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage("New passwords don't match!");
      return;
    }

    try {
      const response = await fetch(`${backendUrl}/api/users/update-password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
      });

      if (response.ok) {
        setMessage('Password updated successfully!');
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      } else {
        const data = await response.json();
        setMessage(data.message || 'Failed to update password. Please try again.');
      }
    } catch (error) {
      console.error('Error updating password:', error);
      setMessage('An error occurred. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-primary/30 py-12">
      <div className="max-w-2xl mx-auto px-4">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
            <img src={assets.profile_icon} alt="Security" className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-textColor prata-regular">Login & Security</h1>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-6 text-textColor prata-regular">Personal Information</h2>
          
          <EditField
            label="Name"
            value={user?.name}
            placeholder="Enter your full name"
            onSave={(value) => handleUpdateField('name', value)}
          />
          
          <EditField
            label="Email"
            value={user?.email}
            type="email"
            placeholder="Enter your email address"
            onSave={(value) => handleUpdateField('email', value)}
          />
          
          <EditField
            label="Mobile Number"
            value={user?.mobile}
            type="tel"
            placeholder="Enter your mobile number"
            onSave={(value) => handleUpdateField('mobile', value)}
          />
          
          <EditField
            label="Date of Birth"
            value={user?.dob}
            type="date"
            onSave={(value) => handleUpdateField('dob', value)}
          />
          
          <div className="mt-8">
            <h2 className="text-xl font-semibold mb-6 text-textColor prata-regular">Password</h2>
            <form onSubmit={handlePasswordUpdate} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Current Password</label>
                <input
                  type="password"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  className="w-full p-2 border rounded focus:outline-none focus:border-secondary"
                  placeholder="Enter current password"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">New Password</label>
                <input
                  type="password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  className="w-full p-2 border rounded focus:outline-none focus:border-secondary"
                  placeholder="Enter new password"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Confirm New Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  className="w-full p-2 border rounded focus:outline-none focus:border-secondary"
                  placeholder="Confirm new password"
                />
              </div>
              <button
                type="submit"
                className="w-full p-3 bg-secondary text-white rounded-lg hover:opacity-90 transition-all duration-200"
              >
                Update Password
              </button>
            </form>
          </div>
        </div>

        {message && (
          <div className="mt-4 p-4 bg-white text-secondary rounded-lg text-center border border-secondary">
            {message}
          </div>
        )}
      </div>
    </div>
  );
};

export default Security;