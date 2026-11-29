/* ==========================================================================
   EVENTIFY - Events JavaScript (events.js)
   Sample event catalog, search, category & date filters, details page rendering
   ========================================================================== */

// Sample Events Dataset (10+ realistic events)
const sampleEvents = [
  {
    id: "evt-1",
    title: "Cebu Music Festival 2026",
    description: "Experience the biggest outdoor music festival featuring top indie bands, electronic DJs, breathtaking light shows, and vibrant food stalls under the stars.",
    category: "Concerts",
    date: "2026-11-20",
    time: "5:00 PM - 1:00 AM",
    venue: "IT Park Open Grounds, Cebu City",
    price: 500,
    availableTickets: 150,
    image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80",
    organizer: "Cebu Soundwave Productions"
  },
  {
    id: "evt-2",
    title: "Tech Innovation Summit",
    description: "A premier gathering of software engineers, AI researchers, startup founders, and tech enthusiasts discussing the future of artificial intelligence and cloud computing.",
    category: "Technology",
    date: "2026-11-25",
    time: "9:00 AM - 5:00 PM",
    venue: "Waterfront Hotel Grand Ballroom, Cebu",
    price: 1200,
    availableTickets: 80,
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80",
    organizer: "Visayas Tech Alliance"
  },
  {
    id: "evt-3",
    title: "Creative UI/UX Design Workshop",
    description: "Master modern wireframing, interactive prototyping in Figma, design systems, and user research methodologies with industry-leading product designers.",
    category: "Workshops",
    date: "2026-12-02",
    time: "1:00 PM - 6:00 PM",
    venue: "USC Talamban Campus Lab 3, Cebu",
    price: 300,
    availableTickets: 45,
    image: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80",
    organizer: "DesignGuild Cebu"
  },
  {
    id: "evt-4",
    title: "Campus Leadership Conference",
    description: "Empowering student leaders with effective project management, public speaking, community organizing, and collaborative team synergy skills.",
    category: "Education",
    date: "2026-12-05",
    time: "8:30 AM - 3:30 PM",
    venue: "UP Cebu Auditorium, Lahug",
    price: 0,
    availableTickets: 200,
    image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80",
    organizer: "Student Council Federation"
  },
  {
    id: "evt-5",
    title: "Summer Night Food Festival",
    description: "Taste exotic culinary creations, artisan desserts, street food classics, and craft beverages from over 50 local culinary vendors.",
    category: "Festivals",
    date: "2026-12-10",
    time: "4:00 PM - 11:00 PM",
    venue: "Ayala Center Terraces, Cebu",
    price: 150,
    availableTickets: 300,
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",
    organizer: "Cebu Gastronomy Guild"
  },
  {
    id: "evt-6",
    title: "Startup Networking Night",
    description: "Connect with angel investors, venture capitalists, fellow entrepreneurs, and tech mentors over drinks and lightning pitch sessions.",
    category: "Technology",
    date: "2026-12-15",
    time: "6:00 PM - 10:00 PM",
    venue: "Startup Space, Asiatown IT Park",
    price: 450,
    availableTickets: 60,
    image: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=800&q=80",
    organizer: "Cebu Angel Network"
  },
  {
    id: "evt-7",
    title: "Digital Marketing Masterclass",
    description: "Learn advanced SEO, performance marketing, social media algorithms, and conversion rate optimization to scale online brands successfully.",
    category: "Education",
    date: "2026-12-18",
    time: "9:00 AM - 4:00 PM",
    venue: "IEC Convention Center, Cebu",
    price: 800,
    availableTickets: 90,
    image: "https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?auto=format&fit=crop&w=800&q=80",
    organizer: "Growth Marketers PH"
  },
  {
    id: "evt-8",
    title: "Landscape & Portrait Photography Masterclass",
    description: "Hands-on shooting session covering manual exposure, lighting modifiers, composition rules, and professional Lightroom editing workflows.",
    category: "Workshops",
    date: "2026-12-22",
    time: "7:00 AM - 2:00 PM",
    venue: "Mactan Island Resort & Spa",
    price: 1500,
    availableTickets: 25,
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80",
    organizer: "Cebu Shutterbug Club"
  },
  {
    id: "evt-9",
    title: "Inter-Collegiate Basketball Championship",
    description: "Witness intense collegiate rivalry as the top university basketball teams battle for the ultimate championship trophy.",
    category: "Sports",
    date: "2026-12-28",
    time: "3:00 PM - 8:00 PM",
    venue: "Cebu Coliseum, Sanciangko St.",
    price: 250,
    availableTickets: 450,
    image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80",
    organizer: "Cebu Sports Commission"
  },
  {
    id: "evt-10",
    title: "Youth Entrepreneurship Forum",
    description: "Inspiring talks and panel discussions on bootstrapping, financial literacy, e-commerce strategies, and overcoming early startup failures.",
    category: "Education",
    date: "2027-01-10",
    time: "1:00 PM - 5:30 PM",
    venue: "Radisson Blu Hotel, Cebu",
    price: 600,
    availableTickets: 120,
    image: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80",
    organizer: "Young Founders Initiative"
  }
];

