/* dcmjs.org: the light/dark switch and the copy buttons on code blocks.
   The pages work without this file: the switch stays hidden and the code can still be selected. */
(function () {
  "use strict";

  var KEY = "dcmjs-theme";
  var COPIED_MS = 1600;
  var root = document.documentElement;

  var ICON = {
    moon: '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M16.5 12.6A7 7 0 0 1 7.4 3.5a7 7 0 1 0 9.1 9.1Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    sun: '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="10" cy="10" r="3.6"/><path d="M10 1.8v2M10 16.2v2M1.8 10h2M16.2 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M4.2 15.8l1.4-1.4M14.4 5.6l1.4-1.4"/></g></svg>',
    copy: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.3"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 3.5v-.5a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5"/></g></svg>',
    done: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ---- Light / dark ---- */
  // The page opens light for everyone. A tap on the switch stores a choice (so it holds across pages).

  function theme() { return root.dataset.theme === "dark" ? "dark" : "light"; }

  function setupSwitch() {
    var button = document.querySelector(".theme-switch");
    if (!button) return;
    function render() {
      var dark = theme() === "dark";
      button.innerHTML = dark ? ICON.sun : ICON.moon;
      button.setAttribute("aria-label", dark ? "Switch to the light page" : "Switch to the dark page");
    }
    button.addEventListener("click", function () {
      var next = theme() === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem(KEY, next); } catch (e) { /* private mode: the choice lasts for this page only */ }
      render();
    });
    button.hidden = false;
    render();
  }

  /* ---- Copy buttons ---- */

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {   // file:// or older browsers
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(area);
      area.select();
      var ok = document.execCommand("copy");
      area.remove();
      ok ? resolve() : reject();
    });
  }

  function setupCopy() {
    document.querySelectorAll(".main pre").forEach(function (pre) {
      var wrap = document.createElement("div");   // the button sits on the wrapper so it stays put when the code scrolls
      wrap.className = "code-block";
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);

      var button = document.createElement("button");
      var timer;
      button.type = "button";
      button.className = "copy-btn";
      function idle() { button.innerHTML = ICON.copy + "<span>Copy</span>"; button.setAttribute("aria-label", "Copy to clipboard"); button.classList.remove("done"); }
      button.addEventListener("click", function () {
        copyText(pre.textContent.trim()).then(function () {
          button.innerHTML = ICON.done + "<span>Copied</span>";
          button.setAttribute("aria-label", "Copied");
          button.classList.add("done");
          clearTimeout(timer);
          timer = setTimeout(idle, COPIED_MS);
        }, function () { /* copying refused: leave the button as it is */ });
      });
      idle();
      wrap.appendChild(button);
    });
  }

  function start() { setupSwitch(); setupCopy(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
