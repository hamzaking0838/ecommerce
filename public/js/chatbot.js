(function initChatbot() {
  // Inject Chatbot HTML
  const widget = document.createElement('div');
  widget.id = 'chatbot-widget';
  widget.innerHTML = `
    <div id="chatbot-window">
      <div id="chatbot-header">
        <span>ShopZone Assistant</span>
        <button id="chatbot-close">&times;</button>
      </div>
      <div id="chatbot-messages">
        <div class="chatbot-msg bot">Hi! I'm ShopZone Assistant. Ask me about any product, shipping, returns or orders!</div>
      </div>
      <div id="chatbot-input-area">
        <input type="text" id="chatbot-input" placeholder="Type a message..." autocomplete="off">
        <button id="chatbot-send">➤</button>
      </div>
    </div>
    <button id="chatbot-btn">💬</button>
  `;
  document.body.appendChild(widget);

  const btn = document.getElementById('chatbot-btn');
  const chatWindow = document.getElementById('chatbot-window');
  const closeBtn = document.getElementById('chatbot-close');
  const sendBtn = document.getElementById('chatbot-send');
  const input = document.getElementById('chatbot-input');
  const messages = document.getElementById('chatbot-messages');

  let isOpen = false;

  btn.addEventListener('click', () => {
    isOpen = !isOpen;
    chatWindow.style.display = isOpen ? 'flex' : 'none';
    if (isOpen) input.focus();
  });

  closeBtn.addEventListener('click', () => {
    isOpen = false;
    chatWindow.style.display = 'none';
  });

  function appendMessage(text, sender, isHTML) {
    const msg = document.createElement('div');
    msg.className = `chatbot-msg ${sender}`;
    if (isHTML) {
      msg.innerHTML = text;
    } else {
      msg.textContent = text;
    }
    messages.appendChild(msg);
    messages.scrollTop = messages.scrollHeight;
  }

  async function handleSend() {
    const text = input.value.trim();
    if (!text) return;
    
    appendMessage(text, 'user', false);
    input.value = '';

    // Show typing indicator
    const typing = document.createElement('div');
    typing.className = 'chatbot-msg bot';
    typing.textContent = 'Typing...';
    typing.id = 'chatbot-typing';
    messages.appendChild(typing);
    messages.scrollTop = messages.scrollHeight;

    try {
      const res = await fetch(`${API}/chatbot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      });
      const data = await res.json();
      
      // Remove typing indicator
      const typingEl = document.getElementById('chatbot-typing');
      if (typingEl) typingEl.remove();

      appendMessage(data.reply, 'bot', true);
    } catch (err) {
      const typingEl = document.getElementById('chatbot-typing');
      if (typingEl) typingEl.remove();
      appendMessage("Sorry, I'm having trouble connecting right now. Please try again.", 'bot', false);
    }
  }

  sendBtn.addEventListener('click', handleSend);
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSend();
  });
})();
