// ============================ Config and Globel ============================ //

const MAGIC = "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";

let selectedInterests = new Set(); // currently selected chips
let planGenerated = false;         // whether a plan exists
const careers = [
  "Web Development", "Data Science", "Cybersecurity", "Game Development",
  "Artificial Intelligence", "UI/UX Design", "Cloud Computing",
  "Mobile App Development", "Digital Marketing", "Blockchain Technology"
];

// ============================ Utility Functions ============================ //

// Escape HTML (small helper if needed)
function escapeHTML(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Collect form data into an object
function getFormData() {
  const name = document.getElementById("name").value.trim();
  const experience = Number(document.getElementById("experience").value);
  const goal = document.getElementById("goal").value;
  const timePerWeek = Number(document.getElementById("timePerWeek").value) || 0;
  const interests = Array.from(selectedInterests);
  return { name, experience, goal, timePerWeek, interests };
}

// Small helper to update summary box
function setSummaryHTML(html) {
  const summary = document.getElementById("summary");
  summary.innerHTML = html;
}

// Simple sleep (debug / retry)
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ============================ UI SETUP & MODALS ============================ //

document.addEventListener("DOMContentLoaded", () => {
  // Cache common elements
  const menuBtn = document.getElementById("menu-btn");
  const menuDropdown = document.getElementById("menu-dropdown");
  const signinBtn = document.getElementById("signin-btn");
  const signupBtn = document.getElementById("signup-btn");

  const authModal = document.getElementById("auth-modal");
  const closeModal = document.getElementById("close-modal");
  const authTitle = document.getElementById("auth-title");
  const toggleText = document.getElementById("toggle-text");

  // Toggle hamburger menu
  menuBtn.addEventListener("click", () => {
    menuDropdown.style.display = menuDropdown.style.display === "block" ? "none" : "block";
  });

  // Sign in click -> open modal
  signinBtn.addEventListener("click", (e) => {
    e.preventDefault();
    menuDropdown.style.display = "none";
    authTitle.textContent = "Sign In";
    toggleText.innerHTML = `Don't have an account? <a href="#" id="switch-to-signup">Sign Up</a>`;
    authModal.classList.remove("hidden");
  });

  // Sign up click -> open modal in sign up mode
  signupBtn.addEventListener("click", (e) => {
    e.preventDefault();
    menuDropdown.style.display = "none";
    authTitle.textContent = "Sign Up";
    toggleText.innerHTML = `Already have an account? <a href="#" id="switch-to-signin">Sign In</a>`;
    authModal.classList.remove("hidden");
  });

  // Handle toggling sign in/sign up inside modal
  toggleText.addEventListener("click", (e) => {
    e.preventDefault();
    if (e.target && e.target.id === "switch-to-signup") {
      authTitle.textContent = "Sign Up";
      toggleText.innerHTML = `Already have an account? <a href="#" id="switch-to-signin">Sign In</a>`;
    } else if (e.target && e.target.id === "switch-to-signin") {
      authTitle.textContent = "Sign In";
      toggleText.innerHTML = `Don't have an account? <a href="#" id="switch-to-signup">Sign Up</a>`;
    }
  });

  // Close modal button
  closeModal.addEventListener("click", () => {
    authModal.classList.add("hidden");
    menuDropdown.style.display = "none";
  });

  // Close modal when clicking outside
  window.addEventListener("click", (e) => {
    if (e.target === authModal) {
      authModal.classList.add("hidden");
      menuDropdown.style.display = "none";
    }
  });

  // Handle auth form submit (demo)
  const authForm = document.getElementById("auth-form");
  authForm.addEventListener("submit", (e) => {
    e.preventDefault();
    alert("Auth form submitted (demo).");
    authModal.classList.add("hidden");
    menuDropdown.style.display = "none";
  });

  // Initialize other features AFTER UI ready
  initApp(); // defined below
}); // end DOMContentLoaded for UI setup

// ============================ Interest Chips ============================ //
function attachChipListener() {
  const chipsContainer = document.getElementById("interests");
  if (!chipsContainer) return;
  chipsContainer.addEventListener("click", (e) => {
    if (!e.target.classList.contains("chip")) return;
    const text = e.target.textContent.trim();
    if (selectedInterests.has(text)) {
      selectedInterests.delete(text);
      e.target.classList.remove("active");
    } else {
      if (selectedInterests.size >= 3) {
        alert("You can select up to 3 interests only.");
        return;
      }
      selectedInterests.add(text);
      e.target.classList.add("active");
    }
  });
}

// hours per week limitation
const timeInput = document.getElementById("timePerWeek");
timeInput.addEventListener("input", () => {
  let value = parseInt(timeInput.value, 10);

  if (value < 1) {
    timeInput.value = 1;
  } else if (value > 168) {
    timeInput.value = 168;
  }
});


// Generic function to call OpenAI chat completions
async function callOpenAI(messages = [], maxTokens = 4000, temperature = 0.7) {
  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${MAGIC}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages,
        max_tokens: maxTokens,
        temperature
      })
    });

    const data = await res.json();
    // safety check
    if (data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) {
      return data.choices[0].message.content;
    } else {
      console.error("Unexpected OpenAI response:", data);
      return null;
    }
  } catch (err) {
    console.error("OpenAI fetch error:", err);
    return null;
  }
}

