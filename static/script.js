console.log("✅ script.js loaded successfully!");

// -------------------- REGISTER --------------------
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      console.log("Register Response:", data);

      if (res.ok && data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("userEmail", email);

        alert("🎉 Registration successful! Redirecting...");
        window.location.href = "/dashboard";  // ✅ Redirect to dashboard
      } else {
        alert(data.error || "Registration failed. Try again.");
      }
    } catch (err) {
      console.error("❌ Error during registration:", err);
      alert("Server error. Please try again later.");
    }
  });
}

// -------------------- LOGIN --------------------
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      console.log("Login Response:", data);

      if (res.ok && data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("userEmail", email);

        alert("✅ Login successful!");
        window.location.href = "/dashboard";  // ✅ Go to dashboard
      } else {
        alert(data.error || "Invalid credentials.");
      }
    } catch (err) {
      console.error("❌ Error during login:", err);
      alert("Could not connect to the server.");
    }
  });
}



// -------------------- JOURNAL SAVE --------------------
async function loadJournals() {
  const email = localStorage.getItem("userEmail");
  console.log("📥 Loading journals for:", email);

  if (!email) {
    console.error("❌ Email not found in localStorage");
    return;
  }

  try {
    const res = await fetch(`/api/journals/${email}`);
    console.log("📡 Server status:", res.status);

    const text = await res.text();
    console.log("📄 Raw response:", text);

    let entries;
    try {
      entries = JSON.parse(text);
    } catch (err) {
      console.error("❌ JSON parse error:", err);
      return;
    }

    const list = document.getElementById("entriesList");
    if (!list) {
      console.error("❌ entriesList element NOT FOUND!");
      return;
    }

    list.innerHTML = "";

    if (entries.length === 0) {
      list.innerHTML = "<p>No previous entries found.</p>";
      return;
    }

    entries.reverse().forEach((entry) => {
      const div = document.createElement("div");
      div.classList.add("entry-card");
      div.innerHTML = `
        <p><strong>Mood:</strong> ${entry.mood}</p>
        <p>${entry.text}</p>
        <small>🕒 ${entry.timestamp || "Unknown time"}</small>
        <hr>
      `;
      list.appendChild(div);
    });
  } catch (err) {
    console.error("❌ Error fetching journals:", err);
  }
}

// -------------------- FETCH & DISPLAY JOURNALS --------------------
async function loadJournals() {
  const email = localStorage.getItem("userEmail");
  console.log('loadJournals() called with email:', email);
  if (!email) {
    console.warn('No userEmail in localStorage. User not logged in.');
    return;
  }

  const url = `/api/journals/${encodeURIComponent(email)}`;
  try {
    const res = await fetch(url);
    console.log('fetch', url, 'status', res.status);

    const text = await res.text();
    console.log('response text:', text);

    let entries;
    try {
      entries = JSON.parse(text);
    } catch (err) {
      console.error('JSON parse failed for journlas response:', err);
      return;
    }

    const list = document.getElementById("entriesList");
    if (!list) {
      console.error('No #entriesList element found in DOM.');
      return;
    }

    list.innerHTML = "";
    if (!Array.isArray(entries) || entries.length === 0) {
      list.innerHTML = "<p>No previous entries yet.</p>";
      return;
    }

    entries.reverse().forEach((entry) => {
      const div = document.createElement("div");
      div.className = "entry-card";
      div.innerHTML = `
        <p><strong>Mood:</strong> ${entry.mood}</p>
        <p>${entry.text}</p>
        <small style="color:gray;">🕒 ${entry.timestamp || ''}</small>
        <hr>
      `;
      list.appendChild(div);
    });
  } catch (err) {
    console.error('Error fetching journals:', err);
  }
}



