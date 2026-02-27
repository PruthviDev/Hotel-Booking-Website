import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home'
import About from './pages/About';
import Bookingfrom from './pages/BookingPages/Bookingfrom';
import Registerpage from './pages/Registerpage';
import Login from './pages/Login';
import ProfilePage from './pages/Profile/ProfilePage';
import HotelSearch from './components/Searchbar/HotelSearch';
import { useState, useEffect } from 'react';
import UpdateProfile from './pages/Profile/UpdateProfile';
import Navbar from './components/Navbar/Navbar';

// Protected Route component
const ProtectedRoute = ({ children }) => {
  // Check for userId instead of token since that's what you're using
  const isAuthenticated = localStorage.getItem('userId') || sessionStorage.getItem('userId');
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

// Routes configuration
const routes = [
  // Public routes
  { path: '/', element: <Registerpage />, protected: false },
  { path: '/login', element: <Login />, protected: false },
  
  // Protected routes
  { path: '/home', element: <Home />, protected: true },
  { path: '/about', element: <About />, protected: true },
  { path: '/profile', element: <ProfilePage />, protected: true },
  { path: '/booking/:hotelId', element: <Bookingfrom />, protected: true },
  { path: '/searchpage', element: <HotelSearch />, protected: true },
  { path: '/updateprofile', element: <UpdateProfile />, protected: true },
];

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check for userId instead of token
    const userId = localStorage.getItem('userId') || sessionStorage.getItem('userId');
    setIsAuthenticated(!!userId);
    
    // Listen for storage changes
    const handleStorageChange = () => {
      const newUserId = localStorage.getItem('userId') || sessionStorage.getItem('userId');
      setIsAuthenticated(!!newUserId);
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return (
    <Router>
      <Navbar />
      <Routes>
        {routes.map((route, index) => (
          <Route
            key={index}
            path={route.path}
            element={
              route.protected ? (
                <ProtectedRoute>
                  {route.element}
                </ProtectedRoute>
              ) : (
                route.element
              )
            }
          />
        ))}
        
        {/* 404 redirect */}
        <Route path='*' element={<Navigate to="/" replace />} />
      </Routes>
      {/* <Footer /> */}
    </Router>
  )
}

export default App;