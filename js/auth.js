/* ==========================================================================
   EVENTIFY - Authentication & Profile JavaScript (auth.js)
   Handles login, signup, forgot password temp email, profile edit & password change
   ========================================================================== */

const EMAILJS_CONFIG = {
  publicKey: 'YOUR_EMAILJS_PUBLIC_KEY',
  serviceId: 'YOUR_EMAILJS_SERVICE_ID',
  templateId: 'YOUR_EMAILJS_TEMPLATE_ID'
};

if (window.emailjs && EMAILJS_CONFIG.publicKey !== 'YOUR_EMAILJS_PUBLIC_KEY') {
  emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });
}

function initializeDemoAccounts() {
  if (!localStorage.getItem('eventify_users')) {
    const demoUsers = [
      {
        id: 'usr-1',
        name: 'Admin User',
        username: 'admin',
        email: 'admin@eventify.edu',
        password: 'password123',
        mustChangePassword: false
      },
      {
        id: 'usr-2',
        name: 'John Doe',
        username: 'johndoe',
        email: 'john@example.com',
        password: 'password123',
        mustChangePassword: false
      }
    ];
    localStorage.setItem('eventify_users', JSON.stringify(demoUsers));
  }
}

function getStoredUsers() {
  return JSON.parse(localStorage.getItem('eventify_users')) || [];
}

function saveStoredUsers(users) {
  localStorage.setItem('eventify_users', JSON.stringify(users));
}

