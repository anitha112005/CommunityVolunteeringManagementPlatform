import React from 'react';
import { Link } from 'react-router-dom';
import Carousel from '../components/Carousel';
import volunteerTeamImg from '../assets/landingp.png';

export default function Landing() {
  return (
    <div className="landing-root">
      <nav className="landing-nav">
        <div className="landing-container">
          <div className="nav-content">
            <div className="nav-brand">
              <div className="logo-circle">V</div>
              <span className="nav-title">VolunteerHub</span>
            </div>
            <div className="nav-links">
              <a href="#events" className="nav-link">Browse Events</a>
              <a href="#about" className="nav-link">About</a>
              <a href="#contact" className="nav-link">Contact</a>
            </div>
            <div className="nav-actions">
              <Link to="/login" className="nav-login-btn">Login</Link>
              <Link to="/signup" className="nav-signup-btn">Get Started</Link>
            </div>
          </div>
        </div>
      </nav>

      <section id="home" className="hero-section">
        <div className="landing-container">
          <div className="hero-wrapper">
            <div className="hero-content">
              <h1 className="hero-main-title">
                Make an Impact in Your Community
              </h1>
              <p className="hero-subtitle">
                Connect with meaningful volunteer opportunities, track your impact, and join a community of changemakers.
              </p>
              <div className="hero-buttons">
                <Link to="/signup" className="hero-btn-primary">Get Started</Link>
                <Link to="/login" className="hero-btn-secondary">Browse Events</Link>
              </div>
            </div>
            
            <div className="hero-image">
              <img 
                src={volunteerTeamImg} 
                alt="Vignan University volunteers at Green Initiative event" 
                className="volunteer-team-img"
              />
            </div>
          </div>
          
          <div className="hero-stats">
            <div className="stat-box">
              <div className="stat-number">10,000+</div>
              <div className="stat-text">Active Volunteers</div>
            </div>
            <div className="stat-box">
              <div className="stat-number">500+</div>
              <div className="stat-text">Events Monthly</div>
            </div>
            <div className="stat-box">
              <div className="stat-number">50,000+</div>
              <div className="stat-text">Hours Contributed</div>
            </div>
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="landing-container">
          <h2 className="section-title">Everything You Need to Volunteer</h2>
          <p className="section-subtitle">Our platform makes it simple to find opportunities, track your impact, and connect with your community.</p>
          
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon"></div>
              <h3 className="feature-title">Discover Events</h3>
              <p className="feature-desc">Browse and filter volunteer opportunities by location, category, and your interests.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"></div>
              <h3 className="feature-title">Easy Registration</h3>
              <p className="feature-desc">One-click registration with instant confirmations and calendar integration.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"></div>
              <h3 className="feature-title">Smart Check-in</h3>
              <p className="feature-desc">QR code-based attendance tracking for seamless event participation.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"></div>
              <h3 className="feature-title">Track Your Impact</h3>
              <p className="feature-desc">Monitor your volunteer hours and see the real difference you're making.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"></div>
              <h3 className="feature-title">Earn Recognition</h3>
              <p className="feature-desc">Get verified certificates and badges for your community service.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"></div>
              <h3 className="feature-title">Stay Updated</h3>
              <p className="feature-desc">Receive timely reminders and updates about your registered events.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="carousel-section">
        <div className="landing-container">
          <Carousel />
        </div>
      </section>

      <section className="roles-section">
        <div className="landing-container">
          <h2 className="section-title">Built for Every Role</h2>
          <p className="section-subtitle">Whether you're volunteering, organizing events, or managing an entire NGO, we've got you covered.</p>
          
          <div className="roles-grid">
            <div className="role-card role-volunteer">
              <div className="role-header">
                <div className="role-icon"></div>
                <h3 className="role-name">Volunteers</h3>
              </div>
              <p className="role-description">Discover events, track hours, earn certificates, and make a difference in your community.</p>
              <ul className="role-features">
                <li>Event discovery & registration</li>
                <li>Personal impact tracking</li>
                <li>Verified certificates</li>
                <li>Badges & recognition</li>
              </ul>
              <Link to="/signup" className="role-button role-btn-volunteer">Start Volunteering</Link>
            </div>
            <div className="role-card role-organizer">
              <div className="role-header">
                <div className="role-icon"></div>
                <h3 className="role-name">Organizers</h3>
              </div>
              <p className="role-description">Create events, manage volunteers, track attendance, and measure your organization's impact.</p>
              <ul className="role-features">
                <li>Event management</li>
                <li>Volunteer approval</li>
                <li>QR attendance</li>
                <li>Impact reporting</li>
              </ul>
              <Link to="/signup" className="role-button role-btn-organizer">Become an Organizer</Link>
            </div>
            <div className="role-card role-ngo">
              <div className="role-header">
                <div className="role-icon"></div>
                <h3 className="role-name">NGO Admins</h3>
              </div>
              <p className="role-description">Oversee multiple organizers, verify accounts, and generate comprehensive analytics.</p>
              <ul className="role-features">
                <li>Multi-event oversight</li>
                <li>Organizer verification</li>
                <li>Impact analytics</li>
                <li>Certificate approval</li>
              </ul>
              <Link to="/signup" className="role-button role-btn-ngo">NGO Dashboard</Link>
            </div>
            <div className="role-card role-admin">
              <div className="role-header">
                <div className="role-icon"></div>
                <h3 className="role-name">System Admins</h3>
              </div>
              <p className="role-description">Platform management, user verification, system health monitoring, and global analytics.</p>
              <ul className="role-features">
                <li>User management</li>
                <li>Platform oversight</li>
                <li>System monitoring</li>
                <li>Global analytics</li>
              </ul>
              <Link to="/login" className="role-button role-btn-admin">Admin Panel</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="landing-container">
          <div className="cta-content">
            <h2 className="cta-title">Ready to Make a Difference?</h2>
            <p className="cta-subtitle">Join thousands of volunteers creating positive change in communities worldwide. Your journey starts here.</p>
            <div className="cta-buttons">
              <Link to="/signup" className="cta-btn-primary">Create Your Account</Link>
              <a href="#contact" className="cta-btn-secondary">Contact Us</a>
            </div>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-container">
          <div className="footer-grid">
            <div className="footer-col">
              <div className="footer-brand">
                <div className="logo-circle">V</div>
                <span className="footer-title">VolunteerHub</span>
              </div>
              <p className="footer-desc">Connecting volunteers with opportunities to make a real difference in their communities.</p>
            </div>
            <div className="footer-col">
              <h4 className="footer-heading">Quick Links</h4>
              <ul className="footer-links">
                <li><a href="#events">Browse Events</a></li>
                <li><a href="#about">About Us</a></li>
                <li><a href="#contact">Contact</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4 className="footer-heading">For Organizations</h4>
              <ul className="footer-links">
                <li><Link to="/signup">Become an Organizer</Link></li>
                <li><Link to="/signup">NGO Registration</Link></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4 className="footer-heading">Contact Us</h4>
              <ul className="footer-contact">
                <li> info@volunteerhub.org</li>
                <li> +1 (555) 123-4567</li>
                <li> 123 Community St, City</li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
