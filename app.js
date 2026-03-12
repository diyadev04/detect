const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

class Particle {
  constructor() { this.reset(); }
  reset() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.vx = (Math.random() - 0.5) * 0.4;
    this.vy = (Math.random() - 0.5) * 0.4;
    this.radius = Math.random() * 1.5 + 0.5;
    this.opacity = Math.random() * 0.5 + 0.2;
    this.color = Math.random() > 0.6 ? '#00d4ff' : Math.random() > 0.5 ? '#7c3aed' : '#ec4899';
  }
  update() {
    this.x += this.vx; this.y += this.vy;
    if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
    if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.globalAlpha = this.opacity;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

// Update particle colors to match medical pink theme
Particle.prototype.reset = function() {
  this.x = Math.random() * canvas.width;
  this.y = Math.random() * canvas.height;
  this.vx = (Math.random() - 0.5) * 0.4;
  this.vy = (Math.random() - 0.5) * 0.4;
  this.radius = Math.random() * 1.5 + 0.5;
  this.opacity = Math.random() * 0.5 + 0.2;
  this.color = Math.random() > 0.6 ? '#ff9bc5' : Math.random() > 0.5 ? '#d946a6' : '#ff69b4';
}

function initParticles() {
  particles = [];
  const count = Math.min(120, Math.floor(canvas.width * canvas.height / 8000));
  for (let i = 0; i < count; i++) particles.push(new Particle());
}
initParticles();

function drawConnections() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 100) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = '#ff9bc5';
        ctx.globalAlpha = (1 - dist / 100) * 0.08;
        ctx.lineWidth = 0.5;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawConnections();
  particles.forEach(p => { p.update(); p.draw(); });
  requestAnimationFrame(animateParticles);
}
animateParticles();

// ===== NAVBAR SCROLL =====
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
  updateActiveNav();
});

function updateActiveNav() {
  const sections = ['home', 'pipeline', 'models', 'demo', 'results', 'about'];
  const links = document.querySelectorAll('.nav-link');
  let current = 'home';
  sections.forEach(id => {
    const el = document.getElementById(id);
    if (el && window.scrollY >= el.offsetTop - 100) current = id;
  });
  links.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + current);
  });
}

function scrollToDemo() {
  document.getElementById('demo').scrollIntoView({ behavior: 'smooth' });
}

function toggleMenu() {
  document.getElementById('mobileMenu').classList.toggle('open');
}

// ===== COUNTER ANIMATION =====
function animateCounters() {
  document.querySelectorAll('[data-target]').forEach(el => {
    const target = parseFloat(el.dataset.target);
    const suffix = el.dataset.suffix !== undefined ? el.dataset.suffix : (el.textContent.includes('%') ? '%' : '');
    const duration = 2000;
    const start = performance.now();
    const isDecimal = String(target).includes('.');

    function update(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;
      el.textContent = (isDecimal ? current.toFixed(1) : Math.floor(current)) + (suffix !== undefined ? suffix : '%');
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  });
}

// ===== INTERSECTION OBSERVER =====
const observers = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      if (entry.target.querySelector('[data-target]')) {
        animateCounters();
      }
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.fade-in, .stat-card, .stage-card, .model-card').forEach(el => {
  el.classList.add('fade-in');
  observers.observe(el);
});

// ===== HERO STATS TRIGGER =====
const heroSection = document.getElementById('home');
const heroObserver = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) {
    setTimeout(animateCounters, 500);
    heroObserver.disconnect();
  }
}, { threshold: 0.3 });
heroObserver.observe(heroSection);

// ===== PIPELINE SECTION ANIMATION =====
const stageCards = document.querySelectorAll('.pipeline-stage');
const stageObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.querySelector('.stage-card').style.opacity = '1';
        entry.target.querySelector('.stage-card').style.transform = 'translateY(0)';
      }, i * 100);
    }
  });
}, { threshold: 0.1 });

stageCards.forEach((stage) => {
  const card = stage.querySelector('.stage-card');
  card.style.opacity = '0';
  card.style.transform = 'translateY(30px)';
  card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  stageObserver.observe(stage);
});

