//const API_KEY="AIzaSyANwLrGMMyx-b2XRz-04vFUMkbRZCa0Hmw";
//const API_URL=`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?=${API_KEY}`;
const chatBody = document.querySelector(".chat-body");
const messageInput = document.querySelector(".message-input");
const sendMessageButton = document.querySelector("#send-message");
const fileInput = document.querySelector("#file-input");
const chatbotToggler = document.querySelector("#chatbot-toggler");
const closeChatbot = document.querySelector("#close-chatbot");

// API setup
const API_KEY="AIzaSyANwLrGMMyx-b2XRz-04vFUMkbRZCa0Hmw";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${API_KEY}`;

const userData = {
  message: null,
  file: {
    data: null,
    mime_type: null
  }
};

const chatHistory = [];
const initialInputHeight = messageInput.scrollHeight;

// Create message element
const createMessageElement = (content, ...classes) => {
  const div = document.createElement("div");
  div.classList.add("message", ...classes);
  div.innerHTML = content;
  return div;
};

// Generate bot response
const generateBotResponse = async (incomingMessageDiv) => {
  const messageElement = incomingMessageDiv.querySelector(".message-text");

  /*chatHistory.push({
    role: "user",
    parts: [{ text: userData.message }]
  });*/

  const requestOptions = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
    parts: [{ text: userData.message }]
        }
      ]
    })
  };

  try {
    const response = await fetch(API_URL, requestOptions);
    const data = await response.json();

    if (!response.ok) throw new Error(data.error.message);

    const apiResponseText =
      data.candidates[0].content.parts[0].text.trim();

    messageElement.innerText = apiResponseText;

    chatHistory.push({
      role: "model",
      parts: [{ text: apiResponseText }]
    });

  } catch (error) {
    messageElement.innerText = "Error: " + error.message;
    messageElement.style.color = "red";
  } finally {
    incomingMessageDiv.classList.remove("thinking");
    chatBody.scrollTo({
      top: chatBody.scrollHeight,
      behavior: "smooth"
    });
  }
};

// Handle user message
const handleOutgoingMessage = (e) => {
  e.preventDefault();

  userData.message = messageInput.value.trim();
  if (!userData.message) return;

  messageInput.value = "";
  messageInput.style.height = `${initialInputHeight}px`;

  const messageContent = `<div class="message-text"></div>`;
  const outgoingMessageDiv = createMessageElement(
    messageContent,
    "user-message"
  );

  outgoingMessageDiv.querySelector(".message-text").textContent =
    userData.message;

  chatBody.appendChild(outgoingMessageDiv);

  chatBody.scrollTo({
    top: chatBody.scrollHeight,
    behavior: "smooth"
  });

  setTimeout(() => {

    const thinkingHTML = `
      <svg class="bot-avatar" xmlns="http://www.w3.org/2000/svg"
      width="50" height="50" viewBox="0 0 1024 1024">
      <path d="M738.3 287.6H285.7c-59 0-106.8 47.8-106.8
      106.8v303.1c0 59 47.8 106.8 106.8 106.8h452.6
      c59 0 106.8-47.8 106.8-106.8V394.5c0-59-47.8-106.9-106.8-106.9z"/>
      </svg>

      <div class="message-text">
        <div class="thinking-indicator">
          <div class="dot"></div>
          <div class="dot"></div>
          <div class="dot"></div>
        </div>
      </div>
    `;

    const incomingMessageDiv = createMessageElement(
      thinkingHTML,
      "bot-message",
      "thinking"
    );

    chatBody.appendChild(incomingMessageDiv);

    chatBody.scrollTo({
      top: chatBody.scrollHeight,
      behavior: "smooth"
    });

    generateBotResponse(incomingMessageDiv);

  }, 600);
};

// Enter key send
messageInput.addEventListener("keydown", (e) => {

  const userMessage = e.target.value.trim();

  if (
    e.key === "Enter" &&
    userMessage &&
    !e.shiftKey &&
    window.innerWidth > 768
  ) {
    handleOutgoingMessage(e);
  }
});

// Auto resize textarea
messageInput.addEventListener("input", () => {

  messageInput.style.height = `${initialInputHeight}px`;
  messageInput.style.height = `${messageInput.scrollHeight}px`;

  document.querySelector(".chat-form").style.borderRadius =
    messageInput.scrollHeight > initialInputHeight ? "15px" : "32px";
});

// File upload
fileInput.addEventListener("change", () => {

  const file = fileInput.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = (e) => {

    const base64String = e.target.result.split(",")[1];

    userData.file = {
      data: base64String,
      mime_type: file.type
    };

    fileInput.value = "";
  };

  reader.readAsDataURL(file);
});

// Emoji picker
const picker = new EmojiMart.Picker({
  onEmojiSelect: (emoji) => {
    messageInput.value += emoji.native;
    messageInput.focus();
  }
});

document.querySelector(".chat-form").appendChild(picker);

// Toggle emoji picker
document.querySelector("#emoji-picker").addEventListener("click", (e) => {
  e.stopPropagation();
  document.body.classList.toggle("show-emoji-picker");
});

document.addEventListener("click",(e)=>{
  if(!e.target.closest("em-emoji-picker") && !e.target.closest("#emoji-picker")){
    document.body.classList.remove("show-emoji-picker");
  }
});

// Send button
sendMessageButton.addEventListener("click", handleOutgoingMessage);

// Upload button
document
  .querySelector("#file-upload")
  .addEventListener("click", () => fileInput.click());

// Open chatbot
chatbotToggler.addEventListener("click", () => {
  document.body.classList.toggle("show-chatbot");
});

// Close chatbot
closeChatbot.addEventListener("click", () => {
  document.body.classList.remove("show-chatbot");
});