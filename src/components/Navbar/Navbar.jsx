import { Link, useLocation } from 'react-router-dom';
import './Navbar.css';

function Navbar() {
  const location = useLocation();

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-gradient fixed-top shadow-lg">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center" to="/">
          <span className="brand-icon">🏨</span>
          <span className="brand-text">
            <span className="text-warning">Book</span>ing<span className="text-warning">.com</span>
          </span>
        </Link>
        
        <button 
          className="navbar-toggler border-0" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarNav" 
          aria-controls="navbarNav" 
          aria-expanded="false" 
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-center">
            <li className="nav-item mx-1">
              <Link 
                className={`nav-link px-3 py-2 rounded-pill ${location.pathname === '/home' ? 'active-nav' : ''}`} 
                to="/home"
              >
                <i className="fas fa-home me-1"></i> Home
              </Link>
            </li>
            <li className="nav-item mx-1">
              <Link 
                className={`nav-link px-3 py-2 rounded-pill ${location.pathname === '/about' ? 'active-nav' : ''}`} 
                to="/about"
              >
                <i className="fas fa-info-circle me-1"></i> About
              </Link>
            </li>
            <li className="nav-item mx-1">
              <Link 
                className={`nav-link px-3 py-2 rounded-pill ${location.pathname === '/searchpage' ? 'active-nav' : ''}`} 
                to="/searchpage"
              >
                <i className="fas fa-search me-1"></i> Search
              </Link>
            </li>
            <li className="nav-item mx-1">
              <Link 
                className={`nav-link px-3 py-2 rounded-pill profile-link ${location.pathname === '/profile' ? 'active-nav' : ''}`} 
                to="/profile"
              >
                <span className="profile-icon-wrapper">
                  <i className="fas fa-user-circle me-1"></i>
                </span>
                Profile
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;