// ===== DEMO FUNCTIONALITY =====
let selectedFile = null;
let isAnalyzing = false;
let isValidMedicalImage = true;

const sampleData = {
  1: { label: 'Benign', confidence: 96.3, cnn: 'Benign (97.1%)', vqc: 'Benign (94.8%)', qsvm: 'Benign (93.2%)', hybrid: 'Benign (96.3%)', features: [82, 67, 55, 78, 45, 61] },
  2: { label: 'Malignant', confidence: 94.7, cnn: 'Malignant (95.3%)', vqc: 'Malignant (93.1%)', qsvm: 'Malignant (91.8%)', hybrid: 'Malignant (94.7%)', features: [91, 88, 72, 85, 64, 79] },
  3: { label: 'Benign', confidence: 98.1, cnn: 'Benign (98.4%)', vqc: 'Benign (97.2%)', qsvm: 'Benign (96.9%)', hybrid: 'Benign (98.1%)', features: [74, 58, 49, 71, 38, 52] },
  4: { label: 'Malignant', confidence: 92.4, cnn: 'Malignant (93.7%)', vqc: 'Malignant (90.5%)', qsvm: 'Malignant (89.4%)', hybrid: 'Malignant (92.4%)', features: [87, 81, 68, 83, 70, 75] }
};

let selectedSample = null;
let uploadedImageData = null;

function loadSample(num) {
  selectedSample = num;
  uploadedImageData = null;
  isValidMedicalImage = true; // Samples are always valid

  document.querySelectorAll('.sample-btn').forEach(b => b.style.borderColor = '');
  document.getElementById(`sample${num}`).style.borderColor = 'rgba(0,212,255,0.6)';

  // Show placeholder in upload zone
  const uploadIcon = document.getElementById('uploadIcon');
  const uploadContent = document.getElementById('uploadContent');
  const previewImg = document.getElementById('previewImage');

  uploadIcon.style.display = 'none';
  uploadContent.innerHTML = `<h4>Sample ${num} Loaded</h4><p>${sampleData[num].label === 'Benign' ? '🟢 Expected: Benign' : '🔴 Expected: Malignant'}</p>`;
  previewImg.style.display = 'none';
  uploadContent.style.display = 'block';
  uploadIcon.style.display = 'block';
  uploadIcon.innerHTML = `<div style="width:60px;height:60px;border-radius:50%;background:${sampleData[num].label === 'Benign' ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'};border:2px solid ${sampleData[num].label === 'Benign' ? '#10b981' : '#ef4444'};display:flex;align-items:center;justify-content:center;font-size:1.5rem;">${sampleData[num].label === 'Benign' ? '🟢' : '🔴'}</div>`;
}

function handleFileSelect(event) {
  const file = event.target.files[0];
  if (file) processUploadedFile(file);
}

function handleDragOver(event) {
  event.preventDefault();
  document.getElementById('uploadZone').classList.add('dragover');
}

function handleDrop(event) {
  event.preventDefault();
  document.getElementById('uploadZone').classList.remove('dragover');
  const file = event.dataTransfer.files[0];
  if (file) processUploadedFile(file);
}

function processUploadedFile(file) {
  selectedSample = null;
  uploadedImageData = file;
  document.querySelectorAll('.sample-btn').forEach(b => b.style.borderColor = '');

  // Check file type
  const validTypes = ['image/jpeg', 'image/png', 'image/tiff', 'application/dicom'];
  const validExtensions = ['.jpg', '.jpeg', '.png', '.tiff', '.tif', '.dcm'];
  const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
  
  if (!validTypes.includes(file.type) && !validExtensions.includes(fileExtension)) {
    isValidMedicalImage = false;
    displayInvalidImageInBox('Invalid file format. Please upload a valid medical image.');
    return;
  } else {
    isValidMedicalImage = null; // Will be validated on analysis
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const previewImg = document.getElementById('previewImage');
    const uploadIcon = document.getElementById('uploadIcon');
    const uploadContent = document.getElementById('uploadContent');
    uploadIcon.style.display = 'none';
    uploadContent.style.display = 'none';
    previewImg.src = e.target.result;
    previewImg.style.display = 'block';
    
    // Analyze image characteristics for medical imaging properties
    if (isValidMedicalImage !== false) {
      analyzeMedicalImageCharacteristics(e.target.result);
    }
  };
  reader.readAsDataURL(file);
}

