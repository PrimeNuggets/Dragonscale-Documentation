(function () {
  var STORAGE_KEY = "dragonscale-site-options";
  var EVENT_NAME = "dragonscale:site-options-changed";
  var state = loadState();
  var elements = null;

  function loadState() {
    var stored = null;

    try {
      stored = window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      stored = null;
    }

    if (!stored) {
      return {
        developerMode: false
      };
    }

    try {
      var parsed = JSON.parse(stored);
      return {
        developerMode: parsed && parsed.developerMode === true
      };
    } catch (error) {
      return {
        developerMode: false
      };
    }
  }

  function persistState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        developerMode: state.developerMode === true
      }));
    } catch (error) {
      // Ignore persistence failures. The menu still works for the current page load.
    }
  }

  function getPublicState() {
    return {
      developerMode: state.developerMode === true
    };
  }

  function isDeveloperMode() {
    return state.developerMode === true;
  }

  function createElement(tagName, className, textContent) {
    var element = document.createElement(tagName);
    if (className) element.className = className;
    if (textContent !== undefined) element.textContent = textContent;
    return element;
  }

  function closePanel() {
    if (!elements) return;
    elements.shell.classList.remove("is-open");
    elements.button.setAttribute("aria-expanded", "false");
    elements.panel.hidden = true;
  }

  function openPanel() {
    if (!elements) return;
    elements.shell.classList.add("is-open");
    elements.button.setAttribute("aria-expanded", "true");
    elements.panel.hidden = false;
  }

  function togglePanel() {
    if (!elements) return;
    if (elements.panel.hidden) {
      openPanel();
      return;
    }

    closePanel();
  }

  function applyState() {
    var enabled = isDeveloperMode();

    document.documentElement.classList.toggle("is-developer-mode", enabled);

    if (document.body) {
      document.body.classList.toggle("is-developer-mode", enabled);
      document.body.setAttribute("data-developer-mode", enabled ? "on" : "off");
    }

    if (elements) {
      elements.toggle.checked = enabled;
      elements.status.textContent = enabled ? "Dev On" : "Dev Off";
      elements.panelState.textContent = enabled
        ? "Developer tools are enabled on this browser."
        : "Developer tools stay hidden until you turn them on.";
    }

    window.dispatchEvent(new CustomEvent(EVENT_NAME, {
      detail: getPublicState()
    }));
  }

  function setDeveloperMode(value) {
    var nextValue = value === true;
    if (state.developerMode === nextValue) return;
    state.developerMode = nextValue;
    persistState();
    applyState();
  }

  function buildToolbar() {
    if (elements) return;

    var siteMain = document.querySelector(".site-main");
    var siteHeader = document.querySelector(".site-header");

    if (!siteMain) return;

    var toolbar = createElement("div", "site-toolbar");
    toolbar.setAttribute("data-site-toolbar", "true");

    var shell = createElement("div", "site-options");
    toolbar.appendChild(shell);

    var button = createElement("button", "site-options__button");
    button.type = "button";
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-haspopup", "true");
    button.setAttribute("aria-controls", "site-options-panel");
    button.appendChild(createElement("span", "site-options__button-label", "Options"));

    var status = createElement("span", "site-options__status");
    button.appendChild(status);
    shell.appendChild(button);

    var panel = createElement("div", "site-options__panel");
    panel.id = "site-options-panel";
    panel.hidden = true;

    var title = createElement("p", "site-options__title", "Site Options");
    var copy = createElement(
      "p",
      "site-options__copy",
      "Use this browser-only toggle to expose internal tooling such as the trainer creator."
    );

    var control = createElement("label", "site-options__control");
    var controlCopy = createElement("span", "site-options__control-copy");
    controlCopy.appendChild(createElement("span", "site-options__control-title", "Developer Mode"));
    controlCopy.appendChild(createElement(
      "span",
      "site-options__control-note",
      "Defaults off so public-facing pages stay in the safe view."
    ));

    var toggle = createElement("input", "site-options__toggle");
    toggle.type = "checkbox";
    toggle.setAttribute("aria-label", "Enable developer mode");

    var switchWrap = createElement("span", "site-options__switch");
    switchWrap.appendChild(createElement("span", "site-options__switch-track"));

    var panelState = createElement("p", "site-options__panel-state");
    var footnote = createElement(
      "p",
      "site-options__footnote",
      "This setting is stored locally and does not change the generated site files."
    );

    control.appendChild(controlCopy);
    control.appendChild(toggle);
    control.appendChild(switchWrap);

    panel.appendChild(title);
    panel.appendChild(copy);
    panel.appendChild(control);
    panel.appendChild(panelState);
    panel.appendChild(footnote);
    shell.appendChild(panel);

    if (siteHeader && siteHeader.nextSibling) {
      siteMain.insertBefore(toolbar, siteHeader.nextSibling);
    } else {
      siteMain.insertBefore(toolbar, siteMain.firstChild);
    }

    elements = {
      toolbar: toolbar,
      shell: shell,
      button: button,
      panel: panel,
      toggle: toggle,
      status: status,
      panelState: panelState
    };

    button.addEventListener("click", function () {
      togglePanel();
    });

    toggle.addEventListener("change", function () {
      setDeveloperMode(toggle.checked);
    });

    document.addEventListener("click", function (event) {
      if (!elements || elements.panel.hidden) return;
      if (elements.shell.contains(event.target)) return;
      closePanel();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      closePanel();
    });
  }

  window.dragonscaleSiteOptions = {
    eventName: EVENT_NAME,
    getState: getPublicState,
    isDeveloperMode: isDeveloperMode,
    setDeveloperMode: setDeveloperMode
  };

  applyState();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      buildToolbar();
      applyState();
    });
    return;
  }

  buildToolbar();
  applyState();
})();
