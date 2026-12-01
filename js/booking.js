/* ==========================================================================
   EVENTIFY - Booking & Payment JavaScript (booking.js)
   Handles ticket quantity adjustment, live price calculation, online payment options, 
   QR code proof verification, slot deduction, booking history, and e-receipt
   ========================================================================== */

function saveBookingToHistory(receiptData) {
  const history = JSON.parse(localStorage.getItem('eventify_bookings')) || [];
  history.unshift(receiptData);
  localStorage.setItem('eventify_bookings', JSON.stringify(history));
  localStorage.setItem('eventify_last_booking', JSON.stringify(receiptData));

  // Deduct reserved slots from the event in localStorage
  const events = getAllEvents();
  const idx = events.findIndex(ev => ev.id === receiptData.eventId);
  if (idx !== -1) {
    const remaining = Math.max(0, Number(events[idx].availableTickets) - Number(receiptData.quantity));
    events[idx].availableTickets = remaining;
    localStorage.setItem('eventify_events', JSON.stringify(events));
  }
}

function initBookingPage() {
  const container = document.getElementById('bookingSection');
  if (!container) return;

  const storedSelected = JSON.parse(localStorage.getItem('eventify_selected_event'));
  const latestEvent = storedSelected
    ? (getAllEvents().find(e => e.id === storedSelected.id) || storedSelected)
    : null;

  if (!latestEvent) {
    container.innerHTML = `
      <div style="text-align: center; padding: 6rem 1rem;">
        <i class="fa-solid fa-triangle-exclamation" style="font-size: 3rem; color: #EF4444; margin-bottom: 1rem;"></i>
        <h2 style="font-size: 2rem; margin-bottom: 0.5rem;">No Event Selected</h2>
        <p style="color: var(--text-secondary); margin-bottom: 2rem;">Please select an event from the catalog before proceeding to booking.</p>
        <a href="events.html" class="btn btn-primary"><i class="fa-solid fa-compass"></i> Explore All Events</a>
      </div>
    `;
    return;
  }

  if (Number(latestEvent.availableTickets) <= 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 6rem 1rem;">
        <i class="fa-solid fa-ban" style="font-size: 3rem; color: #EF4444; margin-bottom: 1rem;"></i>
        <h2 style="font-size: 2rem; margin-bottom: 0.5rem;">Event Full Slot</h2>
        <p style="color: var(--text-secondary); margin-bottom: 2rem;">All ticket slots for <strong>${latestEvent.title}</strong> are currently full.</p>
        <a href="events.html" class="btn btn-primary"><i class="fa-solid fa-compass"></i> Browse Other Events</a>
      </div>
    `;
    return;
  }

  const currentUser = JSON.parse(localStorage.getItem('eventify_current_user')) || {};
  const defaultName = currentUser.name || '';
  const defaultEmail = currentUser.email || '';

  container.innerHTML = `
    <h1 style="font-size: 2.25rem; margin-bottom: 0.5rem;">Ticket Reservation & Payment</h1>
    <p style="color: var(--text-secondary); margin-bottom: 2.5rem;">Complete your reservation and online payment for ${latestEvent.title}</p>

    <form id="bookingForm">
      <div class="booking-grid">
        <div>
          <div class="booking-card">
            <h3><i class="fa-solid fa-calendar-check"></i> Event Summary</h3>
            <div class="event-summary-mini">
              <img src="${latestEvent.image}" alt="${latestEvent.title}">
              <div>
                <h4 style="font-size: 1.1rem; margin-bottom: 0.25rem;">${latestEvent.title}</h4>
                <p style="color: var(--text-secondary); font-size: 0.9rem;"><i class="fa-solid fa-calendar-days"></i> ${formatDate(latestEvent.date)} • ${latestEvent.time}</p>
                <p style="color: var(--text-secondary); font-size: 0.9rem;"><i class="fa-solid fa-location-dot"></i> ${latestEvent.venue}</p>
              </div>
            </div>

            <label class="form-label" style="margin-bottom: 0.75rem;">Select Ticket Type</label>
            <div class="ticket-type-selector">
              <div class="ticket-type-card active" id="ticketRegular" data-type="Regular" data-price="${latestEvent.price}">
                <h4>Regular Pass</h4>
                <p>₱${Number(latestEvent.price).toLocaleString()} / ticket</p>
              </div>
              <div class="ticket-type-card" id="ticketVIP" data-type="VIP" data-price="${Number(latestEvent.price) + 500}">
                <h4>VIP Pass (+₱500)</h4>
                <p>₱${(Number(latestEvent.price) + 500).toLocaleString()} / ticket</p>
              </div>
            </div>

            <label class="form-label">Ticket Quantity (Max: ${latestEvent.availableTickets} available)</label>
            <div class="quantity-control">
              <button type="button" class="quantity-btn" id="decreaseQty"><i class="fa-solid fa-minus"></i></button>
              <span class="quantity-display" id="ticketQty">1</span>
              <button type="button" class="quantity-btn" id="increaseQty"><i class="fa-solid fa-plus"></i></button>
            </div>
          </div>

          <div class="booking-card">
            <h3><i class="fa-solid fa-user"></i> Customer Information</h3>
            
            <div class="form-group" id="bookNameGroup">
              <label class="form-label" for="bookName">Full Name</label>
              <input type="text" id="bookName" class="form-control" value="${defaultName}" placeholder="Enter your full name">
              <div class="error-message">Full name is required.</div>
            </div>

            <div class="form-group" id="bookEmailGroup">
              <label class="form-label" for="bookEmail">Email Address</label>
              <input type="email" id="bookEmail" class="form-control" value="${defaultEmail}" placeholder="Enter your email address">
              <div class="error-message">Please enter a valid email address.</div>
            </div>

            <div class="form-group" id="bookPhoneGroup" style="margin-bottom: 0;">
              <label class="form-label" for="bookPhone">Contact Number</label>
              <input type="text" id="bookPhone" class="form-control" placeholder="e.g. +63 912 345 6789">
              <div class="error-message">Contact number is required.</div>
            </div>
          </div>

          <div class="booking-card" style="margin-bottom: 0;">
            <h3><i class="fa-solid fa-wallet"></i> Online Payment Method</h3>
            <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1.25rem;">Choose your preferred e-wallet or card to scan and pay.</p>

            <div class="payment-methods-grid">
              <div class="payment-card active" data-method="GCash">
                <h4>GCash</h4>
                <p style="color: var(--text-secondary); font-size: 0.8rem;">Instant QR</p>
              </div>
              <div class="payment-card" data-method="Maya">
                <h4>Maya</h4>
                <p style="color: var(--text-secondary); font-size: 0.8rem;">Instant QR</p>
              </div>
              <div class="payment-card" data-method="Credit Card">
                <h4>Card / Bank</h4>
                <p style="color: var(--text-secondary); font-size: 0.8rem;">Secure Gateway</p>
              </div>
            </div>

            <div class="qr-code-box active" id="qrCodeBox">
              <p style="font-size: 0.9rem; font-weight: 600; color: var(--text-main);" id="qrTitle">Scan QR Code using GCash App</p>
              <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=EVENTIFY_SIMULATED_PAYMENT_GATEWAY" alt="Payment QR Code">
              <p style="color: var(--text-secondary); font-size: 0.85rem;">Scan with your mobile wallet app and transfer exact total amount.</p>
            </div>

            <div class="form-group" id="bookRefProofGroup" style="margin-bottom: 0;">
              <label class="form-label" for="bookRefProof">Payment Reference / Transaction Number</label>
              <input type="text" id="bookRefProof" class="form-control" placeholder="e.g. GCash Ref: 1049283492 or Transaction ID">
              <div class="error-message">Please enter your payment reference number as proof of payment.</div>
            </div>
          </div>
        </div>

        <div>
          <div class="booking-card" style="position: sticky; top: 6rem;">
            <h3><i class="fa-solid fa-receipt"></i> Payment Summary</h3>
            
            <div class="price-summary-row">
              <span id="summaryTicketTypeLabel">Regular Ticket (x1)</span>
              <span id="summaryBasePrice">₱${Number(latestEvent.price).toLocaleString()}</span>
            </div>
            <div class="price-summary-row">
              <span>Service Fee</span>
              <span>₱0.00</span>
            </div>
            <div class="price-summary-row total">
              <span>Total Amount</span>
              <span id="summaryTotalPrice">₱${Number(latestEvent.price).toLocaleString()}</span>
            </div>

            <div style="margin-top: 2rem;">
              <button type="submit" class="btn btn-primary" style="width: 100%;">
                <i class="fa-solid fa-check-to-slot"></i> Submit Payment & Reserve
              </button>
            </div>
            <p style="color: var(--text-secondary); font-size: 0.8rem; text-align: center; margin-top: 1rem;">
              <i class="fa-solid fa-shield-halved"></i> Verified secure academic simulation.
            </p>
          </div>
        </div>
      </div>
    </form>
  `;

  let currentQty = 1;
  let selectedTicketType = 'Regular';
  let selectedPaymentMethod = 'GCash';
  let unitPrice = Number(latestEvent.price);
  const maxQty = Number(latestEvent.availableTickets);

  const ticketRegular = document.getElementById('ticketRegular');
  const ticketVIP = document.getElementById('ticketVIP');
  const qtyDisplay = document.getElementById('ticketQty');
  const decreaseBtn = document.getElementById('decreaseQty');
  const increaseBtn = document.getElementById('increaseQty');
  
  const summaryTypeLabel = document.getElementById('summaryTicketTypeLabel');
  const summaryBasePrice = document.getElementById('summaryBasePrice');
  const summaryTotalPrice = document.getElementById('summaryTotalPrice');

  const paymentCards = document.querySelectorAll('.payment-card');
  const qrCodeBox = document.getElementById('qrCodeBox');
  const qrTitle = document.getElementById('qrTitle');

  function updatePrices() {
    qtyDisplay.textContent = currentQty;
    summaryTypeLabel.textContent = `${selectedTicketType} Ticket (x${currentQty})`;
    const subtotal = unitPrice * currentQty;
    summaryBasePrice.textContent = `₱${subtotal.toLocaleString()}`;
    summaryTotalPrice.textContent = `₱${subtotal.toLocaleString()}`;
  }

  ticketRegular.addEventListener('click', () => {
    ticketRegular.classList.add('active');
    ticketVIP.classList.remove('active');
    selectedTicketType = 'Regular';
    unitPrice = Number(latestEvent.price);
    updatePrices();
  });

  ticketVIP.addEventListener('click', () => {
    ticketVIP.classList.add('active');
    ticketRegular.classList.remove('active');
    selectedTicketType = 'VIP';
    unitPrice = Number(latestEvent.price) + 500;
    updatePrices();
  });

  decreaseBtn.addEventListener('click', () => {
    if (currentQty > 1) {
      currentQty--;
      updatePrices();
    }
  });

  increaseBtn.addEventListener('click', () => {
    if (currentQty < maxQty) {
      currentQty++;
      updatePrices();
    } else {
      showToast(`Maximum available tickets reached (${maxQty}).`, 'error');
    }
  });

  paymentCards.forEach(card => {
    card.addEventListener('click', () => {
      paymentCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      selectedPaymentMethod = card.getAttribute('data-method');

      if (selectedPaymentMethod === 'Credit Card') {
        qrCodeBox.classList.remove('active');
      } else {
        qrCodeBox.classList.add('active');
        qrTitle.textContent = `Scan QR Code using ${selectedPaymentMethod} App`;
      }
    });
  });

  const bookingForm = document.getElementById('bookingForm');
  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let isValid = true;

    const name = document.getElementById('bookName');
    const email = document.getElementById('bookEmail');
    const phone = document.getElementById('bookPhone');
    const refProof = document.getElementById('bookRefProof');

    const nameGroup = document.getElementById('bookNameGroup');
    const emailGroup = document.getElementById('bookEmailGroup');
    const phoneGroup = document.getElementById('bookPhoneGroup');
    const refProofGroup = document.getElementById('bookRefProofGroup');

    [nameGroup, emailGroup, phoneGroup, refProofGroup].forEach(g => g.classList.remove('error'));

    if (name.value.trim() === '') {
      nameGroup.classList.add('error');
      isValid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.value.trim())) {
      emailGroup.classList.add('error');
      isValid = false;
    }

    if (phone.value.trim() === '') {
      phoneGroup.classList.add('error');
      isValid = false;
    }

    if (refProof.value.trim() === '') {
      refProofGroup.classList.add('error');
      isValid = false;
    }

    if (!isValid) {
      showToast('Please fill in customer details and provide payment reference proof.', 'error');
      return;
    }

    const bookingRef = 'EVT-2026-' + Math.floor(100000 + Math.random() * 900000);
    const totalAmount = unitPrice * currentQty;
    const now = new Date();
    const paymentTimestamp =
      now.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) +
      ' ' +
      now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const loggedUser = JSON.parse(localStorage.getItem('eventify_current_user'));

    const reservationReceiptData = {
      reference: bookingRef,
      userId: loggedUser ? loggedUser.id : null,
      accountEmail: loggedUser ? loggedUser.email.toLowerCase() : email.value.trim().toLowerCase(),
      eventId: latestEvent.id,
      category: latestEvent.category,
      eventName: latestEvent.title,
      eventDate: latestEvent.date,
      eventTime: latestEvent.time,
      eventVenue: latestEvent.venue,
      eventImage: latestEvent.image,
      customerName: name.value.trim(),
      customerEmail: email.value.trim(),
      customerPhone: phone.value.trim(),
      ticketType: selectedTicketType,
      quantity: currentQty,
      unitPrice: unitPrice,
      paymentMethod: selectedPaymentMethod,
      paymentProof: refProof.value.trim(),
      paymentDate: paymentTimestamp,
      totalAmount: totalAmount
    };

    saveBookingToHistory(reservationReceiptData);

    showToast('Payment verified! Generating official e-Receipt...', 'success');
    setTimeout(() => {
      window.location.href = 'confirmation.html';
    }, 1500);
  });
}

function initConfirmationPage() {
  const container = document.getElementById('confirmationContainer');
  if (!container) return;

  const urlParams = new URLSearchParams(window.location.search);
  const refParam = urlParams.get('ref');

  let receipt = null;
  if (refParam) {
    const history = JSON.parse(localStorage.getItem('eventify_bookings')) || [];
    receipt = history.find(item => item.reference === refParam);
  }
  if (!receipt) {
    receipt = JSON.parse(localStorage.getItem('eventify_last_booking'));
  }

  if (!receipt) {
    container.innerHTML = `
      <div style="padding: 3rem 1rem;">
        <i class="fa-solid fa-triangle-exclamation" style="font-size: 3rem; color: #EF4444; margin-bottom: 1rem;"></i>
        <h2 style="font-size: 2rem; margin-bottom: 0.5rem;">No Receipt Found</h2>
        <p style="color: var(--text-secondary); margin-bottom: 2rem;">There is no completed transaction receipt to display.</p>
        <a href="events.html" class="btn btn-primary"><i class="fa-solid fa-compass"></i> Explore All Events</a>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="success-icon">
      <i class="fa-solid fa-receipt"></i>
    </div>
    
    <h1 style="font-size: 2.25rem; margin-bottom: 0.5rem;">Official e-Receipt</h1>
    <p style="color: var(--text-secondary); margin-bottom: 1rem;">Your reservation and payment have been verified successfully!</p>
    
    <div class="simulated-notice">
      <i class="fa-solid fa-circle-check"></i> Status: <strong>PAID & CONFIRMED</strong>. Present this digital receipt or reference code at venue entrance.
    </div>

    <div class="booking-reference-badge">
      ${receipt.reference}
    </div>

    <div class="ticket-details-card" id="printableReceipt">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px dashed var(--border-color); padding-bottom: 1rem; margin-bottom: 1rem;">
        <div>
          <h3 style="font-size: 1.25rem; color: var(--text-main);">EVENTIFY TICKETING</h3>
          <p style="font-size: 0.8rem; color: var(--text-secondary);">Issued: ${receipt.paymentDate}</p>
        </div>
        <span style="background: rgba(16, 185, 129, 0.2); color: #10B981; padding: 0.35rem 0.85rem; border-radius: 20px; font-weight: 700; font-size: 0.8rem;">
          <i class="fa-solid fa-check"></i> PAID
        </span>
      </div>

      <div class="detail-row">
        <span class="detail-label">Customer Name</span>
        <span class="detail-value">${receipt.customerName}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Email Address</span>
        <span class="detail-value">${receipt.customerEmail}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Contact Number</span>
        <span class="detail-value">${receipt.customerPhone}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Event Name</span>
        <span class="detail-value">${receipt.eventName}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Event Date & Time</span>
        <span class="detail-value">${formatDate(receipt.eventDate)} (${receipt.eventTime})</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Venue</span>
        <span class="detail-value">${receipt.eventVenue}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Ticket Type & Qty</span>
        <span class="detail-value">${receipt.ticketType} Pass (x${receipt.quantity})</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Payment Method</span>
        <span class="detail-value">${receipt.paymentMethod}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Payment Ref Proof</span>
        <span class="detail-value" style="font-family: monospace; color: var(--highlight);">${receipt.paymentProof}</span>
      </div>

      <div class="detail-row" style="border-top: 1px solid var(--border-color); margin-top: 0.75rem; padding-top: 1rem;">
        <span class="detail-label" style="font-weight: 700; color: var(--text-main);">Total Amount Paid</span>
        <span class="detail-value" style="color: #10B981; font-size: 1.25rem;">₱${Number(receipt.totalAmount).toLocaleString()}</span>
      </div>
    </div>

    <div class="confirmation-buttons">
      <button onclick="window.print()" class="btn btn-outline"><i class="fa-solid fa-print"></i> Print Receipt</button>
      <a href="profile.html" class="btn btn-secondary"><i class="fa-solid fa-clock-rotate-left"></i> My History</a>
      <a href="events.html" class="btn btn-primary"><i class="fa-solid fa-compass"></i> Explore More Events</a>
    </div>
  `;
}