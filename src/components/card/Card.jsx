const Card = ({ hotel, showRating = false, showWishlist = false, showDiscount = false }) => {
  return (
    <div className="card m-3 shadow-sm" style={{ width: "18rem", height: "26rem" }} tabIndex="0">
      
      {/* Optional Rating Badge */}
      {showRating && hotel.rating && (
        <div className="rating-badge">
          {hotel.rating}
        </div>
      )}

      {/* Optional Wishlist Button */}
      {showWishlist && (
        <button className="wishlist-btn" onClick={(e) => e.stopPropagation()}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </button>
      )}

      {/* Optional Discount Badge */}
      {showDiscount && hotel.discount && (
        <div className="discount-badge">
          -{hotel.discount}% OFF
        </div>
      )}

      {/* Quick View Overlay */}
      <div className="quick-view">Quick View</div>

      {/* Available Rooms (if applicable) */}
      {hotel.availableRooms && hotel.availableRooms < 5 && (
        <div className="rooms-available">
          Only {hotel.availableRooms} rooms left!
        </div>
      )}
      
      <img 
        src={hotel.image} 
        className="card-img-top" 
        style={{ height: "55%", objectFit: "cover" }}
        alt={hotel.hotelName} 
      />

      <div className="card-body">
        <h5 className="card-title">{hotel.hotelName}</h5>

        <p className="card-text text-muted" style={{ fontSize: "0.9rem" }}>
          {hotel.city} • {hotel.location}
        </p>

        <p className="fw-bold">
          ₹{hotel.pricePerNight}
        </p>

        <a href="#" className="btn btn-primary w-100">
          Book Now
        </a>
      </div>
    </div>
  );
};

export default Card;