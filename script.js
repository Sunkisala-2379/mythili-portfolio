// Safety error interception boundary (avoids showing loading errors)
window.addEventListener('error', (event) => {
  // Handle asset loading failures (images, stylesheets, scripts)
  if (event.target && (event.target.tagName === 'IMG' || event.target.tagName === 'SCRIPT' || event.target.tagName === 'LINK')) {
    console.warn("Gracefully handled resource loading error for:", event.target.src || event.target.href);
    // If profile picture fails, ensure the fallback is displayed
    if (event.target.classList.contains('hero-profile-img')) {
      event.target.style.display = 'none';
      const fallback = document.getElementById('profile-fallback');
      if (fallback) fallback.style.display = 'flex';
    }
    event.preventDefault();
    return;
  }
  const msg = (event.message || '').toLowerCase();
  if (msg.includes('profile') || msg.includes('load') || msg.includes('fetch') || msg.includes('refresh')) {
    event.preventDefault();
    console.warn("Handled loading error gracefully:", event.message);
  }
}, true);

// Promise rejection safety handler
window.addEventListener('unhandledrejection', (event) => {
  const reason = String(event.reason || '').toLowerCase();
  if (reason.includes('profile') || reason.includes('load') || reason.includes('fetch') || reason.includes('refresh')) {
    event.preventDefault();
    console.warn("Handled unhandled rejection gracefully:", event.reason);
  }
});