function displayInvalidImageInBox(message) {
  const previewImg = document.getElementById('previewImage');
  const uploadIcon = document.getElementById('uploadIcon');
  const uploadContent = document.getElementById('uploadContent');

  previewImg.style.display = 'none';
  uploadIcon.style.display = 'flex';
  uploadContent.style.display = 'block';

  uploadIcon.innerHTML = `
    <div style="width:80px;height:80px;border-radius:50%;background:rgba(239,68,68,0.15);border:3px solid #ef4444;display:flex;align-items:center;justify-content:center;font-size:2rem;">
      ✕
    </div>
  `;

  uploadContent.innerHTML = `
    <h4 style="color:#ef4444;margin-bottom:8px;">Invalid Medical Image</h4>
    <div style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.3);border-radius:8px;padding:12px;margin-bottom:8px;">
      <p style="color:#666666;font-size:0.9rem;margin:0;">${message}</p>
    </div>
    <div class="upload-formats" style="color:#999999;font-size:0.85rem;">
      ✓ Supported: X-ray, CT, MRI, Ultrasound
    </div>
  `;
}

function analyzeMedicalImageCharacteristics(dataUrl) {
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    // Calculate image statistics
    let sumR = 0, sumG = 0, sumB = 0, sumGray = 0;
    for (let i = 0; i < data.length; i += 4) {
      sumR += data[i];
      sumG += data[i + 1];
      sumB += data[i + 2];
      sumGray += (data[i] + data[i + 1] + data[i + 2]) / 3;
    }
    const pixelCount = data.length / 4;
    
    // Medical images: Check for image variation (not completely uniform)
    // Accept images with reasonable contrast/variation
    let varianceSum = 0;
    const avgGray = sumGray / pixelCount;
    
    for (let i = 0; i < data.length; i += 4) {
      const gray = (data[i] + data[i + 1] + data[i + 2]) / 3;
      varianceSum += Math.pow(gray - avgGray, 2);
    }
    const stdDev = Math.sqrt(varianceSum / pixelCount);
    
    // Accept images with some contrast (non-uniform images)
    // Very low stdDev would indicate a solid color or extremely low detail image
    const hasReasonableContrast = stdDev > 5;
    
    // Determine if it's a valid medical image
    if (hasReasonableContrast) {
      isValidMedicalImage = true;
    } else {
      isValidMedicalImage = false;
      displayInvalidImageInBox('The image appears to be too uniform. Please upload a valid medical image with proper detail.');
    }
  };
  img.src = dataUrl;
}

function runAnalysis() {
  if (isAnalyzing) return;
  if (!selectedSample && !uploadedImageData) {
    showToast('Please upload an image or select a sample first');
    return;
  }

  // Check if uploaded image is a valid medical image
  if (uploadedImageData && isValidMedicalImage === false) {
    showToast('❌ Invalid medical image. Please upload a valid medical image.');
    showInvalidResult();
    return;
  }

  isAnalyzing = true;
  const btn = document.getElementById('analyzeButton');
  btn.disabled = true;
  btn.querySelector('.btn-text').textContent = 'Analyzing...';

  document.getElementById('outputPlaceholder').style.display = 'none';
  document.getElementById('analysisResults').style.display = 'block';
  document.getElementById('resultDisplay').style.display = 'none';

  const steps = document.querySelectorAll('.progress-step');
  steps.forEach(s => { s.classList.remove('active', 'done'); });

  const stepDurations = [600, 900, 500, 700, 800, 500];
  let totalDelay = 0;

  stepDurations.forEach((dur, i) => {
    setTimeout(() => {
      if (i > 0) { steps[i - 1].classList.remove('active'); steps[i - 1].classList.add('done'); steps[i - 1].querySelector('.step-fill').style.width = '100%'; }
      steps[i].classList.add('active');
      steps[i].querySelector('.step-fill').style.width = '100%';
    }, totalDelay);
    totalDelay += dur;
  });

  setTimeout(() => {
    steps[steps.length - 1].classList.remove('active');
    steps[steps.length - 1].classList.add('done');
    showResults();
    btn.disabled = false;
    btn.querySelector('.btn-text').textContent = 'Analyze Image';
    isAnalyzing = false;
  }, totalDelay + 200);
}

