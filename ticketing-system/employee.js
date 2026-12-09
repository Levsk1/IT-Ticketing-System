
// ========================================
// ELEMENTS
// ========================================

const form = document.getElementById("ticketForm");
const locationType = document.getElementById("locationType");
const locationName = document.getElementById("locationName");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const successMessage = document.getElementById("successMessage");

const myTicketsBody = document.getElementById("myTicketsBody");
const emptyTicketsMessage = document.getElementById("emptyTicketsMessage");

const totalTicketsElement = document.getElementById("totalTickets");
const openTicketsElement = document.getElementById("openTickets");
const progressTicketsElement = document.getElementById("progressTickets");
const closedTicketsElement = document.getElementById("closedTickets");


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

      return ticket &&
        typeof ticket === "object" &&
        !Array.isArray(ticket);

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

    return false;

  }

}


// ========================================
// TICKET ID INITIALIZATION
// ========================================

function initializeTicketIDs() {

  // SORT TICKETS BY CREATION ORDER

  tickets.sort(function(a, b) {

    const dateA = Number(a.id) || 0;
    const dateB = Number(b.id) || 0;

    return dateA - dateB;

  });

  // RENUMBER EXISTING TICKETS

  tickets.forEach(function(ticket, index) {

    ticket.id = index + 1;

  });

  // SAVE UPDATED IDS

  if (!saveTickets()) {

    console.error("Could not update ticket IDs.");

  }

}


// ========================================
// NEXT TICKET ID
// ========================================

function getNextTicketID() {

  if (tickets.length === 0) {
    return 1;
  }

  const highestID = Math.max(
    ...tickets.map(function(ticket) {
      return Number(ticket.id) || 0;
    })
  );

  return highestID + 1;

}


// ========================================
// MESSAGE
// ========================================

function showMessage(message, isSuccess) {

  successMessage.textContent = message;

  successMessage.style.color = isSuccess ? "green" : "red";

}


// ========================================
// LOCATION DROPDOWN
// ========================================

function updateLocationDropdown() {

  const selectedType = locationType.value;
  const locations = locationData[selectedType] || [];

  locationName.replaceChildren();

  const defaultOption = document.createElement("option");

  defaultOption.value = "";
  defaultOption.textContent = "ლოკაცია";

  locationName.appendChild(defaultOption);

  locations.forEach(function(location) {

    const option = document.createElement("option");

    option.value = location;
    option.textContent = location;

    locationName.appendChild(option);

  });

  successMessage.textContent = "";

}

locationType.addEventListener("change", updateLocationDropdown);


// ========================================
// TICKET STATUS
// ========================================

function getStatusInfo(status) {

  const statuses = {

    "Open": {
      text: "ღია",
      className: "status-open"
    },

    "In Progress": {
      text: "მიმდინარე",
      className: "status-progress"
    },

    "Closed": {
      text: "დახურული",
      className: "status-closed"
    }

  };

  return statuses[status] || {

    text: status || "უცნობი",
    className: "status-unknown"

  };

}


// ========================================
// RENDER MY TICKETS
// ========================================

function renderMyTickets() {

  myTicketsBody.replaceChildren();

  // SORT NEWEST TICKETS FIRST

  const sortedTickets = [...tickets].sort(function(a, b) {

    return Number(b.id) - Number(a.id);

  });


  // COUNT TICKETS

  const total = tickets.length;

  const open = tickets.filter(function(ticket) {

    return ticket.status === "Open";

  }).length;

  const inProgress = tickets.filter(function(ticket) {

    return ticket.status === "In Progress";

  }).length;

  const closed = tickets.filter(function(ticket) {

    return ticket.status === "Closed";

  }).length;


  // UPDATE STATISTICS

  totalTicketsElement.textContent = total;
  openTicketsElement.textContent = open;
  progressTicketsElement.textContent = inProgress;
  closedTicketsElement.textContent = closed;


  // EMPTY STATE

  if (sortedTickets.length === 0) {

    emptyTicketsMessage.style.display = "block";

    return;

  }

  emptyTicketsMessage.style.display = "none";


  // CREATE TABLE ROWS

  sortedTickets.forEach(function(ticket) {

    const row = document.createElement("tr");


    // TICKET ID

    const idCell = document.createElement("td");

    idCell.textContent = "#" + ticket.id;


    // LOCATION

    const locationCell = document.createElement("td");

    locationCell.textContent =
      (ticket.locationType || "") + " - " +
      (ticket.locationName || "");


    // PROBLEM TYPE

    const titleCell = document.createElement("td");

    titleCell.textContent = ticket.title || "უცნობი";


    // CREATION DATE

    const dateCell = document.createElement("td");

    dateCell.textContent = ticket.createdAt || "უცნობი";


    // STATUS

    const statusCell = document.createElement("td");

    const statusBadge = document.createElement("span");

    const statusInfo = getStatusInfo(ticket.status);

    statusBadge.textContent = statusInfo.text;

    statusBadge.className =
      "ticket-status " + statusInfo.className;

    statusCell.appendChild(statusBadge);


    // ADD CELLS TO ROW

    row.append(
      idCell,
      locationCell,
      titleCell,
      dateCell,
      statusCell
    );

    myTicketsBody.appendChild(row);

  });

}


// ========================================
// FORM SUBMISSION
// ========================================

form.addEventListener("submit", function(e) {

  e.preventDefault();


  // CHECK REQUIRED FIELDS

  if (!form.checkValidity()) {

    form.reportValidity();

    return;

  }


  // GET VALUES

  const selectedType = locationType.value;
  const selectedLocation = locationName.value;
  const selectedTitle = titleInput.value.trim();
  const description = descriptionInput.value.trim();


  // VALIDATE LOCATION TYPE

  if (!locationData[selectedType]) {

    showMessage("აირჩიეთ სწორი ლოკაციის ტიპი!", false);

    return;

  }


  // VALIDATE LOCATION

  if (!locationData[selectedType].includes(selectedLocation)) {

    showMessage("აირჩიეთ სწორი ლოკაცია!", false);

    return;

  }


  // VALIDATE TITLE

  const validTitles = Array.from(titleInput.options)

    .map(function(option) {

      return option.value;

    })

    .filter(Boolean);


  if (!validTitles.includes(selectedTitle)) {

    showMessage("აირჩიეთ პრობლემის ტიპი!", false);

    return;

  }


  // VALIDATE DESCRIPTION

  if (!description) {

    showMessage("გთხოვთ აღწეროთ პრობლემა!", false);

    return;

  }


  // CREATE TICKET

  const ticket = {

    id: getNextTicketID(),

    locationType: selectedType,

    locationName: selectedLocation,

    title: selectedTitle,

    description: description,

    status: "Open",

    createdAt: new Date().toLocaleString("ka-GE")

  };


  // SAVE TICKET

  const previousTickets = tickets;

  tickets = [...tickets, ticket];

  if (!saveTickets()) {

    tickets = previousTickets;

    showMessage(
      "თიქეთის შენახვა ვერ მოხერხდა! სცადეთ თავიდან.",
      false
    );

    return;

  }


  // RESET FORM

  form.reset();

  updateLocationDropdown();


  // REFRESH DASHBOARD

  renderMyTickets();


  // SUCCESS MESSAGE

  showMessage("თიქეთი წარმატებით შეიქმნა ✅", true);

});


// ========================================
// INITIALIZATION
// ========================================

initializeTicketIDs();

updateLocationDropdown();

renderMyTickets();
