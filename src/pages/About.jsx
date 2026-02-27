// import "bootstrap/dist/css/bootstrap.min.css";

import Navbar from "../components/Navbar/Navbar";

export default function About() {
  return (
    <div className="about-page">
      <div>
        <Navbar />
      </div>

      {/* Hero Section */}
      <section
        className="d-flex align-items-center justify-content-center text-center text-light"
        style={{
          backgroundImage: "url('/src/assets/image7.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          height: "60vh",
          position: "relative",
        }}
      >
        <div
          style={{
            background: "rgba(0,0,0,0.55)",
            position: "absolute",
            inset: 0,
          }}
        ></div>

        <h1 className="position-relative display-4 fw-bold">
          About DreamStay Hotels
        </h1>
      </section>

      {/* About Content */}
      <section className="container py-5">
        <div className="row align-items-center">

          {/* Text */}
          <div className="col-lg-6 mb-4">
            <h2 className="fw-semibold mb-3">Who We Are</h2>
            <p className="text-muted">
              We’re the quiet bridge between wanderers and the places that
              welcome them. DreamStay began as a small idea—helping travelers
              find rooms that felt less like bookings and more like gentle
              invitations.
            </p>
            <p className="text-muted">
              Our team works tirelessly to bring you hotels that suit every
              rhythm: luxury towers that hum with city lights, beachfront rooms
              where waves whisper at your window, and cozy stays tucked into
              peaceful corners of the world.
            </p>
            <button className="btn btn-primary px-4">
              Learn More
            </button>
          </div>

          {/* Image */}
          <div className="col-lg-6 text-center">
            <img
              src="/src/assets/bengaluru.jpg"
              alt="Hotel Lobby"
              className="img-fluid rounded shadow"
            />
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="bg-light py-5">
        <div className="container">
          <h2 className="fw-semibold text-center mb-5">Our Mission</h2>

          <div className="row text-center">

            <div className="col-md-4 mb-4">
              <div className="p-4 bg-white rounded shadow-sm h-100">
                <h4 className="fw-bold">Comfort</h4>
                <p className="text-muted">
                  Curating spaces where rest feels natural and unforced.
                </p>
              </div>
            </div>

            <div className="col-md-4 mb-4">
              <div className="p-4 bg-white rounded shadow-sm h-100">
                <h4 className="fw-bold">Trust</h4>
                <p className="text-muted">
                  Transparent pricing and real reviews—no unpleasant surprises.
                </p>
              </div>
            </div>

            <div className="col-md-4 mb-4">
              <div className="p-4 bg-white rounded shadow-sm h-100">
                <h4 className="fw-bold">Experience</h4>
                <p className="text-muted">
                  Helping you discover stays that leave stories behind.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Footer */}
      {/* <footer className="bg-dark text-light text-center py-3 mt-4">
        <p className="mb-0">© 2025 DreamStay Hotels • All rights reserved</p>
      </footer> */}

    </div>
  );
}