// Higher-level: generate a plan based on profile
async function generateAIPlan(profile, maxTokens = 4000) {
  const prompt = `
You are a helpful, friendly career advisor.
User profile:
- Name: ${profile.name}
- Experience: ${profile.experience} years
- Interests: ${profile.interests.join(", ")}
- Goal: ${profile.goal}
- Time per week: ${profile.timePerWeek} hours

Please respond with:
1) Top career paths (short list)
2) Key skills to learn (bulleted)
3) A 4-week learning plan (Week 1, Week 2, Week 3, Week 4). Do **NOT** include "Day 1/Day 2" or a daily breakdown — only weekly milestones and suggested activities.
4) Recommended resources (links or names)
`;

const messages = [
    { role: "system", content: "You are a helpful career advisor AI." },
    { role: "user", content: prompt }
  ]; 

  const aiText = await callOpenAI(messages, maxTokens, 0.7);
  // if null, return an error message
  if (!aiText) return "⚠️ Sorry, AI didn't respond correctly right now.";
  return aiText;
}

// Short humorous single-line message via AI
async function generateShortHumor(promptSeed) {
  const messages = [
    { role: "system", content: "You are a short comedic assistant. Keep responses to one friendly sentence." },
    { role: "user", content: promptSeed }
  ];
  const text = await callOpenAI(messages, 50, 0.9);
  return text || "🙂 Hmm — couldn't think of a joke, try again!";
}

