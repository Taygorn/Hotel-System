// app.js — all logic written as functions

// ── DATA ─────────────────────────────────────────

var hotelInfo = [
  "Name    : Sunny Hotel",
  "Address : 123 Main Street, City Center",
  "Phone   : 012-345-6789",
  "Email   : info@sunnyhotel.com"
];

var services = [
  "🏊 Swimming Pool",
  "🍽️  Restaurant",
  "📶 Free Wi-Fi",
  "🅿️  Free Parking",
  "💆 Spa",
  "🏋️  Gym"
];

var rooms = [
  {
    type:  "Standard",
    price: 60,
    desc:  "Single bed, Wi-Fi, TV, Air-con",
    image: "Standard.jpg",
    alt:   "Standard room with single bed"
  },
  {
    type:  "Deluxe",
    price: 120,
    desc:  "Double bed, balcony, minibar, city view",
    image: "Deluxe.jpg",
    alt:   "Deluxe room with double bed and city view"
  },
  {
    type:  "Suite",
    price: 200,
    desc:  "King bed, living room, jacuzzi, butler",
    image: "Suite.png",
    alt:   "Luxury suite with king bed"
  }
];

// day order — used to count nights between two days
var dayOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// base prices matched by room type name
var roomPrices = {
  "Standard": 60,
  "Deluxe":   120,
  "Suite":    200
};

// extra charge per night based on number of adults
// 1-2 adults = $0 extra, 3 adults = $20, 4 adults = $40
var adultSurcharge = {
  "1": 0,
  "2": 0,
  "3": 20,
  "4": 40
};

// extra charge per child per night
var childRate = 10;

var bookings = [];   // stores all bookings
var nextId   = 1000; // booking ID counter


// ── GUEST SURCHARGE CALCULATOR ────────────────────

// returns the extra cost per night based on guest count
function getGuestSurcharge(adults, children) {
  var extraAdults   = adultSurcharge[String(adults)] || 0;
  var extraChildren = children * childRate;
  return extraAdults + extraChildren;
}

// returns a breakdown label for the invoice e.g. "2 adults, 1 child"
function guestLabel(adults, children) {
  var label = adults + (adults === 1 ? " adult" : " adults");
  if (children > 0) {
    label += ", " + children + (children === 1 ? " child" : " children");
  }
  return label;
}


// ── LIVE PRICE PREVIEW ────────────────────────────

function updatePricePreview() {
  var preview = document.getElementById("pricePreview");
  if (!preview) return;

  var roomType  = document.getElementById("roomType").value;
  var adults    = parseInt(document.getElementById("adults").value);
  var children  = parseInt(document.getElementById("children").value);
  var checkin   = document.getElementById("checkin").value;
  var checkout  = document.getElementById("checkout").value;

  var basePrice  = roomPrices[roomType];
  var surcharge  = getGuestSurcharge(adults, children);
  var pricePerNight = basePrice + surcharge;
  var nights     = countNights(checkin, checkout);

  if (nights <= 0) {
    preview.innerHTML = "<span style='color:red'>⚠️ Check-out must be after check-in</span>";
    return;
  }

  var total = pricePerNight * nights;

  var html = "<strong>Estimated Price</strong><br />";
  html += "Base rate: $" + basePrice + "/night";
  if (surcharge > 0) {
    html += " + $" + surcharge + " guest surcharge";
  }
  html += "<br />";
  html += "Rate/night: $" + pricePerNight + " &nbsp;×&nbsp; " + nights + " night" + (nights > 1 ? "s" : "");
  html += "<br /><strong>Total: $" + total + "</strong>";

  preview.innerHTML = html;
}


// ── HOME PAGE FUNCTIONS ───────────────────────────

function showInfo() {
  var list = document.getElementById("infoList");
  var html = "";
  for (var i = 0; i < hotelInfo.length; i++) {
    html += "<li>" + hotelInfo[i] + "</li>";
  }
  list.innerHTML = html;
}

function showServices() {
  var list = document.getElementById("serviceList");
  var html = "";
  for (var i = 0; i < services.length; i++) {
    html += "<li>" + services[i] + "</li>";
  }
  list.innerHTML = html;
}


// ── ROOMS PAGE FUNCTIONS ──────────────────────────

