// script.js - Interactive functionality for Horizon Academy website

// Mobile navigation toggle
const navToggle = document.getElementById('nav-toggle');
const navLinks = document.querySelector('.nav-links');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
  });
}

// Smooth scroll for internal links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// Tuition calculator logic
const calcBtn = document.getElementById('calcBtn');
if (calcBtn) {
  calcBtn.addEventListener('click', () => {
    const semesters = parseInt(document.getElementById('semesters').value) || 0;
    const feePerSemester = parseFloat(document.getElementById('feePerSemester').value) || 0;
    const discount = parseFloat(document.getElementById('discount').value) || 0;
    if (semesters <= 0 || feePerSemester < 0 || discount < 0 || discount > 100) {
      document.getElementById('totalResult').textContent = 'Please enter valid values.';
      return;
    }
    const total = semesters * feePerSemester * (1 - discount / 100);
    const formatted = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(total);
    document.getElementById('totalResult').textContent = `Total Tuition: ${formatted}`;
  });
}

// Optional: Close mobile menu when link clicked
if (navLinks) {
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('active');
    });
  });
}

// Placeholder for future modal gallery implementation
// For now, images open in new tabs via target="_blank"
