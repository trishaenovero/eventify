/* ==========================================================================
   EVENTIFY - Admin System JavaScript (admin.js)
   Handles event creation/editing with photo file upload, slot/full status updates,
   reservations by category, time & schedule calendar, contact replies, and logs
   ========================================================================== */

const ADMIN_CATEGORIES = ['Concerts', 'Technology', 'Workshops', 'Festivals', 'Sports', 'Education'];
const DEFAULT_BANNER_IMAGE = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80';

function getAdminMessages() {
  return JSON.parse(localStorage.getItem('eventify_messages')) || [];
}

function saveAdminMessages(messages) {
  localStorage.setItem('eventify_messages', JSON.stringify(messages));
}

function getAdminLogs() {
  return JSON.parse(localStorage.getItem('eventify_admin_logs')) || [];
}

function saveAdminLogs(logs) {
  localStorage.setItem('eventify_admin_logs', JSON.stringify(logs));
}

function addAdminLog(action) {
  const user = JSON.parse(localStorage.getItem('eventify_current_user'));
  const actor = user ? `${user.name} (@${user.username})` : 'Admin';
  const now = new Date();
  const timestamp =
    now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
    ' • ' +
    now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const logs = getAdminLogs();
  logs.unshift({
    id: 'log-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    actor,
    action,
    timestamp
  });
  saveAdminLogs(logs.slice(0, 100));
}

document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('adminDashboardRoot');
  if (!root) return;

  const currentUser = JSON.parse(localStorage.getItem('eventify_current_user'));
  if (!currentUser || currentUser.role !== 'admin') {
    showToast('Admin access required. Please log in with an admin account.', 'error');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1000);
    return;
  }

  const welcomeSub = document.getElementById('adminWelcomeSub');
  if (welcomeSub) {
    welcomeSub.textContent = `Signed in as ${currentUser.name} (@${currentUser.username}) • Manage events, slots, reservations, messages & calendar.`;
  }

  if (getAdminLogs().length === 0) {
    addAdminLog('Opened Admin Control Center session');
  }

  setupAdminTabs();
  setupImageUploadPreview();
  setupEventForm();
  setupReservationFilter();
  setupCalendarControls();
  setupLogsControls();

  const jumpBtn = document.getElementById('jumpToPostEventBtn');
  if (jumpBtn) {
    jumpBtn.addEventListener('click', () => {
      activateAdminTab('eventsTab');
      resetEventForm();
      document.getElementById('postEventCard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  refreshAllAdminViews();
});

function setBannerPreview(src) {
  const wrap = document.getElementById('evImagePreviewWrap');
  const img = document.getElementById('evImagePreview');
  const hiddenInput = document.getElementById('evImageData');
  if (!wrap || !img || !hiddenInput) return;

  if (src) {
    hiddenInput.value = src;
    img.src = src;
    wrap.style.display = 'block';
  } else {
    hiddenInput.value = '';
    img.src = '';
    wrap.style.display = 'none';
  }
}

function setupImageUploadPreview() {
  const fileInput = document.getElementById('evImageFile');
  const imageGroup = document.getElementById('evImageGroup');
  if (!fileInput) return;

  fileInput.addEventListener('change', () => {
    imageGroup?.classList.remove('error');
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      imageGroup?.classList.add('error');
      showToast('Please select a valid image file.', 'error');
      fileInput.value = '';
      return;
    }

    // Keep localStorage size safe (~2MB max)
    if (file.size > 2 * 1024 * 1024) {
      imageGroup?.classList.add('error');
      showToast('Image file is too large. Please choose a photo under 2MB.', 'error');
      fileInput.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBannerPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  });
}

function activateAdminTab(tabId) {
  document.querySelectorAll('.admin-tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
  });
  document.querySelectorAll('.admin-tab-panel').forEach(panel => {
    panel.classList.toggle('active', panel.id === tabId);
  });
}

function setupAdminTabs() {
  const buttons = document.querySelectorAll('.admin-tab-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      activateAdminTab(target);
      refreshAllAdminViews();
    });
  });
}

function refreshAllAdminViews() {
  renderAdminStats();
  renderAdminEventsList();
  renderReservationsByCategory();
  renderAdminCalendar();
  renderAdminMessages();
  renderAdminLogs();
}

