import React from 'react';
import { Heart, Github, Mail, Linkedin } from 'lucide-react';
import './AboutView.css';

function AboutView() {
  return (
    <div className="about-view">
      <div className="about-container">
        <div className="about-hero">
          <div className="app-logo-container">
            <svg className="app-logo-svg" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
              {/* Clock */}
              <circle cx="200" cy="280" r="120" fill="none" stroke="#9CA3AF" strokeWidth="24"/>
              <circle cx="200" cy="280" r="8" fill="#9CA3AF"/>
              <line x1="200" y1="280" x2="200" y2="200" stroke="#9CA3AF" strokeWidth="12" strokeLinecap="round"/>
              <line x1="200" y1="280" x2="260" y2="280" stroke="#9CA3AF" strokeWidth="12" strokeLinecap="round"/>
              
              {/* Calendar */}
              <rect x="340" y="180" width="200" height="200" rx="20" fill="#5EEAD4" />
              <rect x="340" y="180" width="200" height="50" rx="20" fill="#5EEAD4" />
              <rect x="350" y="160" width="30" height="40" rx="8" fill="#5EEAD4"/>
              <rect x="500" y="160" width="30" height="40" rx="8" fill="#5EEAD4"/>
              
              {/* Calendar Grid */}
              <rect x="360" y="250" width="35" height="35" rx="6" fill="#1E293B"/>
              <rect x="405" y="250" width="35" height="35" rx="6" fill="#1E293B"/>
              <rect x="450" y="250" width="35" height="35" rx="6" fill="#1E293B"/>
              <rect x="495" y="250" width="35" height="35" rx="6" fill="#1E293B"/>
              <rect x="360" y="295" width="35" height="35" rx="6" fill="#1E293B"/>
              <rect x="405" y="295" width="35" height="35" rx="6" fill="#1E293B"/>
              <rect x="450" y="295" width="35" height="35" rx="6" fill="#1E293B"/>
              <rect x="495" y="295" width="35" height="35" rx="6" fill="#1E293B"/>
              <rect x="360" y="340" width="35" height="35" rx="6" fill="#1E293B"/>
            </svg>
          </div>
          <h1 className="app-name">TimeKeeper</h1>
          <p className="app-version">Version 1.0.0</p>
          <p className="app-tagline">Professional Task & Project Management</p>
        </div>

        <div className="about-content">
          <div className="credit-section">
            <h2>Created By</h2>
            <div className="creator-card">
              <div className="creator-avatar">AV</div>
              <div className="creator-info">
                <h3 className="creator-name">Ashish Varshney</h3>
                <div className="creator-roles">
                  <span className="role-badge">💡 Idea</span>
                  <span className="role-badge">🎨 Design</span>
                  <span className="role-badge">💻 Developer</span>
                </div>
              </div>
            </div>
          </div>

          <div className="about-section">
            <h2>About TimeKeeper</h2>
            <p>
              TimeKeeper is a comprehensive task tracking and project management application 
              designed to help you stay organized and productive. With an intuitive calendar interface, 
              powerful task management features, and seamless project organization, TimeKeeper makes 
              it easy to manage your work and track your progress.
            </p>
          </div>

          <div className="features-grid">
            <div className="feature-item">
              <span className="feature-icon">📅</span>
              <h3>Calendar View</h3>
              <p>Interactive calendar with month and day views</p>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📋</span>
              <h3>Task Management</h3>
              <p>Create, edit, and track tasks with rich notes</p>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🎯</span>
              <h3>Pick for Today</h3>
              <p>Schedule pending tasks for daily focus</p>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📁</span>
              <h3>Projects</h3>
              <p>Organize tasks by projects with progress tracking</p>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📊</span>
              <h3>Standup Reports</h3>
              <p>Generate reports from your task history</p>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🔍</span>
              <h3>Search</h3>
              <p>Find tasks quickly across all projects</p>
            </div>
          </div>

          <div className="tech-section">
            <h2>Built With</h2>
            <div className="tech-stack">
              <span className="tech-badge">Electron</span>
              <span className="tech-badge">React</span>
              <span className="tech-badge">Vite</span>
              <span className="tech-badge">SQLite</span>
              <span className="tech-badge">Markdown</span>
            </div>
          </div>

          <div className="footer-section">
            <p className="made-with">
              Made with <Heart size={16} className="heart-icon" /> for productivity
            </p>
            <p className="copyright">
              © 2026 Ashish Varshney. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AboutView;
