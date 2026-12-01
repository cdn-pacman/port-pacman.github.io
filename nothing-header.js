/* Header typography override for the Nothing-style dot-matrix brand. */
(() => {
  const style = document.createElement("style");
  style.id = "nothing-header-type";
  style.textContent = `
    .topbar .brand-name,
    .topbar .pacman-brand,
    .topbar .pacman-brand em {
      font-family: "DotGothic16", "DM Mono", monospace !important;
      letter-spacing: -.035em !important;
      text-transform: none !important;
    }
    .topbar .brand-name { white-space: nowrap; }
    @media (max-width: 600px) {
      .topbar .brand-name { font-size: 14px !important; }
    }
  `;
  document.head.append(style);
})();