function renderAdminStats() {
  const statsGrid = document.getElementById('adminStatsGrid');
  if (!statsGrid) return;

  const events = getAllEvents();
  const bookings = JSON.parse(localStorage.getItem('eventify_bookings')) || [];
  const messages = getAdminMessages();
  const fullEventsCount = events.filter(ev => Number(ev.availableTickets) <= 0).length;
  const totalRevenue = bookings.reduce((sum, b) => sum + (Number(b.totalAmount) || 0), 0);
  const unreadMessages = messages.filter(m => !m.replied).length;

  statsGrid.innerHTML = `
    <div class="admin-stat-card">
      <div class="admin-stat-icon"><i class="fa-solid fa-calendar-days"></i></div>
      <div>
        <span class="admin-stat-label">Active Events</span>
        <strong class="admin-stat-value">${events.length} <small style="font-size:0.75rem; color:#F59E0B;">(${fullEventsCount} Full)</small></strong>
      </div>
    </div>
    <div class="admin-stat-card">
      <div class="admin-stat-icon"><i class="fa-solid fa-ticket"></i></div>
      <div>
        <span class="admin-stat-label">Total Reservations</span>
        <strong class="admin-stat-value">${bookings.length}</strong>
      </div>
    </div>
    <div class="admin-stat-card">
      <div class="admin-stat-icon"><i class="fa-solid fa-peso-sign"></i></div>
      <div>
        <span class="admin-stat-label">Total Ticket Sales</span>
        <strong class="admin-stat-value">₱${totalRevenue.toLocaleString()}</strong>
      </div>
    </div>
    <div class="admin-stat-card">
      <div class="admin-stat-icon"><i class="fa-solid fa-envelope"></i></div>
      <div>
        <span class="admin-stat-label">Customer Messages</span>
        <strong class="admin-stat-value">${messages.length} <small style="font-size:0.75rem; color:var(--highlight);">(${unreadMessages} Unreplied)</small></strong>
      </div>
    </div>
  `;
}

function resetEventForm() {
  const form = document.getElementById('adminEventForm');
  if (!form) return;
  form.reset();
  document.getElementById('editEventId').value = '';
  document.getElementById('eventFormTitle').innerHTML = '<i class="fa-solid fa-calendar-plus"></i> Post New Event';
  document.getElementById('saveEventBtn').innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Publish Event';
  document.getElementById('cancelEditEventBtn').style.display = 'none';
  document.getElementById('evPrice').value = '500';
  document.getElementById('evSlots').value = '100';
  document.getElementById('evOrganizer').value = 'Eventify Official';
  setBannerPreview('');
  form.querySelectorAll('.form-group').forEach(g => g.classList.remove('error'));
}

