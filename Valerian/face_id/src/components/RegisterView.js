/**
 * RegisterView Component - Passwordless NHIF Registration using Face ID Biometrics
 */

import { FaceScanner } from './FaceScanner.js';

export class RegisterView {
  /**
   * @param {Object} options
   * @param {BiometricFaceEngine} options.faceEngine
   * @param {StorageService} options.storageService
   * @param {Function} options.onRegisterSuccess
   * @param {Function} options.onSwitchToLogin
   */
  constructor({ faceEngine, storageService, onRegisterSuccess, onSwitchToLogin }) {
    this.faceEngine = faceEngine;
    this.storageService = storageService;
    this.onRegisterSuccess = onRegisterSuccess;
    this.onSwitchToLogin = onSwitchToLogin;
    this.scannerInstance = null;
    this.capturedVector = null;
    this.element = null;
  }

  render() {
    const container = document.createElement('div');
    container.className = 'glass-panel';

    container.innerHTML = `
      <div class="auth-split-grid">
        <!-- Left Column: Member Information -->
        <div>
          <div class="auth-header-badge">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
            Biometric Enrollment
          </div>
          <h2 class="auth-title">NHIF SHA Member Registration</h2>
          <p class="auth-desc">
            Register your National Health Insurance Fund account. Your <strong>Face ID</strong> replaces traditional passwords for instant, secure authentication.
          </p>

          <form id="register-form">
            <div class="form-group">
              <label class="form-label" for="reg-fullname">Full Official Name</label>
              <input type="text" id="reg-fullname" class="form-input" placeholder="e.g. Alex Kimani Njoroge" required />
            </div>

            <div class="form-group">
              <label class="form-label" for="reg-email">Email Address</label>
              <input type="email" id="reg-email" class="form-input" placeholder="e.g. alex.kimani@nhif.go.ke" required />
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
              <div class="form-group">
                <label class="form-label" for="reg-nationalid">National ID No.</label>
                <input type="text" id="reg-nationalid" class="form-input" placeholder="38920145" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="reg-phone">Phone Number</label>
                <input type="tel" id="reg-phone" class="form-input" placeholder="+254 712 345678" required />
              </div>
            </div>

            <div class="passwordless-notice">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              <div>
                <strong>Passwordless Protection Active</strong>
                <div style="font-size: 0.8rem; opacity: 0.85;">No password required. Your face template is encoded into an encrypted 128D mathematical vector.</div>
              </div>
            </div>

            <div style="margin-top: 1.5rem;">
              <button type="submit" class="btn-primary" id="btn-submit-register" disabled>
                Complete Registration & Enroll Face ID
              </button>
            </div>
            
            <div style="margin-top: 1.25rem; text-align: center; font-size: 0.9rem; color: var(--text-muted);">
              Already registered? <a href="#" id="link-goto-login" style="color: var(--primary); font-weight: 600; text-decoration: none;">Login with Face ID</a>
            </div>
          </form>
        </div>

        <!-- Right Column: Face ID Camera Scanner -->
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
      title: 'Enroll Biometric Face ID',
      subtitle: 'Capture your face vector to serve as your secure login password',
      onCapture: (vector, seedKey) => {
        this.capturedVector = vector;
        const submitBtn = container.querySelector('#btn-submit-register');
        submitBtn.disabled = false;
        
        // Show notification badge
        const badge = container.querySelector('.passwordless-notice');
        badge.style.borderColor = 'var(--primary)';
        badge.style.background = 'rgba(16, 185, 129, 0.15)';
        badge.innerHTML = `
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          <div>
            <strong style="color: #34d399;">128D Face Vector Captured!</strong>
            <div style="font-size: 0.8rem; color: #a7f3d0;">Vector embedding generated successfully. Ready to register profile.</div>
          </div>
        `;
      }
    });

    mount.appendChild(this.scannerInstance.render());
  }

  initEvents(container) {
    const form = container.querySelector('#register-form');
    const gotoLogin = container.querySelector('#link-goto-login');

    gotoLogin.addEventListener('click', (e) => {
      e.preventDefault();
      if (this.scannerInstance) this.scannerInstance.stopCamera();
      if (this.onSwitchToLogin) this.onSwitchToLogin();
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = container.querySelector('#reg-email').value;
      const fullName = container.querySelector('#reg-fullname').value;
      const nationalId = container.querySelector('#reg-nationalid').value;
      const phone = container.querySelector('#reg-phone').value;

      if (!this.capturedVector) {
        alert('Please scan and capture your Face ID first before completing registration.');
        return;
      }

      try {
        const newUser = this.storageService.registerUser(
          {
            email,
            fullName,
            nationalId,
            phoneNumber: phone,
            county: 'Nairobi County'
          },
          this.capturedVector
        );

        if (this.scannerInstance) this.scannerInstance.stopCamera();
        if (this.onRegisterSuccess) this.onRegisterSuccess(newUser);
      } catch (err) {
        alert(err.message || 'Registration failed.');
      }
    });
  }

  destroy() {
    if (this.scannerInstance) {
      this.scannerInstance.stopCamera();
    }
  }
}