function getActiveUser() {
  return JSON.parse(localStorage.getItem('eventify_current_user')) || null;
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

document.addEventListener('DOMContentLoaded', () => {
  initializeDemoAccounts();

  setupPasswordToggle('toggleLoginPassword', 'loginPassword', 'loginEyeIcon');
  setupPasswordToggle('toggleSignupPassword', 'signupPassword', 'signupEyeIcon');
  setupPasswordToggle('toggleConfirmPassword', 'signupConfirmPassword', 'confirmEyeIcon');
  setupPasswordToggle('toggleCurrentPassword', 'currentPassword', 'currentEyeIcon');
  setupPasswordToggle('toggleNewPassword', 'newPassword', 'newEyeIcon');
  setupPasswordToggle('toggleConfirmNewPassword', 'confirmNewPassword', 'confirmNewEyeIcon');

  // LOGIN
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      const identifier = document.getElementById('loginIdentifier');
      const password = document.getElementById('loginPassword');
      const identifierGroup = document.getElementById('loginIdentifierGroup');
      const passwordGroup = document.getElementById('loginPasswordGroup');

      identifierGroup.classList.remove('error');
      passwordGroup.classList.remove('error');

      if (identifier.value.trim() === '') {
        identifierGroup.classList.add('error');
        isValid = false;
      }

      if (password.value.trim() === '') {
        passwordGroup.classList.add('error');
        isValid = false;
      }

      if (!isValid) return;

      const users = getStoredUsers();
      const query = identifier.value.trim().toLowerCase();
      const pwd = password.value;

      const matchedUser = users.find(
        u => (u.email.toLowerCase() === query || u.username.toLowerCase() === query) && u.password === pwd
      );

      if (matchedUser) {
        saveActiveUser(matchedUser);
        if (matchedUser.mustChangePassword) {
          showToast('Signed in with temporary password. Please update it in your Profile.', 'success');
          setTimeout(() => {
            window.location.href = 'profile.html?changePassword=1';
          }, 1200);
        } else {
          showToast(`Welcome back, ${matchedUser.name}! Login successful.`, 'success');
          setTimeout(() => {
            window.location.href = 'index.html';
          }, 1200);
        }
      } else {
        showToast('Invalid email/username or password. Try admin / password123', 'error');
        identifierGroup.classList.add('error');
        passwordGroup.classList.add('error');
      }
    });
  }

  // SIGN UP
  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      const name = document.getElementById('signupName');
      const username = document.getElementById('signupUsername');
      const email = document.getElementById('signupEmail');
      const password = document.getElementById('signupPassword');
      const confirmPassword = document.getElementById('signupConfirmPassword');
      const termsCheckbox = document.getElementById('termsCheckbox');

      const nameGroup = document.getElementById('signupNameGroup');
      const usernameGroup = document.getElementById('signupUsernameGroup');
      const emailGroup = document.getElementById('signupEmailGroup');
      const passwordGroup = document.getElementById('signupPasswordGroup');
      const confirmPasswordGroup = document.getElementById('signupConfirmPasswordGroup');
      const termsGroup = document.getElementById('termsGroup');

      [nameGroup, usernameGroup, emailGroup, passwordGroup, confirmPasswordGroup, termsGroup]
        .forEach(g => g.classList.remove('error'));

      if (name.value.trim() === '') {
        nameGroup.classList.add('error');
        isValid = false;
      }

      const users = getStoredUsers();
      const uname = username.value.trim().toLowerCase();
      const usernameExists = users.some(u => u.username.toLowerCase() === uname);

      if (uname === '' || usernameExists) {
        usernameGroup.classList.add('error');
        if (usernameExists) {
          usernameGroup.querySelector('.error-message').textContent = 'Username is already taken.';
        }
        isValid = false;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const emailVal = email.value.trim().toLowerCase();
      const emailExists = users.some(u => u.email.toLowerCase() === emailVal);
      if (!emailRegex.test(emailVal) || emailExists) {
        emailGroup.classList.add('error');
        if (emailExists) {
          emailGroup.querySelector('.error-message').textContent = 'Email is already registered.';
        }
        isValid = false;
      }

      if (password.value.length < 6) {
        passwordGroup.classList.add('error');
        isValid = false;
      }

      if (confirmPassword.value !== password.value || confirmPassword.value === '') {
        confirmPasswordGroup.classList.add('error');
        isValid = false;
      }

      if (!termsCheckbox.checked) {
        termsGroup.classList.add('error');
        isValid = false;
      }

      if (!isValid) {
        showToast('Please fix the errors in the registration form.', 'error');
        return;
      }

      const newUser = {
        id: 'usr-' + Date.now(),
        name: name.value.trim(),
        username: username.value.trim(),
        email: email.value.trim().toLowerCase(),
        password: password.value,
        mustChangePassword: false
      };

      users.push(newUser);
      saveStoredUsers(users);
      saveActiveUser(newUser);

      showToast('Registration successful! Redirecting to home...', 'success');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1200);
    });
  }

  // FORGOT PASSWORD (GENERATES TEMP PASSWORD + SENDS EMAIL)
  const forgotForm = document.getElementById('forgotForm');
  if (forgotForm) {
    forgotForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('forgotEmail');
      const emailGroup = document.getElementById('forgotEmailGroup');
      const submitBtn = document.getElementById('forgotSubmitBtn');
      const box = document.getElementById('tempPasswordBox');
      const valEl = document.getElementById('tempPasswordValue');

      emailGroup.classList.remove('error');

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const emailVal = emailInput.value.trim().toLowerCase();

      if (!emailRegex.test(emailVal)) {
        emailGroup.classList.add('error');
        showToast('Please enter a valid email address.', 'error');
        return;
      }

      const users = getStoredUsers();
      const userIndex = users.findIndex(u => u.email.toLowerCase() === emailVal);

      if (userIndex === -1) {
        emailGroup.classList.add('error');
        showToast('Email address not found in our records.', 'error');
        return;
      }

      const tempPassword = generateTempPassword(8);
      users[userIndex].password = tempPassword;
      users[userIndex].mustChangePassword = true;
      saveStoredUsers(users);

      const active = getActiveUser();
      if (active && active.email.toLowerCase() === emailVal) {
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
          showToast(`Temporary password sent to ${users[userIndex].email}!`, 'success');
        } else {
          showToast('Temporary password generated! Configure EmailJS keys in js/auth.js for live email sending.', 'success');
        }
      } catch (err) {
        if (box && valEl) {
          valEl.textContent = tempPassword;
          box.style.display = 'block';
        }
        showToast('Could not send email automatically; temporary password shown below.', 'error');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  // PROFILE PAGE (CHANGE INFORMATION & CHANGE PASSWORD)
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
        ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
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
    }

    syncProfileUI(currentUser);

    if (profileInfoForm) {
      profileInfoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        let isValid = true;

        const nameGroup = document.getElementById('profileNameGroup');
        const usernameGroup = document.getElementById('profileUsernameGroup');
        const emailGroup = document.getElementById('profileEmailGroup');

        [nameGroup, usernameGroup, emailGroup].forEach(g => g.classList.remove('error'));

        const newName = nameInput.value.trim();
        const newUsername = usernameInput.value.trim();
        const newEmail = emailInput.value.trim().toLowerCase();
        const users = getStoredUsers();

        if (!newName) {
          nameGroup.classList.add('error');
          isValid = false;
        }

        const usernameTaken = users.some(
          u => u.email.toLowerCase() !== currentUser.email.toLowerCase() &&
               u.username.toLowerCase() === newUsername.toLowerCase()
        );
        if (!newUsername || usernameTaken) {
          usernameGroup.classList.add('error');
          if (usernameTaken) {
            usernameGroup.querySelector('.error-message').textContent = 'Username is already taken.';
          }
          isValid = false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const emailTaken = users.some(
          u => u.email.toLowerCase() !== currentUser.email.toLowerCase() &&
               u.email.toLowerCase() === newEmail
        );
        if (!emailRegex.test(newEmail) || emailTaken) {
          emailGroup.classList.add('error');
          if (emailTaken) {
            emailGroup.querySelector('.error-message').textContent = 'Email is already used by another account.';
          }
          isValid = false;
        }

        if (!isValid) {
          showToast('Please fix the profile form errors.', 'error');
          return;
        }

        const idx = users.findIndex(u => u.email.toLowerCase() === currentUser.email.toLowerCase());
        if (idx !== -1) {
          users[idx].name = newName;
          users[idx].username = newUsername;
          users[idx].email = newEmail;
          saveStoredUsers(users);
          currentUser = users[idx];
          saveActiveUser(currentUser);
          syncProfileUI(currentUser);
          if (typeof updateNavbarAuthState === 'function') updateNavbarAuthState();
          showToast('Profile information updated!', 'success');
        }
      });
    }

    if (changePasswordForm) {
      changePasswordForm.addEventListener('submit', (e) => {
        e.preventDefault();
        let isValid = true;

        const currentPassInput = document.getElementById('currentPassword');
        const newPassInput = document.getElementById('newPassword');
        const confirmNewPassInput = document.getElementById('confirmNewPassword');

        const currentPassGroup = document.getElementById('currentPasswordGroup');
        const newPassGroup = document.getElementById('newPasswordGroup');
        const confirmNewPassGroup = document.getElementById('confirmNewPasswordGroup');

        [currentPassGroup, newPassGroup, confirmNewPassGroup].forEach(g => g.classList.remove('error'));

        const users = getStoredUsers();
        const idx = users.findIndex(u => u.email.toLowerCase() === currentUser.email.toLowerCase());
        const latestUser = idx !== -1 ? users[idx] : currentUser;

        if (currentPassInput.value !== latestUser.password) {
          currentPassGroup.classList.add('error');
          isValid = false;
        }

        if (newPassInput.value.length < 6) {
          newPassGroup.classList.add('error');
          isValid = false;
        }

        if (confirmNewPassInput.value !== newPassInput.value || confirmNewPassInput.value === '') {
          confirmNewPassGroup.classList.add('error');
          isValid = false;
        }

        if (!isValid) {
          showToast('Please check your password fields.', 'error');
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
          showToast('Password changed successfully!', 'success');
        }
      });
    }
  }
});

function setupPasswordToggle(buttonId, inputId, iconId) {
  const btn = document.getElementById(buttonId);
  const input = document.getElementById(inputId);
  const icon = document.getElementById(iconId);

  if (btn && input && icon) {
    btn.addEventListener('click', () => {
      if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
      } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
      }
    });
  }
}