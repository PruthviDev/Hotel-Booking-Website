import React from 'react'
import { NavLink } from 'react-router-dom'

const Footer = () => {
  return (
    <footer class="bg-dark text-light pt-5 pb-4">
  <div class="container">
    <div class="row gy-4">
      
      
      <div class="col-12 col-md-6 col-lg-3">
        <h4 class="fw-bold mb-3">Pruthvi_dev</h4>
        <p class="small opacity-75">
          Crafting digital experiences that feel smooth and thoughtful.
        </p>
      </div>

      <div class="col-6 col-md-6 col-lg-3">
        <h5 class="fw-semibold mb-3">Quick Links</h5>
        <ul class="list-unstyled small">
          <li class="mb-2"><NavLink to="/" class="text-light text-decoration-none">Home</NavLink></li>
          <li class="mb-2"><NavLink to="/about" class="text-light text-decoration-none">About</NavLink></li>
          <li class="mb-2"><NavLink to="/services" class="text-light text-decoration-none">Services</NavLink></li>
          <li class="mb-2"><NavLink to="/contact" class="text-light text-decoration-none">Contact</NavLink></li>
        </ul>
      </div>

      
      <div class="col-6 col-md-6 col-lg-3">
        <h5 class="fw-semibold mb-3">Services</h5>
        <ul class="list-unstyled small">
          <li class="mb-2"><a to="#" class="text-light text-decoration-none">Web Design</a></li>
          <li class="mb-2"><a to="#" class="text-light text-decoration-none">Development</a></li>
          <li class="mb-2"><a to="#" class="text-light text-decoration-none">Hosting</a></li>
          <li class="mb-2"><a to="#" class="text-light text-decoration-none">Support</a></li>
        </ul>
      </div>

    
      {/* <div class="col-12 col-md-6 col-lg-3">
        <h5 class="fw-semibold mb-3">Subscribe</h5>
        <p class="small opacity-75">Updates without the clutter.</p>
        <form class="d-flex flex-column flex-sm-row gap-2">
          <input type="email" class="form-control" placeholder="Enter email" />
          <button class="btn btn-primary">Join</button>
        </form>
      </div> */}

      <div className="col-md-4">
              <h5 className="fw-semibold mb-3">Contact</h5>
              <p className="small">📍 Mumbai, India</p>
              <p className="small">📞 +91 98765 43210</p>
              <p className="small">✉️ contact@hotelbliss.com</p>
            </div>

    </div>

    <div class="border-top border-secondary mt-4 pt-3 text-center small opacity-75">
      © 2025 YourBrand. All rights reserved.
    </div>
  </div>
</footer>

  )
}

export default Footer