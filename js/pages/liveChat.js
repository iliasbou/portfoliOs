import { fetchJSON } from "../services/fetchJSON.js";

export async function createLiveChatPage() {
  const chatData = await fetchJSON("js/data/liveChat.json");

  const page = document.createElement("section");
  page.className = "live-chat-page window-page";

  const state = {
    messages: cloneInitialMessages(chatData.initialMessages),
    isAgentTyping: false
  };

  const header = createHeader(chatData);
  const transcript = document.createElement("div");
  transcript.className = "live-chat__transcript";
  transcript.setAttribute("aria-live", "polite");

  const quickReplies = createQuickReplies(chatData, handleSendMessage);

  const form = document.createElement("form");
  form.className = "live-chat__form";

  const input = document.createElement("input");
  input.className = "live-chat__input";
  input.type = "text";
  input.placeholder = chatData.input.placeholder;
  input.maxLength = chatData.limits.maxMessageLength;
  input.setAttribute("aria-label", chatData.input.placeholder);

  const sendButton = document.createElement("button");
  sendButton.className = "live-chat__send";
  sendButton.type = "submit";
  sendButton.textContent = chatData.input.sendLabel;

  form.append(input, sendButton);

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const text = input.value.trim();

    if (text === "") {
      return;
    }

    input.value = "";
    handleSendMessage(text);
  });

  page.append(header, transcript, quickReplies, form);

  renderTranscript(transcript, state);

  requestAnimationFrame(() => {
    input.focus();
  });

  function handleSendMessage(text) {
    if (state.isAgentTyping) {
      return;
    }

    state.messages.push(createRuntimeMessage({
      sender: "user",
      name: "Visitor",
      text
    }));

    state.isAgentTyping = true;
    renderTranscript(transcript, state);

    window.setTimeout(() => {
      state.messages.push(createRuntimeMessage({
        sender: "agent",
        name: chatData.agent.name,
        text: selectAutoReply(text, chatData)
      }));

      state.isAgentTyping = false;
      renderTranscript(transcript, state);
      input.focus();
    }, chatData.autoReplyDelayMs);
  }

  return page;
}

function createHeader(chatData) {
  const header = document.createElement("header");
  header.className = "live-chat__header";

  const titleGroup = document.createElement("div");
  titleGroup.className = "live-chat__title-group";

  const title = document.createElement("h2");
  title.className = "window-page-title";
  title.textContent = chatData.title;

  const subtitle = document.createElement("p");
  subtitle.className = "window-page-text";
  subtitle.textContent = chatData.subtitle;

  titleGroup.append(title, subtitle);

  const status = document.createElement("aside");
  status.className = "live-chat__status";

  const statusLabel = document.createElement("strong");
  statusLabel.className = "live-chat__status-label";
  statusLabel.textContent = chatData.status.label;

  const statusDescription = document.createElement("span");
  statusDescription.className = "live-chat__status-description";
  statusDescription.textContent = chatData.status.description;

  status.append(statusLabel, statusDescription);
  header.append(titleGroup, status);

  return header;
}

function createQuickReplies(chatData, onReplyClick) {
  const wrapper = document.createElement("div");
  wrapper.className = "live-chat__quick-replies";

  chatData.quickReplies.forEach((replyText) => {
    const button = document.createElement("button");
    button.className = "live-chat__quick-reply";
    button.type = "button";
    button.textContent = replyText;

    button.addEventListener("click", () => {
      onReplyClick(replyText);
    });

    wrapper.append(button);
  });

  return wrapper;
}

function renderTranscript(transcript, state) {
  transcript.replaceChildren();

  const fragment = document.createDocumentFragment();

  state.messages.forEach((message) => {
    fragment.append(createMessageBubble(message));
  });

  if (state.isAgentTyping) {
    fragment.append(createTypingBubble());
  }

  transcript.append(fragment);
  transcript.scrollTop = transcript.scrollHeight;
}

function createMessageBubble(message) {
  const article = document.createElement("article");
  article.className = `live-chat__message live-chat__message--${message.sender}`;

  const meta = document.createElement("div");
  meta.className = "live-chat__message-meta";

  const name = document.createElement("strong");
  name.textContent = message.name;

  const time = document.createElement("span");
  time.textContent = message.time;

  meta.append(name, time);

  const text = document.createElement("p");
  text.className = "live-chat__message-text";
  text.textContent = message.text;

  article.append(meta, text);

  return article;
}

function createTypingBubble() {
  const bubble = document.createElement("article");
  bubble.className = "live-chat__message live-chat__message--agent";

  const text = document.createElement("p");
  text.className = "live-chat__message-text";
  text.textContent = "Portfolio Assistant is typing...";

  bubble.append(text);

  return bubble;
}

function selectAutoReply(messageText, chatData) {
  const normalizedMessage = messageText.toLowerCase();

  const matchingRule = chatData.autoReplies.find((rule) => {
    return rule.match.some((keyword) => {
      return normalizedMessage.includes(keyword.toLowerCase());
    });
  });

  if (matchingRule) {
    return matchingRule.reply;
  }

  return chatData.fallbackReply;
}

function createRuntimeMessage({ sender, name, text }) {
  return {
    sender,
    name,
    text,
    time: getCurrentTimeLabel()
  };
}

function cloneInitialMessages(messages) {
  return messages.map((message) => {
    return { ...message };
  });
}

function getCurrentTimeLabel() {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date());
}