# CareerPath AI 🎓💼  

This is one of the biggest projects I have built so far, and honestly, I feel proud of it.  
It’s not just a small app — it’s a **personalized AI-powered career and skill advisor** that generates a **4-week learning plan** based on your profile.  

The idea is simple but powerful:  
👉 You enter your **Name**  
👉 (Optionally) choose your **Interests**  
👉 Click **Generate Plan**  
👉 AI creates a personalized roadmap just for you  

Even if you don’t select an interest, it still works — the AI just wonders what to suggest, which is pretty fun.  

---

## 🎥 Video Demo  

[![Watch Demo](https://img.shields.io/badge/Video%20Demo-Click%20Here-brightgreen?style=for-the-badge&logo=youtube)](https://youtu.be/2e3WPBTwlOc?si=pKmvAETOBx3HCze2)

---

## 📂 Project Structure  

```
Career-Advisor/  
├── assets/  
│   └── screenshot.png  
├── src/  
│   ├── app.js  
│   ├── index.html  
│   └── style.css  
├── README.md   
└── LICENSE  
```

---

## 🔍 Features  

- 📝 **Personalized Profile Input** – Add your name and interests  
- 🎯 **Generate Career Plan** – AI builds a 4-week roadmap  
- 🎲 **Surprise Me** – Random fun career suggestion  
- 📌 **Load Sample** – See a sample plan instantly  
- 💾 **Save Locally** – Save your plan in the browser  
- 📥 **Download PDF** – Export plan neatly as PDF  
- 🔄 **Reset** – Start fresh anytime  

---

## 📖 How It Works  

1. Fill in your **Name** (mandatory)  
2. Select interests (optional but makes plan more accurate)  
3. Click **Generate Plan**  
4. The app sends your details to OpenAI API  
5. AI replies with a **weekly plan (4 weeks)**, skills to learn, and resources  

The plan always stays **week by week** (no Day 1/Day 2 breakdowns, because that feels overwhelming).  

---

## 🧠 Example Output  

```
## Week 1: Fundamentals  
- Learn basics of HTML, CSS  
- Practice building simple pages  

## Week 2: JavaScript Basics  
- DOM manipulation  
- Create small interactive features  

## Week 3: AI Integration  
- Learn API calls  
- Experiment with OpenAI  

## Week 4: Showcase  
- Build a mini-project  
- Share on GitHub / LinkedIn  
``` 

---

## 🧠 The Logic Behind It

The JS logic is written in `app.js`.  
Here’s a simplified breakdown:

```
// =========================
// 1. Validation
// =========================
if (!profile.name || profile.name.trim() === "") {
  // Scroll back to name input if empty
  const nameInput = document.getElementById("name");
  nameInput.scrollIntoView({ behavior: "smooth", block: "center" });
  nameInput.focus();
  return;
}

// =========================
// 2. Generate Plan
// =========================
setSummaryHTML(
  `<p>🎯 Generating AI career plan for <strong>${escapeHTML(profile.name)}</strong>...</p>`
);
recommendationsEl.innerHTML = "";
```

So → first validate, then call AI, then render plan.

---

## 🎲 Surprise Me Feature

The Surprise Me button chooses a random career and generates a fun roadmap.  
Here’s the main part of it:

```
const randomCareer = careers[Math.floor(Math.random() * careers.length)];
const prompt = `You are a witty career advisor AI.
Suggest a fun, unique career path in ${randomCareer}.
Include a clear 4-week skill roadmap, week by week.
Do NOT include daily breakdowns (Day 1, Day 2).
Make it fun and engaging.`;

// Call AI with 4000 tokens
const plan = await callOpenAI([
  { role: "system", content: "You are a witty career advisor." },
  { role: "user", content: prompt }
], 4000, 0.8);
```

Notice the `4000` above → that’s the token limit for Surprise Me.

---

## 📌 Load Sample Feature

This loads a safe sample plan (useful for testing UI):

```
const prompt = `Give a beginner-friendly 4-week plan for ${randomCareer}, week by week.
Do NOT include daily breakdowns.
Make it simple and humorous.`;

// Call AI with similar token size
const plan = await callOpenAI([
  { role: "system", content: "You are a concise helpful advisor." },
  { role: "user", content: prompt }
], 4000, 0.7);
```

---
 
## 🚀 Tech Stack  

- **HTML** → Structure  
- **CSS** → Styling, layout, responsiveness  
- **JavaScript (Vanilla)** → No frameworks, just pure JS for DOM + logic
- **OpenAI API** → AI-powered career suggestions 
- **Marked.js** → Render AI markdown (like lists, bold text) into readable HTML  
- **Local Storage + PDF Export** → Save plans locally and download them anytime 

---

## 📸 Screenshot  

![Screenshot](assets/screenshot.png)  

---

## 🔗 Live Demo  
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Click%20Here-brightgreen?style=for-the-badge&logo=netlify)](https://careerpath-ai-rayyan.netlify.app/)

---

## 💡 Why I Built This  

- To practice **real-world DOM manipulation**  
- To learn **how to connect with APIs (OpenAI)**  
- To experiment with **AI prompts and responses**  
- To create something **that actually helps students and learners**  

This project taught me so much about **frontend development, async code, validation, and user experience**.  
It’s not just another mini-project — for me, this feels like a real achievement.  

---

## 📝 Lessons Learned  

- How to properly validate user input (smooth scroll + focus)  
- How to dynamically toggle UI elements (interest chips)  
- How to structure prompts to get **weekly plans instead of daily**  
- How to use libraries like **marked.js** for rendering AI responses  
- How to save and export data (Local Storage + PDF)  

---

## 🔮 Future Improvements  

- Add **more customization** (like time commitment, skill level)  
- Let users **save multiple plans**  
- Add **dark mode** for better UX  
- Build a **backend version** with authentication  

---

## ✍️ Author  

**Mohd Rayyan**  
- B.Tech CSE student (focus: Data Science & AI)  
- Passionate about building projects and learning by doing  
- Always open to feedback and ideas 🚀  

---

## 📝 License  

This project is licensed under the **MIT License**.  
You are free to use, share, or modify it (with credit).  

Read full license [here](LICENSE).  