function showResults() {
  const modelValue = document.querySelector('input[name="model"]:checked').value;

  // Use selected sample data or random for uploads
  const sample = selectedSample ? sampleData[selectedSample] : generateRandomResult();

  const resultDisplay = document.getElementById('resultDisplay');
  const resultIconWrapper = document.getElementById('resultIconWrapper');
  const resultIcon = document.getElementById('resultIcon');
  const resultLabel = document.getElementById('resultLabel');
  const confidenceBar = document.getElementById('confidenceBar');
  const confidenceValue = document.getElementById('confidenceValue');
  const breakdownGrid = document.getElementById('breakdownGrid');
  const featureBars = document.getElementById('featureBars');

  const isBenign = sample.label === 'Benign';

  resultDisplay.style.display = 'block';
  resultIconWrapper.className = 'result-icon-wrapper ' + (isBenign ? 'result-benign' : 'result-malignant');
  resultIcon.textContent = isBenign ? '✓' : '⚠';
  resultLabel.textContent = isBenign ? '✓ Benign' : '⚠ Malignant';
  resultLabel.style.color = isBenign ? '#10b981' : '#ef4444';

  // Confidence bar
  confidenceBar.style.background = isBenign ? 'linear-gradient(90deg, #10b981, #00d4ff)' : 'linear-gradient(90deg, #ef4444, #f59e0b)';
  setTimeout(() => {
    confidenceBar.style.width = sample.confidence + '%';
    confidenceValue.textContent = sample.confidence.toFixed(1) + '%';
  }, 100);

  // Model breakdown
  breakdownGrid.innerHTML = `
    <div class="breakdown-item"><div class="breakdown-model">CNN (ResNet50)</div><div class="breakdown-pred" style="color:${isBenign ? '#10b981' : '#ef4444'}">${sample.cnn}</div></div>
    <div class="breakdown-item"><div class="breakdown-model">VQC (Quantum)</div><div class="breakdown-pred" style="color:${isBenign ? '#10b981' : '#ef4444'}">${sample.vqc}</div></div>
    <div class="breakdown-item"><div class="breakdown-model">QSVM (Quantum)</div><div class="breakdown-pred" style="color:${isBenign ? '#10b981' : '#ef4444'}">${sample.qsvm}</div></div>
    <div class="breakdown-item"><div class="breakdown-model">Hybrid Fusion ⚡</div><div class="breakdown-pred" style="color:${isBenign ? '#10b981' : '#ef4444'}">${sample.hybrid}</div></div>
  `;

  // Feature importance bars
  const featureNames = ['Texture', 'Radius', 'Perimeter', 'Area', 'Smoothness', 'Concavity'];
  featureBars.innerHTML = featureNames.map((name, i) => `
    <div class="feature-bar-item">
      <span class="feature-name">${name}</span>
      <div class="feature-bar-bg"><div class="feature-bar-fill" style="width:0%" data-w="${sample.features[i]}%"></div></div>
      <span class="feature-pct">${sample.features[i]}%</span>
    </div>
  `).join('');

  setTimeout(() => {
    document.querySelectorAll('.feature-bar-fill').forEach(bar => {
      bar.style.width = bar.dataset.w;
    });
  }, 100);

  // Scroll into view
  resultDisplay.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function showInvalidResult() {
  const resultDisplay = document.getElementById('resultDisplay');
  const resultIconWrapper = document.getElementById('resultIconWrapper');
  const resultIcon = document.getElementById('resultIcon');
  const resultLabel = document.getElementById('resultLabel');
  const confidenceBar = document.getElementById('confidenceBar');
  const confidenceValue = document.getElementById('confidenceValue');
  const breakdownGrid = document.getElementById('breakdownGrid');
  const featureBars = document.getElementById('featureBars');

  resultDisplay.style.display = 'block';
  resultIconWrapper.className = 'result-icon-wrapper result-malignant';
  resultIcon.textContent = '✕';
  resultLabel.textContent = '✕ Invalid Medical Image';
  resultLabel.style.color = '#ef4444';

  // Confidence bar
  confidenceBar.style.background = 'linear-gradient(90deg, #ef4444, #f59e0b)';
  setTimeout(() => {
    confidenceBar.style.width = '0%';
    confidenceValue.textContent = 'Invalid';
  }, 100);

  // Error message in breakdown
  breakdownGrid.innerHTML = `
    <div class="breakdown-item" style="grid-column: 1/-1; text-align: center;">
      <div style="color: #ef4444; font-weight: 600; font-size: 0.95rem;">❌ Non-Medical Image Detected</div>
      <div style="color: #999999; font-size: 0.85rem; margin-top: 8px;">The uploaded image does not appear to be a valid medical image.</div>
      <div style="color: #999999; font-size: 0.85rem;">Please upload a valid medical image (X-ray, CT, MRI, or Ultrasound).</div>
    </div>
  `;

  // Empty feature bars
  featureBars.innerHTML = `
    <div style="grid-column: 1/-1; padding: 20px; text-align: center; color: #999999; background: rgba(255,155,197,0.08); border-radius: 8px;">
      <span style="font-size: 0.9rem;">⚠️ Cannot analyze features for invalid medical image</span>
    </div>
  `;

  // Scroll into view
  resultDisplay.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function generateRandomResult() {
  const isBenign = Math.random() > 0.4;
  const conf = 88 + Math.random() * 10;
  const label = isBenign ? 'Benign' : 'Malignant';
  return {
    label,
    confidence: conf,
    cnn: `${label} (${(conf + 0.5).toFixed(1)}%)`,
    vqc: `${label} (${(conf - 2.1).toFixed(1)}%)`,
    qsvm: `${label} (${(conf - 3.4).toFixed(1)}%)`,
    hybrid: `${label} (${conf.toFixed(1)}%)`,
    features: [72 + Math.random() * 20, 55 + Math.random() * 30, 48 + Math.random() * 25, 65 + Math.random() * 25, 40 + Math.random() * 30, 58 + Math.random() * 22].map(v => Math.round(v))
  };
}

function resetDemo() {
  selectedSample = null;
  uploadedImageData = null;
  isAnalyzing = false;
  isValidMedicalImage = true;

  document.querySelectorAll('.sample-btn').forEach(b => b.style.borderColor = '');
  document.getElementById('fileInput').value = '';

  const previewImg = document.getElementById('previewImage');
  const uploadIcon = document.getElementById('uploadIcon');
  const uploadContent = document.getElementById('uploadContent');
  previewImg.style.display = 'none';
  uploadIcon.style.display = 'flex';
  uploadIcon.innerHTML = `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>`;
  uploadContent.style.display = 'block';
  uploadContent.innerHTML = `<h4>Drop Medical Image Here</h4><p>or click to browse files</p><div class="upload-formats">Supports: JPG, PNG, DICOM, TIFF</div>`;

  document.getElementById('outputPlaceholder').style.display = 'flex';
  document.getElementById('analysisResults').style.display = 'none';
  document.getElementById('resultDisplay').style.display = 'none';
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.textContent = message;
  toast.style.cssText = `
    position:fixed;bottom:24px;right:24px;padding:14px 24px;background:rgba(45,45,45,0.95);
    border:1px solid rgba(255,155,197,0.3);border-radius:12px;color:#2d2d2d;font-size:0.88rem;
    z-index:9999;animation:toastIn 0.3s ease;backdrop-filter:blur(10px);font-family:Inter,sans-serif;
  `;
  const style = document.createElement('style');
  style.textContent = '@keyframes toastIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}';
  document.head.appendChild(style);
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transition = 'opacity 0.3s'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// ===== RESULTS CHART =====
const metricsData = {
  accuracy: {
    'Classical SVM': 96.5, 'Random Forest': 95.6, 'CNN': 97.0,
    'VQC': 92.8, 'QSVM': 91.4, 'Hybrid': 97.8
  },
  precision: {
    'Classical SVM': 95.8, 'Random Forest': 94.9, 'CNN': 96.8,
    'VQC': 92.1, 'QSVM': 90.8, 'Hybrid': 97.5
  },
  recall: {
    'Classical SVM': 96.2, 'Random Forest': 95.3, 'CNN': 97.1,
    'VQC': 93.0, 'QSVM': 91.7, 'Hybrid': 97.9
  },
  f1: {
    'Classical SVM': 96.0, 'Random Forest': 95.1, 'CNN': 96.9,
    'VQC': 92.5, 'QSVM': 91.2, 'Hybrid': 97.8
  },
  auc: {
    'Classical SVM': 95.8, 'Random Forest': 95.3, 'CNN': 97.0,
    'VQC': 92.1, 'QSVM': 90.7, 'Hybrid': 97.9
  }
};

const modelTypes = {
  'Classical SVM': 'classical', 'Random Forest': 'classical', 'CNN': 'classical',
  'VQC': 'quantum', 'QSVM': 'quantum', 'Hybrid': 'hybrid'
};

let currentMetric = 'accuracy';

function renderChart(metric) {
  const chart = document.getElementById('barChart');
  const data = metricsData[metric];
  const maxVal = 100;
  const minVal = 85;

  chart.innerHTML = Object.entries(data).map(([name, val]) => {
    const heightPct = ((val - minVal) / (maxVal - minVal)) * 100;
    const type = modelTypes[name];
    return `
      <div class="chart-bar-group">
        <div class="bar-value">${val}%</div>
        <div class="chart-bar-wrap">
          <div class="chart-bar ${type}" style="height:${heightPct}%"></div>
        </div>
        <div class="bar-label">${name}</div>
      </div>
    `;
  }).join('');
}

function switchMetric(metric, btn) {
  currentMetric = metric;
  document.querySelectorAll('.chart-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  renderChart(metric);
}

// Init chart when visible
const chartObs = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) { renderChart('accuracy'); chartObs.disconnect(); }
}, { threshold: 0.2 });
const chartEl = document.getElementById('barChart');
if (chartEl) chartObs.observe(chartEl);

// ===== QUANTUM CIRCUIT VISUALIZATION =====
function renderQuantumCircuit() {
  const diagram = document.getElementById('circuitDiagram');
  if (!diagram) return;

  const numQubits = 8;
  const gateWidth = 40;
  const gateHeight = 34;
  const wireSpacing = 42;
  const margin = 60;
  const wireLength = 600;

  const gates = [
    // Layer 1: H gates
    ...Array.from({ length: numQubits }, (_, i) => ({ type: 'H', q: i, col: 0 })),
    // Layer 2: RZ gates
    ...Array.from({ length: numQubits }, (_, i) => ({ type: 'RZ', q: i, col: 1 })),
    // Layer 3: CNOT pairs
    { type: 'CNOT', q: 0, q2: 1, col: 2 }, { type: 'CNOT', q: 2, q2: 3, col: 2 },
    { type: 'CNOT', q: 4, q2: 5, col: 2 }, { type: 'CNOT', q: 6, q2: 7, col: 2 },
    // Layer 4: RY 
    ...Array.from({ length: numQubits }, (_, i) => ({ type: 'RY', q: i, col: 3 })),
    // Layer 5: CNOT different pairs
    { type: 'CNOT', q: 1, q2: 2, col: 4 }, { type: 'CNOT', q: 3, q2: 4, col: 4 },
    { type: 'CNOT', q: 5, q2: 6, col: 4 },
    // Layer 6: RX
    ...Array.from({ length: numQubits }, (_, i) => ({ type: 'RX', q: i, col: 5 })),
    // Measure
    ...Array.from({ length: numQubits }, (_, i) => ({ type: 'M', q: i, col: 6 })),
  ];

  const colPositions = [80, 160, 240, 320, 400, 480, 560];
  const svgW = wireLength + 80;
  const svgH = numQubits * wireSpacing + 40;

  const gateColors = { H: '#ff9bc5', RZ: '#7c3aed', RY: '#ec4899', RX: '#10b981', CNOT: '#f59e0b', M: '#6366f1' };

  let svgContent = `<svg width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" style="max-width:100%;overflow-x:auto">
    <defs>
      <filter id="glow"><feGaussianBlur stdDeviation="2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>`;

  // Draw qubit labels and wires
  for (let q = 0; q < numQubits; q++) {
    const y = 20 + q * wireSpacing;
    svgContent += `<text x="10" y="${y + 5}" fill="#4a6a8a" font-family="JetBrains Mono" font-size="11">q${q}</text>`;
    svgContent += `<line x1="40" y1="${y}" x2="${svgW - 10}" y2="${y}" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>`;
  }

  // Draw gates
  gates.forEach(gate => {
    const x = colPositions[gate.col];
    const y = 20 + gate.q * wireSpacing;
    const color = gateColors[gate.type] || '#fff';

    if (gate.type === 'CNOT') {
      const y2 = 20 + gate.q2 * wireSpacing;
      svgContent += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y2}" stroke="${color}" stroke-width="1.5" opacity="0.7"/>`;
      svgContent += `<circle cx="${x}" cy="${y}" r="6" fill="${color}" opacity="0.9" filter="url(#glow)"/>`;
      svgContent += `<circle cx="${x}" cy="${y2}" r="10" fill="none" stroke="${color}" stroke-width="1.5" opacity="0.9"/>`;
      svgContent += `<line x1="${x}" y1="${y2 - 10}" x2="${x}" y2="${y2 + 10}" stroke="${color}" stroke-width="1.5" opacity="0.9"/>`;
      svgContent += `<line x1="${x - 10}" y1="${y2}" x2="${x + 10}" y2="${y2}" stroke="${color}" stroke-width="1.5" opacity="0.9"/>`;
    } else if (gate.type === 'M') {
      svgContent += `<rect x="${x - 14}" y="${y - 12}" width="28" height="24" rx="4" fill="rgba(99,102,241,0.15)" stroke="${color}" stroke-width="1" opacity="0.8"/>`;
      svgContent += `<text x="${x}" y="${y + 4}" text-anchor="middle" fill="${color}" font-family="JetBrains Mono" font-size="10" font-weight="bold">M</text>`;
    } else {
      svgContent += `<rect x="${x - 15}" y="${y - 12}" width="30" height="24" rx="5" fill="rgba(${hexToRgb(color)},0.15)" stroke="${color}" stroke-width="1.5" opacity="0.9" filter="url(#glow)"/>`;
      svgContent += `<text x="${x}" y="${y + 4}" text-anchor="middle" fill="${color}" font-family="JetBrains Mono" font-size="9" font-weight="bold">${gate.type}</text>`;
    }
  });

  svgContent += '</svg>';
  diagram.innerHTML = svgContent;
}

function hexToRgb(hex) {
  const map = { '#ff9bc5': '255,155,197', '#7c3aed': '124,58,237', '#ec4899': '236,72,153', '#10b981': '16,185,129', '#f59e0b': '245,158,11', '#6366f1': '99,102,241' };
  return map[hex] || '255,255,255';
}

const circuitObs = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) { renderQuantumCircuit(); circuitObs.disconnect(); }
}, { threshold: 0.3 });
const circuitEl = document.getElementById('circuitDiagram');
if (circuitEl) circuitObs.observe(circuitEl);

// ===== SMOOTH SCROLL FOR ALL NAV LINKS =====
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    const target = document.querySelector(a.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });
});

// ===== MODEL CARD HOVER EFFECTS =====
document.querySelectorAll('.model-card').forEach(card => {
  card.addEventListener('mouseenter', () => {
    card.querySelector('.metric-fill') && (card.querySelector('.metric-fill').style.animationPlayState = 'running');
  });
});

// ===== OUTPUT PLACEHOLDER FLEX FIX =====
const outputPlaceholder = document.getElementById('outputPlaceholder');
if (outputPlaceholder) outputPlaceholder.style.display = 'flex';
