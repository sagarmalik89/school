/*
  Horizon Academy Website - Main Script Application
  Contains all front-end state management, calculation logic, and dashboard portal systems.
*/

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Vector Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // ==========================================
  // 1. Dark/Light Theme Manager
  // ==========================================
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  
  // Check cached preference or system default
  const cachedTheme = localStorage.getItem('theme');
  const userPrefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  if (cachedTheme === 'dark' || (!cachedTheme && userPrefersDark)) {
    document.body.classList.add('dark-theme');
  }

  themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  });

  // ==========================================
  // 2. Responsive Mobile Navigation Menu
  // ==========================================
  const burgerMenu = document.getElementById('mobile-menu-burger');
  const navLinksContainer = document.getElementById('navigation-menu');
  const allNavLinks = document.querySelectorAll('.nav-link');

  burgerMenu.addEventListener('click', () => {
    burgerMenu.classList.toggle('open');
    navLinksContainer.classList.toggle('open');
  });

  // Auto-close menu when clicking links
  allNavLinks.forEach(link => {
    link.addEventListener('click', () => {
      burgerMenu.classList.remove('open');
      navLinksContainer.classList.remove('open');
    });
  });

  // ==========================================
  // 3. Scroll Header styling & Navigation Spy
  // ==========================================
  const header = document.getElementById('main-header');
  const sections = document.querySelectorAll('section');

  window.addEventListener('scroll', () => {
    // Header background change
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Navigation active spy
    let currentActiveId = 'home';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120; // accounting for nav height offset
      const sectionHeight = section.offsetHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        currentActiveId = section.getAttribute('id');
      }
    });

    allNavLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentActiveId}`) {
        link.classList.add('active');
      }
    });
  });

  // ==========================================
  // 4. Statistics Observer & Increment Counter
  // ==========================================
  const statsSection = document.getElementById('statistics-bar');
  const counters = document.querySelectorAll('.counter');
  let hasStatsAnimated = false;

  const animateStats = () => {
    counters.forEach(counter => {
      const target = parseInt(counter.getAttribute('data-target'), 10);
      let count = 0;
      const speed = target > 50 ? 25 : 50; // speed calibration based on target size
      const increment = Math.ceil(target / speed);

      const updateCount = () => {
        count += increment;
        if (count >= target) {
          counter.innerText = target;
        } else {
          counter.innerText = count;
          setTimeout(updateCount, 30);
        }
      };
      updateCount();
    });
  };

  if (statsSection && 'IntersectionObserver' in window) {
    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !hasStatsAnimated) {
          animateStats();
          hasStatsAnimated = true;
          statsObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    statsObserver.observe(statsSection);
  } else {
    // Fallback if IntersectionObserver is not supported
    setTimeout(animateStats, 1000);
  }

  // ==========================================
  // 5. Principal Message Modal
  // ==========================================
  const openPrincipalBtn = document.getElementById('open-principal-modal-btn');
  const principalModal = document.getElementById('principal-modal');
  const closePrincipalBtn = document.getElementById('close-principal-modal');

  const openModal = (modal) => {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden'; // Lock background scroll
  };

  const closeModal = (modal) => {
    modal.classList.remove('active');
    document.body.style.overflow = ''; // Restore background scroll
  };

  if (openPrincipalBtn && principalModal) {
    openPrincipalBtn.addEventListener('click', () => openModal(principalModal));
    closePrincipalBtn.addEventListener('click', () => closeModal(principalModal));
    principalModal.addEventListener('click', (e) => {
      if (e.target === principalModal) closeModal(principalModal);
    });
  }

  // ==========================================
  // 6. Academics Tabs Switching
  // ==========================================
  const tabButtons = document.querySelectorAll('.academic-tab-btn');
  const tabPanels = document.querySelectorAll('.academic-tab-panel');

  tabButtons.forEach(button => {
    button.addEventListener('click', (e) => {
      const selectedPanelId = button.getAttribute('aria-controls');
      
      tabButtons.forEach(btn => {
        btn.classList.remove('active');
        btn.setAttribute('aria-selected', 'false');
      });
      tabPanels.forEach(panel => panel.classList.remove('active'));

      button.classList.add('active');
      button.setAttribute('aria-selected', 'true');
      document.getElementById(selectedPanelId).classList.add('active');
    });
  });

  // ==========================================
  // 7. Interactive Tuition Fee Calculator
  // ==========================================
  const calcForm = document.getElementById('calc-form');
  const gradeSelect = document.getElementById('calc-grade-select');
  const discountSelect = document.getElementById('calc-discount-select');
  const optionalServices = document.querySelectorAll('.checkbox-options input');
  
  // Dynamic summary nodes
  const resBaseFee = document.getElementById('res-base-fee');
  const resAddonsFee = document.getElementById('res-addons-fee');
  const resDiscountRow = document.getElementById('res-discount-row');
  const resDiscountAmount = document.getElementById('res-discount-amount');
  const resTotalFee = document.getElementById('res-total-fee');

  const gradeBasePrices = {
    primary: 12000,
    middle: 14500,
    high: 17000
  };

  // Smooth Numeric Transition Function for total tuition amount
  let currentTotalValue = 12000;
  const animateValue = (element, start, end, duration = 300) => {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const currentValue = Math.floor(progress * (end - start) + start);
      element.innerText = `$${currentValue.toLocaleString()}`;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        element.innerText = `$${end.toLocaleString()}`;
      }
    };
    window.requestAnimationFrame(step);
  };

  const calculateTuition = () => {
    const selectedGrade = gradeSelect.value;
    const baseFee = gradeBasePrices[selectedGrade] || 12000;
    
    // Sum selected addons
    let addonsFee = 0;
    optionalServices.forEach(checkbox => {
      if (checkbox.checked) {
        addonsFee += parseInt(checkbox.value, 10);
      }
    });

    // Determine discount rate
    const discountType = discountSelect.value;
    let discountRate = 0;
    if (discountType === 'sibling') discountRate = 0.1;
    if (discountType === 'merit') discountRate = 0.2;

    const discountAmount = Math.floor(baseFee * discountRate);
    const netTotal = baseFee + addonsFee - discountAmount;

    // Render basic numbers
    resBaseFee.innerText = `$${baseFee.toLocaleString()}`;
    resAddonsFee.innerText = `$${addonsFee.toLocaleString()}`;
    
    if (discountAmount > 0) {
      resDiscountRow.style.display = 'flex';
      resDiscountAmount.innerText = `-$${discountAmount.toLocaleString()}`;
    } else {
      resDiscountRow.style.display = 'none';
    }

    // Trigger smooth counter transition for final total
    if (netTotal !== currentTotalValue) {
      animateValue(resTotalFee, currentTotalValue, netTotal);
      currentTotalValue = netTotal;
    }
  };

  if (calcForm) {
    gradeSelect.addEventListener('change', calculateTuition);
    discountSelect.addEventListener('change', calculateTuition);
    optionalServices.forEach(chk => chk.addEventListener('change', calculateTuition));
    calculateTuition(); // initial setup
  }

  // ==========================================
  // 8. Admissions Inquiry Form Submission
  // ==========================================
  const inquiryForm = document.getElementById('admission-inquiry-form');
  const inquirySuccessModal = document.getElementById('inquiry-success-modal');
  const inquirySuccessMessage = document.getElementById('inquiry-success-message');
  const closeInquiryModalBtn = document.getElementById('close-inquiry-success-modal');
  const doneInquiryModalBtn = document.getElementById('btn-inquiry-success-done');

  if (inquiryForm) {
    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const parentName = document.getElementById('inq-parent-name').value;
      const email = document.getElementById('inq-email').value;
      const phone = document.getElementById('inq-phone').value;
      const studentName = document.getElementById('inq-student-name').value;
      const studentGrade = document.getElementById('inq-student-grade').value;
      const scheduleTour = document.getElementById('inq-tour').value;
      const comments = document.getElementById('inq-comments').value;

      // Post data to Express REST API
      fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ parentName, email, phone, studentName, studentGrade, scheduleTour, comments })
      })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          let messageText = `Thank you for reaching out, ${parentName}. We have logged your request details for student ${studentName}. A member of our admissions advisory committee will contact you at ${email} within 24 business hours.`;
          if (scheduleTour === 'yes') {
            messageText += ` We have also flagged your profile to coordinate a guided campus tour for your family.`;
          }
          inquirySuccessMessage.innerText = messageText;
          inquiryForm.reset();
          openModal(inquirySuccessModal);
        } else {
          alert("Submission Failed: " + data.message);
        }
      })
      .catch(err => {
        console.error("Network submission error:", err);
        alert("Connection failure. Verify server.js is running.");
      });
    });

    const closeInquiry = () => closeModal(inquirySuccessModal);
    closeInquiryModalBtn.addEventListener('click', closeInquiry);
    doneInquiryModalBtn.addEventListener('click', closeInquiry);
    inquirySuccessModal.addEventListener('click', (e) => {
      if (e.target === inquirySuccessModal) closeInquiry();
    });
  }

  // ==========================================
  // 9. Campus Life Gallery & Filter Engine
  // ==========================================
  const filterButtons = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightboxModal = document.getElementById('gallery-lightbox');
  const closeLightboxBtn = document.getElementById('close-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxDesc = document.getElementById('lightbox-desc');
  
  const lightboxPrevBtn = document.getElementById('lightbox-prev-btn');
  const lightboxNextBtn = document.getElementById('lightbox-next-btn');

  let activeFilteredItems = [...galleryItems];
  let currentLightboxIndex = 0;

  // Filter functionality
  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      // Manage active style class
      filterButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');

      const filterVal = button.getAttribute('data-filter');

      if (filterVal === 'all') {
        galleryItems.forEach(item => {
          item.style.display = 'block';
          // Force reflow for fade-in effect
          setTimeout(() => item.style.opacity = '1', 50);
        });
        activeFilteredItems = [...galleryItems];
      } else {
        activeFilteredItems = [];
        galleryItems.forEach(item => {
          const category = item.getAttribute('data-category');
          if (category === filterVal) {
            item.style.display = 'block';
            setTimeout(() => item.style.opacity = '1', 50);
            activeFilteredItems.push(item);
          } else {
            item.style.opacity = '0';
            setTimeout(() => item.style.style = 'none', 300);
            item.style.display = 'none';
          }
        });
      }
    });
  });

  // Lightbox functionality
  const updateLightbox = (index) => {
    const item = activeFilteredItems[index];
    if (!item) return;

    const imgSource = item.querySelector('img').getAttribute('src');
    const titleText = item.querySelector('.gallery-overlay-text h4').innerText;
    const descText = item.querySelector('.gallery-overlay-text p').innerText;

    lightboxImg.setAttribute('src', imgSource);
    lightboxTitle.innerText = titleText;
    lightboxDesc.innerText = descText;
    
    currentLightboxIndex = index;
  };

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      // Find index within the currently filtered array
      const itemIdx = activeFilteredItems.indexOf(item);
      if (itemIdx === -1) return;

      updateLightbox(itemIdx);
      openModal(lightboxModal);
    });
  });

  if (lightboxModal) {
    const closeLightbox = () => closeModal(lightboxModal);
    closeLightboxBtn.addEventListener('click', closeLightbox);
    
    lightboxPrevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      let prevIndex = currentLightboxIndex - 1;
      if (prevIndex < 0) prevIndex = activeFilteredItems.length - 1;
      updateLightbox(prevIndex);
    });

    lightboxNextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      let nextIndex = currentLightboxIndex + 1;
      if (nextIndex >= activeFilteredItems.length) nextIndex = 0;
      updateLightbox(nextIndex);
    });

    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });
  }

  // ==========================================
  // 10. Student & Parent Dashboard (Horizon Hub)
  // ==========================================
  const loginForm = document.getElementById('portal-login-form');
  const loginScreen = document.getElementById('portal-login-screen');
  const dashboardScreen = document.getElementById('portal-dashboard-screen');
  const loginErrorMsg = document.getElementById('login-error-msg');
  const logoutBtn = document.getElementById('portal-logout-btn');

  // Dashboard content anchors
  const dashUserAvatar = document.getElementById('dash-user-avatar');
  const dashUserRole = document.getElementById('dash-user-role');
  const dashUserName = document.getElementById('dash-user-name');
  
  const portAttendanceVal = document.getElementById('port-attendance-val');
  const portGpaVal = document.getElementById('port-gpa-val');
  const portCitizenshipVal = document.getElementById('port-citizenship-val');
  
  const portPendingFee = document.getElementById('port-pending-fee');
  const payNowBtn = document.getElementById('portal-pay-now-btn');
  const feeWidget = document.getElementById('portal-fee-widget');
  const gradesTbody = document.getElementById('portal-grades-tbody');

  // Checkout overlays
  const paymentModal = document.getElementById('portal-payment-modal');
  const closePaymentModalBtn = document.getElementById('close-payment-modal');
  const paymentForm = document.getElementById('demo-payment-form');
  const payModalAmount = document.getElementById('pay-modal-amount');
  
  const paymentSuccessModal = document.getElementById('portal-payment-success-modal');
  const closePaySuccessBtn = document.getElementById('close-pay-success-modal');
  const donePaySuccessBtn = document.getElementById('btn-pay-success-done');

  // Dynamic user session reference
  let authenticatedUser = null; 

  const populateDashboard = () => {
    if (!authenticatedUser) return;

    gradesTbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">Loading academic scorecard...</td></tr>';

    // Seed Profile Fields
    dashUserAvatar.innerText = authenticatedUser.avatar;
    dashUserRole.innerText = authenticatedUser.role === 'student' ? 'Student Hub' : 'Parent Portal';
    dashUserName.innerText = `Welcome Back, ${authenticatedUser.name}`;
    
    portAttendanceVal.innerText = authenticatedUser.attendance;
    portGpaVal.innerText = authenticatedUser.gpa;
    portCitizenshipVal.innerText = authenticatedUser.citizenship;

    // Fetch live academic grades records from REST API
    fetch(`/api/portal/grades/${authenticatedUser.role}`)
      .then(res => res.json())
      .then(data => {
        gradesTbody.innerHTML = '';
        if (data.success && data.grades.length > 0) {
          data.grades.forEach(row => {
            const tr = document.createElement('tr');
            const gradeClass = authenticatedUser.role === 'student' ? 'a' : 'b';
            tr.innerHTML = `
              <td style="font-weight: 600;">${row.subject}</td>
              <td><span class="grade-badge ${gradeClass}">${row.grade}</span></td>
              <td>${row.percent}</td>
              <td style="font-size: 0.85rem; color: var(--text-secondary);">${row.comment}</td>
            `;
            gradesTbody.appendChild(tr);
          });
        } else {
          gradesTbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No academic records found.</td></tr>';
        }
      })
      .catch(err => {
        console.error("API error loading grades:", err);
        gradesTbody.innerHTML = '<tr><td colspan="4" style="text-align: center; color: #dc2626;">Error communicating with grades ledger.</td></tr>';
      });

    // Fetch live outstanding dues ledger from REST API
    fetch(`/api/portal/billing/${authenticatedUser.role}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          const billing = data.billing;
          portPendingFee.innerText = `$${billing.outstanding.toFixed(2)}`;

          if (authenticatedUser.role === 'student') {
            feeWidget.style.display = 'block';
            payNowBtn.innerText = 'Contact Parent for Dues';
            payNowBtn.disabled = true;
            payNowBtn.style.cursor = 'not-allowed';
            payNowBtn.style.opacity = '0.6';
          } else {
            feeWidget.style.display = 'block';
            
            if (billing.outstanding <= 0) {
              payNowBtn.innerText = 'Fee Settled ✓';
              payNowBtn.style.backgroundColor = 'var(--success-color)';
              payNowBtn.disabled = true;
              payNowBtn.style.cursor = 'not-allowed';
              payNowBtn.style.opacity = '1';
            } else {
              payNowBtn.innerText = 'Pay Balance Now →';
              payNowBtn.style.backgroundColor = '';
              payNowBtn.disabled = false;
              payNowBtn.style.cursor = 'pointer';
              payNowBtn.style.opacity = '1';
            }
          }
        }
      })
      .catch(err => console.error("API error fetching billing:", err));
  };

  // Login handler
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const username = document.getElementById('port-username').value;
      const password = document.getElementById('port-password').value;

      fetch('/api/portal/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          loginErrorMsg.style.display = 'none';
          authenticatedUser = data.user;
          
          // Switch screens with smooth animation
          loginScreen.style.opacity = '0';
          setTimeout(() => {
            loginScreen.style.display = 'none';
            dashboardScreen.style.display = 'block';
            populateDashboard();
            
            setTimeout(() => {
              dashboardScreen.classList.add('active');
            }, 50);
          }, 300);
        } else {
          loginErrorMsg.innerText = data.message;
          loginErrorMsg.style.display = 'block';
        }
      })
      .catch(err => {
        console.error("REST Login Error:", err);
        loginErrorMsg.innerText = "Connection lost. Please make sure server.js is running.";
        loginErrorMsg.style.display = 'block';
      });
    });

    // Logout handler
    logoutBtn.addEventListener('click', () => {
      dashboardScreen.classList.remove('active');
      loginForm.reset();
      authenticatedUser = null;
      
      setTimeout(() => {
        dashboardScreen.style.display = 'none';
        loginScreen.style.display = 'block';
        setTimeout(() => loginScreen.style.opacity = '1', 50);
      }, 300);
    });

    // Pay balance modal triggers
    payNowBtn.addEventListener('click', () => {
      if (authenticatedUser && authenticatedUser.role === 'parent') {
        payModalAmount.value = portPendingFee.innerText;
        openModal(paymentModal);
      }
    });

    closePaymentModalBtn.addEventListener('click', () => closeModal(paymentModal));

    // Handle Payment Submission
    paymentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const cardNumber = document.getElementById('pay-card-number').value;
      const expiry = document.getElementById('pay-card-expiry').value;
      const cvv = document.getElementById('pay-card-cvv').value;
      const amount = parseFloat(payModalAmount.value.replace('$', ''));

      closeModal(paymentModal);

      fetch('/api/portal/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cardNumber,
          expiry,
          cvv,
          amount,
          role: authenticatedUser.role
        })
      })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          paymentForm.reset();
          populateDashboard(); // refresh dashboard dues from database
          openModal(paymentSuccessModal);
        } else {
          alert("Card Transaction Declined: " + data.message);
        }
      })
      .catch(err => {
        console.error("REST payment error:", err);
        alert("Transaction clearing failed. Server connection error.");
      });
    });

    const closeSuccess = () => closeModal(paymentSuccessModal);
    closePaySuccessBtn.addEventListener('click', closeSuccess);
    donePaySuccessBtn.addEventListener('click', closeSuccess);
  }

  // ==========================================
  // 11. FAQ Accordion Height Transitions
  // ==========================================
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    question.addEventListener('click', () => {
      const isAlreadyActive = item.classList.contains('active');

      // Close all other accordions
      faqItems.forEach(otherItem => {
        otherItem.classList.remove('active');
        otherItem.querySelector('.faq-answer').style.maxHeight = null;
      });

      if (!isAlreadyActive) {
        item.classList.add('active');
        // Set height dynamically based on content size for smooth sliding transition
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  // ==========================================
  // 12. Interactive Vector Campus Map Hover tooltip
  // ==========================================
  const mapLandmarks = document.querySelectorAll('.map-landmark');
  const mapTooltip = document.getElementById('map-location-tooltip');

  mapLandmarks.forEach(landmark => {
    landmark.addEventListener('mouseenter', (e) => {
      const locName = landmark.getAttribute('data-name');
      mapTooltip.innerText = locName;
      mapTooltip.style.opacity = '1';
    });

    landmark.addEventListener('mouseleave', () => {
      mapTooltip.style.opacity = '0';
    });
  });
});
