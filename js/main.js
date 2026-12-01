/* ==========================================================================
   EVENTIFY - Main JavaScript (main.js)
   Global UI interactions, mobile menu toggle, toast notifications, auth navbar state,
   and customer-only deep galaxy glow, floating particles & star specks
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const isAdminPage = window.location.pathname.endsWith('admin.html');
  if (isAdminPage) {
    document.body.classList.add('admin-page');
  } else {
    initCustomerGalaxyEffects();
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
      navbar.style.backgroundColor = 'rgba(5, 3, 13, 0.94)';
      navbar.style.boxShadow = '0 8px 32px rgba(124, 58, 237, 0.36)';
    } else {
      navbar.style.backgroundColor = 'rgba(5, 3, 13, 0.78)';
      navbar.style.boxShadow = 'none';
    }
  });

  updateNavbarAuthState();
});

function initCustomerGalaxyEffects() {
  if (document.getElementById('customerGalaxyLayer')) return;

  const layer = document.createElement('div');
  layer.id = 'customerGalaxyLayer';
  layer.className = 'customer-galaxy-layer';
  layer.setAttribute('aria-hidden', 'true');

  // Deep saturated galaxy nebula clouds
  layer.innerHTML = `
    <span class="galaxy-nebula nebula-purple"></span>
    <span class="galaxy-nebula nebula-magenta"></span>
    <span class="galaxy-nebula nebula-blue"></span>
  `;

  // Floating transparent galaxy particles (richer visibility)
  const particleCount = 38;
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('span');
    particle.className = 'galaxy-particle';

    const size = Math.floor(Math.random() * 15) + 6; // 6px - 20px
    const left = (Math.random() * 100).toFixed(2);
    const duration = (Math.random() * 11 + 9).toFixed(1);
    const delay = (Math.random() * -18).toFixed(1);
    const drift = (Math.random() * 130 - 65).toFixed(0) + 'px';
    const maxOpacity = (Math.random() * 0.45 + 0.32).toFixed(2);

    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${left}%`;
    particle.style.animationDuration = `${duration}s`;
    particle.style.animationDelay = `${delay}s`;
    particle.style.setProperty('--drift-x', drift);
    particle.style.setProperty('--particle-opacity', maxOpacity);

    layer.appendChild(particle);
  }

  // Twinkling galaxy star specks
  const starCount = 52;
  for (let s = 0; s < starCount; s++) {
    const star = document.createElement('span');
    star.className = 'galaxy-star';

    const starSize = Math.floor(Math.random() * 3) + 2; // 2px - 4px
    const top = (Math.random() * 100).toFixed(2);
    const left = (Math.random() * 100).toFixed(2);
    const twinkleDur = (Math.random() * 3 + 1.8).toFixed(1);
    const twinkleDelay = (Math.random() * -4).toFixed(1);

    star.style.width = `${starSize}px`;
    star.style.height = `${starSize}px`;
    star.style.top = `${top}%`;
    star.style.left = `${left}%`;
    star.style.animationDuration = `${twinkleDur}s`;
    star.style.animationDelay = `${twinkleDelay}s`;

    layer.appendChild(star);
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