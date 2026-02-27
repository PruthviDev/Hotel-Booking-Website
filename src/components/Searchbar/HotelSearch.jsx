// HotelSearch.js
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import "./HotelSearch.css";

const HotelSearch = () => {
  const [hotels, setHotels] = useState([]);
  const [filteredHotels, setFilteredHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [selectedRating, setSelectedRating] = useState(0);
  const [cities, setCities] = useState([]);
  
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchHotels = async () => {
      try {
        setLoading(true);
        const response = await axios.get('http://localhost:3000/hotels');
        const hotelsData = response.data;
        setHotels(hotelsData);
        setFilteredHotels(hotelsData);
        
        // Get unique cities
        const uniqueCities = [...new Set(hotelsData.map(hotel => hotel.city))];
        setCities(uniqueCities);

        // Check for city in URL query params
        const queryParams = new URLSearchParams(location.search);
        const cityParam = queryParams.get('city');
        if (cityParam) {
          setSelectedCity(cityParam);
          filterHotelsByCity(cityParam, hotelsData);
        }

      } catch (error) {
        console.error("Error fetching hotels:", error);
        setError("Failed to load hotels. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchHotels();
  }, [location.search]);

  const filterHotelsByCity = (city, hotelsList = hotels) => {
    if (city) {
      const filtered = hotelsList.filter(hotel => 
        hotel.city.toLowerCase() === city.toLowerCase()
      );
      setFilteredHotels(filtered);
    } else {
      setFilteredHotels(hotelsList);
    }
  };

  useEffect(() => {
    // Apply all filters
    let filtered = hotels;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(hotel =>
        hotel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hotel.city.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by city
    if (selectedCity) {
      filtered = filtered.filter(hotel =>
        hotel.city.toLowerCase() === selectedCity.toLowerCase()
      );
    }

    // Filter by price range
    filtered = filtered.filter(hotel =>
      hotel.price >= priceRange[0] && hotel.price <= priceRange[1]
    );

    // Filter by rating
    if (selectedRating > 0) {
      filtered = filtered.filter(hotel =>
        hotel.rating >= selectedRating
      );
    }

    setFilteredHotels(filtered);
  }, [searchTerm, selectedCity, priceRange, selectedRating, hotels]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleCityChange = (e) => {
    setSelectedCity(e.target.value);
  };

  const handlePriceChange = (e) => {
    const { name, value } = e.target;
    if (name === "min") {
      setPriceRange([parseInt(value), priceRange[1]]);
    } else {
      setPriceRange([priceRange[0], parseInt(value)]);
    }
  };

  const handleRatingChange = (rating) => {
    setSelectedRating(rating);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCity("");
    setPriceRange([0, 1000]);
    setSelectedRating(0);
    setFilteredHotels(hotels);
  };

  const handleBookNow = (hotel) => {
    navigate(`/booking/${hotel.id}`, { state: { hotel } });
  };

  const StarRating = ({ rating }) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= rating) {
        stars.push(<i key={i} className="fas fa-star"></i>);
      } else if (i - 0.5 <= rating) {
        stars.push(<i key={i} className="fas fa-star-half-alt"></i>);
      } else {
        stars.push(<i key={i} className="far fa-star"></i>);
      }
    }
    return <div className="star-rating">{stars}</div>;
  };

  if (loading) {
    return (
      <div className="hotel-search-loading">
        <div className="spinner"></div>
        <h3>Loading amazing hotels...</h3>
      </div>
    );
  }

  if (error) {
    return (
      <div className="hotel-search-error">
        <div className="error-card">
          <h2>Oops!</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className="btn-primary">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="hotel-search-container">
      {/* Header */}
      <div className="search-header">
        <h1>Find Your Perfect Stay</h1>
        <p>Discover {filteredHotels.length} amazing hotels waiting for you</p>
      </div>

      {/* Filters Section */}
      <div className="filters-section">
        <div className="filters-grid">
          {/* Search Input */}
          <div className="filter-group">
            <label>
              <i className="fas fa-search"></i> Search
            </label>
            <input
              type="text"
              placeholder="Search by hotel or city..."
              value={searchTerm}
              onChange={handleSearch}
              className="filter-input"
            />
          </div>

          {/* City Filter */}
          <div className="filter-group">
            <label>
              <i className="fas fa-map-marker-alt"></i> City
            </label>
            <select
              value={selectedCity}
              onChange={handleCityChange}
              className="filter-select"
            >
              <option value="">All Cities</option>
              {cities.map((city, index) => (
                <option key={index} value={city}>{city}</option>
              ))}
            </select>
          </div>

          {/* Price Range Filter */}
          <div className="filter-group price-range">
            <label>
              <i className="fas fa-dollar-sign"></i> Price Range
            </label>
            <div className="price-inputs">
              <input
                type="number"
                name="min"
                placeholder="Min"
                value={priceRange[0]}
                onChange={handlePriceChange}
                min="0"
                max={priceRange[1]}
                className="price-input"
              />
              <span>to</span>
              <input
                type="number"
                name="max"
                placeholder="Max"
                value={priceRange[1]}
                onChange={handlePriceChange}
                min={priceRange[0]}
                max="1000"
                className="price-input"
              />
            </div>
          </div>

          {/* Rating Filter */}
          <div className="filter-group">
            <label>
              <i className="fas fa-star"></i> Minimum Rating
            </label>
            <div className="rating-buttons">
              {[5, 4, 3, 2, 1].map(rating => (
                <button
                  key={rating}
                  className={`rating-btn ${selectedRating === rating ? 'active' : ''}`}
                  onClick={() => handleRatingChange(rating)}
                >
                  {rating}+ <i className="fas fa-star"></i>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Clear Filters Button */}
        <button className="clear-filters-btn" onClick={clearFilters}>
          <i className="fas fa-times"></i> Clear All Filters
        </button>
      </div>

      {/* Results Count */}
      <div className="results-count">
        <p>Showing <strong>{filteredHotels.length}</strong> {filteredHotels.length === 1 ? 'hotel' : 'hotels'}</p>
      </div>

      {/* Hotels Grid */}
      {filteredHotels.length > 0 ? (
        <div className="hotels-grid">
          {filteredHotels.map((hotel) => (
            <div key={hotel.id} className="hotel-card">
              <div className="hotel-image">
                <img 
                  src={hotel.image || "https://images.unsplash.com/photo-1566073771259-6a8506099945"} 
                  alt={hotel.name}
                />
                {hotel.rating >= 4.5 && (
                  <span className="hotel-badge">
                    <i className="fas fa-crown"></i> Top Rated
                  </span>
                )}
              </div>
              <div className="hotel-details">
                <div className="hotel-header">
                  <h3 className="hotel-name">{hotel.name}</h3>
                  <StarRating rating={hotel.rating} />
                </div>
                <p className="hotel-location">
                  <i className="fas fa-map-marker-alt"></i> {hotel.city}
                </p>
                <p className="hotel-description">
                  {hotel.description?.substring(0, 100)}...
                </p>
                <div className="hotel-amenities">
                  {hotel.amenities?.slice(0, 3).map((amenity, index) => (
                    <span key={index} className="amenity-tag">
                      <i className={`fas fa-${getAmenityIcon(amenity)}`}></i> {amenity}
                    </span>
                  ))}
                </div>
                <div className="hotel-footer">
                  <div className="hotel-price">
                    <span className="price">${hotel.price}</span>
                    <span className="night">/ night</span>
                  </div>
                  <button 
                    className="book-now-btn"
                    onClick={() => handleBookNow(hotel)}
                  >
                    Book Now
                    <i className="fas fa-arrow-right"></i>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-results">
          <div className="no-results-content">
            <div className="no-results-icon">🏨</div>
            <h3>No Hotels Found</h3>
            <p>We couldn't find any hotels matching your criteria.</p>
            <button className="clear-filters-btn" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper function for amenity icons
const getAmenityIcon = (amenity) => {
  const iconMap = {
    'wifi': 'wifi',
    'parking': 'parking',
    'pool': 'swimming-pool',
    'gym': 'dumbbell',
    'restaurant': 'utensils',
    'spa': 'spa',
    'roomService': 'concierge-bell',
    'airportShuttle': 'shuttle-van',
    'businessCenter': 'briefcase',
    'bar': 'cocktail',
    'breakfast': 'coffee'
  };
  return iconMap[amenity.toLowerCase()] || 'circle';
};

export default HotelSearch;