function populateEventFormForEdit(eventId) {
  const events = getAllEvents();
  const ev = events.find(item => item.id === eventId);
  if (!ev) return;

  activateAdminTab('eventsTab');
  document.getElementById('editEventId').value = ev.id;
  document.getElementById('evTitle').value = ev.title;
  document.getElementById('evCategory').value = ev.category;
  document.getElementById('evPrice').value = ev.price;
  document.getElementById('evDate').value = ev.date;
  document.getElementById('evTime').value = ev.time;
  document.getElementById('evVenue').value = ev.venue;
  document.getElementById('evSlots').value = ev.availableTickets;
  document.getElementById('evOrganizer').value = ev.organizer;
  document.getElementById('evDesc').value = ev.description;
  document.getElementById('evImageFile').value = '';
  setBannerPreview(ev.image || '');

  document.getElementById('eventFormTitle').innerHTML = `<i class="fa-solid fa-pen-to-square"></i> Edit Event: ${ev.title}`;
  document.getElementById('saveEventBtn').innerHTML = '<i class="fa-solid fa-check"></i> Save Event Changes';
  document.getElementById('cancelEditEventBtn').style.display = 'inline-flex';
  document.getElementById('postEventCard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function setupEventForm() {
  const form = document.getElementById('adminEventForm');
  const cancelBtn = document.getElementById('cancelEditEventBtn');
  if (!form) return;

  resetEventForm();

  if (cancelBtn) {
    cancelBtn.addEventListener('click', resetEventForm);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let isValid = true;

    const editId = document.getElementById('editEventId').value.trim();
    const titleInput = document.getElementById('evTitle');
    const categoryInput = document.getElementById('evCategory');
    const priceInput = document.getElementById('evPrice');
    const dateInput = document.getElementById('evDate');
    const timeInput = document.getElementById('evTime');
    const venueInput = document.getElementById('evVenue');
    const slotsInput = document.getElementById('evSlots');
    const organizerInput = document.getElementById('evOrganizer');
    const imageDataVal = document.getElementById('evImageData').value.trim();
    const descInput = document.getElementById('evDesc');

    const groups = [
      'evTitleGroup', 'evPriceGroup', 'evDateGroup', 'evTimeGroup',
      'evVenueGroup', 'evSlotsGroup', 'evOrganizerGroup', 'evDescGroup'
    ].map(id => document.getElementById(id));

    groups.forEach(g => g?.classList.remove('error'));

    if (!titleInput.value.trim()) {
      document.getElementById('evTitleGroup').classList.add('error');
      isValid = false;
    }
    const priceVal = Number(priceInput.value);
    if (isNaN(priceVal) || priceVal < 0) {
      document.getElementById('evPriceGroup').classList.add('error');
      isValid = false;
    }
    if (!dateInput.value) {
      document.getElementById('evDateGroup').classList.add('error');
      isValid = false;
    }
    if (!timeInput.value.trim()) {
      document.getElementById('evTimeGroup').classList.add('error');
      isValid = false;
    }
    if (!venueInput.value.trim()) {
      document.getElementById('evVenueGroup').classList.add('error');
      isValid = false;
    }
    const slotsVal = parseInt(slotsInput.value, 10);
    if (isNaN(slotsVal) || slotsVal < 0) {
      document.getElementById('evSlotsGroup').classList.add('error');
      isValid = false;
    }
    if (!organizerInput.value.trim()) {
      document.getElementById('evOrganizerGroup').classList.add('error');
      isValid = false;
    }
    if (!descInput.value.trim()) {
      document.getElementById('evDescGroup').classList.add('error');
      isValid = false;
    }

    if (!isValid) {
      showToast('Please complete all required event fields.', 'error');
      return;
    }

    const events = getAllEvents();
    const existingEv = editId ? events.find(item => item.id === editId) : null;
    const finalImage = imageDataVal || (existingEv && existingEv.image) || DEFAULT_BANNER_IMAGE;

    const payload = {
      title: titleInput.value.trim(),
      category: categoryInput.value,
      price: priceVal,
      date: dateInput.value,
      time: timeInput.value.trim(),
      venue: venueInput.value.trim(),
      availableTickets: slotsVal,
      organizer: organizerInput.value.trim(),
      image: finalImage,
      description: descInput.value.trim()
    };

    if (editId) {
      const idx = events.findIndex(item => item.id === editId);
      if (idx !== -1) {
        events[idx] = { ...events[idx], ...payload };
        localStorage.setItem('eventify_events', JSON.stringify(events));
        addAdminLog(`Updated event "${payload.title}" (${slotsVal === 0 ? 'Marked FULL SLOT' : `${slotsVal} slots available`})`);
        showToast(`Event "${payload.title}" updated!`, 'success');
      }
    } else {
      const newEvent = {
        id: 'evt-' + Date.now(),
        ...payload
      };
      events.unshift(newEvent);
      localStorage.setItem('eventify_events', JSON.stringify(events));
      addAdminLog(`Posted new event "${payload.title}" under ${payload.category} (${slotsVal} slots)`);
      showToast(`New event "${payload.title}" published!`, 'success');
    }

    resetEventForm();
    refreshAllAdminViews();
  });
}

function updateEventSlotsQuick(eventId, newSlotValue) {
  const events = getAllEvents();
  const idx = events.findIndex(ev => ev.id === eventId);
  if (idx === -1) return;

  const parsedSlots = Math.max(0, parseInt(newSlotValue, 10) || 0);
  events[idx].availableTickets = parsedSlots;
  localStorage.setItem('eventify_events', JSON.stringify(events));

  addAdminLog(
    parsedSlots === 0
      ? `Set "${events[idx].title}" to FULL SLOT (0 tickets left)`
      : `Updated "${events[idx].title}" available slots to ${parsedSlots}`
  );

  showToast(
    parsedSlots === 0
      ? `"${events[idx].title}" is now marked as Full Slot.`
      : `"${events[idx].title}" now has ${parsedSlots} slots.`,
    'success'
  );
  refreshAllAdminViews();
}