// Initialize Events in localStorage
function initializeEventsStorage() {
  if (!localStorage.getItem('eventify_events')) {
    localStorage.setItem('eventify_events', JSON.stringify(sampleEvents));
  }
}

// Get all events from storage
function getAllEvents() {
  initializeEventsStorage();
  return JSON.parse(localStorage.getItem('eventify_events')) || sampleEvents;
}

// Render Featured Events on Home Page
function renderFeaturedEvents() {
  const grid = document.getElementById('featuredEventsGrid');
  if (!grid) return;

  const events = getAllEvents().slice(0, 4); // First 4 events
  grid.innerHTML = events.map(event => createEventCardHTML(event)).join('');
}

// Generate HTML for a single event card
function createEventCardHTML(event) {
  const formattedPrice = event.price === 0 ? 'Free' : `₱${event.price.toLocaleString()}`;
  return `
    <div class="event-card">
      <div class="event-card-img">
        <img src="${event.image}" alt="${event.title}" loading="lazy">
        <span class="event-category-tag">${event.category}</span>
      </div>
      <div class="event-card-body">
        <div class="event-meta">
          <span><i class="fa-solid fa-calendar-days"></i> ${formatDate(event.date)}</span>
          <span><i class="fa-solid fa-clock"></i> ${event.time.split('-')[0]}</span>
        </div>
        <h3>${event.title}</h3>
        <div class="event-location">
          <i class="fa-solid fa-location-dot"></i> ${event.venue}
        </div>
        <div class="event-card-footer">
          <div class="event-price">
            ${formattedPrice} <span>/ ticket</span>
          </div>
          <a href="event-details.html?id=${event.id}" class="btn btn-outline" style="padding: 0.5rem 1rem; font-size: 0.85rem;">View Details</a>
        </div>
      </div>
    </div>
  `;
}

// Format date string nicely
function formatDate(dateString) {
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
}