function showRooms() {
  var list = document.getElementById("roomList");
  var html = "";
  for (var i = 0; i < rooms.length; i++) {
    var r = rooms[i];
    html += '<li class="room-card">';
    html += '<img src="' + r.image + '" alt="' + r.alt + '" class="room-img" />';
    html += '<div class="room-info">';
    html += "<strong>" + r.type + " Room — $" + r.price + "/night</strong><br />";
    html += r.desc;
    html += "</div>";
    html += "</li>";
  }
  list.innerHTML = html;
}


// ── BOOKING PAGE FUNCTIONS ────────────────────────

function bookRoom() {
  var name       = document.getElementById("guestName").value.trim();
  var roomType   = document.getElementById("roomType").value;
  var adults     = parseInt(document.getElementById("adults").value);
  var children   = parseInt(document.getElementById("children").value);
  var checkin    = document.getElementById("checkin").value;
  var checkout   = document.getElementById("checkout").value;
  var roomNumber = document.getElementById("roomNumber").value;

  // validate the form
  var error = validateForm(name, checkin, checkout, roomNumber);
  if (error) {
    showMessage(error);
    return;
  }

  // calculate nights, surcharge, and total price
  var nights        = countNights(checkin, checkout);
  var basePrice     = roomPrices[roomType];
  var surcharge     = getGuestSurcharge(adults, children);
  var pricePerNight = basePrice + surcharge;
  var totalPrice    = pricePerNight * nights;

  // create a new booking object
  var booking = {
    id:            nextId,
    name:          name,
    roomType:      roomType,
    adults:        adults,
    children:      children,
    basePrice:     basePrice,
    surcharge:     surcharge,
    pricePerNight: pricePerNight,
    checkin:       checkin,
    checkout:      checkout,
    nights:        nights,
    totalPrice:    totalPrice,
    roomNumber:    roomNumber
  };

  // save the booking
  bookings.push(booking);
  nextId = nextId + 1;

  // clear message and refresh the lists
  showMessage("");
  showBookingList();
  showInvoice();

  // show the print button
  document.getElementById("printBtn").style.display = "inline-block";
}

// count how many nights between two day names
function countNights(checkin, checkout) {
  var inIndex  = dayOrder.indexOf(checkin);
  var outIndex = dayOrder.indexOf(checkout);
  return outIndex - inIndex;
}

function validateForm(name, checkin, checkout, roomNumber) {
  if (name === "") {
    return "Please enter your name.";
  }
  if (countNights(checkin, checkout) <= 0) {
    return "Check-out must be after check-in!";
  }
  if (isRoomTaken(roomNumber)) {
    return "Room " + roomNumber + " is already booked!";
  }
  return null;
}

function isRoomTaken(roomNumber) {
  for (var i = 0; i < bookings.length; i++) {
    if (bookings[i].roomNumber === roomNumber) {
      return true;
    }
  }
  return false;
}

function showBookingList() {
  var list = document.getElementById("bookingList");
  var html = "";
  for (var i = 0; i < bookings.length; i++) {
    var b = bookings[i];
    html += "<li>" + (i + 1) + ". " + b.name;
    html += " — " + b.roomType + " Room (Room " + b.roomNumber + ")";
    html += " — " + guestLabel(b.adults, b.children);
    html += " — $" + b.totalPrice + "</li>";
  }
  list.innerHTML = html;
}

function showInvoice() {
  var container = document.getElementById("invoiceList");
  var html = "";
  for (var i = 0; i < bookings.length; i++) {
    var b = bookings[i];
    html += '<div class="invoice-item">';
    html += "Booking ID: " + b.id + "<br />";
    html += "Name: " + b.name + "<br />";
    html += "Room: " + b.roomNumber + " | Type: " + b.roomType + "<br />";
    html += "Guests: " + guestLabel(b.adults, b.children) + "<br />";
    html += "Check-in: " + b.checkin + " | Check-out: " + b.checkout + "<br />";
    html += "Nights: " + b.nights + "<br />";
    html += "Base rate: $" + b.basePrice + "/night";
    if (b.surcharge > 0) {
      html += " + $" + b.surcharge + " guest surcharge";
    }
    html += "<br />";
    html += "Rate/night: $" + b.pricePerNight + "<br />";
    html += "<strong>Total: $" + b.totalPrice + "</strong>";
    html += "<hr />";
    html += "</div>";
  }
  container.innerHTML = html;
}

function printInvoice() {
  window.print();
}

function showMessage(text) {
  var el = document.getElementById("message");
  if (el) el.textContent = text;
}