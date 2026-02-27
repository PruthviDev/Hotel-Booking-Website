import axios from "axios";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [errors, setErrors] = useState({
    username: "",
    password: "",
    general: ""
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validateForm = () => {
    let isValid = true;
    const newErrors = {
      username: "",
      password: "",
      general: ""
    };

    if (!formData.username.trim()) {
      newErrors.username = "Username is required";
      isValid = false;
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
      isValid = false;
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Reset errors
    setErrors({ username: "", password: "", general: "" });
    
    // Validate form
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const API = 'http://localhost:3000/users';
      
      // Get all users
      const response = await axios.get(API);
      const users = response.data;
      
      // Handle both single user object and array of users
      const userArray = Array.isArray(users) ? users : [users];
      
      // Find user with matching username
      const user = userArray.find(u => u.username === formData.username);
      
      if (!user) {
        setErrors({ ...errors, general: "Username not found" });
        setIsLoading(false);
        return;
      }

      // Check password
      if (user.password === formData.password) {
        // Store ALL user data in localStorage for the app to use
        localStorage.setItem('userId', user.id);
        localStorage.setItem('userName', user.fullname || user.username);
        localStorage.setItem('userEmail', user.email);
        localStorage.setItem('username', user.username);
        localStorage.setItem('token', 'dummy-jwt-token-' + Date.now());
        
        // Also store full user object if needed
        localStorage.setItem('user', JSON.stringify({
          id: user.id,
          fullname: user.fullname,
          username: user.username,
          email: user.email,
          phone: user.phone,
          city: user.city,
          country: user.country
        }));
        
        // Show success message
        alert("Login Successful! 🎉");
        
        // Redirect to home page
        navigate('/home');
      } else {
        setErrors({ ...errors, general: "Incorrect password" });
      }
      
    } catch (error) {
      console.error("Login error:", error);
      setErrors({ 
        ...errors, 
        general: "Login failed. Please try again later." 
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.form}>
        <h2 style={styles.title}>Login to Your Account</h2>
        
        {errors.general && (
          <div style={styles.errorMessage}>
            {errors.general}
          </div>
        )}

        <div style={styles.inputGroup}>
          <input
            type="text"
            name="username"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange}
            style={{
              ...styles.input,
              borderColor: errors.username ? "#ff4444" : "#ccc"
            }}
            disabled={isLoading}
          />
          {errors.username && (
            <span style={styles.fieldError}>{errors.username}</span>
          )}
        </div>

        <div style={styles.inputGroup}>
          <div style={styles.passwordContainer}>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              style={{
                ...styles.input,
                borderColor: errors.password ? "#ff4444" : "#ccc",
                marginBottom: 0
              }}
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={styles.passwordToggle}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {errors.password && (
            <span style={styles.fieldError}>{errors.password}</span>
          )}
        </div>

        <button 
          type="submit" 
          style={{
            ...styles.button,
            opacity: isLoading ? 0.7 : 1,
            cursor: isLoading ? "not-allowed" : "pointer"
          }}
          disabled={isLoading}
        >
          {isLoading ? "Logging in..." : "Login"}
        </button>

        <div style={styles.links}>
          <span style={styles.linkText}>Don't have an account? </span>
          <button 
            type="button"
            onClick={() => navigate('/')}
            style={styles.linkButton}
          >
            Register here
          </button>
        </div>
      </form>
    </div>
  );
};

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  },
  form: {
    padding: "40px",
    borderRadius: "15px",
    background: "white",
    boxShadow: "0px 8px 20px rgba(0, 0, 0, 0.2)",
    width: "350px",
    display: "flex",
    flexDirection: "column",
  },
  title: {
    marginBottom: "30px",
    textAlign: "center",
    fontSize: "24px",
    fontWeight: "600",
    color: "#333",
  },
  inputGroup: {
    marginBottom: "20px",
  },
  input: {
    width: "100%",
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid #ccc",
    outline: "none",
    fontSize: "14px",
    transition: "border-color 0.3s",
    boxSizing: "border-box",
  },
  passwordContainer: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  passwordToggle: {
    position: "absolute",
    right: "12px",
    background: "none",
    border: "none",
    color: "#4c6ef5",
    cursor: "pointer",
    fontSize: "14px",
    padding: "0",
  },
  button: {
    padding: "12px",
    background: "#4c6ef5",
    color: "white",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "16px",
    transition: "background 0.3s",
    marginTop: "10px",
  },
  errorMessage: {
    backgroundColor: "#fff3f3",
    color: "#ff4444",
    padding: "10px",
    borderRadius: "8px",
    marginBottom: "20px",
    textAlign: "center",
    border: "1px solid #ffcccc",
  },
  fieldError: {
    color: "#ff4444",
    fontSize: "12px",
    marginTop: "5px",
    display: "block",
  },
  links: {
    marginTop: "20px",
    textAlign: "center",
    fontSize: "14px",
  },
  linkText: {
    color: "#666",
  },
  linkButton: {
    background: "none",
    border: "none",
    color: "#4c6ef5",
    cursor: "pointer",
    textDecoration: "underline",
    fontSize: "14px",
    padding: "0",
  },
};

export default Login;