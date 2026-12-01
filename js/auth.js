/* ==========================================================================
   EVENTIFY - Authentication, Profile & Booking History JavaScript (auth.js)
   Supports Customer and Admin accounts on login.html, signup.html,
   forgot-password.html, and profile.html
   ========================================================================== */

const EMAILJS_CONFIG = {
  publicKey: 'YOUR_EMAILJS_PUBLIC_KEY',
  serviceId: 'YOUR_EMAILJS_SERVICE_ID',
  templateId: 'YOUR_EMAILJS_TEMPLATE_ID'
};

if (window.emailjs && EMAILJS_CONFIG.publicKey !== 'YOUR_EMAILJS_PUBLIC_KEY') {
  emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });
}

function safeNotify(message, type = 'error') {
  if (typeof showToast === 'function') {
    showToast(message, type);
  } else {
    alert(message);
  }
}

function setFieldError(groupEl, message) {
  if (!groupEl) return;
  groupEl.classList.add('error');
  const errEl = groupEl.querySelector('.error-message');
  if (errEl && message) {
    errEl.textContent = message;
  }
}

function clearFieldError(groupEl, defaultMessage) {
  if (!groupEl) return;
  groupEl.classList.remove('error');
  const errEl = groupEl.querySelector('.error-message');
  if (errEl && defaultMessage) {
    errEl.textContent = defaultMessage;
  }
}

function initializeDemoAccounts() {
  const defaultAccounts = [
    {
      id: 'adm-1',
      name: 'Admin One',
      username: 'admin1',
      email: 'admin1@eventify.edu',
      password: 'password123',
      role: 'admin',
      mustChangePassword: false
    },
    {
      id: 'adm-2',
      name: 'Admin Two',
      username: 'admin2',
      email: 'admin2@eventify.edu',
      password: 'password123',
      role: 'admin',
      mustChangePassword: false
    },
    {
      id: 'usr-1',
      name: 'John Doe',
      username: 'johndoe',
      email: 'john@example.com',
      password: 'password123',
      role: 'customer',
      mustChangePassword: false
    }
  ];

  let existing = [];
  try {
    existing = JSON.parse(localStorage.getItem('eventify_users')) || [];
  } catch (_) {
    existing = [];
  }

  if (!Array.isArray(existing) || existing.length === 0) {
    localStorage.setItem('eventify_users', JSON.stringify(defaultAccounts));
    return;
  }

  let updated = false;
  defaultAccounts.forEach(acc => {
    const found = existing.some(
      u =>
        (u.username && u.username.toLowerCase() === acc.username.toLowerCase()) ||
        (u.email && u.email.toLowerCase() === acc.email.toLowerCase())
    );
    if (!found) {
      existing.push(acc);
      updated = true;
    } else {
      existing.forEach(u => {
        if (!u.role && u.username) {
          u.role = u.username.toLowerCase().startsWith('admin') ? 'admin' : 'customer';
          updated = true;
        }
      });
    }
  });

  if (updated) {
    localStorage.setItem('eventify_users', JSON.stringify(existing));
  }
}

function getStoredUsers() {
  try {
    return JSON.parse(localStorage.getItem('eventify_users')) || [];
  } catch (_) {
    return [];
  }
}

function saveStoredUsers(users) {
  localStorage.setItem('eventify_users', JSON.stringify(users));
}

function getActiveUser() {
  try {
    return JSON.parse(localStorage.getItem('eventify_current_user')) || null;
  } catch (_) {
    return null;
  }
}

function saveActiveUser(user) {
  if (user) {
    localStorage.setItem('eventify_current_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('eventify_current_user');
  }
}

function generateTempPassword(length = 8) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#';
  let pass = '';
  for (let i = 0; i < length; i++) {
    pass += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pass;
}

async function sendTemporaryPasswordEmail(user, tempPassword) {
  const hasConfig =
    window.emailjs &&
    EMAILJS_CONFIG.publicKey !== 'YOUR_EMAILJS_PUBLIC_KEY' &&
    EMAILJS_CONFIG.serviceId !== 'YOUR_EMAILJS_SERVICE_ID' &&
    EMAILJS_CONFIG.templateId !== 'YOUR_EMAILJS_TEMPLATE_ID';

  if (!hasConfig) {
    return { sent: false };
  }

  await emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, {
    to_email: user.email,
    to_name: user.name || user.username,
    temp_password: tempPassword
  });

  return { sent: true };
}

