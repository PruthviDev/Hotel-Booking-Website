import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { FaSearch, FaMapMarkerAlt, FaCalendarAlt, FaUsers, FaBed, FaStar, FaFilter, FaTimes } from "react-icons/fa";
import "./SearchBar.css";

const SearchBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // State for search parameters
  const [searchParams, setSearchParams] = useState({
    destination: "",
    checkIn: "",
    checkOut: "",
    guests: 2,
    rooms: 1
  });

  // State for filters
  const [filters, setFilters] = useState({
    priceRange: [0, 1000],
    selectedRating: 0,
    selectedAmenities: [],
    sortBy: "recommended"
  });

  // State for hotels data
  const [hotels, setHotels] = useState([]);
  const [filteredHotels, setFilteredHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // State for UI
  const [showFilters, setShowFilters] = useState(false);
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [cities, setCities] = useState([]);
  const [amenities] = useState([
    "Free WiFi", "Pool", "Spa", "Restaurant", "Gym", "Parking", 
    "Room Service", "Airport Shuttle", "Bar", "Breakfast"
  ]);

  // Get query parameters from URL
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const destination = queryParams.get('destination') || "";
    const checkIn = queryParams.get('checkIn') || "";
    const checkOut = queryParams.get('checkOut') || "";
    const guests = parseInt(queryParams.get('guests')) || 2;
    const rooms = parseInt(queryParams.get('rooms')) || 1;

    setSearchParams({
      destination,
      checkIn,
      checkOut,
      guests,
      rooms
    });

    fetchHotels();
  }, [location.search]);

  // Fetch hotels from API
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
      
      setError(null);
    } catch (error) {
      console.error("Error fetching hotels:", error);
      setError("Failed to load hotels. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Apply filters and search
  useEffect(() => {
    let results = [...hotels];

    // Filter by destination
    if (searchParams.destination) {
      results = results.filter(hotel => 
        hotel.city.toLowerCase().includes(searchParams.destination.toLowerCase()) ||
        hotel.name.toLowerCase().includes(searchParams.destination.toLowerCase())
      );
    }

    // Filter by price range
    results = results.filter(hotel => 
      hotel.price >= filters.priceRange[0] && hotel.price <= filters.priceRange[1]
    );

    // Filter by rating
    if (filters.selectedRating > 0) {
      results = results.filter(hotel => hotel.rating >= filters.selectedRating);
    }

    // Filter by amenities
    if (filters.selectedAmenities.length > 0) {
      results = results.filter(hotel => 
        filters.selectedAmenities.every(amenity => 
          hotel.amenities?.includes(amenity)
        )
      );
    }

    // Sort results
    switch (filters.sortBy) {
      case "price-low":
        results.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        results.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        results.sort((a, b) => b.rating - a.rating);
        break;
      default:
        // recommended - keep original order
        break;
    }

    setFilteredHotels(results);
  }, [searchParams, filters, hotels]);

  // Handle search input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchParams(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle guest/room changes
  const handleGuestRoomChange = (type, operation) => {
    setSearchParams(prev => {
      if (type === 'guests') {
        const newValue = operation === 'increase' ? prev.guests + 1 : prev.guests - 1;
        return {
          ...prev,
          guests: Math.max(1, Math.min(10, newValue))
        };
      } else {
        const newValue = operation === 'increase' ? prev.rooms + 1 : prev.rooms - 1;
        return {
          ...prev,
          rooms: Math.max(1, Math.min(5, newValue))
        };
      }
    });
  };

  // Handle search submit
  const handleSearch = (e) => {
    e.preventDefault();
    
    const queryParams = new URLSearchParams();
    if (searchParams.destination) queryParams.append('destination', searchParams.destination);
    if (searchParams.checkIn) queryParams.append('checkIn', searchParams.checkIn);
    if (searchParams.checkOut) queryParams.append('checkOut', searchParams.checkOut);
    queryParams.append('guests', searchParams.guests);
    queryParams.append('rooms', searchParams.rooms);
    
    navigate(`/searchpage?${queryParams.toString()}`);
  };

  // Handle filter changes
  const handleFilterChange = (type, value) => {
    setFilters(prev => ({
      ...prev,
      [type]: value
    }));
  };

  // Handle amenity toggle
  const toggleAmenity = (amenity) => {
    setFilters(prev => ({
      ...prev,
      selectedAmenities: prev.selectedAmenities.includes(amenity)
        ? prev.selectedAmenities.filter(a => a !== amenity)
        : [...prev.selectedAmenities, amenity]
    }));
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      priceRange: [0, 1000],
      selectedRating: 0,
      selectedAmenities: [],
      sortBy: "recommended"
    });
  };

  // Handle hotel selection
  const handleHotelSelect = (hotel) => {
    navigate(`/booking/${hotel.id}`, { state: { hotel, searchParams } });
  };

  // Star Rating Component
  const StarRating = ({ rating }) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= rating) {
        stars.push(<FaStar key={i} className="star-filled" />);
      } else if (i - 0.5 <= rating) {
        stars.push(<FaStar key={i} className="star-half" />);
      } else {
        stars.push(<FaStar key={i} className="star-empty" />);
      }
    }
    return <div className="star-rating">{stars}</div>;
  };

  return (
    <div className="searchbar-container">
      {/* Search Header */}
      <div className="search-header">
        <h1>Find Your Perfect Stay</h1>
        <p>Discover amazing hotels at the best prices</p>
      </div>

      {/* Search Form */}
      <div className="search-form-wrapper">
        <form onSubmit={handleSearch} className="search-form">
          <div className="search-input-group">
            <FaMapMarkerAlt className="input-icon" />
            <input
              type="text"
              name="destination"
              placeholder="Where are you going?"
              value={searchParams.destination}
              onChange={handleInputChange}
              className="search-input"
            />
          </div>

          <div className="search-input-group">
            <FaCalendarAlt className="input-icon" />
            <input
              type="date"
              name="checkIn"
              value={searchParams.checkIn}
              onChange={handleInputChange}
              min={new Date().toISOString().split('T')[0]}
              className="search-input"
              placeholder="Check-in"
            />
          </div>

          <div className="search-input-group">
            <FaCalendarAlt className="input-icon" />
            <input
              type="date"
              name="checkOut"
              value={searchParams.checkOut}
              onChange={handleInputChange}
              min={searchParams.checkIn || new Date().toISOString().split('T')[0]}
              className="search-input"
              placeholder="Check-out"
            />
          </div>

          <div className="search-input-group guest-input" onClick={() => setShowGuestModal(!showGuestModal)}>
            <FaUsers className="input-icon" />
            <div className="guest-display">
              <span>{searchParams.guests} {searchParams.guests === 1 ? 'Guest' : 'Guests'}</span>
              <span className="separator">•</span>
              <span>{searchParams.rooms} {searchParams.rooms === 1 ? 'Room' : 'Rooms'}</span>
            </div>
          </div>

          <button type="submit" className="search-button">
            <FaSearch /> Search
          </button>
        </form>

        {/* Guest/Room Modal */}
        {showGuestModal && (
          <div className="guest-modal">
            <div className="modal-content">
              <div className="modal-header">
                <h3>Select Guests & Rooms</h3>
                <button className="close-modal" onClick={() => setShowGuestModal(false)}>
                  <FaTimes />
                </button>
              </div>
              <div className="modal-body">
                <div className="modal-item">
                  <div className="item-label">
                    <span>Guests</span>
                    <small>Adults & Children</small>
                  </div>
                  <div className="item-controls">
                    <button 
                      type="button"
                      onClick={() => handleGuestRoomChange('guests', 'decrease')}
                      disabled={searchParams.guests <= 1}
                      className="control-btn"
                    >
                      -
                    </button>
                    <span className="control-value">{searchParams.guests}</span>
                    <button 
                      type="button"
                      onClick={() => handleGuestRoomChange('guests', 'increase')}
                      disabled={searchParams.guests >= 10}
                      className="control-btn"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="modal-item">
                  <div className="item-label">
                    <span>Rooms</span>
                  </div>
                  <div className="item-controls">
                    <button 
                      type="button"
                      onClick={() => handleGuestRoomChange('rooms', 'decrease')}
                      disabled={searchParams.rooms <= 1}
                      className="control-btn"
                    >
                      -
                    </button>
                    <span className="control-value">{searchParams.rooms}</span>
                    <button 
                      type="button"
                      onClick={() => handleGuestRoomChange('rooms', 'increase')}
                      disabled={searchParams.rooms >= 5}
                      className="control-btn"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="done-btn" onClick={() => setShowGuestModal(false)}>
                  Done
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Filters Toggle Button */}
      <button className="filter-toggle" onClick={() => setShowFilters(!showFilters)}>
        <FaFilter /> {showFilters ? 'Hide Filters' : 'Show Filters'}
      </button>

      {/* Filters Section */}
      {showFilters && (
        <div className="filters-section">
          <div className="filters-header">
            <h3>Filters</h3>
            <button className="clear-filters" onClick={clearFilters}>
              Clear All
            </button>
          </div>

          <div className="filters-grid">
            {/* Price Range Filter */}
            <div className="filter-group">
              <label>Price Range (per night)</label>
              <div className="price-range">
                <input
                  type="range"
                  min="0"
                  max="1000"
                  value={filters.priceRange[1]}
                  onChange={(e) => handleFilterChange('priceRange', [0, parseInt(e.target.value)])}
                  className="price-slider"
                />
                <div className="price-values">
                  <span>${filters.priceRange[0]}</span>
                  <span>-</span>
                  <span>${filters.priceRange[1]}</span>
                </div>
              </div>
            </div>

            {/* Rating Filter */}
            <div className="filter-group">
              <label>Minimum Rating</label>
              <div className="rating-options">
                {[5, 4, 3, 2, 1].map(rating => (
                  <button
                    key={rating}
                    className={`rating-btn ${filters.selectedRating === rating ? 'active' : ''}`}
                    onClick={() => handleFilterChange('selectedRating', rating)}
                  >
                    {rating}+ <FaStar />
                  </button>
                ))}
              </div>
            </div>

            {/* Sort By */}
            <div className="filter-group">
              <label>Sort By</label>
              <select 
                value={filters.sortBy}
                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                className="sort-select"
              >
                <option value="recommended">Recommended</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Rating</option>
              </select>
            </div>

            {/* Amenities Filter */}
            <div className="filter-group amenities-group">
              <label>Amenities</label>
              <div className="amenities-grid">
                {amenities.map(amenity => (
                  <button
                    key={amenity}
                    className={`amenity-btn ${filters.selectedAmenities.includes(amenity) ? 'active' : ''}`}
                    onClick={() => toggleAmenity(amenity)}
                  >
                    {amenity}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results Count */}
      <div className="results-count">
        <p>
          <span className="count">{filteredHotels.length}</span> hotels found
          {searchParams.destination && <span> in <strong>{searchParams.destination}</strong></span>}
        </p>
      </div>

      {/* Hotels Grid */}
      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Searching for amazing hotels...</p>
        </div>
      ) : error ? (
        <div className="error-state">
          <p>{error}</p>
          <button onClick={fetchHotels} className="retry-btn">Try Again</button>
        </div>
      ) : (
        <div className="hotels-grid">
          {filteredHotels.length > 0 ? (
            filteredHotels.map((hotel) => (
              <div key={hotel.id} className="hotel-card" onClick={() => handleHotelSelect(hotel)}>
                <div className="hotel-image">
                  <img src={hotel.image || "https://images.unsplash.com/photo-1566073771259-6a8506099945"} alt={hotel.name} />
                  {hotel.rating >= 4.5 && (
                    <span className="hotel-badge">Top Rated</span>
                  )}
                </div>
                <div className="hotel-content">
                  <div className="hotel-header">
                    <h3 className="hotel-name">{hotel.name}</h3>
                    <StarRating rating={hotel.rating} />
                  </div>
                  <p className="hotel-location">
                    <FaMapMarkerAlt /> {hotel.city}
                  </p>
                  <p className="hotel-description">
                    {hotel.description?.substring(0, 100)}...
                  </p>
                  <div className="hotel-amenities">
                    {hotel.amenities?.slice(0, 3).map((amenity, index) => (
                      <span key={index} className="amenity-tag">
                        {amenity}
                      </span>
                    ))}
                  </div>
                  <div className="hotel-footer">
                    <div className="hotel-price">
                      <span className="price">${hotel.price}</span>
                      <span className="night">/ night</span>
                    </div>
                    <button className="view-details-btn">
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="no-results">
              <div className="no-results-content">
                <h3>No hotels found</h3>
                <p>Try adjusting your filters or search criteria</p>
                <button onClick={clearFilters} className="clear-filters-btn">
                  Clear Filters
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;