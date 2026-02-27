// pages/SearchResults.jsx
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';

const SearchResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Get search params from state or localStorage
  const searchParams = location.state?.searchParams || 
    JSON.parse(localStorage.getItem('searchParams') || '{}');
  
  const results = location.state?.results || 
    JSON.parse(localStorage.getItem('searchResults') || '[]');

  useEffect(() => {
    // If no results in state, fetch from API
    const fetchHotels = async () => {
      if (results.length > 0) {
        setHotels(results);
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get('http://localhost:3000/hotels', {
          params: {
            location: searchParams.destination
          }
        });
        setHotels(response.data);
      } catch (err) {
        setError('Failed to fetch hotels');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchHotels();
  }, [searchParams, results]);

  if (loading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Searching for the best hotels...</p>
      </div>
    );
  }

  return (
    <div className="container py-5">
      {/* Search Summary */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card bg-light border-0 rounded-4">
            <div className="card-body p-4">
              <h4 className="mb-3">Your Search</h4>
              <div className="row">
                <div className="col-md-3">
                  <strong>Destination:</strong> {searchParams.destination || 'Any'}
                </div>
                <div className="col-md-3">
                  <strong>Check-in:</strong> {searchParams.checkIn || 'Not selected'}
                </div>
                <div className="col-md-3">
                  <strong>Check-out:</strong> {searchParams.checkOut || 'Not selected'}
                </div>
                <div className="col-md-3">
                  <strong>Guests:</strong> {searchParams.guests || 1} guests, {searchParams.rooms || 1} rooms
                </div>
              </div>
              <button 
                className="btn btn-outline-primary mt-3"
                onClick={() => navigate('/')}
              >
                Modify Search
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <h2 className="mb-4">Available Hotels ({hotels.length})</h2>
      
      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {hotels.length === 0 ? (
        <div className="text-center py-5">
          <h4>No hotels found</h4>
          <p>Try adjusting your search criteria</p>
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/')}
          >
            Search Again
          </button>
        </div>
      ) : (
        <div className="row g-4">
          {hotels.map((hotel) => (
            <div key={hotel.id} className="col-lg-4 col-md-6">
              <div className="card h-100 border-0 shadow-lg rounded-4 overflow-hidden">
                <img 
                  src={hotel.image || 'https://via.placeholder.com/400x300'} 
                  className="card-img-top" 
                  alt={hotel.name}
                  style={{ height: '200px', objectFit: 'cover' }}
                />
                <div className="card-body p-4">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h5 className="card-title fw-bold mb-0">{hotel.name}</h5>
                    <span className="badge bg-primary">{hotel.rating || '4.5'}</span>
                  </div>
                  <p className="text-muted small mb-2">
                    <i className="bi bi-geo-alt me-1"></i> {hotel.location || searchParams.destination}
                  </p>
                  <p className="card-text small text-muted mb-3">
                    {hotel.description || 'Experience luxury and comfort in the heart of the city.'}
                  </p>
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <span className="h5 text-primary mb-0">${hotel.price || 120}</span>
                      <span className="text-muted">/night</span>
                    </div>
                    <button className="btn btn-outline-primary rounded-pill px-4">
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchResults;