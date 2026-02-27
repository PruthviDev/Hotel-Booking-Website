// Search.js
import React, { useState } from "react";
import { FaSearch } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import "./Search.css";

const Search = () => {
  const navigate = useNavigate();
  
  // Sample dataset
  const dataset = [
    { id: 1, name: "Grand Plaza Hotel", city: "New York", rating: 4.5, price: 299, image: "https://via.placeholder.com/300x200", description: "Luxury hotel in the heart of Manhattan" },
    { id: 2, name: "Seaside Resort", city: "Miami", rating: 4.8, price: 399, image: "https://via.placeholder.com/300x200", description: "Beachfront resort with amazing ocean views" },
    { id: 3, name: "Mountain View Lodge", city: "Denver", rating: 4.3, price: 199, image: "https://via.placeholder.com/300x200", description: "Cozy lodge with stunning mountain views" },
    { id: 4, name: "City Center Inn", city: "Chicago", rating: 4.0, price: 159, image: "https://via.placeholder.com/300x200", description: "Convenient downtown location" },
    { id: 5, name: "Luxury Palace", city: "Los Angeles", rating: 4.9, price: 499, image: "https://via.placeholder.com/300x200", description: "5-star luxury experience" },
    { id: 6, name: "Budget Stay", city: "Houston", rating: 3.5, price: 89, image: "https://via.placeholder.com/300x200", description: "Affordable comfortable rooms" },
    { id: 7, name: "Business Hotel", city: "New York", rating: 4.2, price: 249, image: "https://via.placeholder.com/300x200", description: "Perfect for business travelers" },
    { id: 8, name: "Beach House", city: "Miami", rating: 4.6, price: 349, image: "https://via.placeholder.com/300x200", description: "Beautiful beachfront property" },
  ];

  const [searchTerm, setSearchTerm] = useState("");
  const [filteredData, setFilteredData] = useState([]);
  const [searchCategory, setSearchCategory] = useState("name");
  const [showResults, setShowResults] = useState(false);

  // Handle search input change
  const handleSearch = (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    
    if (term.trim() === "") {
      setShowResults(false);
      setFilteredData([]);
    } else {
      setShowResults(true);
      filterResults(term);
    }
  };

  // Filter results based on search term and category
  const filterResults = (term) => {
    const filtered = dataset.filter((item) => {
      if (searchCategory === "name") {
        return item.name.toLowerCase().includes(term.toLowerCase());
      } else if (searchCategory === "city") {
        return item.city.toLowerCase().includes(term.toLowerCase());
      } else if (searchCategory === "all") {
        return (
          item.name.toLowerCase().includes(term.toLowerCase()) ||
          item.city.toLowerCase().includes(term.toLowerCase()) ||
          item.rating.toString().includes(term) ||
          item.price.toString().includes(term)
        );
      }
      return false;
    });
    
    setFilteredData(filtered);
  };

  // Handle search on button click
  const handleSearchClick = () => {
    if (searchTerm.trim() !== "") {
      setShowResults(true);
      filterResults(searchTerm);
    }
  };

  // Handle key press (Enter key)
  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearchClick();
    }
  };

  // Clear search
  const clearSearch = () => {
    setSearchTerm("");
    setShowResults(false);
    setFilteredData([]);
  };

  // Handle hotel selection - navigate to booking page
  const handleHotelSelect = (hotel) => {
    navigate(`/booking/${hotel.id}`, { state: { hotel } });
  };

  return (
    <div className="search-container">
      <div className="search-header">
        <h2>Hotel Search</h2>
        <button 
          onClick={() => navigate('/profile')} 
          className="profile-nav-btn"
        >
          View Profile
        </button>
      </div>
      
      {/* Search Category Selector */}
      <div className="search-controls">
        <select 
          value={searchCategory} 
          onChange={(e) => setSearchCategory(e.target.value)}
          className="category-select"
        >
          <option value="name">Search by Name</option>
          <option value="city">Search by City</option>
          <option value="all">Search All Fields</option>
        </select>
      </div>

      {/* Search Input with Icon */}
      <div className="search-box">
        <FaSearch className="search-icon" />
        <input
          type="text"
          placeholder={`Search hotels by ${searchCategory}...`}
          value={searchTerm}
          onChange={handleSearch}
          onKeyPress={handleKeyPress}
          className="search-input"
        />
        {searchTerm && (
          <button onClick={clearSearch} className="clear-btn">
            ✕
          </button>
        )}
        <button onClick={handleSearchClick} className="search-btn">
          Search
        </button>
      </div>

      {/* Results Section - Only shown when there's a search */}
      {showResults && (
        <div className="results-section">
          {/* Results Count */}
          <div className="results-count">
            Found {filteredData.length} {filteredData.length === 1 ? 'hotel' : 'hotels'} for "{searchTerm}"
          </div>

          {/* Results Display */}
          <div className="results-container">
            {filteredData.length > 0 ? (
              <ul className="hotel-list">
                {filteredData.map((hotel) => (
                  <li 
                    key={hotel.id} 
                    className="hotel-item"
                    onClick={() => handleHotelSelect(hotel)}
                  >
                    <div className="hotel-image">
                      <img src={hotel.image} alt={hotel.name} />
                    </div>
                    <div className="hotel-content">
                      <div className="hotel-info">
                        <strong>{hotel.name}</strong>
                        <span className="hotel-city">{hotel.city}</span>
                        <p className="hotel-description">{hotel.description}</p>
                      </div>
                      <div className="hotel-details">
                        <span className="hotel-rating">⭐ {hotel.rating}</span>
                        <span className="hotel-price">${hotel.price}/night</span>
                      </div>
                      <button className="select-hotel-btn">
                        Select Hotel
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="no-results">
                <p>No hotels found matching "{searchTerm}"</p>
                <button onClick={clearSearch} className="clear-search-btn">
                  Clear Search
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Search;