// -------------------- MOOD TREND CHART --------------------
async function loadMoodChart() {
  const email = localStorage.getItem("userEmail");
  if (!email) return;

  try {
    const res = await fetch(`/api/journals/${email}`);
    const entries = await res.json();

    if (entries.length === 0) return;

    // Prepare data
    const labels = entries.map(e => new Date(e.timestamp).toLocaleDateString());
    const moodScores = entries.map(e => {
      switch (e.mood.toLowerCase()) {
        case "happy": return 5;
        case "calm": return 4;
        case "neutral": return 3;
        case "anxious": return 2;
        case "sad": return 1;
        default: return 3;
      }
    });

    const ctx = document.getElementById("moodChart").getContext("2d");
    new Chart(ctx, {
    type: "line",
    data: {
        labels: labels,
        datasets: [{
            label: "Mood Trend (1 = Sad 😢 , 5 = Happy 😁)",
            data: moodScores,
            borderWidth: 3,
            borderColor: "#6c5ce7",
            backgroundColor: "rgba(108, 92, 231, 0.2)",
            fill: true,
            tension: 0.4,
            pointBackgroundColor: "#6c5ce7",
            pointRadius: 5,
            pointHoverRadius: 7
        }]
    },
    options: {
        responsive: true,
        plugins: {
            legend: { display: true },
        },
        scales: {
            y: {
                min: 1,
                max: 5,
                ticks: {
                    stepSize: 1,
                    callback: (val) =>
                        ["😢", "😟", "😐", "😊", "😁"][val - 1]
                }
            }
        }
    }
});
  } catch (err) {
    console.error("Error loading mood chart:", err);
  }
}

// Load mood chart when dashboard loads
if (window.location.pathname === "/dashboard") {
  loadMoodChart();
}


// -------------------- AI CHATBOT (OpenAI Enhanced) --------------------
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const messages = document.getElementById("messages");

if (chatForm) {
  chatForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;

    const email = localStorage.getItem("userEmail") || "guest@example.com";

    // Display user's message
    const userMsg = document.createElement("div");
    userMsg.className = "user";
    userMsg.textContent = text;
    messages.appendChild(userMsg);
    messages.scrollTop = messages.scrollHeight;

    chatInput.value = "";

    // Typing indicator
    const botTyping = document.createElement("div");
    botTyping.className = "bot typing";
    botTyping.textContent = "MindMate is thinking 💭...";
    messages.appendChild(botTyping);
    messages.scrollTop = messages.scrollHeight;

    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, email }),
      });

      console.log("Chatbot response status:", res.status);

      const data = await res.json();
      console.log("Chatbot response data:", data);
      if (!res.ok) {
  throw new Error(`Chatbot API failed: ${res.status}`);
}


      // Remove typing indicator
      messages.removeChild(botTyping);

      const botMsg = document.createElement("div");
      botMsg.className = "bot";
      botMsg.innerHTML = `
        <b>${data.emotion ? data.emotion.toUpperCase() + " 💬" : "MindMate 🤖"}:</b>
        ${data.reply || "I'm here with you 💜"}
      `;
      messages.appendChild(botMsg);
      messages.scrollTop = messages.scrollHeight;
    } catch (err) {
      console.error("Chatbot error:", err);
      messages.removeChild(botTyping);
      const errorMsg = document.createElement("div");
      errorMsg.className = "bot";
      errorMsg.textContent = "⚠️ Could not connect to MindMate server.";
      messages.appendChild(errorMsg);
    }
  });
}


// -------------------- DASHBOARD STATS --------------------
async function loadDashboardStats() {
  const email = localStorage.getItem("userEmail");
  if (!email) return;

  try {
    const res = await fetch(`/api/journals/summary/${email}`);
    const data = await res.json();

    document.getElementById("totalMessages").textContent = data.total_messages;
    document.getElementById("positiveCount").textContent = data.positive;
    document.getElementById("neutralCount").textContent = data.neutral;
    document.getElementById("negativeCount").textContent = data.negative;
    document.getElementById("averageMood").textContent = data.average_mood;
  } catch (err) {
    console.error("Error loading dashboard stats:", err);
  }
}

