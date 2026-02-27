// HotelSearch.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaSearch, FaMapMarkerAlt, FaCalendarAlt, FaHotel, FaStar, FaWifi, FaParking, FaSwimmer, FaDumbbell } from "react-icons/fa";
import "./HotelSearch.css";

const HotelSearch = () => {
  const navigate = useNavigate();
  
  // State for search criteria
  const [searchCriteria, setSearchCriteria] = useState({
    searchTerm: "",
    city: "",
    checkIn: "",
    checkOut: "",
    guests: 1,
    rooms: 1,
    minPrice: "",
    maxPrice: "",
    amenities: []
  });

  // State for hotels data
  const [hotels, setHotels] = useState([]);
  const [filteredHotels, setFilteredHotels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // State for UI
  const [showFilters, setShowFilters] = useState(false);
  const [searchPerformed, setSearchPerformed] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [showQuickView, setShowQuickView] = useState(false);

  // Available cities for dropdown
  const [cities, setCities] = useState([]);

  // Amenities options
  const amenitiesOptions = [
    { id: 'wifi', label: 'Wi-Fi', icon: <FaWifi /> },
    { id: 'parking', label: 'Parking', icon: <FaParking /> },
    { id: 'pool', label: 'Swimming Pool', icon: <FaSwimmer /> },
    { id: 'gym', label: 'Gym', icon: <FaDumbbell /> },
    { id: 'restaurant', label: 'Restaurant', icon: '🍽️' },
    { id: 'spa', label: 'Spa', icon: '💆' },
    { id: 'roomService', label: 'Room Service', icon: '🛎️' },
    { id: 'airportShuttle', label: 'Airport Shuttle', icon: '🚌' }
  ];

  // Fetch hotels from JSON server
  useEffect(() => {
    fetchHotels();
  }, []);

  const fetchHotels = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/hotels');
      setHotels(response.data);
      setFilteredHotels(response.data);
      
      // Extract unique cities for dropdown
      const uniqueCities = [...new Set(response.data.map(hotel => hotel.city))];
      setCities(uniqueCities);
      
      setError(null);
    } catch (err) {
      console.error("Error fetching hotels:", err);
      setError("Failed to load hotels. Please try again later.");
      
      // Fallback data in case JSON server is not available
      const fallbackHotels = [
        { id: 1, name: "Grand Plaza Hotel", city: "New York", rating: 4.5, price: 299, image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3", description: "Luxury hotel in the heart of Manhattan", amenities: ['wifi', 'parking', 'gym', 'restaurant'], rooms: 50 },
        { id: 2, name: "Seaside Resort", city: "Miami", rating: 4.8, price: 399, image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?ixlib=rb-4.0.3", description: "Beachfront resort with amazing ocean views", amenities: ['wifi', 'pool', 'spa', 'restaurant'], rooms: 40 },
        { id: 3, name: "Mountain View Lodge", city: "Denver", rating: 4.3, price: 199, image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?ixlib=rb-4.0.3", description: "Cozy lodge with stunning mountain views", amenities: ['wifi', 'parking', 'restaurant'], rooms: 25 },
        { id: 4, name: "City Center Inn", city: "Chicago", rating: 4.0, price: 159, image: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?ixlib=rb-4.0.3", description: "Convenient downtown location", amenities: ['wifi', 'parking'], rooms: 60 },
        { id: 5, name: "Luxury Palace", city: "Los Angeles", rating: 4.9, price: 499, image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?ixlib=rb-4.0.3", description: "5-star luxury experience", amenities: ['wifi', 'pool', 'gym', 'spa', 'restaurant'], rooms: 80 },
        { id: 6, name: "Budget Stay", city: "Houston", rating: 3.5, price: 89, image: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?ixlib=rb-4.0.3", description: "Affordable comfortable rooms", amenities: ['wifi'], rooms: 45 },
        { id: 7, name: "Business Hotel", city: "New York", rating: 4.2, price: 249, image: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?ixlib=rb-4.0.3", description: "Perfect for business travelers", amenities: ['wifi', 'gym', 'restaurant'], rooms: 100 },
        { id: 8, name: "Beach House", city: "Miami", rating: 4.6, price: 349, image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3", description: "Beautiful beachfront property", amenities: ['wifi', 'pool', 'parking'], rooms: 30 }
      ];
      setHotels(fallbackHotels);
      setFilteredHotels(fallbackHotels);
      const uniqueCities = [...new Set(fallbackHotels.map(hotel => hotel.city))];
      setCities(uniqueCities);
    } finally {
      setLoading(false);
    }
  };

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchCriteria(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle amenity toggle
  const handleAmenityToggle = (amenityId) => {
    setSearchCriteria(prev => {
      const updatedAmenities = prev.amenities.includes(amenityId)
        ? prev.amenities.filter(a => a !== amenityId)
        : [...prev.amenities, amenityId];
      return { ...prev, amenities: updatedAmenities };
    });
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchCriteria({
      searchTerm: "",
      city: "",
      checkIn: "",
      checkOut: "",
      guests: 1,
      rooms: 1,
      minPrice: "",
      maxPrice: "",
      amenities: []
    });
    setFilteredHotels(hotels);
    setSearchPerformed(false);
  };

  // Perform search
  const handleSearch = (e) => {
    e.preventDefault();
    
    setLoading(true);
    
    // Filter hotels based on criteria
    const filtered = hotels.filter(hotel => {
      // Search by name or city
      if (searchCriteria.searchTerm && 
          !hotel.name.toLowerCase().includes(searchCriteria.searchTerm.toLowerCase()) &&
          !hotel.city.toLowerCase().includes(searchCriteria.searchTerm.toLowerCase())) {
        return false;
      }

      // Filter by city
      if (searchCriteria.city && hotel.city !== searchCriteria.city) {
        return false;
      }

      // Filter by price range
      if (searchCriteria.minPrice && hotel.price < parseInt(searchCriteria.minPrice)) {
        return false;
      }
      if (searchCriteria.maxPrice && hotel.price > parseInt(searchCriteria.maxPrice)) {
        return false;
      }

      // Filter by amenities
      if (searchCriteria.amenities.length > 0) {
        const hasAllAmenities = searchCriteria.amenities.every(amenity => 
          hotel.amenities && hotel.amenities.includes(amenity)
        );
        if (!hasAllAmenities) return false;
      }

      // Check room availability for dates (simplified - in real app, you'd check against bookings)
      if (searchCriteria.checkIn && searchCriteria.checkOut && hotel.rooms) {
        // This is a simplified check - in production, you'd check actual availability
        if (hotel.rooms < searchCriteria.rooms) return false;
      }

      return true;
    });

    setFilteredHotels(filtered);
    setSearchPerformed(true);
    setLoading(false);
  };

  // Handle hotel selection
  const handleSelectHotel = (hotel) => {
    // Navigate to booking page with hotel data
    navigate(`/booking/${hotel.id}`, { 
      state: { 
        hotel,
        searchCriteria: {
          checkIn: searchCriteria.checkIn,
          checkOut: searchCriteria.checkOut,
          guests: searchCriteria.guests,
          rooms: searchCriteria.rooms
        }
      } 
    });
  };

  // Handle quick view
  const handleQuickView = (hotel, e) => {
    e.stopPropagation();
    setSelectedHotel(hotel);
    setShowQuickView(true);
  };

  // Get today's date for min date attribute
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="hotel-search-page">
      {/* Header */}
      <div className="search-header">
        <h1>Find Your Perfect Stay</h1>
        <p>Search hotels by city, name, or date</p>
      </div>

      {/* Search Form */}
      <div className="search-form-container">
        <form onSubmit={handleSearch} className="search-form">
          <div className="search-main-row">
            <div className="search-input-group">
              <FaSearch className="input-icon" />
              <input
                type="text"
                name="searchTerm"
                placeholder="Search by hotel name or city..."
                value={searchCriteria.searchTerm}
                onChange={handleInputChange}
                className="search-input"
              />
            </div>

            <div className="search-input-group">
              <FaMapMarkerAlt className="input-icon" />
              <select
                name="city"
                value={searchCriteria.city}
                onChange={handleInputChange}
                className="search-select"
              >
                <option value="">All Cities</option>
                {cities.map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>

            <button type="submit" className="search-submit-btn">
              <FaSearch /> Search
            </button>
            
            <button 
              type="button" 
              className="filter-toggle-btn"
              onClick={() => setShowFilters(!showFilters)}
            >
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </button>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="advanced-filters">
              <div className="filters-grid">
                {/* Date Range */}
                <div className="filter-group">
                  <label><FaCalendarAlt /> Check-in Date</label>
                  <input
                    type="date"
                    name="checkIn"
                    value={searchCriteria.checkIn}
                    onChange={handleInputChange}
                    min={today}
                    className="filter-input"
                  />
                </div>

                <div className="filter-group">
                  <label><FaCalendarAlt /> Check-out Date</label>
                  <input
                    type="date"
                    name="checkOut"
                    value={searchCriteria.checkOut}
                    onChange={handleInputChange}
                    min={searchCriteria.checkIn || today}
                    className="filter-input"
                  />
                </div>

                {/* Guests and Rooms */}
                <div className="filter-group">
                  <label>Guests</label>
                  <input
                    type="number"
                    name="guests"
                    value={searchCriteria.guests}
                    onChange={handleInputChange}
                    min="1"
                    max="10"
                    className="filter-input"
                  />
                </div>

                <div className="filter-group">
                  <label>Rooms</label>
                  <input
                    type="number"
                    name="rooms"
                    value={searchCriteria.rooms}
                    onChange={handleInputChange}
                    min="1"
                    max="5"
                    className="filter-input"
                  />
                </div>

                {/* Price Range */}
                <div className="filter-group">
                  <label>Min Price ($)</label>
                  <input
                    type="number"
                    name="minPrice"
                    value={searchCriteria.minPrice}
                    onChange={handleInputChange}
                    min="0"
                    step="10"
                    className="filter-input"
                  />
                </div>

                <div className="filter-group">
                  <label>Max Price ($)</label>
                  <input
                    type="number"
                    name="maxPrice"
                    value={searchCriteria.maxPrice}
                    onChange={handleInputChange}
                    min="0"
                    step="10"
                    className="filter-input"
                  />
                </div>
              </div>

              {/* Amenities */}
              <div className="amenities-filter">
                <label>Amenities</label>
                <div className="amenities-grid">
                  {amenitiesOptions.map(amenity => (
                    <label key={amenity.id} className="amenity-checkbox">
                      <input
                        type="checkbox"
                        checked={searchCriteria.amenities.includes(amenity.id)}
                        onChange={() => handleAmenityToggle(amenity.id)}
                      />
                      <span className="amenity-icon">{amenity.icon}</span>
                      <span className="amenity-label">{amenity.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Filter Actions */}
              <div className="filter-actions">
                <button type="button" onClick={clearFilters} className="clear-filters-btn">
                  Clear All Filters
                </button>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Results Section */}
      <div className="results-section">
        {/* Results Header */}
        {searchPerformed && (
          <div className="results-header">
            <h2>
              {filteredHotels.length} {filteredHotels.length === 1 ? 'Hotel' : 'Hotels'} Found
            </h2>
            <p>
              {searchCriteria.city && ` in ${searchCriteria.city}`}
              {searchCriteria.checkIn && ` from ${new Date(searchCriteria.checkIn).toLocaleDateString()}`}
              {searchCriteria.checkOut && ` to ${new Date(searchCriteria.checkOut).toLocaleDateString()}`}
            </p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Searching for hotels...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="error-state">
            <p>{error}</p>
            <button onClick={fetchHotels} className="retry-btn">Retry</button>
          </div>
        )}

        {/* No Results */}
        {!loading && searchPerformed && filteredHotels.length === 0 && (
          <div className="no-results">
            <img src="/no-results.svg" alt="No results" />
            <h3>No Hotels Found</h3>
            <p>Try adjusting your search criteria or filters</p>
            <button onClick={clearFilters} className="clear-filters-btn">
              Clear Filters
            </button>
          </div>
        )}

        {/* Hotel Grid */}
        {!loading && filteredHotels.length > 0 && (
          <div className="hotel-grid">
            {filteredHotels.map(hotel => (
              <div key={hotel.id} className="hotel-card">
                <div className="hotel-card-image">
                  <img src={hotel.image} alt={hotel.name} />
                  <div className="hotel-rating-badge">
                    <FaStar /> {hotel.rating}
                  </div>
                  <button 
                    className="quick-view-btn"
                    onClick={(e) => handleQuickView(hotel, e)}
                  >
                    Quick View
                  </button>
                </div>
                
                <div className="hotel-card-content">
                  <h3>{hotel.name}</h3>
                  <p className="hotel-location">
                    <FaMapMarkerAlt /> {hotel.city}
                  </p>
                  
                  <p className="hotel-description">
                    {hotel.description?.substring(0, 100)}...
                  </p>

                  <div className="hotel-amenities">
                    {hotel.amenities?.slice(0, 4).map(amenity => {
                      const amenityData = amenitiesOptions.find(a => a.id === amenity);
                      return amenityData ? (
                        <span key={amenity} className="amenity-tag" title={amenityData.label}>
                          {amenityData.icon}
                        </span>
                      ) : null;
                    })}
                    {hotel.amenities?.length > 4 && (
                      <span className="amenity-tag">+{hotel.amenities.length - 4}</span>
                    )}
                  </div>

                  <div className="hotel-card-footer">
                    <div className="hotel-price">
                      <span className="price">${hotel.price}</span>
                      <span className="per-night">/night</span>
                    </div>
                    <button 
                      className="select-hotel-btn"
                      onClick={() => handleSelectHotel(hotel)}
                    >
                      Select Room
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick View Modal */}
      {showQuickView && selectedHotel && (
        <div className="modal-overlay" onClick={() => setShowQuickView(false)}>
          <div className="quick-view-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowQuickView(false)}>×</button>
            
            <div className="quick-view-content">
              <div className="quick-view-image">
                <img src={selectedHotel.image} alt={selectedHotel.name} />
              </div>
              
              <div className="quick-view-details">
                <h2>{selectedHotel.name}</h2>
                <p className="location">
                  <FaMapMarkerAlt /> {selectedHotel.city}
                </p>
                
                <div className="rating-large">
                  <FaStar /> {selectedHotel.rating} / 5
                </div>

                <p className="description">{selectedHotel.description}</p>

                <div className="amenities-list">
                  <h4>Amenities</h4>
                  <div className="amenities-grid">
                    {selectedHotel.amenities?.map(amenityId => {
                      const amenity = amenitiesOptions.find(a => a.id === amenityId);
                      return amenity ? (
                        <div key={amenityId} className="amenity-item">
                          <span className="amenity-icon">{amenity.icon}</span>
                          <span>{amenity.label}</span>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>

                <div className="price-section">
                  <div className="price-large">${selectedHotel.price}</div>
                  <div className="price-note">per night</div>
                </div>

                <div className="quick-view-actions">
                  <button 
                    className="book-now-btn"
                    onClick={() => {
                      setShowQuickView(false);
                      handleSelectHotel(selectedHotel);
                    }}
                  >
                    Book Now
                  </button>
                  <button 
                    className="close-btn"
                    onClick={() => setShowQuickView(false)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HotelSearch;