// ============================ Form and Actions ============================ //
function initApp() {
  // Cache DOM elements
  const form = document.getElementById("profileForm");
  const summaryEl = document.getElementById("summary");
  const recommendationsEl = document.getElementById("recommendations");
  const randomizeBtn = document.getElementById("randomize");
  const loadSampleBtn = document.getElementById("loadSample");
  const resetBtn = document.getElementById("reset");
  const saveLocalBtn = document.getElementById("saveLocal");
  // In HTML you're using downloadPDF id; ensure button id matches
  const downloadPDFBtn = document.getElementById("downloadPDF") || document.getElementById("downloadJSON") || document.getElementById("download");

  // Attach chip listener (ensure element exists)
  const chipsContainer = document.getElementById("interests");
  if (chipsContainer) {
    chipsContainer.addEventListener("click", (e) => {
      if (!e.target.classList.contains("chip")) return;
      const text = e.target.textContent.trim();
      if (selectedInterests.has(text)) {
        selectedInterests.delete(text);
        e.target.classList.remove("active");
      } else {
        if (selectedInterests.size >= 3) {
          alert("You can select up to 3 interests only.");
          return;
        }
        selectedInterests.add(text);
        e.target.classList.add("active");
      }
    });
  }

  // Auto-load saved plan if present
  const saved = localStorage.getItem("careerPlan");
  if (saved) {
    recommendationsEl.innerHTML = saved;
    summaryEl.innerHTML = "<p class='placeholder'>📌 Loaded your saved career plan from browser storage.</p>";
    planGenerated = true;
    // ensure save-actions visible
    const sa = document.querySelector(".save-actions");
    if (sa) sa.style.display = "flex";
  }

  // Form submit -> Generate Plan
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const profile = getFormData();

    // Basic validation
    if (!profile.name) {
      setSummaryHTML("<p class='placeholder'>Please enter your name.</p>");
      return;
    }
    
    setSummaryHTML(`<p>🎯 Generating AI career plan for <strong>${escapeHTML(profile.name)}</strong>...</p>`);
    recommendationsEl.innerHTML = "";

    const planMarkdown = await generateAIPlan(profile, 4000);
    // display as HTML using marked
    recommendationsEl.innerHTML = `<div class="rec">${marked.parse(planMarkdown)}</div>`;
    setSummaryHTML("<p>✅ Your career plan is ready! Good luck ✨</p>");
    planGenerated = true;
    const sa = document.querySelector(".save-actions");
    if (sa) sa.style.display = "flex";
  });

  // Surprise Me -> Random career plan
  randomizeBtn.addEventListener("click", async () => {
    setSummaryHTML("<p>🎲 Generating a surprise career plan...</p>");
    recommendationsEl.innerHTML = "";

    const randomCareer = careers[Math.floor(Math.random() * careers.length)];
    const prompt = `You are a witty career advisor AI.
    Suggest a fun, unique career path in ${randomCareer}.
    Include a clear 4-week skill roadmap, week by week.Do **NOT** include "Day 1/Day 2" or a daily breakdown — only weekly milestones and suggested activities. 
    `;

    const plan = await callOpenAI([
      { role: "system", content: "You are a witty career advisor." },
      { role: "user", content: prompt }
    ], 4000, 0.8);

    if (!plan) {
      setSummaryHTML("<p>🤔 AI is having a brain freeze… try again!</p>");
      return;
    }
    recommendationsEl.innerHTML = `<div class="rec">${marked.parse(plan)}</div>`;
    setSummaryHTML("<p>✅ Surprise plan ready!</p>");
    planGenerated = true;
    const sa = document.querySelector(".save-actions");
    if (sa) sa.style.display = "flex";
  });

  // Load sample -> random sample career plan
  loadSampleBtn.addEventListener("click", async () => {
    setSummaryHTML("<p>📌 Loading a sample career plan...</p>");
    recommendationsEl.innerHTML = "";

    const randomCareer = careers[Math.floor(Math.random() * careers.length)];
    const prompt = `Give a beginner-friendly 4-week plan for ${randomCareer}, week by week. Do **NOT** include "Day 1/Day 2" or a daily breakdown — only weekly milestones and suggested activities.`;
    const plan = await callOpenAI([
      { role: "system", content: "You are a concise helpful advisor." },
      { role: "user", content: prompt }
    ], 4000, 0.7);

    if (!plan) {
      setSummaryHTML("<p>⚠️ Couldn't load sample — try again.</p>");
      return;
    }
    recommendationsEl.innerHTML = `<div class="rec">${marked.parse(plan)}</div>`;
    setSummaryHTML("<p>✅ Sample plan loaded!</p>");
    planGenerated = true;
    const sa = document.querySelector(".save-actions");
    if (sa) sa.style.display = "flex";
  });

  // Reset -> clears plan (AI-generated short humor for feedback)
  resetBtn.addEventListener("click", async () => {
    if (!planGenerated) {
      const msg = await generateShortHumor("Write a short, funny 1-line message about trying to reset a plan that doesn't exist yet.");
      setSummaryHTML(`<p class='placeholder'>${escapeHTML(msg)}</p>`);
      return;
    }
    const msg = await generateShortHumor("Write a short, funny 1-line message about clearing a career plan and starting fresh.");
    setSummaryHTML(`<p class='placeholder'>${escapeHTML(msg)}</p>`);
    recommendationsEl.innerHTML = "";
    planGenerated = false;

    // ALSO clear the saved plan in localStorage
    localStorage.removeItem("careerPlan");
  });

  // ============================ In here Save/Download/PDF logic Included ============================ //

  // Save to browser (localStorage) with alerts
  saveLocalBtn.addEventListener("click", () => {
    if (!recommendationsEl.innerHTML.trim()) {
      alert("⚠️ No plan to save yet. Please generate one first!");
      setSummaryHTML("<p class='placeholder'>⚠️ No plan to save yet. Generate one first.</p>");
      return;
    }
    localStorage.setItem("careerPlan", recommendationsEl.innerHTML);
    alert("✅ Plan saved in your browser! It will be available when you return.");
    setSummaryHTML("<p class='placeholder'>✅ Plan saved locally.</p>");
    planGenerated = true;
    const sa = document.querySelector(".save-actions");
    if (sa) sa.style.display = "flex";
  });

  // PDF helper: adds text with wrapping and page breaks
  function addTextToDoc(doc, text, x, y, maxWidth, style = "normal", fontSize = 12, color = [0,0,0], margins = { top:48, bottom:48 }) {
    doc.setFont("helvetica", style);
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(String(text), maxWidth);
    const lineHeight = fontSize * 1.4;
    let cursorY = y;
    const pageHeight = doc.internal.pageSize.getHeight();
    const bottomMargin = margins.bottom || 48;
    for (let line of lines) {
      if (cursorY + lineHeight > pageHeight - bottomMargin) {
        doc.addPage();
        cursorY = margins.top || 48;
      }
      doc.text(line, x, cursorY);
      cursorY += lineHeight;
    }
    return cursorY;
  }

  // Download as styled PDF (DOM traversal)
  if (downloadPDFBtn) {
    downloadPDFBtn.addEventListener("click", () => {
      if (!recommendationsEl.innerHTML.trim()) {
        alert("⚠️ No plan to download yet. Please generate one first!");
        setSummaryHTML("<p class='placeholder'>⚠️ No plan to download yet. Generate one first.</p>");
        return;
      }

      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ unit: "pt", format: "a4", orientation: "p" });

      const margin = { left: 40, top: 56, right: 40, bottom: 56 };
      const pageWidth = doc.internal.pageSize.getWidth();
      const maxWidth = pageWidth - margin.left - margin.right;
      let cursorY = margin.top;

      // Title
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.setTextColor(10, 102, 204);
      doc.text("Career Plan", margin.left, cursorY);
      cursorY += 26;

      // Divider
      doc.setLineWidth(0.6);
      doc.setDrawColor(140);
      doc.line(margin.left, cursorY, pageWidth - margin.right, cursorY);
      cursorY += 18;

      // Traverse DOM nodes in recommendations and render accordingly
      function processNode(node) {
        if (!node) return;
        if (node.nodeType === Node.TEXT_NODE) {
          const raw = node.nodeValue.replace(/\s+/g, " ").trim();
          if (raw) cursorY = addTextToDoc(doc, raw, margin.left, cursorY, maxWidth, "normal", 12, [0,0,0], margin);
          return;
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return;

        const tag = node.tagName.toLowerCase();

        if (tag.match(/^h[1-3]$/)) {
          const size = tag === "h1" ? 16 : tag === "h2" ? 14 : 13;
          cursorY = addTextToDoc(doc, node.innerText.trim(), margin.left, cursorY + 6, maxWidth, "bold", size, [10,102,204], margin);
          cursorY += 8;
          return;
        }

        if (tag === "p" || tag === "div") {
          // If has children, process them, else render plain
          if (node.childNodes && node.childNodes.length) {
            node.childNodes.forEach(child => processNode(child));
          } else {
            const text = node.innerText.trim();
            if (text) cursorY = addTextToDoc(doc, text, margin.left, cursorY, maxWidth, "normal", 12, [0,0,0], margin);
          }
          cursorY += 6;
          return;
        }

        if (tag === "strong" || tag === "b") {
          const text = node.innerText.trim();
          if (text) cursorY = addTextToDoc(doc, text, margin.left, cursorY, maxWidth, "bold", 12, [0,0,0], margin);
          return;
        }

        if (tag === "em" || tag === "i") {
          const text = node.innerText.trim();
          if (text) cursorY = addTextToDoc(doc, text, margin.left, cursorY, maxWidth, "italic", 12, [0,0,0], margin);
          return;
        }

        if (tag === "ul" || tag === "ol") {
          Array.from(node.children).forEach((li, idx) => {
            const prefix = tag === "ul" ? "• " : `${idx + 1}. `;
            const text = prefix + li.innerText.trim();
            cursorY = addTextToDoc(doc, text, margin.left + 12, cursorY, maxWidth - 12, "normal", 12, [0,0,0], margin);
            cursorY += 4;
          });
          cursorY += 6;
          return;
        }

        if (tag === "pre" || tag === "code") {
          const text = node.innerText.trim();
          if (text) {
            try { doc.setFont("courier", "normal"); } catch { doc.setFont("helvetica", "normal"); }
            cursorY = addTextToDoc(doc, text, margin.left + 10, cursorY, maxWidth - 20, "normal", 10, [60,60,60], margin);
          }
          cursorY += 8;
          return;
        }

        // default: process children
        Array.from(node.childNodes).forEach(child => processNode(child));
      }

      Array.from(recommendationsEl.childNodes).forEach(child => processNode(child));

      // Save pdf
      doc.save("career-plan.pdf");
      setSummaryHTML("<p class='placeholder'>📄 Your career plan has been downloaded as a styled PDF!</p>");
    });
  } 

// ============================ Debounce Helper ============================ //
  function debounce(func, delay = 700) {
    let timer;
    return (...args) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => func(...args), delay);
    };
  }

// ============================ EVENT LISTENERS (DEBOUNCED) ============================ //
  // Form submit -> Generate AI Plan
  form.addEventListener("submit", debounce(async (e) => {
    e.preventDefault();
    disableAllButtons(true);
    const profile = getFormData();
    if (!profile.name) {
      setSummaryHTML("<p class='placeholder'>Please enter your name.</p>");
      disableAllButtons(false);
      return;
    }
    setSummaryHTML(`<p>🎯 Generating AI career plan for <strong>${escapeHTML(profile.name)}</strong>...</p>`);
    recommendationsEl.innerHTML = "";
    const planMarkdown = await generateAIPlan(profile, 700);
    recommendationsEl.innerHTML = `<div class="rec">${marked.parse(planMarkdown)}</div>`;
    setSummaryHTML("<p>✅ Your career plan is ready! Good luck ✨</p>");
    planGenerated = true;
    const sa = document.querySelector(".save-actions");
    if (sa) sa.style.display = "flex";
    disableAllButtons(false);
  }, 1000));
  // done initApp
} // end initApp
