/**
 * LoginView Component - Passwordless NHIF Login using Live Face ID Biometrics
 */

import { FaceScanner } from './FaceScanner.js';

export class LoginView {
  /**
   * @param {Object} options
   * @param {BiometricFaceEngine} options.faceEngine
   * @param {StorageService} options.storageService
   * @param {Function} options.onLoginSuccess
   * @param {Function} options.onSwitchToRegister
   */
  constructor({ faceEngine, storageService, onLoginSuccess, onSwitchToRegister }) {
    this.faceEngine = faceEngine;
    this.storageService = storageService;
    this.onLoginSuccess = onLoginSuccess;
    this.onSwitchToRegister = onSwitchToRegister;
    this.scannerInstance = null;
    this.element = null;
  }

  render() {
    const container = document.createElement('div');
    container.className = 'glass-panel';

    container.innerHTML = `
      <div class="auth-split-grid">
        <!-- Left Column: Member Login Form -->
        <div>
          <div class="auth-header-badge" style="background: rgba(6, 182, 212, 0.1); color: var(--secondary); border-color: rgba(6, 182, 212, 0.4);">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
              <polyline points="10 17 15 12 10 7"></polyline>
              <line x1="15" y1="12" x2="3" y2="12"></line>
            </svg>
            Biometric Login Portal
          </div>
          <h2 class="auth-title">Passwordless Member Sign In</h2>
          <p class="auth-desc">
            Enter your registered email address and position your face in the camera stream to authenticate via <strong>Face ID</strong>.
          </p>

          <form id="login-form">
            <div class="form-group">
              <label class="form-label" for="login-email">Member Email</label>
              <input type="email" id="login-email" class="form-input" placeholder="grace.wambui@health.go.ke" value="grace.wambui@health.go.ke" required />
            </div>

            <!-- Password field replaced by Face ID -->
            <div class="passwordless-notice" id="biometric-feedback-box">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
                <line x1="9" y1="9" x2="9.01" y2="9"/>
                <line x1="15" y1="9" x2="15.01" y2="9"/>
              </svg>
              <div>
                <strong id="feedback-title">Password Field Replaced with Face ID</strong>
                <div style="font-size: 0.8rem; opacity: 0.85;" id="feedback-desc">
                  Click 'Verify & Capture Face ID' or select a preset to perform live cosine biometric matching.
                </div>
              </div>
            </div>

            <div style="margin-top: 1.5rem;">
              <button type="button" class="btn-primary" id="btn-trigger-login">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                Authenticate with Face ID
              </button>
            </div>

            <div style="margin-top: 1.25rem; text-align: center; font-size: 0.9rem; color: var(--text-muted);">
              New NHIF Member? <a href="#" id="link-goto-register" style="color: var(--primary); font-weight: 600; text-decoration: none;">Register Face ID Account</a>
            </div>
          </form>
        </div>

        <!-- Right Column: Camera Scanner HUD -->
        <div id="scanner-mount-point"></div>
      </div>
    `;

    this.element = container;
    this.mountScanner(container);
    this.initEvents(container);

    return container;
  }

  mountScanner(container) {
    const mount = container.querySelector('#scanner-mount-point');
    this.scannerInstance = new FaceScanner({
      faceEngine: this.faceEngine,
      title: 'Scan Face for Authentication',
      subtitle: 'System verifies 128D cosine distance against stored biometric template',
      onCapture: (vector, seedKey) => {
        this.performBiometricLogin(container, vector);
      }
    });

    mount.appendChild(this.scannerInstance.render());
  }

  performBiometricLogin(container, candidateVector) {
    const email = container.querySelector('#login-email').value;
    const feedbackBox = container.querySelector('#biometric-feedback-box');
    const feedbackTitle = container.querySelector('#feedback-title');
    const feedbackDesc = container.querySelector('#feedback-desc');

    if (!email) {
      alert('Please enter your email address first.');
      return;
    }

    const user = this.storageService.getUserByEmail(email);
    if (!user) {
      feedbackBox.style.borderColor = 'var(--danger)';
      feedbackBox.style.background = 'rgba(239, 68, 68, 0.15)';
      feedbackTitle.style.color = '#f87171';
      feedbackTitle.textContent = 'Account Not Found';
      feedbackDesc.textContent = `No NHIF profile registered with email ${email}. Please check spelling or register.`;
      return;
    }

    if (!user.faceVector) {
      feedbackBox.style.borderColor = 'var(--warning)';
      feedbackTitle.textContent = 'No Biometric Template Found';
      feedbackDesc.textContent = 'User exists but has no registered Face ID.';
      return;
    }

    // Perform Cosine Distance Similarity Comparison
    const matchResult = this.faceEngine.verifyBiometricMatch(candidateVector, user.faceVector);
    const scorePct = (matchResult.similarity * 100).toFixed(1);

    if (matchResult.isMatch) {
      feedbackBox.style.borderColor = 'var(--primary)';
      feedbackBox.style.background = 'rgba(16, 185, 129, 0.18)';
      feedbackTitle.style.color = '#34d399';
      feedbackTitle.textContent = `BIOMETRIC MATCH CONFIRMED (${scorePct}%)`;
      feedbackDesc.textContent = `Cosine similarity score exceeds requirement (${(matchResult.threshold * 100)}%). Access Granted!`;

      setTimeout(() => {
        if (this.scannerInstance) this.scannerInstance.stopCamera();
        this.storageService.setActiveSession(user);
        if (this.onLoginSuccess) this.onLoginSuccess(user);
      }, 800);
    } else {
      feedbackBox.style.borderColor = 'var(--danger)';
      feedbackBox.style.background = 'rgba(239, 68, 68, 0.18)';
      feedbackTitle.style.color = '#f87171';
      feedbackTitle.textContent = `BIOMETRIC MISMATCH (${scorePct}%)`;
      feedbackDesc.textContent = `Face vector similarity is below required threshold (${(matchResult.threshold * 100)}%). Access Denied.`;
    }
  }

  initEvents(container) {
    const triggerBtn = container.querySelector('#btn-trigger-login');
    const gotoRegister = container.querySelector('#link-goto-register');

    gotoRegister.addEventListener('click', (e) => {
      e.preventDefault();
      if (this.scannerInstance) this.scannerInstance.stopCamera();
      if (this.onSwitchToRegister) this.onSwitchToRegister();
    });

    triggerBtn.addEventListener('click', () => {
      const email = container.querySelector('#login-email').value;
      const video = container.querySelector('.scanner-video');
      const candidateVector = this.faceEngine.generateFaceEmbedding(video, this.scannerInstance.selectedSeedKey || email);
      this.performBiometricLogin(container, candidateVector);
    });
  }

  destroy() {
    if (this.scannerInstance) {
      this.scannerInstance.stopCamera();
    }
  }
}
