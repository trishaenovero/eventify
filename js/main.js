/* ==========================================================================
   EVENTIFY - Main JavaScript (main.js)
   Global UI interactions, mobile menu toggle, toast notifications, auth navbar state,
   and customer-only floating particles & ambient glow layer
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const isAdminPage = window.location.pathname.endsWith('admin.html');
  if (isAdminPage) {
    document.body.classList.add('admin-page');
  } else {
    initCustomerAmbientEffects();
  }

  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');

  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      const icon = mobileMenuBtn.querySelector('i');
      if (navLinks.classList.contains('active')) {
        icon.classList.remove('fa-bars');
        icon.classList.add('fa-xmark');
      } else {
        icon.classList.remove('fa-xmark');
        icon.classList.add('fa-bars');
      }
    });
  }

  const navbar = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    if (!navbar) return;
    if (window.scrollY > 50) {
      navbar.style.backgroundColor = 'rgba(8, 11, 20, 0.92)';
      navbar.style.boxShadow = '0 4px 24px rgba(139, 92, 246, 0.22)';
    } else {
      navbar.style.backgroundColor = 'rgba(8, 11, 20, 0.78)';
      navbar.style.boxShadow = 'none';
    }
  });

  updateNavbarAuthState();
});

function initCustomerAmbientEffects() {
  if (document.getElementById('customerAmbientLayer')) return;

  const layer = document.createElement('div');
  layer.id = 'customerAmbientLayer';
  layer.className = 'customer-ambient-layer';
  layer.setAttribute('aria-hidden', 'true');

  // Soft purple/blue glowing orbs
  layer.innerHTML = `
    <span class="glow-orb glow-orb-purple"></span>
    <span class="glow-orb glow-orb-blue"></span>
    <span class="glow-orb glow-orb-violet"></span>
  `;

  // Transparent floating particles
  const particleCount = 24;
  for (let i = 0; i < particleCount; i++) {
    const dot = document.createElement('span');
    dot.className = 'floating-particle';

    const size = Math.floor(Math.random() * 10) + 5; // 5px - 14px
    const left = Math.random() * 100;
    const duration = (Math.random() * 14 + 12).toFixed(1);
    const delay = (Math.random() * -18).toFixed(1);
    const drift = (Math.random() * 90 - 45).toFixed(0) + 'px';
    const opacity = (Math.random() * 0.25 + 0.12).toFixed(2);

    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.left = `${left}%`;
    dot.style.animationDuration = `${duration}s`;
    dot.style.animationDelay = `${delay}s`;
    dot.style.setProperty('--drift-x', drift);
    dot.style.setProperty('--particle-opacity', opacity);

    layer.appendChild(dot);
  }

  document.body.prepend(layer);
}

function updateNavbarAuthState() {
  const navAuthContainers = document.querySelectorAll('.nav-auth');
  const currentUser = JSON.parse(localStorage.getItem('eventify_current_user'));
  const isAdminPage = window.location.pathname.endsWith('admin.html');

  document.querySelectorAll('#navLinks').forEach(nav => {
    const existingAdminLink = nav.querySelector('a[href="admin.html"]');
    const authDiv = nav.querySelector('.nav-auth');

    if (isAdminPage) {
      nav.querySelectorAll('a:not(.nav-auth a)').forEach(link => {
        if (!link.getAttribute('href')?.endsWith('admin.html')) {
          link.remove();
        }
      });
      return;
    }

    if (currentUser && currentUser.role === 'admin') {
      if (!existingAdminLink && authDiv) {
        const link = document.createElement('a');
        link.href = 'admin.html';
        link.textContent = 'Admin Panel';
        nav.insertBefore(link, authDiv);
      }
    } else if (existingAdminLink) {
      existingAdminLink.remove();
    }
  });

  navAuthContainers.forEach(container => {
    if (currentUser) {
      const initials = currentUser.name
        ? currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        : 'U';

      const targetPage = currentUser.role === 'admin' ? 'admin.html' : 'profile.html';
      const badgeText = currentUser.role === 'admin' ? 'Admin' : 'Profile';

      container.innerHTML = `
        <div class="user-profile-menu">
          <a href="${targetPage}" class="profile-nav-link" title="${currentUser.name}">
            <span class="user-avatar-circle">${initials}</span>
            <span class="profile-nav-label">${badgeText}</span>
          </a>
          <button class="logout-btn" id="logoutBtnNav" title="Logout Account">
            <i class="fa-solid fa-right-from-bracket"></i> Logout
          </button>
        </div>
      `;

      const logoutBtn = container.querySelector('#logoutBtnNav');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
          localStorage.removeItem('eventify_current_user');
          showToast('Logged out successfully.', 'success');
          setTimeout(() => {
            window.location.href = isAdminPage ? 'login.html' : 'index.html';
          }, 1000);
        });
      }
    } else {
      container.innerHTML = `
        <a href="login.html" class="btn btn-outline">Login</a>
        <a href="signup.html" class="btn btn-primary">Sign Up</a>
      `;
    }
  });
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  const icon = type === 'success'
    ? '<i class="fa-solid fa-circle-check" style="font-size: 1.25rem;"></i>'
    : '<i class="fa-solid fa-circle-exclamation" style="font-size: 1.25rem;"></i>';

  toast.innerHTML = `${icon}<span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'slideIn 0.3s ease reverse forwards';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}