function renderCustomerBookingHistory(user) {
  const container = document.getElementById('bookingHistoryContainer');
  const countBadge = document.getElementById('bookingCountBadge');
  if (!container) return;

  let allBookings = [];
  try {
    allBookings = JSON.parse(localStorage.getItem('eventify_bookings')) || [];
  } catch (_) {
    allBookings = [];
  }

  const userEmail = (user.email || '').toLowerCase();
  const myBookings = allBookings.filter(
    b =>
      (b.userId && user.id && b.userId === user.id) ||
      (b.accountEmail && b.accountEmail.toLowerCase() === userEmail) ||
      (b.customerEmail && b.customerEmail.toLowerCase() === userEmail)
  );

  if (countBadge) {
    countBadge.textContent = `${myBookings.length} Reservation${myBookings.length === 1 ? '' : 's'}`;
  }

  if (myBookings.length === 0) {
    container.innerHTML = `
      <div class="empty-history-box">
        <i class="fa-solid fa-ticket" style="font-size: 2.25rem; color: var(--text-secondary); margin-bottom: 0.75rem;"></i>
        <h4 style="font-size: 1.1rem; margin-bottom: 0.35rem;">No Ticket Reservations Yet</h4>
        <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1.25rem;">
          Once you reserve tickets for an event, your official receipts will appear here.
        </p>
        <a href="events.html" class="btn btn-primary" style="padding: 0.6rem 1.25rem; font-size: 0.9rem;">
          <i class="fa-solid fa-compass"></i> Explore Events
        </a>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="history-list">
      ${myBookings
        .map(booking => {
          const formattedEventDate = new Date(booking.eventDate).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          });

          return `
            <div class="history-item-card">
              <div class="history-item-main">
                <img src="${booking.eventImage || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=400&q=80'}" alt="${booking.eventName}" class="history-event-thumb">
                <div class="history-item-info">
                  <div class="history-ref-row">
                    <span class="history-ref-code">${booking.reference}</span>
                    <span class="history-paid-badge"><i class="fa-solid fa-check"></i> PAID</span>
                  </div>
                  <h4>${booking.eventName}</h4>
                  <p class="history-meta-line">
                    <span><i class="fa-solid fa-calendar-days"></i> ${formattedEventDate}</span>
                    <span><i class="fa-solid fa-location-dot"></i> ${booking.eventVenue}</span>
                  </p>
                  <p class="history-meta-line">
                    <span><i class="fa-solid fa-ticket"></i> ${booking.ticketType} Pass (x${booking.quantity})</span>
                    <span><i class="fa-solid fa-wallet"></i> ${booking.paymentMethod}</span>
                  </p>
                </div>
              </div>

              <div class="history-item-actions">
                <div class="history-total">
                  <span style="font-size: 0.78rem; color: var(--text-secondary); display: block;">Total Paid</span>
                  <strong style="color: #10B981; font-size: 1.15rem;">₱${Number(booking.totalAmount).toLocaleString()}</strong>
                </div>
                <a href="confirmation.html?ref=${encodeURIComponent(booking.reference)}" class="btn btn-outline" style="padding: 0.55rem 1rem; font-size: 0.85rem;">
                  <i class="fa-solid fa-receipt"></i> View Receipt
                </a>
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

function setupPasswordToggle(buttonId, inputId, iconId) {
  const btn = document.getElementById(buttonId);
  const input = document.getElementById(inputId);
  const icon = document.getElementById(iconId);

  if (btn && input) {
    btn.addEventListener('click', () => {
      const showText = input.type === 'password';
      input.type = showText ? 'text' : 'password';
      if (icon) {
        icon.classList.toggle('fa-eye', !showText);
        icon.classList.toggle('fa-eye-slash', showText);
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  try {
    initializeDemoAccounts();
  } catch (err) {
    console.error('Demo account init warning:', err);
  }

  setupPasswordToggle('toggleLoginPassword', 'loginPassword', 'loginEyeIcon');
  setupPasswordToggle('toggleSignupPassword', 'signupPassword', 'signupEyeIcon');
  setupPasswordToggle('toggleConfirmPassword', 'signupConfirmPassword', 'confirmEyeIcon');
  setupPasswordToggle('toggleCurrentPassword', 'currentPassword', 'currentEyeIcon');
  setupPasswordToggle('toggleNewPassword', 'newPassword', 'newEyeIcon');
  setupPasswordToggle('toggleConfirmNewPassword', 'confirmNewPassword', 'confirmNewEyeIcon');

  // =========================================================================
  // LOGIN FORM
  // =========================================================================
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.setAttribute('novalidate', 'true');

    const identifier = document.getElementById('loginIdentifier');
    const password = document.getElementById('loginPassword');
    const identifierGroup = document.getElementById('loginIdentifierGroup');
    const passwordGroup = document.getElementById('loginPasswordGroup');

    identifier?.addEventListener('input', () => clearFieldError(identifierGroup));
    password?.addEventListener('input', () => clearFieldError(passwordGroup));

    loginForm.addEventListener('submit', e => {
      e.preventDefault();
      let isValid = true;

      clearFieldError(identifierGroup, 'Please enter your email or username.');
      clearFieldError(passwordGroup, 'Please enter your password.');

      const idVal = identifier ? identifier.value.trim() : '';
      const pwdVal = password ? password.value : '';

      if (!idVal) {
        setFieldError(identifierGroup, 'Please enter your email or username.');
        isValid = false;
      }

      if (!pwdVal) {
        setFieldError(passwordGroup, 'Please enter your password.');
        isValid = false;
      }

      if (!isValid) {
        safeNotify('Please fill in all required login fields.', 'error');
        return;
      }

      const users = getStoredUsers();
      const query = idVal.toLowerCase();

      const matchedUser = users.find(
        u =>
          ((u.email && u.email.toLowerCase() === query) ||
            (u.username && u.username.toLowerCase() === query)) &&
          u.password === pwdVal
      );

      if (!matchedUser) {
        setFieldError(identifierGroup, 'Invalid email/username or password.');
        setFieldError(passwordGroup, 'Invalid email/username or password.');
        safeNotify('Invalid credentials. Try johndoe or admin1 with password123.', 'error');
        return;
      }

      saveActiveUser(matchedUser);

      if (matchedUser.role === 'admin') {
        if (typeof addAdminLog === 'function') {
          addAdminLog(`Admin "${matchedUser.name} (@${matchedUser.username})" logged in`);
        }
        safeNotify(`Welcome, ${matchedUser.name}! Redirecting to Admin Dashboard...`, 'success');
        setTimeout(() => {
          window.location.href = 'admin.html';
        }, 900);
        return;
      }

      if (matchedUser.mustChangePassword) {
        safeNotify('Signed in with temporary password. Please update it in your Profile.', 'success');
        setTimeout(() => {
          window.location.href = 'profile.html?changePassword=1';
        }, 900);
      } else {
        safeNotify(`Welcome back, ${matchedUser.name}! Login successful.`, 'success');
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 900);
      }
    });
  }

  // =========================================================================
  // SIGN UP FORM
  // =========================================================================
  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.setAttribute('novalidate', 'true');

    const name = document.getElementById('signupName');
    const username = document.getElementById('signupUsername');
    const email = document.getElementById('signupEmail');
    const password = document.getElementById('signupPassword');
    const confirmPassword = document.getElementById('signupConfirmPassword');
    const termsCheckbox =
      document.getElementById('termsCheckbox') ||
      document.getElementById('agreeTerms') ||
      signupForm.querySelector('input[type="checkbox"]');

    const nameGroup = document.getElementById('signupNameGroup');
    const usernameGroup = document.getElementById('signupUsernameGroup');
    const emailGroup = document.getElementById('signupEmailGroup');
    const passwordGroup = document.getElementById('signupPasswordGroup');
    const confirmPasswordGroup = document.getElementById('signupConfirmPasswordGroup');
    const termsGroup =
      document.getElementById('termsGroup') ||
      termsCheckbox?.closest('.form-group') ||
      termsCheckbox?.parentElement;

    name?.addEventListener('input', () => clearFieldError(nameGroup));
    username?.addEventListener('input', () => clearFieldError(usernameGroup));
    email?.addEventListener('input', () => clearFieldError(emailGroup));
    password?.addEventListener('input', () => clearFieldError(passwordGroup));
    confirmPassword?.addEventListener('input', () => clearFieldError(confirmPasswordGroup));
    termsCheckbox?.addEventListener('change', () => {
      if (termsCheckbox.checked) {
        clearFieldError(termsGroup);
      }
    });

    signupForm.addEventListener('submit', e => {
      e.preventDefault();
      let isValid = true;

      clearFieldError(nameGroup, 'Full name is required.');
      clearFieldError(usernameGroup, 'Username is required.');
      clearFieldError(emailGroup, 'Please enter a valid email address.');
      clearFieldError(passwordGroup, 'Password must be at least 6 characters.');
      clearFieldError(confirmPasswordGroup, 'Passwords do not match.');
      clearFieldError(termsGroup, 'You must agree to the Terms and Conditions.');

      const fullNameVal = name ? name.value.trim() : '';
      const unameVal = username ? username.value.trim() : '';
      const emailVal = email ? email.value.trim().toLowerCase() : '';
      const pwdVal = password ? password.value : '';
      const confirmVal = confirmPassword ? confirmPassword.value : '';
      const agreedToTerms = termsCheckbox ? Boolean(termsCheckbox.checked) : true;

      if (!fullNameVal) {
        setFieldError(nameGroup, 'Full name is required.');
        isValid = false;
      }

      const users = getStoredUsers();
      const unameLower = unameVal.toLowerCase();
      const usernameExists = users.some(
        u => u.username && u.username.toLowerCase() === unameLower
      );

      if (!unameVal) {
        setFieldError(usernameGroup, 'Username is required.');
        isValid = false;
      } else if (usernameExists) {
        setFieldError(usernameGroup, 'Username is already taken.');
        isValid = false;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const emailExists = users.some(
        u => u.email && u.email.toLowerCase() === emailVal
      );

      if (!emailVal || !emailRegex.test(emailVal)) {
        setFieldError(emailGroup, 'Please enter a valid email address.');
        isValid = false;
      } else if (emailExists) {
        setFieldError(emailGroup, 'Email is already registered.');
        isValid = false;
      }

      if (!pwdVal) {
        setFieldError(passwordGroup, 'Password is required.');
        isValid = false;
      } else if (pwdVal.length < 6) {
        setFieldError(passwordGroup, 'Password must be at least 6 characters.');
        isValid = false;
      }

      if (!confirmVal) {
        setFieldError(confirmPasswordGroup, 'Please confirm your password.');
        isValid = false;
      } else if (confirmVal !== pwdVal) {
        setFieldError(confirmPasswordGroup, 'Passwords do not match.');
        isValid = false;
      }

      if (!agreedToTerms) {
        setFieldError(termsGroup, 'Please check the Terms & Conditions box before creating an account.');
        isValid = false;
      }

      if (!isValid) {
        safeNotify(
          !agreedToTerms
            ? 'Please agree to the Terms & Conditions to create an account.'
            : 'Please fix the highlighted fields in the form.',
          'error'
        );
        return;
      }

      const newUser = {
        id: 'usr-' + Date.now(),
        name: fullNameVal,
        username: unameVal,
        email: emailVal,
        password: pwdVal,
        role: 'customer',
        mustChangePassword: false
      };

      users.push(newUser);
      saveStoredUsers(users);
      saveActiveUser(newUser);

      safeNotify('Account created successfully! Redirecting...', 'success');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 900);
    });
  }

  // =========================================================================
  // FORGOT PASSWORD FORM
  // =========================================================================
  const forgotForm = document.getElementById('forgotForm');
  if (forgotForm) {
    forgotForm.setAttribute('novalidate', 'true');

    forgotForm.addEventListener('submit', async e => {
      e.preventDefault();
      const emailInput = document.getElementById('forgotEmail');
      const emailGroup = document.getElementById('forgotEmailGroup');
      const submitBtn = document.getElementById('forgotSubmitBtn');
      const box = document.getElementById('tempPasswordBox');
      const valEl = document.getElementById('tempPasswordValue');

      clearFieldError(emailGroup, 'Please enter a valid email address.');

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const emailVal = emailInput ? emailInput.value.trim().toLowerCase() : '';

      if (!emailVal || !emailRegex.test(emailVal)) {
        setFieldError(emailGroup, 'Please enter a valid email address.');
        safeNotify('Please enter a valid email address.', 'error');
        return;
      }

      const users = getStoredUsers();
      const userIndex = users.findIndex(u => u.email && u.email.toLowerCase() === emailVal);

      if (userIndex === -1) {
        setFieldError(emailGroup, 'Email address not found in our records.');
        safeNotify('Email address not found in our records.', 'error');
        return;
      }

      const tempPassword = generateTempPassword(8);
      users[userIndex].password = tempPassword;
      users[userIndex].mustChangePassword = true;
      saveStoredUsers(users);

      const active = getActiveUser();
      if (active && active.email && active.email.toLowerCase() === emailVal) {
        saveActiveUser(users[userIndex]);
      }

      if (submitBtn) submitBtn.disabled = true;

      try {
        const result = await sendTemporaryPasswordEmail(users[userIndex], tempPassword);
        if (box && valEl) {
          valEl.textContent = tempPassword;
          box.style.display = 'block';
        }
        if (result.sent) {
          safeNotify(`Temporary password sent to ${users[userIndex].email}!`, 'success');
        } else {
          safeNotify('Temporary password generated! Use it to log in and update Profile.', 'success');
        }
      } catch (_) {
        if (box && valEl) {
          valEl.textContent = tempPassword;
          box.style.display = 'block';
        }
        safeNotify('Temporary password generated! Use it to log in and update Profile.', 'success');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  // =========================================================================
  // PROFILE PAGE
  // =========================================================================
  const profileInfoForm = document.getElementById('profileInfoForm');
  const changePasswordForm = document.getElementById('changePasswordForm');

  if (profileInfoForm || changePasswordForm) {
    let currentUser = getActiveUser();
    if (!currentUser) {
      window.location.href = 'login.html';
      return;
    }

    const displayName = document.getElementById('profileNameDisplay');
    const displaySub = document.getElementById('profileSubDisplay');
    const displayAvatar = document.getElementById('profileBigAvatar');
    const tempBanner = document.getElementById('tempPasswordBanner');

    const nameInput = document.getElementById('profileName');
    const usernameInput = document.getElementById('profileUsername');
    const emailInput = document.getElementById('profileEmail');

    function syncProfileUI(user) {
      const initials = user.name
        ? user.name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2)
        : 'U';

      if (displayName) displayName.textContent = user.name;
      if (displaySub) displaySub.textContent = `@${user.username} • ${user.email}`;
      if (displayAvatar) displayAvatar.textContent = initials;
      if (nameInput) nameInput.value = user.name;
      if (usernameInput) usernameInput.value = user.username;
      if (emailInput) emailInput.value = user.email;
      if (tempBanner) {
        tempBanner.style.display = user.mustChangePassword ? 'flex' : 'none';
      }
      renderCustomerBookingHistory(user);
    }

    syncProfileUI(currentUser);

    if (profileInfoForm) {
      profileInfoForm.setAttribute('novalidate', 'true');
      profileInfoForm.addEventListener('submit', e => {
        e.preventDefault();
        let isValid = true;

        const nameGroup = document.getElementById('profileNameGroup');
        const usernameGroup = document.getElementById('profileUsernameGroup');
        const emailGroup = document.getElementById('profileEmailGroup');

        clearFieldError(nameGroup, 'Full name is required.');
        clearFieldError(usernameGroup, 'Username is required.');
        clearFieldError(emailGroup, 'Please enter a valid email.');

        const newName = nameInput ? nameInput.value.trim() : '';
        const newUsername = usernameInput ? usernameInput.value.trim() : '';
        const newEmail = emailInput ? emailInput.value.trim().toLowerCase() : '';
        const users = getStoredUsers();

        if (!newName) {
          setFieldError(nameGroup, 'Full name is required.');
          isValid = false;
        }

        const usernameTaken = users.some(
          u =>
            u.email &&
            u.username &&
            u.email.toLowerCase() !== currentUser.email.toLowerCase() &&
            u.username.toLowerCase() === newUsername.toLowerCase()
        );
        if (!newUsername) {
          setFieldError(usernameGroup, 'Username is required.');
          isValid = false;
        } else if (usernameTaken) {
          setFieldError(usernameGroup, 'Username is already taken.');
          isValid = false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const emailTaken = users.some(
          u =>
            u.email &&
            u.email.toLowerCase() !== currentUser.email.toLowerCase() &&
            u.email.toLowerCase() === newEmail
        );
        if (!newEmail || !emailRegex.test(newEmail)) {
          setFieldError(emailGroup, 'Please enter a valid email.');
          isValid = false;
        } else if (emailTaken) {
          setFieldError(emailGroup, 'Email is already used by another account.');
          isValid = false;
        }

        if (!isValid) {
          safeNotify('Please fix the profile form errors.', 'error');
          return;
        }

        const idx = users.findIndex(
          u => u.email && u.email.toLowerCase() === currentUser.email.toLowerCase()
        );
        if (idx !== -1) {
          const oldEmail = users[idx].email.toLowerCase();
          users[idx].name = newName;
          users[idx].username = newUsername;
          users[idx].email = newEmail;
          saveStoredUsers(users);

          let allBookings = [];
          try {
            allBookings = JSON.parse(localStorage.getItem('eventify_bookings')) || [];
          } catch (_) {
            allBookings = [];
          }

          const updatedBookings = allBookings.map(b => {
            if (
              (b.userId && b.userId === users[idx].id) ||
              (b.accountEmail && b.accountEmail.toLowerCase() === oldEmail)
            ) {
              return { ...b, accountEmail: newEmail };
            }
            return b;
          });
          localStorage.setItem('eventify_bookings', JSON.stringify(updatedBookings));

          currentUser = users[idx];
          saveActiveUser(currentUser);
          syncProfileUI(currentUser);
          if (typeof updateNavbarAuthState === 'function') updateNavbarAuthState();
          safeNotify('Profile information updated!', 'success');
        }
      });
    }

    if (changePasswordForm) {
      changePasswordForm.setAttribute('novalidate', 'true');
      changePasswordForm.addEventListener('submit', e => {
        e.preventDefault();
        let isValid = true;

        const currentPassInput = document.getElementById('currentPassword');
        const newPassInput = document.getElementById('newPassword');
        const confirmNewPassInput = document.getElementById('confirmNewPassword');

        const currentPassGroup = document.getElementById('currentPasswordGroup');
        const newPassGroup = document.getElementById('newPasswordGroup');
        const confirmNewPassGroup = document.getElementById('confirmNewPasswordGroup');

        clearFieldError(currentPassGroup, 'Current password is incorrect.');
        clearFieldError(newPassGroup, 'New password must be at least 6 characters.');
        clearFieldError(confirmNewPassGroup, 'Passwords do not match.');

        const users = getStoredUsers();
        const idx = users.findIndex(
          u => u.email && u.email.toLowerCase() === currentUser.email.toLowerCase()
        );
        const latestUser = idx !== -1 ? users[idx] : currentUser;

        if (!currentPassInput || currentPassInput.value !== latestUser.password) {
          setFieldError(currentPassGroup, 'Current password is incorrect.');
          isValid = false;
        }

        if (!newPassInput || newPassInput.value.length < 6) {
          setFieldError(newPassGroup, 'New password must be at least 6 characters.');
          isValid = false;
        }

        if (
          !confirmNewPassInput ||
          !newPassInput ||
          confirmNewPassInput.value !== newPassInput.value ||
          confirmNewPassInput.value === ''
        ) {
          setFieldError(confirmNewPassGroup, 'Passwords do not match.');
          isValid = false;
        }

        if (!isValid) {
          safeNotify('Please check your password fields.', 'error');
          return;
        }

        if (idx !== -1) {
          users[idx].password = newPassInput.value;
          users[idx].mustChangePassword = false;
          saveStoredUsers(users);
          currentUser = users[idx];
          saveActiveUser(currentUser);
          syncProfileUI(currentUser);
          changePasswordForm.reset();
          safeNotify('Password changed successfully!', 'success');
        }
      });
    }
  }
});