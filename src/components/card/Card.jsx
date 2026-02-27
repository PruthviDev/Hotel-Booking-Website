const Card = ({ hotel }) => {
  return (
    <div className="card m-3 shadow-sm" style={{ width: "18rem", height: "26rem" }}>
      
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
          ₹{hotel.pricePerNight} / night
        </p>

        <a href="#" className="btn btn-primary w-100">
          Book Now
        </a>
      </div>
    </div>
  );
};

export default Card;