function deleteEventById(eventId) {
  const events = getAllEvents();
  const target = events.find(ev => ev.id === eventId);
  const filtered = events.filter(ev => ev.id !== eventId);
  localStorage.setItem('eventify_events', JSON.stringify(filtered));

  if (target) {
    addAdminLog(`Deleted event "${target.title}"`);
    showToast(`Deleted "${target.title}".`, 'success');
  }
  refreshAllAdminViews();
}

function renderAdminEventsList() {
  const container = document.getElementById('adminEventsList');
  if (!container) return;

  const events = getAllEvents();
  if (events.length === 0) {
    container.innerHTML = `<p style="color: var(--text-secondary);">No events available. Post a new event on the left.</p>`;
    return;
  }

  container.innerHTML = events.map(ev => {
    const isFull = Number(ev.availableTickets) <= 0;
    return `
      <div class="admin-event-row">
        <div class="admin-event-row-info">
          <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.3rem;">
            <span class="admin-cat-badge">${ev.category}</span>
            <span class="slot-status-pill ${isFull ? 'full' : 'open'}">
              ${isFull ? '<i class="fa-solid fa-ban"></i> FULL SLOT' : `<i class="fa-solid fa-ticket"></i> ${ev.availableTickets} Slots Left`}
            </span>
          </div>
          <h4>${ev.title}</h4>
          <p style="color: var(--text-secondary); font-size: 0.84rem;">
            <i class="fa-solid fa-calendar-days"></i> ${formatDate(ev.date)} • ${ev.time} • ${ev.venue}
          </p>
        </div>

        <div class="admin-slot-controls">
          <label style="font-size: 0.78rem; color: var(--text-secondary);">Slots:</label>
          <input type="number" min="0" value="${ev.availableTickets}" class="form-control slot-quick-input" id="slotInput-${ev.id}">
          <button type="button" class="btn btn-outline btn-xs" onclick="updateEventSlotsQuick('${ev.id}', document.getElementById('slotInput-${ev.id}').value)">
            Update
          </button>
          <button type="button" class="btn btn-secondary btn-xs" onclick="updateEventSlotsQuick('${ev.id}', 0)" title="Mark Full Slot">
            Mark Full
          </button>
          <button type="button" class="btn btn-outline btn-xs" onclick="populateEventFormForEdit('${ev.id}')" title="Edit Event">
            <i class="fa-solid fa-pen"></i>
          </button>
          <button type="button" class="btn btn-danger-xs" onclick="deleteEventById('${ev.id}')" title="Delete Event">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

// RESERVATIONS GROUPED BY CATEGORY
function setupReservationFilter() {
  const select = document.getElementById('filterReservationCategory');
  if (!select) return;
  select.addEventListener('change', renderReservationsByCategory);
}

function renderReservationsByCategory() {
  const container = document.getElementById('reservationsByCategoryContainer');
  if (!container) return;

  const events = getAllEvents();
  const bookings = JSON.parse(localStorage.getItem('eventify_bookings')) || [];
  const filterCat = document.getElementById('filterReservationCategory')?.value || 'All';

  const eventCategoryMap = {};
  events.forEach(ev => {
    eventCategoryMap[ev.id] = ev.category;
  });

  const categoriesToShow = filterCat === 'All' ? ADMIN_CATEGORIES : [filterCat];

  container.innerHTML = categoriesToShow.map(category => {
    const catBookings = bookings.filter(b => {
      const cat = b.category || eventCategoryMap[b.eventId] || 'General';
      return cat === category;
    });

    const catTotalAmount = catBookings.reduce((sum, b) => sum + (Number(b.totalAmount) || 0), 0);
    const catTicketsCount = catBookings.reduce((sum, b) => sum + (Number(b.quantity) || 0), 0);

    return `
      <div class="category-reservation-block">
        <div class="category-block-header">
          <div>
            <h4><i class="fa-solid fa-tag"></i> ${category}</h4>
            <span style="color: var(--text-secondary); font-size: 0.85rem;">
              ${catBookings.length} reservation(s) • ${catTicketsCount} ticket(s)
            </span>
          </div>
          <div style="text-align: right;">
            <span style="font-size: 0.78rem; color: var(--text-secondary); display: block;">Category Sales</span>
            <strong style="color: #10B981; font-size: 1.1rem;">₱${catTotalAmount.toLocaleString()}</strong>
          </div>
        </div>

        ${
          catBookings.length === 0
            ? `<p style="color: var(--text-secondary); font-size: 0.88rem; padding: 0.75rem 0;">No ticket reservations in ${category} yet.</p>`
            : `
              <div class="admin-table-wrap">
                <table class="admin-table">
                  <thead>
                    <tr>
                      <th>Reference</th>
                      <th>Customer</th>
                      <th>Event</th>
                      <th>Tickets</th>
                      <th>Payment</th>
                      <th>Total</th>
                      <th>Receipt</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${catBookings.map(b => `
                      <tr>
                        <td style="font-family: monospace; color: var(--highlight); font-weight: 600;">${b.reference}</td>
                        <td>
                          <div style="font-weight: 600;">${b.customerName}</div>
                          <div style="font-size: 0.8rem; color: var(--text-secondary);">${b.customerEmail}</div>
                        </td>
                        <td>${b.eventName}</td>
                        <td>${b.ticketType} (x${b.quantity})</td>
                        <td>${b.paymentMethod} <span style="display:block; font-size:0.78rem; color:var(--text-secondary);">${b.paymentProof}</span></td>
                        <td style="color:#10B981; font-weight:700;">₱${Number(b.totalAmount).toLocaleString()}</td>
                        <td>
                          <a href="confirmation.html?ref=${encodeURIComponent(b.reference)}" class="btn btn-outline btn-xs">
                            <i class="fa-solid fa-receipt"></i> View
                          </a>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `
        }
      </div>
    `;
  }).join('');
}

// TIME & SCHEDULE CALENDAR
function setupCalendarControls() {
  const picker = document.getElementById('adminCalendarDatePicker');
  const clearBtn = document.getElementById('clearCalendarDateBtn');

  if (picker) {
    picker.addEventListener('change', renderAdminCalendar);
  }
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (picker) picker.value = '';
      renderAdminCalendar();
    });
  }
}

