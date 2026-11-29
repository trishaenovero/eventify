/* ==========================================================================
   EVENTIFY - Main JavaScript (main.js)
   Global UI interactions, mobile menu toggle, toast notifications, auth navbar state
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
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
    if (window.scrollY > 50) {
      navbar.style.backgroundColor = 'rgba(8, 11, 20, 0.95)';
      navbar.style.boxShadow = '0 4px 20px rgba(0,0,0,0.3)';
    } else {
      navbar.style.backgroundColor = 'rgba(8, 11, 20, 0.85)';
      navbar.style.boxShadow = 'none';
    }
  });

  updateNavbarAuthState();
});

function updateNavbarAuthState() {
  const navAuthContainers = document.querySelectorAll('.nav-auth');
  const currentUser = JSON.parse(localStorage.getItem('eventify_current_user'));

  navAuthContainers.forEach(container => {
    if (currentUser) {
      const initials = currentUser.name
        ? currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        : 'U';

      container.innerHTML = `
        <div class="user-profile-menu">
          <a href="profile.html" class="profile-nav-link" title="View / Edit Profile">
            <span class="user-avatar-circle">${initials}</span>
            <span class="profile-nav-label">Profile</span>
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
            window.location.href = 'index.html';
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