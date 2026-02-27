import { useState, useEffect } from 'react';
import roomImage from '/src/assets/image2.jpg';
import { NavLink } from "react-router-dom";
import Search from '../components/Searchbar/Search';
import Navbar from '../components/Navbar/Navbar';
import axios from 'axios';
import './Home.css';

const Home = () => {
  const [hotels, setHotels] = useState([]);
  const [featuredHotels, setFeaturedHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cities, setCities] = useState([]);

  useEffect(() => {
    const fetchHotels = async () => {
      try {
        setLoading(true);
        const response = await axios.get('http://localhost:3000/hotels');
        const hotelsData = response.data;
        setHotels(hotelsData);
        
        const featured = hotelsData.filter(hotel => hotel.rating >= 4.5).slice(0, 3);
        setFeaturedHotels(featured.length > 0 ? featured : hotelsData.slice(0, 3));
        
        const uniqueCities = [...new Set(hotelsData.map(hotel => hotel.city))];
        setCities(uniqueCities);
        
      } catch (error) {
        console.error("Error fetching hotels:", error);
        setHotels([]);
      } finally {
        setLoading(false);
      }
    };

    fetchHotels();
  }, []);

  const StarRating = ({ rating }) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    const stars = [];
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<i key={`full-${i}`} className="fas fa-star"></i>);
    }
    if (hasHalfStar) {
      stars.push(<i key="half" className="fas fa-star-half-alt"></i>);
    }
    
    return <div className="star-rating">{stars}</div>;
  };

  return (
    <>
      {/* <Navbar /> */}
      
      <div className="search-wrapper">
        <Search />
      </div>

      {/* HERO SECTION */}
      <section className="hero-section" style={{
        backgroundImage: `linear-gradient(135deg, rgba(0,20,40,0.85) 0%, rgba(0,50,80,0.75) 100%), url('${roomImage}')`,
      }}>
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">
              Find Your <span className="text-gradient">Perfect Stay</span>
            </h1>
            <p className="hero-subtitle">
              {loading ? (
                <span className="loading-text">Loading amazing hotels...</span>
              ) : (
                <>Discover <span className="highlight">{hotels.length}+ hotels</span> across <span className="highlight">{cities.length} cities</span></>
              )}
            </p>
            <NavLink to="/searchpage" className="hero-btn">
              Book Now
              <i className="fas fa-arrow-right"></i>
            </NavLink>
          </div>
        </div>
        <div className="hero-wave">
          <svg viewBox="0 0 1440 320">
            <path fill="#f8fafc" fillOpacity="1" d="M0,96L48,112C96,128,192,160,288,160C384,160,480,128,576,122.7C672,117,768,139,864,154.7C960,171,1056,181,1152,170.7C1248,160,1344,128,1392,112L1440,96L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
          </svg>
        </div>
      </section>

      {/* CITY SELECTION SECTION */}
      <section className="cities-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              Popular <span className="text-gradient">Destinations</span>
            </h2>
            <p className="section-subtitle">Select a city to start your journey</p>
          </div>

          <div className="cities-grid">
            {cities.length > 0 ? cities.slice(0, 6).map((city, index) => (
              <NavLink 
                key={index}
                to={`/searchpage?city=${encodeURIComponent(city)}`}
                className="city-card-link"
              >
                <div className="city-card">
                  <div className="city-icon">
                    {index === 0 && '🗽'}
                    {index === 1 && '🏖️'}
                    {index === 2 && '🏔️'}
                    {index === 3 && '🏙️'}
                    {index === 4 && '🌆'}
                    {index === 5 && '🏝️'}
                  </div>
                  <h3 className="city-name">{city}</h3>
                  <span className="hotel-count">
                    {hotels.filter(h => h.city === city).length} hotels
                  </span>
                  <div className="city-overlay"></div>
                </div>
              </NavLink>
            )) : (
              <div className="loading-cities">
                <div className="spinner"></div>
                <p>Loading amazing destinations...</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FEATURED ROOMS SECTION */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              Featured <span className="text-gradient">Rooms</span>
            </h2>
            <p className="section-subtitle">Discover our most popular accommodations</p>
          </div>

          <div className="featured-grid">
            {loading ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Loading featured hotels...</p>
              </div>
            ) : featuredHotels.length > 0 ? (
              featuredHotels.map((hotel, index) => (
                <div key={hotel.id} className="room-card">
                  <div className="room-image">
                    <img
                      src={hotel.image || "https://images.unsplash.com/photo-1566073771259-6a8506099945"}
                      alt={hotel.name}
                    />
                    {index === 0 && (
                      <span className="popular-badge">
                        <i className="fas fa-crown"></i> Popular Choice
                      </span>
                    )}
                  </div>
                  <div className="room-content">
                    <div className="room-header">
                      <h3 className="room-title">{hotel.name}</h3>
                      <StarRating rating={hotel.rating} />
                    </div>
                    <p className="room-location">
                      <i className="fas fa-map-marker-alt"></i> {hotel.city}
                    </p>
                    <p className="room-description">
                      {hotel.description?.substring(0, 80)}...
                    </p>
                    <div className="room-footer">
                      <div className="room-price">
                        <span className="price">${hotel.price}</span>
                        <span className="night">/ night</span>
                      </div>
                      <NavLink to={`/booking/${hotel.id}`} state={{ hotel }}>
                        <button className="book-now-btn">
                          Book Now
                          <i className="fas fa-arrow-right"></i>
                        </button>
                      </NavLink>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <>
                {[1, 2, 3].map((item) => (
                  <div key={item} className="room-card">
                    <div className="room-image">
                      <img
                        src={item === 1 ? "https://images.unsplash.com/photo-1505691938895-1758d7feb511" : 
                             item === 2 ? "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b" : 
                             roomImage}
                        alt={`Room ${item}`}
                      />
                      {item === 1 && (
                        <span className="popular-badge">
                          <i className="fas fa-crown"></i> Popular Choice
                        </span>
                      )}
                    </div>
                    <div className="room-content">
                      <div className="room-header">
                        <h3 className="room-title">
                          {item === 1 ? "Deluxe Room" : item === 2 ? "Suite Room" : "Premium Suite"}
                        </h3>
                        <div className="star-rating">
                          {[...Array(5)].map((_, i) => (
                            <i key={i} className={`fas fa-star${i === 4 ? '-half-alt' : ''}`}></i>
                          ))}
                        </div>
                      </div>
                      <p className="room-location">
                        <i className="fas fa-map-marker-alt"></i> {item === 1 ? "New York" : item === 2 ? "Miami" : "Los Angeles"}
                      </p>
                      <p className="room-description">
                        {item === 1 ? "A cozy corner with premium bedding and stunning city views." :
                         item === 2 ? "Spacious suite with private balcony and panoramic views." :
                         "Luxury at its finest with king-size bed and exclusive butler service."}
                      </p>
                      <div className="room-footer">
                        <div className="room-price">
                          <span className="price">${item === 1 ? "120" : item === 2 ? "220" : "350"}</span>
                          <span className="night">/ night</span>
                        </div>
                        <NavLink to="/searchpage">
                          <button className="book-now-btn">
                            Book Now
                            <i className="fas fa-arrow-right"></i>
                          </button>
                        </NavLink>
                      </div>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </section>

      {/* AMENITIES SECTION */}
      <section className="amenities-section">
        <div className="container">
          <div className="section-header light">
            <h2 className="section-title">
              Premium <span className="text-gradient-light">Amenities</span>
            </h2>
            <p className="section-subtitle">Everything you need for a perfect stay</p>
          </div>

          <div className="amenities-grid">
            <div className="amenity-card">
              <div className="amenity-icon">🏊</div>
              <h4>Swimming Pool</h4>
              <p>Outdoor & Indoor</p>
            </div>
            <div className="amenity-card">
              <div className="amenity-icon">🍽</div>
              <h4>Restaurant</h4>
              <p>Fine Dining</p>
            </div>
            <div className="amenity-card">
              <div className="amenity-icon">💪</div>
              <h4>Gym</h4>
              <p>24/7 Access</p>
            </div>
            <div className="amenity-card">
              <div className="amenity-icon">📶</div>
              <h4>Free Wi-Fi</h4>
              <p>High Speed</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title">
              Ready for an <span className="text-gradient">unforgettable</span> experience?
            </h2>
            <NavLink to="/searchpage" className="cta-btn">
              Book Your Stay Now
              <i className="fas fa-arrow-right"></i>
            </NavLink>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="home-footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-section">
              <h3>About Us</h3>
              <p>We provide the best hotel booking experience with premium accommodations worldwide.</p>
            </div>
            <div className="footer-section">
              <h3>Quick Links</h3>
              <ul>
                <li><NavLink to="/">Home</NavLink></li>
                <li><NavLink to="/about">About</NavLink></li>
                <li><NavLink to="/searchpage">Search</NavLink></li>
              </ul>
            </div>
            <div className="footer-section">
              <h3>Contact</h3>
              <p>Email: info@booking.com</p>
              <p>Phone: +1 234 567 890</p>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2026 Booking.com. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Home;