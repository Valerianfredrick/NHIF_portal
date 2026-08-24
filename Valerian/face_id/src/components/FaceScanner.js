/**
 * FaceScanner Component - Camera Stream & Biometric HUD Scanner
 * Captures live webcam frame / simulator face preset and computes 128D face vectors.
 */

export class FaceScanner {
  /**
   * @param {Object} options
   * @param {BiometricFaceEngine} options.faceEngine
   * @param {Function} options.onCapture
   * @param {string} options.title
   * @param {string} options.subtitle
   */
  constructor({ faceEngine, onCapture, title = 'Scan Your Face ID', subtitle = 'Align your face within the frame' }) {
    this.faceEngine = faceEngine;
    this.onCapture = onCapture;
    this.title = title;
    this.subtitle = subtitle;
    this.stream = null;
    this.animationId = null;
    this.isCameraActive = false;
    this.selectedSeedKey = null;
    this.element = null;
  }

  render() {
    const container = document.createElement('div');
    container.className = 'scanner-card';
    container.innerHTML = `
      <div style="margin-bottom: 1rem;">
        <h3 style="font-family: var(--font-heading); font-size: 1.2rem; font-weight: 700; margin-bottom: 0.25rem;">${this.title}</h3>
        <p style="font-size: 0.85rem; color: var(--text-muted);">${this.subtitle}</p>
      </div>

      <div class="scanner-viewfinder">
        <video class="scanner-video" autoplay playsinline muted></video>
        <canvas class="scanner-canvas"></canvas>

        <div class="scanner-overlay">
          <div class="face-oval-guide">
            <div class="scan-laser-line"></div>
          </div>
        </div>
      </div>

      <div class="scanner-status-bar">
        <div class="scanner-status-text">
          <span class="status-dot active" id="status-dot"></span>
          <span id="status-label">Camera Ready</span>
        </div>
        <span style="font-size: 0.75rem; color: var(--primary); font-weight: 600;" id="vector-badge">128D Vector AI</span>
      </div>

      <div style="display: flex; gap: 0.75rem; margin-top: 1rem;">
        <button type="button" class="btn-primary" id="btn-capture-face">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
            <circle cx="12" cy="13" r="4"></circle>
          </svg>
          Verify & Capture Face ID
        </button>
      </div>

      <div class="simulator-box">
        <div class="simulator-title">Biometric Testing Presets (Camera Simulator)</div>
        <div class="simulator-presets">
          <button type="button" class="btn-preset" data-seed="grace.wambui@health.go.ke">
            👤 Grace Wambui (Registered Member)
          </button>
          <button type="button" class="btn-preset" data-seed="alex.kimani@nhif.go.ke">
            👤 Alex Kimani (Registered Member)
          </button>
          <button type="button" class="btn-preset" data-seed="stranger_face_vector_99">
            ⚠️ Mismatched Stranger
          </button>
        </div>
      </div>
    `;

    this.element = container;
    this.initEvents(container);
    this.startCamera(container);

    return container;
  }

  async startCamera(container) {
    const video = container.querySelector('.scanner-video');
    const canvas = container.querySelector('.scanner-canvas');
    const statusDot = container.querySelector('#status-dot');
    const statusLabel = container.querySelector('#status-label');

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' }
      });
      video.srcObject = this.stream;
      this.isCameraActive = true;
      statusLabel.textContent = 'Live Webcam Active';
      statusDot.className = 'status-dot active';

      video.onloadedmetadata = () => {
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        this.startLandmarkLoop(video, canvas);
      };
    } catch (err) {
      console.warn('Webcam not accessible, using biometric engine simulation mode:', err);
      statusLabel.textContent = 'Simulator Mode (Camera Standby)';
      statusDot.className = 'status-dot';
      canvas.width = 640;
      canvas.height = 480;
      this.startLandmarkLoop(null, canvas);
    }
  }

  startLandmarkLoop(video, canvas) {
    const render = () => {
      this.faceEngine.drawFacialLandmarks(canvas, true, false);
      this.animationId = requestAnimationFrame(render);
    };
    this.animationId = requestAnimationFrame(render);
  }

  stopCamera() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    this.isCameraActive = false;
  }

  initEvents(container) {
    const captureBtn = container.querySelector('#btn-capture-face');
    const video = container.querySelector('.scanner-video');
    const presets = container.querySelectorAll('.btn-preset');

    presets.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const seed = e.target.getAttribute('data-seed');
        this.selectedSeedKey = seed;
        const statusLabel = container.querySelector('#status-label');
        statusLabel.textContent = `Preset Loaded: ${btn.textContent.trim()}`;
        
        // Trigger capture with selected seed key
        const vector = this.faceEngine.generateFaceEmbedding(video, this.selectedSeedKey);
        if (this.onCapture) {
          this.onCapture(vector, this.selectedSeedKey);
        }
      });
    });

    captureBtn.addEventListener('click', () => {
      const vector = this.faceEngine.generateFaceEmbedding(video, this.selectedSeedKey);
      if (this.onCapture) {
        this.onCapture(vector, this.selectedSeedKey);
      }
    });
  }
}
