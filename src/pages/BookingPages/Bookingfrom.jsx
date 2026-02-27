// Booking.js
import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Booking.css";

const Bookingfrom = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const hotel = location.state?.hotel;
  
  // Get user data from localStorage
  const [userData, setUserData] = useState({
    userId: localStorage.getItem('userId'),
    userName: localStorage.getItem('userName'),
    userEmail: localStorage.getItem('userEmail'),
    username: localStorage.getItem('username') // Add username to localStorage during login
  });

  const [bookingDetails, setBookingDetails] = useState({
    checkIn: "",
    checkOut: "",
    guests: 1,
    rooms: 1,
    name: userData.userName || "",
    email: userData.userEmail || "",
    phone: "",
    specialRequests: ""
  });

  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Redirect if no hotel selected or no user logged in
  useEffect(() => {
    if (!hotel) {
      navigate('/searchpage');
    }
    if (!userData.userId) {
      alert('Please login to book a hotel');
      navigate('/login');
    }
  }, [hotel, userData.userId, navigate]);

  if (!hotel) {
    return null;
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setBookingDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const calculateTotal = () => {
    if (bookingDetails.checkIn && bookingDetails.checkOut) {
      const days = Math.ceil(
        (new Date(bookingDetails.checkOut) - new Date(bookingDetails.checkIn)) 
        / (1000 * 60 * 60 * 24)
      );
      return days * hotel.price * bookingDetails.rooms;
    }
    return hotel.price * bookingDetails.rooms;
  };

  const validateDates = () => {
    const checkIn = new Date(bookingDetails.checkIn);
    const checkOut = new Date(bookingDetails.checkOut);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (checkIn < today) {
      setError("Check-in date cannot be in the past");
      return false;
    }
    if (checkOut <= checkIn) {
      setError("Check-out date must be after check-in date");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    if (!validateDates()) {
      return;
    }

    if (!userData.userId) {
      setError("You must be logged in to book a hotel");
      return;
    }

    setIsSubmitting(true);

    try {
      // Calculate total price
      const totalPrice = calculateTotal();
      
      // First, get the complete user data from users endpoint
      let userResponse;
      try {
        userResponse = await axios.get(`http://localhost:3000/users/${userData.userId}`);
      } catch (userErr) {
        console.log("Could not fetch user details, using localStorage data");
      }

      // Create booking object with username for filtering
      const booking = {
        id: Date.now(),
        userId: userData.userId,
        username: userData.username || userResponse?.data?.username, // Store username for filtering
        userFullName: userData.userName,
        userEmail: userData.userEmail,
        hotelId: hotel.id,
        hotel: {
          id: hotel.id,
          name: hotel.name,
          city: hotel.city,
          rating: hotel.rating,
          price: hotel.price,
          image: hotel.image
        },
        checkIn: bookingDetails.checkIn,
        checkOut: bookingDetails.checkOut,
        guests: bookingDetails.guests,
        rooms: bookingDetails.rooms,
        guestName: bookingDetails.name,
        guestEmail: bookingDetails.email,
        guestPhone: bookingDetails.phone,
        specialRequests: bookingDetails.specialRequests,
        totalPrice: totalPrice,
        bookingDate: new Date().toISOString(),
        status: "confirmed"
      };

      // Save to JSON Server
      try {
        const response = await axios.post('http://localhost:3000/bookings', booking);
        console.log("Booking saved to server:", response.data);
        
        // Also save to user's record in users endpoint (optional)
        try {
          // You can also update the user's bookings array if you want
          const userUpdate = await axios.get(`http://localhost:3000/users/${userData.userId}`);
          const user = userUpdate.data;
          
          // Initialize bookings array if it doesn't exist
          if (!user.bookings) {
            user.bookings = [];
          }
          
          // Add booking reference to user
          user.bookings.push({
            bookingId: booking.id,
            hotelName: hotel.name,
            bookingDate: booking.bookingDate
          });
          
          // Update user in users endpoint
          await axios.put(`http://localhost:3000/users/${userData.userId}`, user);
        } catch (updateErr) {
          console.log("Could not update user with booking reference");
        }
        
      } catch (serverErr) {
        console.log("JSON server not available, saving to localStorage only");
      }

      // Save to localStorage as backup
      const existingBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
      existingBookings.push(booking);
      localStorage.setItem('bookings', JSON.stringify(existingBookings));

      // Save user-specific bookings
      const userBookingsKey = `user_bookings_${userData.userId}`;
      const existingUserBookings = JSON.parse(localStorage.getItem(userBookingsKey) || '[]');
      existingUserBookings.push(booking);
      localStorage.setItem(userBookingsKey, JSON.stringify(existingUserBookings));

      // Set confirmation state
      setBookingConfirmed(true);
      
      // Redirect to profile after 2 seconds
      setTimeout(() => {
        navigate('/profile');
      }, 2000);

    } catch (error) {
      console.error("Error saving booking:", error);
      setError("Failed to save booking. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (bookingConfirmed) {
    return (
      <div className="booking-confirmed-container">
        <div className="booking-confirmed">
          <div className="success-icon">✅</div>
          <h2>Booking Confirmed! 🎉</h2>
          <p>Your room at {hotel.name} has been booked successfully.</p>
          <div className="booking-summary">
            <p><strong>Check-in:</strong> {new Date(bookingDetails.checkIn).toLocaleDateString()}</p>
            <p><strong>Check-out:</strong> {new Date(bookingDetails.checkOut).toLocaleDateString()}</p>
            <p><strong>Total Amount:</strong> ${calculateTotal()}</p>
          </div>
          <p className="redirect-message">Redirecting to your profile...</p>
          <div className="spinner-small"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-container">
      <button onClick={() => navigate('/searchpage')} className="back-btn">
        ← Back to Search
      </button>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="booking-content">
        {/* Hotel Summary */}
        <div className="hotel-summary">
          <h2>Complete Your Booking</h2>
          <div className="selected-hotel">
            <img src={hotel.image} alt={hotel.name} />
            <div className="hotel-summary-info">
              <h3>{hotel.name}</h3>
              <p>{hotel.city}</p>
              <p className="rating">⭐ {hotel.rating}</p>
              <p className="price">${hotel.price}/night</p>
            </div>
          </div>
        </div>

        {/* Booking Form */}
        <form onSubmit={handleSubmit} className="booking-form">
          <h3>Booking Details</h3>
          
          <div className="form-row">
            <div className="form-group">
              <label>Check-in Date</label>
              <input
                type="date"
                name="checkIn"
                value={bookingDetails.checkIn}
                onChange={handleInputChange}
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Check-out Date</label>
              <input
                type="date"
                name="checkOut"
                value={bookingDetails.checkOut}
                onChange={handleInputChange}
                min={bookingDetails.checkIn || new Date().toISOString().split('T')[0]}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Number of Guests</label>
              <input
                type="number"
                name="guests"
                value={bookingDetails.guests}
                onChange={handleInputChange}
                min="1"
                max="10"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Number of Rooms</label>
              <input
                type="number"
                name="rooms"
                value={bookingDetails.rooms}
                onChange={handleInputChange}
                min="1"
                max="5"
                required
              />
            </div>
          </div>

          <h3>Guest Information</h3>
          
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              value={bookingDetails.name}
              onChange={handleInputChange}
              required
              placeholder="Enter your full name"
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={bookingDetails.email}
              onChange={handleInputChange}
              required
              placeholder="Enter your email"
            />
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              name="phone"
              value={bookingDetails.phone}
              onChange={handleInputChange}
              required
              placeholder="Enter your phone number"
            />
          </div>

          <div className="form-group">
            <label>Special Requests (Optional)</label>
            <textarea
              name="specialRequests"
              value={bookingDetails.specialRequests}
              onChange={handleInputChange}
              rows="3"
              placeholder="Any special requests? (e.g., early check-in, extra pillows)"
            />
          </div>

          {/* Price Summary */}
          <div className="price-summary">
            <h3>Price Summary</h3>
            <div className="price-details">
              <div className="price-row">
                <span>Price per night:</span>
                <span>${hotel.price}</span>
              </div>
              <div className="price-row">
                <span>Number of rooms:</span>
                <span>{bookingDetails.rooms}</span>
              </div>
              <div className="price-row">
                <span>Number of nights:</span>
                <span>
                  {bookingDetails.checkIn && bookingDetails.checkOut ? 
                    Math.ceil((new Date(bookingDetails.checkOut) - new Date(bookingDetails.checkIn)) / (1000 * 60 * 60 * 24)) 
                    : 1}
                </span>
              </div>
              <div className="price-row total">
                <span>Total:</span>
                <span>${calculateTotal()}</span>
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            className="confirm-booking-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Processing...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Bookingfrom;