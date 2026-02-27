// components/Searchbar/Search.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const SearchForm = () => {
  const navigate = useNavigate();
  
  // State for search parameters
  const [searchParams, setSearchParams] = useState({
    destination: '',
    checkIn: '',
    checkOut: '',
    guests: 1,
    rooms: 1
  });

  // State for loading and errors
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setSearchParams(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle form submission
  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Validate inputs
      if (!searchParams.destination) {
        throw new Error('Please enter a destination');
      }
      if (!searchParams.checkIn) {
        throw new Error('Please select check-in date');
      }
      if (!searchParams.checkOut) {
        throw new Error('Please select check-out date');
      }

      // Fetch data from JSON server
      const response = await axios.get('http://localhost:3000/hotels', {
        params: {
          location: searchParams.destination,
          // Add more filters as needed
        }
      });

      // Store search results in localStorage or state management
      localStorage.setItem('searchResults', JSON.stringify(response.data));
      localStorage.setItem('searchParams', JSON.stringify(searchParams));

      // Navigate to results page with search params
      navigate('/search-results', { 
        state: { 
          results: response.data,
          searchParams: searchParams 
        } 
      });

    } catch (err) {
      setError(err.message || 'An error occurred while searching');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Get today's date for min date attribute
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="container py-4">
      <div className="row justify-content-center">
        <div className="col-lg-10">
          <div className="card shadow-lg border-0 rounded-4">
            <div className="card-body p-4">
              <h3 className="text-center mb-4" style={{ color: '#2c3e50' }}>
                Find Your Perfect Stay
              </h3>
              
              {/* Error Alert */}
              {error && (
                <div className="alert alert-danger alert-dismissible fade show" role="alert">
                  {error}
                  <button 
                    type="button" 
                    className="btn-close" 
                    onClick={() => setError('')}
                    aria-label="Close"
                  ></button>
                </div>
              )}

              {/* Search Form */}
              <form onSubmit={handleSearch}>
                <div className="row g-3">
                  {/* Destination */}
                  <div className="col-md-4">
                    <label htmlFor="destination" className="form-label fw-bold">
                      <i className="bi bi-geo-alt-fill me-2"></i>
                      Where to go?
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-white border-end-0">
                        <i className="bi bi-search text-primary"></i>
                      </span>
                      <input
                        type="text"
                        className="form-control border-start-0 ps-0"
                        id="destination"
                        name="destination"
                        value={searchParams.destination}
                        onChange={handleChange}
                        placeholder="Enter city or hotel name"
                        required
                      />
                    </div>
                  </div>

                  {/* Check-in Date */}
                  <div className="col-md-2">
                    <label htmlFor="checkIn" className="form-label fw-bold">
                      <i className="bi bi-calendar-check me-2"></i>
                      Check-in
                    </label>
                    <input
                      type="date"
                      className="form-control"
                      id="checkIn"
                      name="checkIn"
                      value={searchParams.checkIn}
                      onChange={handleChange}
                      min={today}
                      required
                    />
                  </div>

                  {/* Check-out Date */}
                  <div className="col-md-2">
                    <label htmlFor="checkOut" className="form-label fw-bold">
                      <i className="bi bi-calendar-x me-2"></i>
                      Check-out
                    </label>
                    <input
                      type="date"
                      className="form-control"
                      id="checkOut"
                      name="checkOut"
                      value={searchParams.checkOut}
                      onChange={handleChange}
                      min={searchParams.checkIn || today}
                      required
                      disabled={!searchParams.checkIn}
                    />
                  </div>

                  {/* Guests */}
                  <div className="col-md-2">
                    <label htmlFor="guests" className="form-label fw-bold">
                      <i className="bi bi-people-fill me-2"></i>
                      Guests
                    </label>
                    <div className="input-group">
                      <button 
                        className="btn btn-outline-secondary" 
                        type="button"
                        onClick={() => setSearchParams(prev => ({
                          ...prev,
                          guests: Math.max(1, prev.guests - 1)
                        }))}
                      >
                        <i className="bi bi-dash"></i>
                      </button>
                      <input
                        type="number"
                        className="form-control text-center"
                        id="guests"
                        name="guests"
                        value={searchParams.guests}
                        onChange={handleChange}
                        min="1"
                        max="20"
                        required
                      />
                      <button 
                        className="btn btn-outline-secondary" 
                        type="button"
                        onClick={() => setSearchParams(prev => ({
                          ...prev,
                          guests: Math.min(20, prev.guests + 1)
                        }))}
                      >
                        <i className="bi bi-plus"></i>
                      </button>
                    </div>
                  </div>

                  {/* Rooms */}
                  <div className="col-md-2">
                    <label htmlFor="rooms" className="form-label fw-bold">
                      <i className="bi bi-door-open-fill me-2"></i>
                      Rooms
                    </label>
                    <div className="input-group">
                      <button 
                        className="btn btn-outline-secondary" 
                        type="button"
                        onClick={() => setSearchParams(prev => ({
                          ...prev,
                          rooms: Math.max(1, prev.rooms - 1)
                        }))}
                      >
                        <i className="bi bi-dash"></i>
                      </button>
                      <input
                        type="number"
                        className="form-control text-center"
                        id="rooms"
                        name="rooms"
                        value={searchParams.rooms}
                        onChange={handleChange}
                        min="1"
                        max="10"
                        required
                      />
                      <button 
                        className="btn btn-outline-secondary" 
                        type="button"
                        onClick={() => setSearchParams(prev => ({
                          ...prev,
                          rooms: Math.min(10, prev.rooms + 1)
                        }))}
                      >
                        <i className="bi bi-plus"></i>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Search Button */}
                <div className="row mt-4">
                  <div className="col-12">
                    <button
                      type="submit"
                      className="btn btn-primary w-100 py-3 rounded-pill fw-bold"
                      style={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        border: 'none',
                        fontSize: '1.1rem',
                        transition: 'all 0.3s ease'
                      }}
                      disabled={loading}
                      onMouseEnter={(e) => {
                        if (!loading) {
                          e.target.style.transform = 'translateY(-2px)';
                          e.target.style.boxShadow = '0 10px 20px rgba(102, 126, 234, 0.4)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = 'none';
                      }}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Searching...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-search me-2"></i>
                          Search Hotels
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchForm;