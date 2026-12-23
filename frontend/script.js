const API_BASE_URL =
  window.location.port === "5500"
    ? "http://localhost:5000/api"
    : "/api";
const statusText = document.getElementById("status");
const doctorList = document.getElementById("doctorList");
const bookingForm = document.getElementById("bookingForm");
const bookingMessage = document.getElementById("bookingMessage");
const appointmentList = document.getElementById("appointmentList");
const doctorSearch = document.getElementById("doctorSearch");
const specializationFilter = document.getElementById("specializationFilter");

const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const authMessage = document.getElementById("authMessage");
const userStatus = document.getElementById("userStatus");
const logoutButton = document.getElementById("logoutButton");

async function loadDoctors() {
  if (!doctorList) return;

  try {
    const params = new URLSearchParams();

    if (doctorSearch && doctorSearch.value.trim()) {
      params.append("search", doctorSearch.value.trim());
    }

    if (specializationFilter && specializationFilter.value) {
      params.append("specialization", specializationFilter.value);
    }

    const response = await fetch(
      `${API_BASE_URL}/doctors?${params.toString()}`
    );
    const doctors = await response.json();

    if (!response.ok) {
      throw new Error(doctors.message || "Could not load doctors");
    }

    if (statusText) statusText.textContent = "";

    if (doctors.length === 0) {
      doctorList.innerHTML = "<p>No doctors found.</p>";
      return;
    }

    doctorList.innerHTML = doctors
      .map(
        (doctor) => `
          <div class="doctor-card">
            <h3>${doctor.name}</h3>
            <p>${doctor.specialization}</p>
            <p>Consultation fee: ₹${doctor.fees}</p>
            <button onclick="selectDoctor('${doctor._id}', '${doctor.name}')">
              Book Appointment
            </button>
          </div>
        `
      )
      .join("");
  } catch (error) {
    if (statusText) {
      statusText.textContent =
        "Could not load doctors. Please check if the backend server is running.";
    }
  }
}

function selectDoctor(doctorId, doctorName) {
  const doctorIdInput = document.getElementById("doctorId");
  const selectedDoctorText = document.getElementById("selectedDoctorText");
  const bookingSection = document.getElementById("bookingSection");

  if (doctorIdInput) doctorIdInput.value = doctorId;
  if (selectedDoctorText) {
    selectedDoctorText.textContent = `Selected doctor: ${doctorName}`;
  }
  if (bookingSection) {
    bookingSection.scrollIntoView({ behavior: "smooth" });
  }
}

async function loadAppointments(phone) {
  if (!appointmentList) return;

  if (!phone) {
    appointmentList.innerHTML =
      '<p>Please <a href="auth.html">login</a> to see your appointments.</p>';
    return;
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/appointments?phone=${encodeURIComponent(phone)}`
    );
    const appointments = await response.json();

    if (!response.ok) {
      throw new Error(appointments.message || "Could not load appointments");
    }

    if (appointments.length === 0) {
      appointmentList.innerHTML = "<p>No appointments found.</p>";
      return;
    }

    appointmentList.innerHTML = appointments
      .map(
        (appointment) => `
          <div class="appointment-card">
            <h3>${appointment.doctorId.name}</h3>
            <p>${appointment.doctorId.specialization}</p>
            <p>Date: ${appointment.date}</p>
            <p>Time: ${appointment.timeSlot}</p>
            <p>Status: ${appointment.status}</p>
            ${
              appointment.status === "Booked"
                ? `<button class="cancel-btn" onclick="cancelAppointment('${appointment._id}')">Cancel Appointment</button>`
                : ""
            }
          </div>
        `
      )
      .join("");
  } catch (error) {
    appointmentList.innerHTML = `<p>${error.message}</p>`;
  }
}

async function cancelAppointment(appointmentId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/appointments/${appointmentId}/cancel`,
      { method: "PATCH" }
    );
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not cancel appointment");
    }

    loadAppointments(localStorage.getItem("carebookPhone"));
  } catch (error) {
    alert(error.message);
  }
}

if (bookingForm) {
  bookingForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const doctorId = document.getElementById("doctorId").value;
    const patientName = document.getElementById("patientName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const date = document.getElementById("date").value;
    const timeSlot = document.getElementById("timeSlot").value;
    const reason = document.getElementById("reason").value.trim();

    if (!doctorId) {
      bookingMessage.textContent = "Please select a doctor first.";
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId,
          patientName,
          phone,
          date,
          timeSlot,
          reason
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Booking failed");
      }

      localStorage.setItem("carebookPhone", phone);
      bookingMessage.textContent = data.message;
      bookingForm.reset();

      setTimeout(() => {
        window.location.href = "appointments.html";
      }, 800);
    } catch (error) {
      bookingMessage.textContent = error.message;
    }
  });
}

function updateAuthUI() {
  const isLoggedIn = Boolean(localStorage.getItem("carebookToken"));

  document
    .querySelectorAll('a[href="index.html"], a[href="appointments.html"]')
    .forEach((link) => {
      link.style.display = isLoggedIn ? "" : "none";
    });

  if (userStatus) {
    userStatus.textContent = "";
    userStatus.style.display = "none";
  }

  if (logoutButton) {
    logoutButton.hidden = !isLoggedIn;
  }
}

function protectPrivatePages() {
  const isPrivatePage = Boolean(doctorList || appointmentList);
  const isLoggedIn = Boolean(localStorage.getItem("carebookToken"));

  if (isPrivatePage && !isLoggedIn) {
    window.location.href = "auth.html";
    return false;
  }

  return true;
}

function saveAuth(data) {
  localStorage.setItem("carebookToken", data.token);
  localStorage.setItem("carebookUser", JSON.stringify(data.user));
  localStorage.setItem("carebookPhone", data.user.phone);

  if (authMessage) authMessage.textContent = data.message;
  updateAuthUI();

  setTimeout(() => {
    window.location.href = "index.html";
  }, 800);
}

if (registerForm) {
  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const phone = document.getElementById("registerPhone").value.trim();
    const password = document.getElementById("registerPassword").value;

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      saveAuth(data);
      registerForm.reset();
    } catch (error) {
      authMessage.textContent = error.message;
    }
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      saveAuth(data);
      loginForm.reset();
    } catch (error) {
      authMessage.textContent = error.message;
    }
  });
}

if (logoutButton) {
  logoutButton.addEventListener("click", () => {
    localStorage.removeItem("carebookToken");
    localStorage.removeItem("carebookUser");
    if (authMessage) authMessage.textContent = "Logged out successfully";
    updateAuthUI();
    window.location.href = "auth.html";
  });
}

if (doctorSearch) {
  doctorSearch.addEventListener("input", loadDoctors);
}

if (specializationFilter) {
  specializationFilter.addEventListener("change", loadDoctors);
}

const dateInput = document.getElementById("date");
if (dateInput) {
  dateInput.min = new Date().toISOString().split("T")[0];
}

const savedUser = localStorage.getItem("carebookUser");
if (savedUser) {
  const user = JSON.parse(savedUser);
  const patientNameInput = document.getElementById("patientName");
  const phoneInput = document.getElementById("phone");

  if (patientNameInput) patientNameInput.value = user.name;
  if (phoneInput) phoneInput.value = user.phone;
} else {
  const savedPhone = localStorage.getItem("carebookPhone");
  const phoneInput = document.getElementById("phone");
  if (savedPhone && phoneInput) phoneInput.value = savedPhone;
}

updateAuthUI();

if (protectPrivatePages()) {
  loadDoctors();
  loadAppointments(localStorage.getItem("carebookPhone"));
}
