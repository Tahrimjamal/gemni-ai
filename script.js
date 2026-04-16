import { GoogleGenerativeAI } from "https://esm.run/@google/generative-ai@0.8.0";

// 🔑 Apni API Key yahan paste karo
const API_KEY = "";

const genAI = new GoogleGenerativeAI(API_KEY);

// DOM Elements
const chatBox = document.getElementById("chat-box");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const themeToggle = document.getElementById("theme-toggle");

// Theme toggle functionality
const currentTheme = localStorage.getItem("theme");
if (currentTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.querySelector(".moon-icon").textContent = "☀️";
}

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");
    localStorage.setItem("theme", isDark ? "dark" : "light");
    themeToggle.querySelector(".moon-icon").textContent = isDark ? "☀️" : "🌙";
});

// Send Message
async function sendMessage() {
    const message = userInput.value.trim();
    if (!message) return;

    addMessage(message, "user");
    userInput.value = "";
    sendBtn.disabled = true;
    sendBtn.innerText = "Sending...";

    try {
        const model = genAI.getGenerativeModel({
            model: "gemini-3-pro-preview",
        });

        const result = await model.generateContent(message);
        const response = await result.response.text();

        addMessage(response, "ai");

    } catch (error) {
        console.error(error);
        addMessage(formatAiError(error), "ai");
    } finally {
        sendBtn.disabled = false;
        sendBtn.innerText = "Send";
    }
}

function formatAiError(error) {
    const message = error?.message || String(error);
    const quotaIssue = /quota|429|rate limit|generate_content_free_tier_requests|GenerateRequestsPerMinutePerProjectPerModel-FreeTier/i;

    if (quotaIssue.test(message)) {
        return "❌ Gemini quota exceeded. Your current API key does not have enough quota to generate content. Check your Google Cloud billing/quotas, use a different API key, or choose a paid Gemini plan.";
    }

    return `❌ Error: ${message}`;
}

// Add message to UI
function addMessage(text, sender) {
    const div = document.createElement("div");
    div.className = `message ${sender}`;
    div.innerHTML = `<strong>${sender === "user" ? "You" : "Gemini AI"}:</strong> ${text}`;
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
}

// Events
sendBtn.addEventListener("click", sendMessage);

userInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        sendMessage();
    }
});