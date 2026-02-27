import React, { useState } from "react";
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Registerpage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullname: "",
    username: "",
    email: "",
    phone: "",
    password: "",
    city: "",
    country: "",
    createdAt: new Date().toISOString().split('T')[0]
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setError("");
  };



   const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError("");

  // Use 'users' as the endpoint
  const API_URL = 'http://localhost:3000/users';

  try {
    const checkUser = await axios.get(`http://localhost:3000/users?email=${formData.email}`);
      if (checkUser.data.email ===formData.email) {
      setError("Email already registered. Please use a different email or login.");
      setLoading(false);
      return;
    }

    const response = await axios.post(API_URL, formData);
    // ... rest of the code

      
      
      console.log('Registration Successful!', response.data);
      
      // Store user info in localStorage for auto-login
      localStorage.setItem('userId', response.data.id);
      localStorage.setItem('userName', response.data.fullname);
      localStorage.setItem('userEmail', response.data.email);
      
      alert('Registration successful! Redirecting to profile...');
      
      // Redirect to profile page
      navigate('/profile');

    } catch (error) {
      console.error('Registration Failed:', error.response ? error.response.data : error.message);
      setError('Registration failed: ' + (error.response?.data?.message || 'Server error. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center bg-light mt-5">
      <div className="card shadow p-4" style={{ width: "450px", borderRadius: "15px" }}>
        <h3 className="text-center mb-4 text-primary fw-bold">Hotel Booking Signup</h3>

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Full Name */}
          <div className="mb-3">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              name="fullname"
              className="form-control"
              placeholder="Enter your full name"
              value={formData.fullname}
              onChange={handleChange}
              required
            />
          </div>

          {/* Username */}
          <div className="mb-3">
            <label className="form-label">Username</label>
            <input
              type="text"
              name="username"
              className="form-control"
              placeholder="Choose a username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          {/* Email */}
          <div className="mb-3">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="example@gmail.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          {/* Phone */}
          <div className="mb-3">
            <label className="form-label">Phone Number</label>
            <input
              type="tel"
              name="phone"
              className="form-control"
              placeholder="9876543210"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>

          {/* City */}
          <div className="mb-3">
            <label className="form-label">City</label>
            <input
              type="text"
              name="city"
              className="form-control"
              placeholder="Enter your city"
              value={formData.city}
              onChange={handleChange}
              required
            />
          </div>

          {/* Country */}
          <div className="mb-3">
            <label className="form-label">Country</label>
            <input
              type="text"
              name="country"
              className="form-control"
              placeholder="Enter your country"
              value={formData.country}
              onChange={handleChange}
              required
            />
          </div>

          {/* Password */}
          <div className="mb-3">
            <label className="form-label">Create Password</label>
            <input
              type="password"
              name="password"
              className="form-control"
              placeholder="Enter a secure password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength="6"
            />
            <small className="text-muted">Password must be at least 6 characters</small>
          </div>

          {/* Submit */}
          <button 
            type="submit" 
            className="btn btn-primary w-100 mt-2" 
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Creating Account...
              </>
            ) : (
              'Create Account'
            )}
          </button>

          <p className="text-center mt-3">
            Already have an account?{" "}
            <a href="/login" className="text-decoration-none text-primary fw-bold">
              Login
            </a>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Registerpage;