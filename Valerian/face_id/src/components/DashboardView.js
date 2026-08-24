/**
 * DashboardView Component - Full NHIF SHA Member Portal
 * Displays Digital Health Card, Biometric Face ID Security Management, Claims, & Dependents.
 */

import { FaceScanner } from './FaceScanner.js';

export class DashboardView {
  /**
   * @param {Object} options
   * @param {Object} options.user
   * @param {BiometricFaceEngine} options.faceEngine
   * @param {StorageService} options.storageService
   * @param {Function} options.onLogout
   */
  constructor({ user, faceEngine, storageService, onLogout }) {
    this.user = user;
    this.faceEngine = faceEngine;
    this.storageService = storageService;
    this.onLogout = onLogout;
    this.element = null;
    this.modalInstance = null;
  }

  render() {
    const container = document.createElement('div');
    container.className = 'dashboard-grid';

    const formattedBioDate = this.user.biometricRegisteredAt 
      ? new Date(this.user.biometricRegisteredAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
      : 'Active';

    container.innerHTML = `
      <!-- Sidebar / Digital Member Card -->
      <div>
        <div class="digital-nhif-card">
          <div class="digital-card-watermark">NHIF</div>
          
          <div class="card-header-bar">
            <div>
              <div style="font-size: 0.75rem; letter-spacing: 1.5px; text-transform: uppercase; color: #a7f3d0; font-weight: 700;">KENYA NHIF / SHA</div>
              <div style="font-size: 0.9rem; font-weight: 600;">Digital Member Health Pass</div>
            </div>
            <div class="card-chip-icon"></div>
          </div>

          <div class="card-member-photo-box">
            ${this.user.photoUrl 
              ? `<img src="${this.user.photoUrl}" class="member-avatar" alt="${this.user.fullName}" />`
              : `<div class="member-avatar-placeholder">${this.user.fullName.charAt(0)}</div>`
            }
            <div>
              <div class="card-member-name">${this.user.fullName}</div>
              <div class="card-member-id">${this.user.nhifNumber}</div>
              <div class="card-bio-badge" style="margin-top: 0.4rem;">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                Face ID Verified
              </div>
            </div>
          </div>

          <div class="card-details-row">
            <div>
              <div class="card-field-title">National ID</div>
              <div class="card-field-val">${this.user.nationalId}</div>
            </div>
            <div>
              <div class="card-field-title">Cover Status</div>
              <div class="card-field-val" style="color: #34d399;">Active Cover</div>
            </div>
          </div>

          <div class="card-details-row">
            <div>
              <div class="card-field-title">Biometric Date</div>
              <div class="card-field-val">${formattedBioDate}</div>
            </div>
            <div>
              <div class="card-field-title">Category</div>
              <div class="card-field-val">${this.user.membershipType}</div>
            </div>
          </div>
        </div>

        <!-- Biometric Security Management Card -->
        <div class="glass-panel" style="margin-top: 1.5rem; padding: 1.5rem;">
          <h4 style="font-family: var(--font-heading); font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            Biometric Security Settings
          </h4>
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1rem; line-height: 1.5;">
            Your account authentication uses a 128-dimensional facial embedding vector stored in Firestore. You can re-register your Face ID if your biometric template needs updating.
          </p>

          <button type="button" class="btn-secondary" id="btn-open-reregister" style="width: 100%; display: flex; align-items: center; justify-content: center; gap: 0.5rem;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
            </svg>
            Re-Register Face ID Biometrics
          </button>
        </div>
      </div>

      <!-- Main Dashboard Content -->
      <div>
        <div class="dashboard-content-header">
          <div>
            <h2 class="dashboard-title">Welcome back, ${this.user.fullName.split(' ')[0]}</h2>
            <p class="dashboard-sub">National Health Insurance Portal & Benefits Overview</p>
          </div>
          <button type="button" class="btn-secondary" id="btn-logout">
            Sign Out
          </button>
        </div>

        <!-- Quick Metrics -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-label">Beneficiaries</div>
            <div class="stat-val">${(this.user.dependents || []).length + 1} Members</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Claims Processed</div>
            <div class="stat-val">${(this.user.claims || []).length} Approved</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Biometric Key</div>
            <div class="stat-val" style="font-size: 1.2rem; color: var(--secondary);">128D Vector</div>
          </div>
        </div>

        <!-- Dependents Section -->
        <div class="glass-panel" style="margin-bottom: 1.5rem;">
          <h3 style="font-family: var(--font-heading); font-size: 1.25rem; font-weight: 700; margin-bottom: 1rem;">
            Covered Dependents & Beneficiaries
          </h3>
          <table class="data-table">
            <thead>
              <tr>
                <th>Dependent Name</th>
                <th>Relationship</th>
                <th>Age</th>
                <th>Sub-Card Number</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${(this.user.dependents || []).map(d => `
                <tr>
                  <td style="font-weight: 600;">${d.name}</td>
                  <td>${d.relation}</td>
                  <td>${d.age} yrs</td>
                  <td style="font-family: monospace; color: var(--text-muted);">${d.nhifSubId}</td>
                  <td><span class="status-badge approved">Covered</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- Recent Medical Claims Section -->
        <div class="glass-panel">
          <h3 style="font-family: var(--font-heading); font-size: 1.25rem; font-weight: 700; margin-bottom: 1rem;">
            Recent Health Insurance Claims
          </h3>
          <table class="data-table">
            <thead>
              <tr>
                <th>Claim Ref</th>
                <th>Medical Facility</th>
                <th>Visit Date</th>
                <th>Cover Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${(this.user.claims || []).map(c => `
                <tr>
                  <td style="font-family: monospace; font-weight: 600;">${c.id}</td>
                  <td>${c.hospital}</td>
                  <td>${c.date}</td>
                  <td style="font-weight: 600; color: var(--primary);">${c.amount}</td>
                  <td><span class="status-badge approved">${c.status}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    this.element = container;
    this.initEvents(container);

    return container;
  }

  initEvents(container) {
    const logoutBtn = container.querySelector('#btn-logout');
    const reregisterBtn = container.querySelector('#btn-open-reregister');

    logoutBtn.addEventListener('click', () => {
      this.storageService.clearSession();
      if (this.onLogout) this.onLogout();
    });

    reregisterBtn.addEventListener('click', () => {
      this.openReRegisterModal();
    });
  }

  openReRegisterModal() {
    const modalBackdrop = document.createElement('div');
    modalBackdrop.className = 'modal-backdrop';

    modalBackdrop.innerHTML = `
      <div class="modal-card">
        <h3 style="font-family: var(--font-heading); font-size: 1.3rem; font-weight: 700; margin-bottom: 0.5rem;">
          Update Face ID Biometrics
        </h3>
        <p style="font-size: 0.88rem; color: var(--text-muted); margin-bottom: 1.25rem;">
          Capture a new face scan for <strong>${this.user.email}</strong>. This replaces your previous 128D face vector.
        </p>

        <div id="modal-scanner-mount"></div>

        <div style="display: flex; gap: 0.75rem; margin-top: 1.25rem;">
          <button type="button" class="btn-secondary" id="btn-close-modal" style="width: 100%;">
            Cancel
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modalBackdrop);

    const mount = modalBackdrop.querySelector('#modal-scanner-mount');
    const closeBtn = modalBackdrop.querySelector('#btn-close-modal');

    const modalScanner = new FaceScanner({
      faceEngine: this.faceEngine,
      title: 'Scan New Face Vector',
      subtitle: 'Align your face to overwrite the stored template',
      onCapture: (newVector, seedKey) => {
        try {
          const updatedUser = this.storageService.updateUserFaceVector(this.user.email, newVector);
          this.user = updatedUser;
          alert('Face ID biometrics successfully updated!');
          modalScanner.stopCamera();
          document.body.removeChild(modalBackdrop);
          // Refresh view
          if (this.element && this.element.parentElement) {
            const parent = this.element.parentElement;
            parent.replaceChild(this.render(), this.element);
          }
        } catch (e) {
          alert('Failed to update face vector: ' + e.message);
        }
      }
    });

    mount.appendChild(modalScanner.render());

    closeBtn.addEventListener('click', () => {
      modalScanner.stopCamera();
      document.body.removeChild(modalBackdrop);
    });
  }
}
