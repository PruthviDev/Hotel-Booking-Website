// Profile.js
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Profile.css";

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const navigate = useNavigate();

  // Get user data from localStorage
  const userId = localStorage.getItem('userId');
  const userName = localStorage.getItem('userName');
  const userEmail = localStorage.getItem('userEmail');
  const username = localStorage.getItem('username');

  useEffect(() => {
    // Redirect to login if no userId found
    if (!userId) {
      navigate('/login');
      return;
    }

    const fetchUserData = async () => {
      try {
        setLoading(true);
        
        // Fetch user profile from JSON server
        try {
          const profileRes = await axios.get(`http://localhost:3000/users/${userId}`);
          setProfile(profileRes.data);
        } catch (profileErr) {
          console.log("Profile not found in server, using localStorage data");
          // Create a basic profile from localStorage
          setProfile({
            id: userId,
            fullname: userName,
            email: userEmail,
            username: username
          });
        }
        
        // Fetch bookings using username and userId
        let userBookings = [];
        
        // 1. Try to get bookings from JSON server filtered by username
        try {
          if (username) {
            const bookingsRes = await axios.get(`http://localhost:3000/bookings?username=${username}`);
            if (bookingsRes.data && bookingsRes.data.length > 0) {
              userBookings = [...userBookings, ...bookingsRes.data];
            }
          }
        } catch (bookingErr) {
          console.log("No bookings found by username in JSON server");
        }

        // 2. Also filter by userId as backup
        try {
          const bookingsRes = await axios.get(`http://localhost:3000/bookings?userId=${userId}`);
          if (bookingsRes.data && bookingsRes.data.length > 0) {
            // Add only bookings not already added
            const newBookings = bookingsRes.data.filter(
              booking => !userBookings.some(ub => ub.id === booking.id)
            );
            userBookings = [...userBookings, ...newBookings];
          }
        } catch (bookingErr) {
          console.log("No bookings found by userId in JSON server");
        }

        // 3. Check main localStorage bookings
        const localBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        const userLocalBookings = localBookings.filter(booking => 
          booking.userId === userId || booking.username === username
        );
        
        if (userLocalBookings.length > 0) {
          // Add only bookings not already added
          const newBookings = userLocalBookings.filter(
            booking => !userBookings.some(ub => ub.id === booking.id)
          );
          userBookings = [...userBookings, ...newBookings];
        }

        // 4. Check user-specific localStorage
        const userBookingsKey = `user_bookings_${userId}`;
        const userSpecificBookings = JSON.parse(localStorage.getItem(userBookingsKey) || '[]');
        if (userSpecificBookings.length > 0) {
          // Add only bookings not already added
          const newBookings = userSpecificBookings.filter(
            booking => !userBookings.some(ub => ub.id === booking.id)
          );
          userBookings = [...userBookings, ...newBookings];
        }

        // Remove duplicates based on ID
        const uniqueBookings = Array.from(
          new Map(userBookings.map(booking => [booking.id, booking])).values()
        );

        // Sort bookings by date (most recent first)
        const sortedBookings = uniqueBookings.sort((a, b) => 
          new Date(b.bookingDate) - new Date(a.bookingDate)
        );

        setBookings(sortedBookings);
        setError(null);
        
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to load profile data. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [userId, userName, userEmail, username, navigate]);

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('username');
    localStorage.removeItem('token');
    navigate('/login');
  };

  // Handle view booking details
  const handleViewDetails = (booking) => {
    setSelectedBooking(booking);
    setShowDetailsModal(true);
  };

  // Handle cancel booking
  const handleCancelBooking = async (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        // Try to cancel in JSON server
        try {
          await axios.patch(`http://localhost:3000/bookings/${bookingId}`, {
            status: 'cancelled'
          });
        } catch (err) {
          console.log("JSON server update failed");
        }

        // Update localStorage
        const localBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        const updatedLocalBookings = localBookings.map(booking => 
          booking.id === bookingId ? { ...booking, status: 'cancelled' } : booking
        );
        localStorage.setItem('bookings', JSON.stringify(updatedLocalBookings));

        // Update user-specific localStorage
        const userBookingsKey = `user_bookings_${userId}`;
        const userBookings = JSON.parse(localStorage.getItem(userBookingsKey) || '[]');
        const updatedUserBookings = userBookings.map(booking => 
          booking.id === bookingId ? { ...booking, status: 'cancelled' } : booking
        );
        localStorage.setItem(userBookingsKey, JSON.stringify(updatedUserBookings));

        // Update state
        setBookings(prevBookings => 
          prevBookings.map(booking => 
            booking.id === bookingId ? { ...booking, status: 'cancelled' } : booking
          )
        );

        alert('Booking cancelled successfully');
      } catch (error) {
        console.error('Error cancelling booking:', error);
        alert('Failed to cancel booking. Please try again.');
      }
    }
  };

  // Format date function
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Calculate total spent
  const calculateTotalSpent = () => {
    if (bookings.length === 0) return 0;
    return bookings
      .filter(booking => booking.status !== 'cancelled')
      .reduce((sum, booking) => sum + (booking.totalPrice || 0), 0);
  };

  // Get unique cities visited
  const getUniqueCities = () => {
    if (bookings.length === 0) return 0;
    const cities = bookings
      .filter(booking => booking.status !== 'cancelled')
      .map(booking => booking.hotel?.city || booking.location)
      .filter(city => city);
    return new Set(cities).size;
  };

  // Loading state
  if (loading) {
    return (
      <div className="profile-loading-container">
        <div className="spinner"></div>
        <h3>Loading Profile...</h3>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="profile-error-container">
        <div className="error-card">
          <h2>Error!</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/register')} className="btn-primary">
            Go to Registration
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      {/* Header with Navigation */}
      <div className="profile-header">
        <div className="header-content">
          <h1>My Profile</h1>
          <div className="header-actions">
            <button 
              onClick={() => navigate('/home')} 
              className="btn-home"
            >
              🏠 Home
            </button>
            <button 
              onClick={() => navigate('/searchpage')} 
              className="btn-search"
            >
              Search Hotels
            </button>
            <button onClick={handleLogout} className="btn-logout">
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Welcome Section */}
      <div className="welcome-section">
        <h2>Welcome back, {profile?.fullname || profile?.username || 'User'}!</h2>
        <p>Manage your personal information and bookings</p>
      </div>

      {/* Profile Content */}
      <div className="profile-content">
        {/* Left Column - Personal Info */}
        <div className="profile-left">
          <div className="info-card">
           <div className="card-header">
               <h3>Personal Information</h3>
               <button className="btn-edit"
                  onClick={() => navigate('/updateprofile')}
               >
                     Edit
               </button>
           </div>
            <div className="info-grid">
              <div className="info-item">
                <label>Full Name</label>
                <p>{profile?.fullname || profile?.username || 'Not provided'}</p>
              </div>
              <div className="info-item">
                <label>Username</label>
                <p>{profile?.username || 'Not provided'}</p>
              </div>
              <div className="info-item">
                <label>Email</label>
                <p>{profile?.email || 'Not provided'}</p>
              </div>
              <div className="info-item">
                <label>Phone</label>
                <p>{profile?.phone || 'Not provided'}</p>
              </div>
              <div className="info-item">
                <label>City</label>
                <p>{profile?.city || 'Not provided'}</p>
              </div>
              <div className="info-item">
                <label>Country</label>
                <p>{profile?.country || 'Not provided'}</p>
              </div>
              <div className="info-item">
                <label>Member Since</label>
                <p>{formatDate(profile?.createdAt) || 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Stats */}
        {bookings.length > 0 && (
          <div className="profile-right">
            <div className="stats-card">
              <h3>Account Summary</h3>
              <div className="stats-grid">
                <div className="stat-item">
                  <span className="stat-value">{bookings.length}</span>
                  <span className="stat-label">Total Bookings</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">${calculateTotalSpent()}</span>
                  <span className="stat-label">Total Spent</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">{getUniqueCities()}</span>
                  <span className="stat-label">Cities Visited</span>
                </div>
              </div>
              <div className="account-details">
                <div className="detail-row">
                  <span>Member ID</span>
                  <span className="badge">#{profile?.id || userId}</span>
                </div>
                <div className="detail-row">
                  <span>Account Status</span>
                  <span className="badge active">Active</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bookings Section - Only shows logged-in user's bookings */}
      <div className="bookings-section">
        <div className="section-header">
          <h3>My Bookings</h3>
          {bookings.length > 0 && (
            <span className="booking-count">{bookings.length} total</span>
          )}
        </div>

        {bookings.length > 0 ? (
          <div className="bookings-grid">
            {bookings.map((booking) => (
              <div key={booking.id} className="booking-card">
                <div className="booking-image">
                  <img 
                    src={booking.hotel?.image || "https://via.placeholder.com/300x200"} 
                    alt={booking.hotel?.name || booking.hotel}
                  />
                </div>
                <div className="booking-details">
                  <h4>{booking.hotel?.name || booking.hotel}</h4>
                  <p className="location">{booking.hotel?.city || booking.location}</p>
                  
                  <div className="booking-info">
                    <div className="info-row">
                      <span>Check-in:</span>
                      <strong>{formatDate(booking.checkIn)}</strong>
                    </div>
                    <div className="info-row">
                      <span>Check-out:</span>
                      <strong>{formatDate(booking.checkOut)}</strong>
                    </div>
                    <div className="info-row">
                      <span>Guests:</span>
                      <strong>{booking.guests || 2}</strong>
                    </div>
                    <div className="info-row">
                      <span>Rooms:</span>
                      <strong>{booking.rooms || 1}</strong>
                    </div>
                    <div className="info-row">
                      <span>Total:</span>
                      <strong className="price">${booking.totalPrice || 
                        (booking.hotel?.price * (booking.rooms || 1))}</strong>
                    </div>
                  </div>

                  <div className="booking-status">
                    <span className={`status-badge ${booking.status || 'confirmed'}`}>
                      {booking.status || 'Confirmed'}
                    </span>
                    <span className="booking-date">
                      Booked: {formatDate(booking.bookingDate || booking.date)}
                    </span>
                  </div>

                  <div className="booking-actions">
                    <button 
                      className="btn-view"
                      onClick={() => handleViewDetails(booking)}
                    >
                      View Details
                    </button>
                    {booking.status !== 'cancelled' && (
                      <button 
                        className="btn-cancel"
                        onClick={() => handleCancelBooking(booking.id)}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-bookings-section">
            <div className="empty-state">
              <div className="empty-state-icon">🏨</div>
              <h3>No Bookings Yet</h3>
              <p>You haven't made any hotel bookings. Start planning your next trip!</p>
              <button 
                onClick={() => navigate('/searchpage')} 
                className="btn-browse"
              >
                Browse Hotels
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Booking Details Modal */}
      {showDetailsModal && selectedBooking && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Booking Details</h2>
              <button className="modal-close" onClick={() => setShowDetailsModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="modal-hotel-info">
                <img 
                  src={selectedBooking.hotel?.image || "https://via.placeholder.com/400x200"} 
                  alt={selectedBooking.hotel?.name || selectedBooking.hotel}
                />
                <h3>{selectedBooking.hotel?.name || selectedBooking.hotel}</h3>
                <p>{selectedBooking.hotel?.city || selectedBooking.location}</p>
                {selectedBooking.hotel?.rating && (
                  <p className="rating">⭐ {selectedBooking.hotel.rating}</p>
                )}
              </div>

              <div className="modal-details-grid">
                <div className="detail-group">
                  <h4>Booking Information</h4>
                  <p><strong>Booking ID:</strong> #{selectedBooking.id}</p>
                  <p><strong>Status:</strong> 
                    <span className={`status-badge ${selectedBooking.status || 'confirmed'}`}>
                      {selectedBooking.status || 'Confirmed'}
                    </span>
                  </p>
                  <p><strong>Booked on:</strong> {formatDate(selectedBooking.bookingDate || selectedBooking.date)}</p>
                </div>

                <div className="detail-group">
                  <h4>Stay Details</h4>
                  <p><strong>Check-in:</strong> {formatDate(selectedBooking.checkIn)}</p>
                  <p><strong>Check-out:</strong> {formatDate(selectedBooking.checkOut)}</p>
                  <p><strong>Guests:</strong> {selectedBooking.guests || 2}</p>
                  <p><strong>Rooms:</strong> {selectedBooking.rooms || 1}</p>
                </div>

                <div className="detail-group">
                  <h4>Guest Information</h4>
                  <p><strong>Name:</strong> {selectedBooking.name || profile?.fullname}</p>
                  <p><strong>Email:</strong> {selectedBooking.email || profile?.email}</p>
                  <p><strong>Phone:</strong> {selectedBooking.phone || profile?.phone || 'Not provided'}</p>
                </div>

                {selectedBooking.specialRequests && (
                  <div className="detail-group">
                    <h4>Special Requests</h4>
                    <p>{selectedBooking.specialRequests}</p>
                  </div>
                )}

                <div className="detail-group total">
                  <h4>Total Price</h4>
                  <p className="total-price">${selectedBooking.totalPrice || 
                    (selectedBooking.hotel?.price * (selectedBooking.rooms || 1))}</p>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowDetailsModal(false)}>
                Close
              </button>
              {selectedBooking.status !== 'cancelled' && (
                <button 
                  className="btn-danger"
                  onClick={() => {
                    handleCancelBooking(selectedBooking.id);
                    setShowDetailsModal(false);
                  }}
                >
                  Cancel Booking
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}