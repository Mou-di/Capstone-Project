// Cookie banner
if (!localStorage.getItem("cookiesAccepted")) {
    document.getElementById("cookie-banner").style.display = "flex";
}
document.getElementById("accept-cookies").addEventListener("click", function () {
    localStorage.setItem("cookiesAccepted", "true");
    document.getElementById("cookie-banner").style.display = "none";
});

// Takeoff animation on search
document.getElementById("searchBtn").addEventListener("click", function () {
    const plane = document.getElementById("logoPlane");
    plane.classList.add("takeoff");
    plane.addEventListener("animationend", () => {
        plane.classList.remove("takeoff");
    }, { once: true });
});

// INTERACTIVE MAP
var map = L.map('map').setView([20, 0], 2);

// Map tiles
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
}).addTo(map);

// Airport markers
const airports = [
    { name: "Abidjan (ABJ)", lat: 5.2614, lng: -3.9258 },
    { name: "Toronto (YYZ)", lat: 43.6777, lng: -79.6248 },
    { name: "Paris (CDG)", lat: 49.0097, lng: 2.5479 },
    { name: "Dubai (DXB)", lat: 25.2532, lng: 55.3657 },
    { name: "New York (JFK)", lat: 40.6413, lng: -73.7781 }
];

// Add markers
airports.forEach(a => {
    L.marker([a.lat, a.lng])
        .addTo(map)
        .bindPopup(`<b>${a.name}</b>`);
});
// Passenger dropdown toggle
const passengerInput = document.getElementById("passengerInput");
const passengerDropdown = document.getElementById("passengerDropdown");

passengerInput.addEventListener("click", () => {
    passengerDropdown.style.display =
        passengerDropdown.style.display === "block" ? "none" : "block";
});

// Passenger counters
let passengers = {
    adult: 1,
    child: 0,
    infant: 0
};

document.querySelectorAll(".counter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        const type = btn.dataset.type;
        const action = btn.dataset.action;

        if (action === "plus") passengers[type]++;
        if (action === "minus" && passengers[type] > 0) passengers[type]--;

        document.getElementById(type + "Count").textContent = passengers[type];
    });
});

// Apply button updates main input
document.getElementById("applyPassengers").addEventListener("click", () => {
    const cabin = document.getElementById("cabinClass").value;

    const totalAdults = passengers.adult;
    const totalChildren = passengers.child;
    const totalInfants = passengers.infant;

    let text = `${totalAdults} Adult`;
    if (totalAdults > 1) text = `${totalAdults} Adults`;

    if (totalChildren > 0) text += `, ${totalChildren} Child${totalChildren > 1 ? "ren" : ""}`;
    if (totalInfants > 0) text += `, ${totalInfants} Infant${totalInfants > 1 ? "s" : ""}`;

    passengerInput.value = `${text} · ${cabin}`;

    passengerDropdown.style.display = "none";
});

// Close dropdown when clicking outside
document.addEventListener("click", (e) => {
    if (!passengerDropdown.contains(e.target) && e.target !== passengerInput) {
        passengerDropdown.style.display = "none";
    }
});


// Taxi booking form
document.getElementById("taxiForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const airport = document.getElementById("taxiAirport").value;
    const destination = document.getElementById("taxiDestination").value;
    const time = document.getElementById("taxiTime").value;
    const passengers = document.getElementById("taxiPassengers").value;

    if (airport && destination && time && passengers) {
        document.getElementById("taxiConfirmation").classList.remove("d-none");
        document.getElementById("taxiConfirmation").innerText =
            `Taxi booked from ${airport} Airport to ${destination} at ${time} for ${passengers} passenger(s).`;
    }
});

const chatToggle = document.getElementById("chatToggle");
const chatWidget = document.getElementById("chatWidget");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");

chatToggle.addEventListener("click", () => {
    chatWidget.style.display = chatWidget.style.display === "flex" ? "none" : "flex";
});

//  Chat interaction

chatInput.addEventListener("keypress", function(e) {
    if (e.key === "Enter" && chatInput.value.trim() !== "") {
        const msg = document.createElement("div");
        msg.textContent = "You: " + chatInput.value;
        chatMessages.appendChild(msg);

        // Bot reply
        setTimeout(() => {
            const bot = document.createElement("div");
            bot.textContent = "FlyKyra Support: Thanks for your message! How can we help?";
            bot.style.color = "#0066FF";
            chatMessages.appendChild(bot);
        }, 600);

        chatInput.value = "";
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
});

// DATE PICKER LOGIC

const departDate = document.getElementById("departDate");
const returnDate = document.getElementById("returnDate");
const oneWay = document.getElementById("oneWay");
const roundTrip = document.getElementById("roundTrip");

// Disable past dates
const today = new Date().toISOString().split("T")[0];
departDate.min = today;
returnDate.min = today;

// Auto-fix return date if before departure
departDate.addEventListener("change", () => {
    returnDate.min = departDate.value;

    if (returnDate.value < departDate.value) {
        returnDate.value = departDate.value;
    }
});

// One-way toggle hides return date
oneWay.addEventListener("change", () => {
    if (oneWay.checked) {
        returnDate.disabled = true;
        returnDate.value = "";
    }
});

roundTrip.addEventListener("change", () => {
    if (roundTrip.checked) {
        returnDate.disabled = false;
        returnDate.min = departDate.value || today;
    }
});

// SEARCH VALIDATION
const searchError = document.getElementById("searchError");

function showError(msg) {
    searchError.textContent = msg;
    searchError.classList.remove("d-none");
}

function clearError() {
    searchError.classList.add("d-none");
}

document.getElementById("flightSearchForm").addEventListener("submit", function (e) {
    e.preventDefault();
    clearError();

    const from = document.getElementById("fromInput").value.trim();
    const to = document.getElementById("toInput").value.trim();
    const depart = document.getElementById("departDate").value;
    const ret = document.getElementById("returnDate").value;
    const isOneWay = document.getElementById("oneWay").checked;
    const passengerText = document.getElementById("passengerInput").value;


    // Validate FROM
    if (from === "") {
        showError("Please select a departure airport.");
        return;
    }

    // Validate TO
    if (to === "") {
        showError("Please select a destination airport.");
        return;
    }

    // FROM and TO cannot be the same
    if (from === to) {
        showError("Departure and destination airports cannot be the same.");
        return;
    }

    // Validate departure date
    if (depart === "") {
        showError("Please choose a departure date.");
        return;
    }

    // Validate return date (only if round trip)
    if (!isOneWay && ret === "") {
        showError("Please choose a return date.");
        return;
    }

    // Return date cannot be before departure
    if (!isOneWay && ret < depart) {
        showError("Return date cannot be earlier than departure date.");
        return;
    }

    // Validate passengers
    const passengerParts = passengerText.split(" ");
    const adultCount = parseInt(passengerParts[0]);

    if (adultCount < 1) {
        showError("At least one adult passenger is required.");
        return;
    }

    // If everything is valid:
    clearError();

    // Simulate loading animation (Step 5)
    document.getElementById("searchButton").disabled = true;
    document.getElementById("searchButton").textContent = "Searching ✈️...";

    setTimeout(() => {
        // Move to results page (Step 6)
        window.location.href = "flight-results.html";
    }, 1500);
});

// Show loading animation
document.getElementById("loadingOverlay").style.display = "flex";

// Disable button + change text
document.getElementById("searchButton").disabled = true;
document.getElementById("searchButton").textContent = "Searching…";

// Simulate search delay then redirect
setTimeout(() => {
    window.location.href = "flight-results.html";
}, 2000);

document.getElementById("flightSearchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    clearError();

    const from = document.getElementById("fromInput").value.trim();
    const to = document.getElementById("toInput").value.trim();
    const depart = departDate.value;
    const ret = returnDate.value;
    const isOneWay = oneWay.checked;
    const passengerText = passengerInput.value;

    if (from === "") return showError("Please select a departure airport.");
    if (to === "") return showError("Please select a destination airport.");
    if (from === to) return showError("Departure and destination airports cannot be the same.");
    if (depart === "") return showError("Please choose a departure date.");
    if (!isOneWay && ret === "") return showError("Please choose a return date.");
    if (!isOneWay && ret < depart) return showError("Return date cannot be earlier than departure date.");

    const adultCount = parseInt(passengerText.split(" ")[0]);
    if (adultCount < 1) return showError("At least one adult passenger is required.");

    // Show loading animation
    document.getElementById("loadingOverlay").style.display = "flex";

    const btn = document.getElementById("searchButton");
    btn.disabled = true;
    btn.textContent = "Searching ✈️...";

    // 🔥 THIS IS WHERE YOU CONNECT TO THE RESULTS PAGE
    setTimeout(() => {
        window.location.href = "flight-results.html";
    }, 2000);
});