// Initialize Events Catalog Page (events.html)
function initEventsCatalogPage() {
  initializeEventsStorage();
  const events = getAllEvents();

  const grid = document.getElementById('eventsGrid');
  const searchInput = document.getElementById('searchInput');
  const dateFilter = document.getElementById('dateFilter');
  const categoryPills = document.querySelectorAll('.category-pill');

  let currentCategory = 'All';

  // Check URL query parameters for pre-selected category
  const urlParams = new URLSearchParams(window.location.search);
  const paramCategory = urlParams.get('category');
  if (paramCategory) {
    currentCategory = paramCategory;
    categoryPills.forEach(pill => {
      if (pill.getAttribute('data-category') === currentCategory) {
        pill.classList.add('active');
      } else {
        pill.classList.remove('active');
      }
    });
  }

  function filterAndRenderEvents() {
    const query = searchInput.value.toLowerCase().trim();
    const selectedDate = dateFilter.value;

    const filtered = events.filter(event => {
      const matchesCategory = currentCategory === 'All' || event.category === currentCategory;
      const matchesQuery = event.title.toLowerCase().includes(query) || 
                           event.description.toLowerCase().includes(query) || 
                           event.venue.toLowerCase().includes(query);
      const matchesDate = !selectedDate || event.date === selectedDate;

      return matchesCategory && matchesQuery && matchesDate;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="no-events-state">
          <i class="fa-solid fa-calendar-xmark"></i>
          <h3>No events found</h3>
          <p>We couldn't find any events matching your search criteria. Try adjusting your filters.</p>
        </div>
      `;
    } else {
      grid.innerHTML = filtered.map(event => createEventCardHTML(event)).join('');
    }
  }

  // Event Listeners for Filters
  searchInput.addEventListener('input', filterAndRenderEvents);
  dateFilter.addEventListener('change', filterAndRenderEvents);

  categoryPills.forEach(pill => {
    pill.addEventListener('click', () => {
      categoryPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      currentCategory = pill.getAttribute('data-category');
      filterAndRenderEvents();
    });
  });

  // Initial render
  filterAndRenderEvents();
}

// Initialize Event Details Page (event-details.html)
function initEventDetailsPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const eventId = urlParams.get('id');
  const container = document.getElementById('eventDetailsContainer');

  if (!container) return;

  const events = getAllEvents();
  const event = events.find(e => e.id === eventId);

  if (!event) {
    container.innerHTML = `
      <div style="text-align: center; padding: 6rem 1rem;">
        <i class="fa-solid fa-triangle-exclamation" style="font-size: 3rem; color: #EF4444; margin-bottom: 1rem;"></i>
        <h2 style="font-size: 2rem; margin-bottom: 0.5rem;">Event Not Found</h2>
        <p style="color: var(--text-secondary); margin-bottom: 2rem;">The event you are looking for does not exist or has been removed.</p>
        <a href="events.html" class="btn btn-primary"><i class="fa-solid fa-compass"></i> Explore All Events</a>
      </div>
    `;
    return;
  }

  const formattedPrice = event.price === 0 ? 'Free' : `₱${event.price.toLocaleString()}`;

  container.innerHTML = `
    <!-- Banner -->
    <div class="details-banner">
      <img src="${event.image}" alt="${event.title}">
      <span class="event-category-tag" style="top: 1.5rem; left: 1.5rem; font-size: 0.85rem; padding: 0.5rem 1rem;">${event.category}</span>
    </div>

    <div class="details-grid">
      <!-- Main Content Info -->
      <div>
        <h1 style="font-size: 2.5rem; margin-bottom: 1rem; line-height: 1.2;">${event.title}</h1>
        <p style="color: var(--text-secondary); font-size: 1.1rem; line-height: 1.7; margin-bottom: 2.5rem;">${event.description}</p>

        <h3 style="font-size: 1.35rem; margin-bottom: 1rem;">About the Organizer</h3>
        <div style="background-color: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.5rem; display: flex; align-items: center; gap: 1rem; margin-bottom: 2.5rem;">
          <div style="width: 50px; height: 50px; background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary)); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; color: #fff;">
            <i class="fa-solid fa-user-tie"></i>
          </div>
          <div>
            <h4 style="font-size: 1.1rem; margin-bottom: 0.25rem;">${event.organizer}</h4>
            <p style="color: var(--text-secondary); font-size: 0.9rem;">Verified Event Organizer & Production Partner</p>
          </div>
        </div>

        <div class="reminders-box">
          <h4><i class="fa-solid fa-circle-exclamation"></i> Important Event Reminders</h4>
          <ul>
            <li>Please present your digital booking reference or printed confirmation upon entrance.</li>
            <li>Gates open 1 hour prior to the scheduled start time.</li>
            <li>Outside food and beverages are strictly prohibited inside the venue premises.</li>
            <li>For inquiries or group bookings, contact support@eventify.edu.</li>
          </ul>
        </div>
      </div>

      <!-- Booking Sidebar -->
      <div class="details-sidebar">
        <h3 style="font-size: 1.25rem; margin-bottom: 1.5rem; padding-bottom: 1rem; border-bottom: 1px solid var(--border-color);">Event Summary</h3>
        
        <div class="info-row">
          <i class="fa-solid fa-calendar-days"></i>
          <span>${formatDate(event.date)}</span>
        </div>
        <div class="info-row">
          <i class="fa-solid fa-clock"></i>
          <span>${event.time}</span>
        </div>
        <div class="info-row">
          <i class="fa-solid fa-location-dot"></i>
          <span>${event.venue}</span>
        </div>
        <div class="info-row">
          <i class="fa-solid fa-ticket"></i>
          <span>${event.availableTickets} tickets remaining</span>
        </div>

        <div style="margin: 2rem 0; padding-top: 1.5rem; border-top: 1px solid var(--border-color); display: flex; align-items: center; justify-content: space-between;">
          <span style="color: var(--text-secondary);">Starting Price:</span>
          <span style="font-size: 1.5rem; font-weight: 700; color: var(--highlight);">${formattedPrice}</span>
        </div>

        <button id="reserveBtn" class="btn btn-primary" style="width: 100%;">
          <i class="fa-solid fa-ticket-simple"></i> Reserve Tickets
        </button>
      </div>
    </div>
  `;

  // Reserve Button Click Handler
  const reserveBtn = document.getElementById('reserveBtn');
  if (reserveBtn) {
    reserveBtn.addEventListener('click', () => {
      // Save selected event to localStorage so booking.html can read it
      localStorage.setItem('eventify_selected_event', JSON.stringify(event));
      window.location.href = 'booking.html';
    });
  }
}