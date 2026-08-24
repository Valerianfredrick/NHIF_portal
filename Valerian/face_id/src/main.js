/**
 * Main Entry Point - NHIF Face ID Biometric Portal Application
 */

import { BiometricFaceEngine } from './biometrics/face_engine.js';
import { StorageService } from './services/storage_service.js';
import { RegisterView } from './components/RegisterView.js';
import { LoginView } from './components/LoginView.js';
import { DashboardView } from './components/DashboardView.js';

class NHIFApp {
  constructor() {
    this.faceEngine = new BiometricFaceEngine(0.75); // 75% Cosine Similarity Threshold
    this.storageService = new StorageService();
    this.currentViewInstance = null;
    this.activeTab = 'login'; // 'login' | 'register' | 'dashboard'
  }

  init() {
    const appEl = document.getElementById('app');
    appEl.innerHTML = `
      <header class="app-navbar">
        <div class="brand-container">
          <div class="brand-logo-icon">NHIF</div>
          <div>
            <div class="brand-text-title">NHIF SHA Biometric Portal</div>
            <div class="brand-text-sub">Passwordless Face ID Auth</div>
          </div>
        </div>
        <div class="nav-actions">
          <button class="btn-nav-tab active" id="tab-login">Login with Face ID</button>
          <button class="btn-nav-tab" id="tab-register">Register Member</button>
          <button class="btn-nav-tab" id="tab-dashboard" style="display: none;">Member Portal</button>
        </div>
      </header>

      <main class="main-container" id="main-content"></main>
    `;

    this.bindEvents();

    // Check active session
    const activeUser = this.storageService.getActiveSession();
    if (activeUser) {
      this.switchView('dashboard', activeUser);
    } else {
      this.switchView('login');
    }
  }

  bindEvents() {
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const tabDashboard = document.getElementById('tab-dashboard');

    tabLogin.addEventListener('click', () => this.switchView('login'));
    tabRegister.addEventListener('click', () => this.switchView('register'));
    tabDashboard.addEventListener('click', () => {
      const active = this.storageService.getActiveSession();
      if (active) this.switchView('dashboard', active);
    });
  }

  switchView(viewName, userData = null) {
    const mainContent = document.getElementById('main-content');
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const tabDashboard = document.getElementById('tab-dashboard');

    // Destroy existing view
    if (this.currentViewInstance && typeof this.currentViewInstance.destroy === 'function') {
      this.currentViewInstance.destroy();
    }

    mainContent.innerHTML = '';
    this.activeTab = viewName;

    // Update navbar tabs
    tabLogin.classList.toggle('active', viewName === 'login');
    tabRegister.classList.toggle('active', viewName === 'register');
    
    const session = this.storageService.getActiveSession();
    if (session) {
      tabDashboard.style.display = 'inline-block';
      tabDashboard.classList.toggle('active', viewName === 'dashboard');
    } else {
      tabDashboard.style.display = 'none';
    }

    if (viewName === 'login') {
      this.currentViewInstance = new LoginView({
        faceEngine: this.faceEngine,
        storageService: this.storageService,
        onLoginSuccess: (user) => {
          this.showToast(`Welcome back, ${user.fullName}! Biometric authentication verified.`, 'success');
          this.switchView('dashboard', user);
        },
        onSwitchToRegister: () => this.switchView('register')
      });
      mainContent.appendChild(this.currentViewInstance.render());
    } else if (viewName === 'register') {
      this.currentViewInstance = new RegisterView({
        faceEngine: this.faceEngine,
        storageService: this.storageService,
        onRegisterSuccess: (newUser) => {
          this.storageService.setActiveSession(newUser);
          this.showToast(`Account created for ${newUser.fullName}. Face ID registered!`, 'success');
          this.switchView('dashboard', newUser);
        },
        onSwitchToLogin: () => this.switchView('login')
      });
      mainContent.appendChild(this.currentViewInstance.render());
    } else if (viewName === 'dashboard') {
      const user = userData || this.storageService.getActiveSession();
      if (!user) {
        this.switchView('login');
        return;
      }
      this.currentViewInstance = new DashboardView({
        user,
        faceEngine: this.faceEngine,
        storageService: this.storageService,
        onLogout: () => {
          this.showToast('You have signed out of your NHIF session.', 'info');
          this.switchView('login');
        }
      });
      mainContent.appendChild(this.currentViewInstance.render());
    }
  }

  showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
      </svg>
      <span>${message}</span>
    `;

    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    container.appendChild(toast);
    setTimeout(() => {
      if (toast.parentElement) {
        toast.parentElement.removeChild(toast);
      }
    }, 4000);
  }
}

// Bootstrap app on DOMReady
document.addEventListener('DOMContentLoaded', () => {
  const app = new NHIFApp();
  app.init();
});
