/* Independent popup wiring plus a persistent floating header and a short welcome splash. */
(() => {
  const style = document.createElement("style");
  style.textContent = `
    html { scroll-padding-top: 104px; }
    body { padding-top: 98px !important; }
    .topbar {
      position: fixed !important;
      z-index: 11000 !important;
      top: 12px !important;
      left: 50% !important;
      transform: translateX(-50%) !important;
      width: min(1200px, calc(100% - 32px)) !important;
      min-height: 68px !important;
      height: 68px !important;
      padding: 0 22px !important;
      border: 1px solid rgba(255, 66, 83, .4) !important;
      border-radius: 22px !important;
      background: rgba(8, 6, 8, .88) !important;
      box-shadow: 0 12px 40px rgba(0, 0, 0, .48), 0 0 28px rgba(255, 40, 60, .12) !important;
      backdrop-filter: blur(22px) saturate(145%) !important;
      -webkit-backdrop-filter: blur(22px) saturate(145%) !important;
    }
    .topbar .pacman-brand em { color: #ff5265 !important; }
    .topbar .brand-status-dot { background: #ff3048 !important; box-shadow: 0 0 12px #ff3048 !important; }
    .welcome-screen {
      z-index: 10990 !important;
      background: radial-gradient(ellipse at center, rgba(106, 10, 25, .48), rgba(4, 3, 5, .96) 72%) !important;
      backdrop-filter: blur(16px) !important;
      -webkit-backdrop-filter: blur(16px) !important;
      transition: opacity .32s ease, visibility .32s ease !important;
    }
    .welcome-screen .welcome-card {
      display: grid !important;
      place-items: center !important;
      width: min(440px, calc(100vw - 40px)) !important;
      min-height: 190px !important;
      padding: 38px 28px !important;
      border: 1px solid rgba(255, 65, 83, .48) !important;
      border-radius: 28px !important;
      background: linear-gradient(145deg, rgba(54, 10, 18, .96), rgba(12, 8, 11, .98)) !important;
      box-shadow: 0 20px 70px rgba(0, 0, 0, .55), 0 0 45px rgba(255, 40, 60, .22) !important;
      text-align: center !important;
    }
    .welcome-splash-message {
      color: #fff !important;
      font: 800 clamp(34px, 8vw, 54px)/1.1 Outfit, Inter, system-ui, sans-serif !important;
      letter-spacing: -.045em !important;
      text-shadow: 0 0 28px rgba(255, 45, 68, .58) !important;
      animation: welcome-splash-in .42s cubic-bezier(.2,.8,.2,1) both;
    }
    @keyframes welcome-splash-in {
      from { opacity: 0; transform: translateY(9px) scale(.97); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    @media (max-width: 600px) {
      body { padding-top: 88px !important; }
      .topbar { top: 9px !important; width: calc(100% - 20px) !important; min-height: 62px !important; height: 62px !important; padding: 0 14px !important; border-radius: 19px !important; }
    }
    @media (prefers-reduced-motion: reduce) {
      .welcome-screen, .welcome-splash-message { transition: none !important; animation: none !important; }
    }
  `;
  document.head.append(style);

  const openDialog = (dialog) => {
    if (!dialog || dialog.open || typeof dialog.showModal !== "function") return;
    try { dialog.showModal(); } catch { dialog.setAttribute("open", ""); }
  };
  const closeDialog = (dialog) => {
    if (!dialog) return;
    if (typeof dialog.close === "function" && dialog.open) dialog.close();
    else dialog.removeAttribute("open");
  };

  document.addEventListener("DOMContentLoaded", () => {
    // Replace the interactive language popup with a brief, automatic welcome splash.
    const welcome = document.getElementById("welcome-screen");
    const welcomeCard = welcome?.querySelector(".welcome-card");
    if (welcome && welcomeCard) {
      welcomeCard.removeAttribute("role");
      welcomeCard.removeAttribute("aria-modal");
      welcomeCard.removeAttribute("aria-labelledby");
      welcomeCard.replaceChildren();
      const message = document.createElement("div");
      message.className = "welcome-splash-message";
      message.setAttribute("role", "status");
      message.textContent = "Welcome 😁";
      welcomeCard.append(message);
      welcome.classList.add("is-visible");
      welcome.setAttribute("aria-hidden", "false");
      document.body.classList.add("welcome-active");
      window.setTimeout(() => {
        welcome.classList.remove("is-visible");
        welcome.setAttribute("aria-hidden", "true");
        document.body.classList.remove("welcome-active");
        welcome.remove();
      }, 1200);
    }

    const telegramDialog = document.getElementById("telegram-dialog");
    const telegramOpeners = [document.getElementById("open-telegram"), document.getElementById("hero-telegram")].filter(Boolean);
    telegramOpeners.forEach((button) => {
      if (button.dataset.popupWired) return;
      button.dataset.popupWired = "true";
      button.addEventListener("click", (event) => { event.preventDefault(); openDialog(telegramDialog); });
    });
    document.getElementById("close-telegram")?.addEventListener("click", () => closeDialog(telegramDialog));
    telegramDialog?.addEventListener("click", (event) => { if (event.target === telegramDialog) closeDialog(telegramDialog); });

    const releaseDialog = document.getElementById("release-dialog");
    const releaseList = document.getElementById("release-list");
    const badge = document.getElementById("notification-count");
    const notificationButton = document.getElementById("open-notifications");
    if (notificationButton && !notificationButton.dataset.popupWired) {
      notificationButton.dataset.popupWired = "true";
      notificationButton.addEventListener("click", async () => {
        openDialog(releaseDialog);
        if (!releaseList || releaseList.dataset.loaded === "true") return;
        releaseList.dataset.loaded = "true";
        releaseList.replaceChildren();
        const status = document.createElement("p");
        status.className = "catalog-empty";
        status.textContent = "Loading releases…";
        releaseList.append(status);
        try {
          const response = await fetch("https://api.github.com/repos/cdn-pacman/port-pacman.github.io/releases?per_page=10", {
            headers: { Accept: "application/vnd.github+json" }, cache: "no-store"
          });
          if (!response.ok) throw new Error(`Request failed (${response.status})`);
          const releases = (await response.json()).filter((release) => !release.draft);
          releaseList.replaceChildren();
          if (!releases.length) {
            const empty = document.createElement("p");
            empty.className = "catalog-empty";
            empty.textContent = "No published releases yet.";
            releaseList.append(empty);
          } else {
            releases.forEach((release) => {
              const link = document.createElement("a");
              link.className = "release-notice";
              link.href = release.html_url;
              link.target = "_blank";
              link.rel = "noopener noreferrer";
              const heading = document.createElement("strong");
              heading.textContent = release.name || release.tag_name || "GitHub release";
              const date = document.createElement("time");
              const parsedDate = new Date(release.published_at || release.created_at);
              date.textContent = Number.isNaN(parsedDate.getTime()) ? "" : parsedDate.toLocaleDateString();
              const description = document.createElement("span");
              description.textContent = release.body?.trim().split("\n")[0].slice(0, 150) || "Open release details and download assets";
              link.append(heading, date, description);
              releaseList.append(link);
            });
          }
        } catch {
          releaseList.dataset.loaded = "false";
          releaseList.replaceChildren();
          const error = document.createElement("p");
          error.className = "catalog-empty";
          error.textContent = "Could not load releases right now. Please try again.";
          releaseList.append(error);
        }
        if (badge) badge.hidden = true;
      });
    }

    document.querySelectorAll("[data-close-dialog]").forEach((button) => {
      if (button.dataset.popupCloseWired) return;
      button.dataset.popupCloseWired = "true";
      button.addEventListener("click", () => closeDialog(document.getElementById(button.dataset.closeDialog)));
    });
    [releaseDialog, telegramDialog].filter(Boolean).forEach((dialog) => {
      dialog.addEventListener("click", (event) => { if (event.target === dialog) closeDialog(dialog); });
    });
  });
})();
