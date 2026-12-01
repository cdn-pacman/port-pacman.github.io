/* Automatic welcome splash — no popup, no button, and no language selection. */
(() => {
  const translations = {
    en: { heroTitle:"Custom ROMs for Pacman", heroSubtitle:"Premium custom ROM builds for Nothing Phone (2a)", categoryAll:"All", romCount:"ROMs", noRomsMatch:"No ROMs match your search.", viewRom:"View ROM", searchLabel:"Search ROMs", libraryLoading:"Loading ROM releases…", libraryKicker:"PACMAN BUILDS", libraryTitle:"ROM library", libraryDescription:"Browse, search, and open every available Pacman ROM build." },
    hi: { heroTitle:"Pacman के लिए कस्टम ROM", heroSubtitle:"Nothing Phone (2a) के लिए प्रीमियम कस्टम ROM बिल्ड", categoryAll:"सभी", romCount:"ROM", noRomsMatch:"कोई ROM नहीं मिला।", viewRom:"ROM देखें", searchLabel:"ROM खोजें", libraryLoading:"ROM रिलीज़ लोड हो रही हैं…", libraryKicker:"PACMAN बिल्ड", libraryTitle:"ROM लाइब्रेरी", libraryDescription:"उपलब्ध Pacman ROM बिल्ड ब्राउज़ और खोजें।" }
  };
  window.siteTranslations = translations;
  const saved = localStorage.getItem("pacman-site-language");
  const browserLanguage = (navigator.languages?.[0] || navigator.language || "en").toLowerCase();
  window.siteLanguage = saved || (browserLanguage.startsWith("hi") ? "hi" : "en");

  function applyLanguage(language) {
    window.siteLanguage = translations[language] ? language : "en";
    localStorage.setItem("pacman-site-language", window.siteLanguage);
    document.documentElement.lang = window.siteLanguage;
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const value = translations[window.siteLanguage][node.dataset.i18n];
      if (value) node.textContent = value;
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
      const value = translations[window.siteLanguage][node.dataset.i18nPlaceholder];
      if (value) node.placeholder = value;
    });
    window.dispatchEvent(new CustomEvent("site-language-change", { detail: { language: window.siteLanguage } }));
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyLanguage(window.siteLanguage);

    const welcome = document.getElementById("welcome-screen");
    if (!welcome) return;

    welcome.innerHTML = `
      <div class="welcome-red-glow" aria-hidden="true"></div>
      <div class="welcome-auto-card" role="status" aria-live="polite">
        <span class="welcome-auto-dot" aria-hidden="true"></span>
        <div class="welcome-auto-text">Welcome 😁</div>
      </div>
    `;

    let style = document.getElementById("pacman-welcome-auto-style");
    if (!style) {
      style = document.createElement("style");
      style.id = "pacman-welcome-auto-style";
      style.textContent = `
        body.welcome-active { overflow: hidden; }
        .welcome-screen {
          position: fixed;
          inset: 0;
          z-index: 12000;
          display: grid;
          place-items: center;
          padding: 24px;
          background:
            radial-gradient(circle at 50% 45%, rgba(255, 42, 68, .28), transparent 18%),
            radial-gradient(circle at 50% 50%, rgba(120, 8, 24, .82), rgba(8, 3, 5, .98) 72%);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          opacity: 1;
          visibility: visible;
          transition: opacity .28s ease, visibility .28s ease;
        }
        .welcome-screen:not(.is-visible) { opacity: 0; visibility: hidden; pointer-events: none; }
        .welcome-red-glow { position: absolute; inset: 18%; border-radius: 50%; background: rgba(255, 34, 58, .10); filter: blur(55px); }
        .welcome-auto-card {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          min-width: min(420px, calc(100vw - 48px));
          min-height: 150px;
          padding: 30px;
          border: 1px solid rgba(255, 82, 101, .55);
          border-radius: 28px;
          background: linear-gradient(145deg, rgba(62, 8, 18, .94), rgba(13, 7, 9, .98));
          box-shadow: 0 24px 80px rgba(0, 0, 0, .58), 0 0 48px rgba(255, 35, 58, .24);
          animation: pacman-welcome-in .38s cubic-bezier(.2,.8,.2,1) both;
        }
        .welcome-auto-dot { width: 11px; height: 11px; flex: 0 0 11px; border-radius: 50%; background: #ff3048; box-shadow: 0 0 12px #ff3048, 0 0 28px rgba(255,48,72,.7); animation: pacman-welcome-dot 1s ease-in-out infinite; }
        .welcome-auto-text { color: #fff; font: 800 clamp(38px, 9vw, 62px)/1 Outfit, Inter, system-ui, sans-serif; letter-spacing: -.045em; text-shadow: 0 0 28px rgba(255, 48, 72, .62); }
        @keyframes pacman-welcome-in { from { opacity: 0; transform: translateY(12px) scale(.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes pacman-welcome-dot { 50% { opacity: .45; transform: scale(.82); } }
        @media (prefers-reduced-motion: reduce) { .welcome-screen, .welcome-auto-card, .welcome-auto-dot { animation: none !important; transition: none !important; } }
      `;
      document.head.append(style);
    }

    welcome.classList.add("is-visible");
    welcome.setAttribute("aria-hidden", "false");
    document.body.classList.add("welcome-active");

    window.setTimeout(() => {
      welcome.classList.remove("is-visible");
      welcome.setAttribute("aria-hidden", "true");
      document.body.classList.remove("welcome-active");
      window.setTimeout(() => welcome.remove(), 280);
    }, 1300);
  });
})();