// Load dashboard stats on page load
if (window.location.pathname === "/dashboard") {
  loadDashboardStats();
}
// 🌿 Toggle Journal Visibility
const toggleJournalBtn = document.getElementById("toggleJournal");
const journalDropdown = document.getElementById("journalDropdown");

if (toggleJournalBtn && journalDropdown) {
  toggleJournalBtn.addEventListener("click", () => {
    const isVisible = journalDropdown.style.display === "block";
    
    journalDropdown.style.display = isVisible ? "none" : "block";

    if (!isVisible) {
      console.log("📘 Loading journals...");
      loadJournals();
    }
  });
} else {
  console.log("❌ Journal toggle button or dropdown not found in DOM!");
}


// 🤖 Toggle Chat Visibility
const toggleChatBtn = document.getElementById("toggleChatBtn");
const chatContainer = document.getElementById("chatContainer");

if (toggleChatBtn && chatContainer) {
  toggleChatBtn.addEventListener("click", () => {
    chatContainer.classList.toggle("expanded");
    toggleChatBtn.textContent = chatContainer.classList.contains("expanded")
      ? "Hide Chat 💤"
      : "Open Chat 💬";
  });
}

// -------------------- MOOD PIE CHART --------------------
async function loadMoodPieChart() {
  const email = localStorage.getItem("userEmail");
  if (!email) return;

  try {
    const res = await fetch(`/api/dashboard/${email}`);
    const data = await res.json();

    const ctx = document.getElementById("moodPieChart");

    if (!ctx) {
      console.error("❌ moodPieChart canvas not found");
      return;
    }

    new Chart(ctx, {
      type: "pie",
      data: {
        labels: ["😊 Positive", "😐 Neutral", "😞 Negative"],
        datasets: [{
          data: [data.positive, data.neutral, data.negative],
          backgroundColor: [
            "rgba(108, 92, 231, 0.8)",   // purple positive
            "rgba(255, 206, 86, 0.8)",   // yellow neutral
            "rgba(255, 99, 132, 0.8)"    // red negative
          ],
          borderWidth: 2,
          borderColor: "#fff",
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: "bottom",
          },
          title: {
            display: true,
            text: "Your Mood Distribution",
            font: { size: 18 }
          }
        }
      }
    });
  } catch (err) {
    console.error("Error loading mood pie chart:", err);
  }
}







// -------------------- LOGOUT FUNCTION --------------------
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.clear(); // remove token & email
    alert("You have been logged out successfully!");
    window.location.href = "/login";
  });
}
if (window.location.pathname === "/dashboard") {
  loadDashboardStats();
  loadMoodChart();
  loadChatHistory(); // ✅ new feature
  loadMoodPieChart(); // ✅ new chart
  loadJournals();
  
}
// -------------------- VIEW CHAT HISTORY --------------------
async function loadChatHistory() {
  const email = localStorage.getItem("userEmail");
  if (!email) return;

  try {
    const res = await fetch(`/api/chat-history/${email}`);
    const history = await res.json();

    const container = document.getElementById("chatHistory");
    container.innerHTML = "";

    if (history.length === 0) {
      container.innerHTML = "<p style='text-align:center;'>No previous chats yet.</p>";
      return;
    }

    history.forEach(chat => {
      const chatDiv = document.createElement("div");
      chatDiv.className = "chat-entry";
      chatDiv.style.marginBottom = "15px";
      chatDiv.innerHTML = `
        <p><b>You:</b> ${chat.user_message}</p>
        <p><b>MindMate (${chat.emotion} 💭):</b> ${chat.bot_reply}</p>
        
        <hr>
      `;
      container.appendChild(chatDiv);
    });
  } catch (err) {
    console.error("Error loading chat history:", err);
  }
}
