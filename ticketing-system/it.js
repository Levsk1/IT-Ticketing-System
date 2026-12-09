
// ========================================
// ELEMENTS
// ========================================

const ticketList = document.getElementById("ticketList");
const searchInput = document.getElementById("searchInput");

const VALID_STATUSES = ["Open", "In Progress", "Closed"];

let currentFilter = "All";

// ========================================
// LOAD TICKETS
// ========================================

function loadTickets() {
  try {
    const savedTickets = JSON.parse(localStorage.getItem("tickets"));

    if (!Array.isArray(savedTickets)) {
      return [];
    }

    return savedTickets.filter(function(ticket) {
      return ticket && typeof ticket === "object" && !Array.isArray(ticket);
    });

  } catch (error) {
    console.error("Error loading tickets:", error);
    return [];
  }
}

let tickets = loadTickets();

// ========================================
// SAVE TICKETS
// ========================================

function saveTickets() {
  try {
    localStorage.setItem("tickets", JSON.stringify(tickets));
    return true;

  } catch (error) {
    console.error("Error saving tickets:", error);
    alert("თიქეთების შენახვა ვერ მოხერხდა!");
    return false;
  }
}

// ========================================
// SEARCH
// ========================================

searchInput.addEventListener("input", function() {
  renderTickets();
});

// ========================================
// RENDER TICKETS
// ========================================

function renderTickets() {

  ticketList.replaceChildren();

  updateStats();

  const searchText = searchInput.value.toLowerCase();

  const filteredTickets = tickets.filter(function(t) {

    const status = VALID_STATUSES.includes(t.status)
      ? t.status
      : "Open";

    const ticketText = [
      t.locationType,
      t.locationName,
      t.title,
      t.description,
      status,
      t.createdAt
    ].map(function(value) {
      return String(value || "");
    }).join(" ").toLowerCase();

    const matchesStatus =
      currentFilter === "All" || status === currentFilter;

    const matchesSearch = ticketText.includes(searchText);

    return matchesStatus && matchesSearch;
  });

  filteredTickets
    .slice()
    .sort(function(a, b) {
      return Number(b.id) - Number(a.id);
    })
    .forEach(function(t) {

      const ticket = document.createElement("div");
      ticket.className = "ticket";

      const status = VALID_STATUSES.includes(t.status)
        ? t.status
        : "Open";

      // LOCATION TYPE

      const typeText = document.createElement("p");
      typeText.textContent =
        "ტიპი: " + (t.locationType || "არ არის მითითებული");

      // LOCATION NAME

      const locationText = document.createElement("p");
      locationText.textContent =
        "ლოკაცია: " + (t.locationName || "არ არის მითითებული");

      // CREATION DATE

      const dateText = document.createElement("p");
      dateText.textContent =
        "შექმნის დრო: " + (t.createdAt || "ძველი თიქეთი");

      // TITLE

      const title = document.createElement("h3");
      title.textContent = t.title || "პრობლემის ტიპი მითითებული არ არის";

      // DESCRIPTION

      const description = document.createElement("p");
      description.textContent = t.description || "აღწერა არ არის მითითებული";

      // STATUS

      const statusText = document.createElement("p");
      statusText.className =
        "status " + status.replace(" ", "-").toLowerCase();

      statusText.textContent = "სტატუსი: " + status;

      // STATUS SELECT

      const statusSelect = document.createElement("select");
      statusSelect.className = "ticket-status";
      statusSelect.dataset.id = t.id;

      VALID_STATUSES.forEach(function(s) {

        const option = document.createElement("option");

        option.value = s;
        option.textContent = s;
        option.selected = status === s;

        statusSelect.appendChild(option);
      });

      // DELETE BUTTON

      const deleteButton = document.createElement("button");
      deleteButton.textContent = "წაშლა";
      deleteButton.dataset.id = t.id;
      deleteButton.dataset.action = "delete";

      // ADD ELEMENTS TO TICKET

      ticket.append(
        typeText,
        locationText,
        dateText,
        title,
        description,
        statusText,
        statusSelect,
        deleteButton
      );

      ticketList.appendChild(ticket);
    });
}

// ========================================
// UPDATE STATISTICS
// ========================================

function updateStats() {

  const allCount = tickets.length;

  const openCount = tickets.filter(function(t) {
    return t.status === "Open";
  }).length;

  const progressCount = tickets.filter(function(t) {
    return t.status === "In Progress";
  }).length;

  const closedCount = tickets.filter(function(t) {
    return t.status === "Closed";
  }).length;

  document.getElementById("allCount").textContent = allCount;
  document.getElementById("openCount").textContent = openCount;
  document.getElementById("progressCount").textContent = progressCount;
  document.getElementById("closedCount").textContent = closedCount;
}

// ========================================
// FILTER
// ========================================

function setFilter(status) {

  if (status !== "All" && !VALID_STATUSES.includes(status)) {
    return;
  }

  currentFilter = status;

  renderTickets();
}

// ========================================
// CHANGE STATUS
// ========================================

function changeStatus(id, newStatus) {

  if (!VALID_STATUSES.includes(newStatus)) {
    return;
  }

  const ticket = tickets.find(function(t) {
    return String(t.id) === String(id);
  });

  if (!ticket) {
    return;
  }

  const oldStatus = ticket.status;

  ticket.status = newStatus;

  if (!saveTickets()) {
    ticket.status = oldStatus;
    return;
  }

  renderTickets();
}

// ========================================
// DELETE TICKET
// ========================================

function deleteTicket(id) {

  const ticketExists = tickets.some(function(t) {
    return String(t.id) === String(id);
  });

  if (!ticketExists) {
    return;
  }

  const updatedTickets = tickets.filter(function(t) {
    return String(t.id) !== String(id);
  });

  const oldTickets = tickets;

  tickets = updatedTickets;

  if (!saveTickets()) {
    tickets = oldTickets;
    return;
  }

  renderTickets();
}

// ========================================
// TICKET ACTIONS
// ========================================

ticketList.addEventListener("change", function(event) {

  if (event.target.classList.contains("ticket-status")) {

    const id = event.target.dataset.id;
    const newStatus = event.target.value;

    changeStatus(id, newStatus);
  }
});

ticketList.addEventListener("click", function(event) {

  if (event.target.dataset.action === "delete") {

    const id = event.target.dataset.id;

    deleteTicket(id);
  }
});

// ========================================
// INITIAL RENDER
// ========================================

renderTickets();