function renderAdminCalendar() {
  const container = document.getElementById('adminCalendarContainer');
  if (!container) return;

  const selectedDate = document.getElementById('adminCalendarDatePicker')?.value || '';
  let events = getAllEvents().slice().sort((a, b) => a.date.localeCompare(b.date));

  if (selectedDate) {
    events = events.filter(ev => ev.date === selectedDate);
  }

  if (events.length === 0) {
    container.innerHTML = `
      <div class="empty-history-box">
        <i class="fa-solid fa-calendar-day" style="font-size: 2rem; color: var(--text-secondary); margin-bottom: 0.6rem;"></i>
        <h4>No Scheduled Events on This Date</h4>
        <p style="color: var(--text-secondary); font-size: 0.88rem;">Try selecting another date or click "Show All Dates".</p>
      </div>
    `;
    return;
  }

  const groupedByDate = {};
  events.forEach(ev => {
    if (!groupedByDate[ev.date]) groupedByDate[ev.date] = [];
    groupedByDate[ev.date].push(ev);
  });

  container.innerHTML = `
    <div class="calendar-schedule-grid">
      ${Object.keys(groupedByDate).map(dateKey => {
        const dayEvents = groupedByDate[dateKey];
        const dateObj = new Date(dateKey + 'T00:00:00');
        const monthShort = dateObj.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
        const dayNum = dateObj.getDate();
        const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'long' });

        return `
          <div class="calendar-day-card">
            <div class="calendar-day-header">
              <div class="calendar-date-badge">
                <span>${monthShort}</span>
                <strong>${dayNum}</strong>
              </div>
              <div>
                <h4 style="font-size: 1rem;">${formatDate(dateKey)}</h4>
                <span style="color: var(--text-secondary); font-size: 0.82rem;">${weekday} • ${dayEvents.length} event(s)</span>
              </div>
            </div>

            <div class="calendar-slots-list">
              ${dayEvents.map(ev => {
                const isFull = Number(ev.availableTickets) <= 0;
                return `
                  <div class="calendar-slot-item">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; margin-bottom:0.25rem;">
                      <span class="calendar-time-pill"><i class="fa-regular fa-clock"></i> ${ev.time}</span>
                      <span class="slot-status-pill ${isFull ? 'full' : 'open'}">
                        ${isFull ? 'FULL SLOT' : `${ev.availableTickets} slots`}
                      </span>
                    </div>
                    <div style="font-weight:600; font-size:0.95rem;">${ev.title}</div>
                    <div style="font-size:0.8rem; color:var(--text-secondary);"><i class="fa-solid fa-location-dot"></i> ${ev.venue} (${ev.category})</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

// CONTACT MESSAGES & EMAIL REPLIES
function renderAdminMessages() {
  const container = document.getElementById('adminMessagesContainer');
  if (!container) return;

  const messages = getAdminMessages();
  if (messages.length === 0) {
    container.innerHTML = `
      <div class="empty-history-box">
        <i class="fa-solid fa-inbox" style="font-size: 2rem; color: var(--text-secondary); margin-bottom: 0.6rem;"></i>
        <h4>No Customer Messages Yet</h4>
        <p style="color: var(--text-secondary); font-size: 0.88rem;">Messages submitted from the Contact Us page will appear here.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="admin-stack-list">
      ${messages.map(msg => {
        const subject = encodeURIComponent(`Re: ${msg.subject} - Eventify Support`);
        const body = encodeURIComponent(`Hi ${msg.name},\n\nThank you for contacting Eventify regarding "${msg.subject}".\n\n`);
        const mailtoLink = `mailto:${encodeURIComponent(msg.email)}?subject=${subject}&body=${body}`;

        return `
          <div class="admin-message-card">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:1rem; flex-wrap:wrap; margin-bottom:0.6rem;">
              <div>
                <h4 style="font-size:1.05rem;">${msg.subject}</h4>
                <p style="font-size:0.84rem; color:var(--text-secondary);">
                  From <strong>${msg.name}</strong> (${msg.email}) • ${msg.receivedAt}
                </p>
              </div>
              <span class="slot-status-pill ${msg.replied ? 'open' : 'full'}">
                ${msg.replied ? 'Replied' : 'Awaiting Reply'}
              </span>
            </div>
            <p style="background: var(--bg-card); padding: 0.9rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color); font-size: 0.9rem; color: var(--text-main); margin-bottom: 1rem;">
              "${msg.message}"
            </p>
            <div style="display:flex; gap:0.75rem; flex-wrap:wrap;">
              <a href="${mailtoLink}" class="btn btn-primary btn-xs" onclick="markMessageAsReplied('${msg.id}')">
                <i class="fa-solid fa-reply"></i> Reply via Email
              </a>
              ${
                !msg.replied
                  ? `<button type="button" class="btn btn-outline btn-xs" onclick="markMessageAsReplied('${msg.id}')">
                      <i class="fa-solid fa-check"></i> Mark Replied
                    </button>`
                  : ''
              }
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function markMessageAsReplied(messageId) {
  const messages = getAdminMessages();
  const idx = messages.findIndex(m => m.id === messageId);
  if (idx !== -1 && !messages[idx].replied) {
    messages[idx].replied = true;
    saveAdminMessages(messages);
    addAdminLog(`Marked inquiry from ${messages[idx].name} (${messages[idx].email}) as replied`);
    showToast(`Marked message from ${messages[idx].name} as replied.`, 'success');
    renderAdminStats();
    renderAdminMessages();
    renderAdminLogs();
  }
}

// ADMIN ACTIVITY LOGS
function setupLogsControls() {
  const clearBtn = document.getElementById('clearLogsBtn');
  if (!clearBtn) return;

  clearBtn.addEventListener('click', () => {
    saveAdminLogs([]);
    addAdminLog('Cleared previous admin activity logs');
    showToast('Activity logs refreshed.', 'success');
    renderAdminLogs();
  });
}

function renderAdminLogs() {
  const container = document.getElementById('adminLogsContainer');
  if (!container) return;

  const logs = getAdminLogs();
  if (logs.length === 0) {
    container.innerHTML = `<p style="color: var(--text-secondary);">No activity logs recorded yet.</p>`;
    return;
  }

  container.innerHTML = `
    <div class="admin-logs-list">
      ${logs.map(log => `
        <div class="admin-log-row">
          <div class="admin-log-dot"><i class="fa-solid fa-bolt"></i></div>
          <div style="flex:1;">
            <div style="font-size:0.92rem; color:var(--text-main);">${log.action}</div>
            <div style="font-size:0.8rem; color:var(--text-secondary);">By ${log.actor} • ${log.timestamp}</div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}