document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================================================
     1. TYPING ANIMATION (HERO SECTION)
     ========================================================================== */
  const roles = [
    "Software Engineer",
    "Java Developer",
    "Full Stack Developer",
    "Problem Solver",
    "AWS Certified Professional"
  ];
  
  const typedRolesElement = document.getElementById('typedRoles');
  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typingSpeed = 100;
  
  function typeRole() {
    const currentRole = roles[roleIndex];
    
    if (isDeleting) {
      // Deleting characters
      typedRolesElement.textContent = currentRole.substring(0, charIndex - 1);
      charIndex--;
      typingSpeed = 50; // Delete faster
    } else {
      // Typing characters
      typedRolesElement.textContent = currentRole.substring(0, charIndex + 1);
      charIndex++;
      typingSpeed = 100; // Type standard speed
    }
    
    // Switch state triggers
    if (!isDeleting && charIndex === currentRole.length) {
      isDeleting = true;
      typingSpeed = 2000; // Pause at full string
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      typingSpeed = 500; // Brief pause before typing next
    }
    
    setTimeout(typeRole, typingSpeed);
  }
  
  // Start typing
  if (typedRolesElement) {
    typeRole();
  }

  /* ==========================================================================
     2. LIGHTWEIGHT PARTICLE NETWORK CANVAS
     ========================================================================== */
  const canvas = document.getElementById('particleCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    const maxParticles = 60;
    const connectionDist = 120;
    
    // Set canvas dimensions
    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      // Re-init particles on size shift to match density
      initParticles();
    }
    
    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = (Math.random() - 0.5) * 0.4;
        this.radius = Math.random() * 1.5 + 1;
      }
      
      update() {
        this.x += this.vx;
        this.y += this.vy;
        
        // Bounce off walls
        if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
        if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;
      }
      
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(139, 92, 246, 0.4)'; // Purple transparent
        ctx.fill();
      }
    }
    
    function initParticles() {
      particles = [];
      const densityAdjust = Math.min(canvas.width, 1200) / 1200; // scale down on mobile
      const count = Math.floor(maxParticles * densityAdjust);
      for (let i = 0; i < count; i++) {
        particles.push(new Particle());
      }
    }
    
    function drawConnections() {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < connectionDist) {
            const alpha = (1 - dist / connectionDist) * 0.08;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(6, 182, 212, ${alpha})`; // Cyan transparent lines
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
    }
    
    function animateParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      
      drawConnections();
      requestAnimationFrame(animateParticles);
    }
    
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    animateParticles();
  }

  /* ==========================================================================
     3. FLOATING NAVBAR STYLING & ACTIVE LINKS INDICATOR
     ========================================================================== */
  const header = document.querySelector('.header-navbar');
  const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
  const sections = document.querySelectorAll('section');
  const scrollProgress = document.getElementById('scrollProgress');
  
  // Scrolled navbar state & scroll progress bar
  window.addEventListener('scroll', () => {
    // 1. Scrolled Class
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    
    // 2. Scroll Progress Bar calculation
    const windowHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (windowHeight > 0 && scrollProgress) {
      const scrollPercent = (window.scrollY / windowHeight) * 100;
      scrollProgress.style.width = `${scrollPercent}%`;
    }
    
    // 3. Manual Section tracker if intersection observer is slow
    let currentActive = "";
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= sectionTop - 150) {
        currentActive = section.getAttribute('id');
      }
    });
    
    if (currentActive) {
      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentActive}`) {
          link.classList.add('active');
        }
      });
    }
  });

  // Smooth collapse navbar on link click (for mobile)
  const navItems = document.querySelectorAll('.navbar-nav .nav-link');
  const navbarCollapse = document.querySelector('.navbar-collapse');
  const navbarToggler = document.querySelector('.navbar-toggler');
  
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      if (navbarCollapse.classList.contains('show')) {
        navbarToggler.click(); // Close collapse
      }
    });
  });

  /* ==========================================================================
     4. SKILLS FILTER GRID SYSTEM
     ========================================================================== */
  const filterButtons = document.querySelectorAll('.skills-filter-container .btn-filter');
  const skillCards = document.querySelectorAll('.skills-grid .skill-card-wrapper');
  const skillsGrid = document.getElementById('skillsGrid');
  
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active button state
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const filterValue = btn.getAttribute('data-filter');
      
      // Animate and filter items
      skillCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          card.classList.remove('hide-item');
        } else {
          card.classList.add('hide-item');
        }
      });
      
      // Trigger dynamic layouts reflow
      setTimeout(() => {
        window.dispatchEvent(new Event('resize'));
      }, 500);
    });
  });

  /* ==========================================================================
     5. STATS NUMBER COUNT-UP ANIMATION
     ========================================================================== */
  const statNumbers = document.querySelectorAll('.stat-number');
  
  function animateStats(entries, observer) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const element = entry.target;
        const targetValue = parseInt(element.getAttribute('data-target'), 10);
        
        if (targetValue) {
          let count = 0;
          const duration = 1500; // ms
          const stepTime = Math.max(Math.floor(duration / targetValue), 10);
          
          const timer = setInterval(() => {
            count += Math.ceil(targetValue / (duration / stepTime));
            if (count >= targetValue) {
              element.textContent = `${targetValue}+`;
              clearInterval(timer);
            } else {
              element.textContent = `${count}+`;
            }
          }, stepTime);
          
          // Stop observing after animation starts
          observer.unobserve(element);
        }
      }
    });
  }
  
  const statsObserver = new IntersectionObserver(animateStats, {
    root: null,
    threshold: 0.1
  });
  
  statNumbers.forEach(num => statsObserver.observe(num));

  /* ==========================================================================
     6. SCROLL REVEAL (FADE-IN ANIMATIONS)
     ========================================================================== */
  const revealElements = document.querySelectorAll('.scroll-reveal');
  
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-active');
        observer.unobserve(entry.target); // Trigger once
      }
    });
  }, {
    root: null,
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px" // Reveal slightly before item comes fully into view
  });
  
  revealElements.forEach(el => revealObserver.observe(el));

  /* ==========================================================================
     7. PREMIUM CONTACT FORM VALIDATION & SIMULATION
     ========================================================================== */
  const form = document.getElementById('contactForm');
  const toast = document.getElementById('toastSuccess');
  const toastCloseBtn = document.getElementById('btn-toast-close');
  const submitBtn = document.getElementById('btn-submit-form');
  
  // Auto-hide toast setup
  let toastTimer;
  function showToast() {
    clearTimeout(toastTimer);
    toast.classList.add('show');
    toastTimer = setTimeout(() => {
      hideToast();
    }, 6000);
  }
  
  function hideToast() {
    toast.classList.remove('show');
  }
  
  if (toastCloseBtn) {
    toastCloseBtn.addEventListener('click', hideToast);
  }
  
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      let isValid = true;
      const inputs = form.querySelectorAll('.form-input-custom');
      
      inputs.forEach(input => {
        const group = input.parentElement;
        
        // Reset state
        group.classList.remove('is-invalid');
        
        // Validation check
        if (input.required && !input.value.trim()) {
          group.classList.add('is-invalid');
          isValid = false;
        } else if (input.type === 'email' && input.value.trim()) {
          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailPattern.test(input.value.trim())) {
            group.classList.add('is-invalid');
            isValid = false;
          }
        }
      });
      
      if (isValid) {
        // Toggle spinner state on button
        const btnText = submitBtn.querySelector('.btn-text');
        const btnSpinner = submitBtn.querySelector('.btn-spinner');
        
        btnText.classList.add('d-none');
        btnSpinner.classList.remove('d-none');
        submitBtn.disabled = true;
        
        // Mock API call transition latency (1.5 seconds)
        setTimeout(() => {
          // Log submission data locally
          const messageData = {
            name: document.getElementById('form-name').value,
            email: document.getElementById('form-email').value,
            subject: document.getElementById('form-subject').value,
            message: document.getElementById('form-message').value,
            timestamp: new Date().toISOString()
          };
          
          // Save mock submission to localstorage for audit details
          const existingMessages = JSON.parse(localStorage.getItem('mythili_messages') || '[]');
          existingMessages.push(messageData);
          localStorage.setItem('mythili_messages', JSON.stringify(existingMessages));
          
          // Reset button to initial state
          btnText.classList.remove('d-none');
          btnSpinner.classList.add('d-none');
          submitBtn.disabled = false;
          
          // Clear input contents
          form.reset();
          
          // Trigger Toast feedback
          showToast();
          
        }, 1500);
      }
    });
    
    // Remove invalid states on typing
    form.querySelectorAll('.form-input-custom').forEach(input => {
      input.addEventListener('input', () => {
        input.parentElement.classList.remove('is-invalid');
      });
    });
  }

});
