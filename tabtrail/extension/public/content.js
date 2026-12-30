// TabTrail content script: shows the "Why are you here?" prompt.
(() => {
  if (window.__tabtrailLoaded) return;
  window.__tabtrailLoaded = true;

  let host = null;

  function close() {
    if (host) host.remove();
    host = null;
  }

  function showPrompt() {
    if (host) return;

    host = document.createElement('div');
    host.style.cssText = 'all:initial;position:fixed;top:16px;right:16px;z-index:2147483647;';
    const root = host.attachShadow({ mode: 'closed' });

    root.innerHTML = `
      <style>
        .card {
          font-family: system-ui, -apple-system, Segoe UI, sans-serif;
          width: 300px; padding: 14px; border-radius: 14px;
          background: #111827; color: #f9fafb;
          box-shadow: 0 10px 30px rgba(0,0,0,.35);
        }
        .title { font-size: 14px; font-weight: 600; margin: 0 0 8px; }
        input {
          width: 100%; box-sizing: border-box; padding: 9px 10px; border-radius: 8px;
          border: 1px solid #374151; background: #1f2937; color: #f9fafb; font-size: 13px; outline: none;
        }
        input:focus { border-color: #6366f1; }
        .row { display: flex; gap: 8px; margin-top: 10px; justify-content: flex-end; }
        button {
          border: 0; border-radius: 8px; padding: 7px 12px; font-size: 12px; cursor: pointer;
        }
        .save { background: #6366f1; color: white; }
        .skip { background: transparent; color: #9ca3af; }
        .msg { font-size: 11px; color: #fca5a5; margin-top: 6px; min-height: 14px; }
      </style>
      <div class="card">
        <p class="title">Why did you open this tab?</p>
        <input id="intent" maxlength="200" placeholder="e.g. compare laptop prices" autofocus />
        <div class="msg" id="msg"></div>
        <div class="row">
          <button class="skip" id="skip">Skip</button>
          <button class="save" id="save">Save</button>
        </div>
      </div>
    `;
    document.documentElement.appendChild(host);

    const input = root.getElementById('intent');
    const msg = root.getElementById('msg');
    input.focus();

    const save = () => {
      const intent = input.value.trim();
      if (!intent) {
        msg.textContent = 'Type a short reason first.';
        return;
      }
      chrome.runtime.sendMessage({ type: 'SAVE_INTENT', intent }, (res) => {
        if (res && res.ok) close();
        else msg.textContent = (res && res.error) || 'Could not save. Is the server running?';
      });
    };

    const skip = () => {
      chrome.runtime.sendMessage({ type: 'SKIP_INTENT' }, close);
    };

    root.getElementById('save').addEventListener('click', save);
    root.getElementById('skip').addEventListener('click', skip);
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') save();
      if (e.key === 'Escape') skip();
    });
    ['keyup', 'keypress'].forEach((evt) => input.addEventListener(evt, (e) => e.stopPropagation()));
  }

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === 'ASK_INTENT') showPrompt();
  });
})();
