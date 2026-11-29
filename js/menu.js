/* The browser owns modality, focus containment, Escape and focus restoration. */
(function () {
  "use strict";

  var menu = document.querySelector("dialog.js-menu");
  if (!menu) return;

  var triggers = Array.from(document.querySelectorAll(".js-menu-trigger"));
  var closeButton = menu.querySelector(".js-menu-close");
  var opener;
  var session = 0;
  var supportsDisplayTransition;

  function setExpanded(expanded) {
    triggers.forEach(function (trigger) {
      trigger.setAttribute("aria-expanded", String(expanded));
    });
  }

  // Firefox parses allow-discrete without necessarily transitioning display.
  function supportsNativeExit() {
    if (!CSS.supports("overlay", "auto")) return false;
    if (supportsDisplayTransition === undefined) {
      var probe = document.createElement("div");
      probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
      document.body.appendChild(probe);
      getComputedStyle(probe).display;
      probe.style.display = "none";
      supportsDisplayTransition = getComputedStyle(probe).display === "block";
      probe.remove();
    }
    return supportsDisplayTransition;
  }

  async function closeMenu() {
    if (!menu.open || menu.hasAttribute("data-closing")) return;
    var closingSession = session;
    if (!supportsNativeExit()) {
      menu.setAttribute("data-closing", "");
      var animations = menu.getAnimations({ subtree: true });
      if (animations.length) {
        await Promise.race([
          Promise.allSettled(animations.map(function (animation) { return animation.finished; })),
          new Promise(function (resolve) { setTimeout(resolve, 2000); })
        ]);
      }
      if (!menu.open || !menu.hasAttribute("data-closing") || session !== closingSession) return;
    }
    menu.close();
  }

  triggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      if (menu.open) return;
      session += 1;
      opener = trigger;
      menu.removeAttribute("data-closing");
      menu.showModal();
      setExpanded(true);
    });
  });
  closeButton.addEventListener("click", closeMenu);

  menu.addEventListener("close", function () {
    // A queued close event can arrive after the user has already reopened it.
    if (menu.open) return;
    setExpanded(false);
    menu.removeAttribute("data-closing");
    // A mobile opener can disappear when the viewport becomes desktop-sized.
    // Let native focus return work normally; use the logo only in this case.
    if (opener && opener.getClientRects().length === 0) {
      document.querySelector(".site-title").focus();
    }
    opener = null;
  });

  // Keep native close requests; intercept only to finish an unsupported CSS exit.
  menu.addEventListener("cancel", function (event) {
    if (!supportsNativeExit() && event.cancelable) {
      event.preventDefault();
      closeMenu();
    }
  });

  if (!("closedBy" in HTMLDialogElement.prototype)) {
    var pressedOutside = false;
    function outside(event) {
      var rect = menu.getBoundingClientRect();
      return event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom;
    }
    menu.addEventListener("pointerdown", function (event) { pressedOutside = outside(event); });
    menu.addEventListener("pointerup", function (event) {
      if (pressedOutside && outside(event)) closeMenu();
      pressedOutside = false;
    });
    menu.addEventListener("pointercancel", function () { pressedOutside = false; });
  }
  setExpanded(false);
}());
