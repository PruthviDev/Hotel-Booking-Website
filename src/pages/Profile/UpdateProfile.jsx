// UpdateProfile.js
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./UpdateProfile.css";

const UpdateProfile = () => {
  const navigate = useNavigate();
  
  // Get user data from localStorage
  const userId = localStorage.getItem('userId');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    fullname: "",
    username: "",
    email: "",
    phone: "",
    city: "",
    country: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  // Validation errors
  const [errors, setErrors] = useState({});

  useEffect(() => {
    // Redirect to login if no userId found
    if (!userId) {
      navigate('/login');
      return;
    }

    // Fetch current user data
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`http://localhost:3000/users/${userId}`);
        const userData = response.data;
        
        setFormData({
          fullname: userData.fullname || "",
          username: userData.username || "",
          email: userData.email || "",
          phone: userData.phone || "",
          city: userData.city || "",
          country: userData.country || "",
          currentPassword: "",
          newPassword: "",
          confirmPassword: ""
        });
        
        setError(null);
      } catch (err) {
        console.error("Error fetching user data:", err);
        setError("Failed to load user data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [userId, navigate]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    // Validate email
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    // Validate phone
    if (formData.phone && !/^\d{10}$/.test(formData.phone.replace(/[^0-9]/g, ''))) {
      newErrors.phone = "Please enter a valid 10-digit phone number";
    }

    // Validate passwords if changing
    if (formData.newPassword || formData.confirmPassword || formData.currentPassword) {
      if (!formData.currentPassword) {
        newErrors.currentPassword = "Current password is required to change password";
      }
      if (formData.newPassword && formData.newPassword.length < 6) {
        newErrors.newPassword = "New password must be at least 6 characters";
      }
      if (formData.newPassword !== formData.confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setUpdating(true);
    setError(null);
    setSuccess(false);

    try {
      // First, verify current password if trying to change password
      if (formData.newPassword) {
        try {
          const verifyResponse = await axios.get(`http://localhost:3000/users/${userId}`);
          if (verifyResponse.data.password !== formData.currentPassword) {
            setErrors(prev => ({
              ...prev,
              currentPassword: "Current password is incorrect"
            }));
            setUpdating(false);
            return;
          }
        } catch (verifyErr) {
          console.error("Error verifying password:", verifyErr);
        }
      }

      // Prepare update data
      const updateData = {
        fullname: formData.fullname,
        username: formData.username,
        email: formData.email,
        phone: formData.phone,
        city: formData.city,
        country: formData.country
      };

      // Add new password if provided
      if (formData.newPassword) {
        updateData.password = formData.newPassword;
      }

      // Update user in JSON server
      await axios.patch(`http://localhost:3000/users/${userId}`, updateData);

      // Update localStorage with new data
      if (formData.fullname) localStorage.setItem('userName', formData.fullname);
      if (formData.username) localStorage.setItem('username', formData.username);
      if (formData.email) localStorage.setItem('userEmail', formData.email);

      setSuccess(true);
      
      // Redirect to profile after 2 seconds
      setTimeout(() => {
        navigate('/profile');
      }, 2000);

    } catch (err) {
      console.error("Error updating profile:", err);
      setError("Failed to update profile. Please try again.");
    } finally {
      setUpdating(false);
    }
  };

  // Handle cancel
  const handleCancel = () => {
    navigate('/profile');
  };

  if (loading) {
    return (
      <div className="update-profile-loading">
        <div className="spinner"></div>
        <h3>Loading Profile Data...</h3>
      </div>
    );
  }

  return (
    <div className="update-profile-container">
      <div className="update-profile-card">
        <div className="update-profile-header">
          <h1>Update Profile</h1>
          <button onClick={handleCancel} className="close-btn">×</button>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {success && (
          <div className="success-message">
            Profile updated successfully! Redirecting to profile...
          </div>
        )}

        <form onSubmit={handleSubmit} className="update-profile-form">
          <h3>Personal Information</h3>
          
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="fullname"
              value={formData.fullname}
              onChange={handleChange}
              placeholder="Enter your full name"
            />
          </div>

          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter username"
              disabled
              className="disabled-input"
            />
            <small className="field-note">Username cannot be changed</small>
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
              />
              {errors.phone && <span className="error-text">{errors.phone}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>City</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="Enter your city"
              />
            </div>

            <div className="form-group">
              <label>Country</label>
              <input
                type="text"
                name="country"
                value={formData.country}
                onChange={handleChange}
                placeholder="Enter your country"
              />
            </div>
          </div>

          <h3>Change Password (Optional)</h3>
          
          <div className="form-group">
            <label>Current Password</label>
            <input
              type="password"
              name="currentPassword"
              value={formData.currentPassword}
              onChange={handleChange}
              placeholder="Enter current password"
            />
            {errors.currentPassword && <span className="error-text">{errors.currentPassword}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>New Password</label>
              <input
                type="password"
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                placeholder="Enter new password"
              />
              {errors.newPassword && <span className="error-text">{errors.newPassword}</span>}
            </div>

            <div className="form-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm new password"
              />
              {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
            </div>
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              onClick={handleCancel}
              className="cancel-btn"
              disabled={updating}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="update-btn"
              disabled={updating}
            >
              {updating ? 'Updating...' : 'Update Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateProfile;