// ---------------- HAMBURGARMENY (mobil) ----------------
(function () {
    const header = document.querySelector("header");
    const toggle = document.querySelector(".menu-toggle");
    if (!header || !toggle) return;

    function setOpen(open) {
        header.classList.toggle("menu-open", open);
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.setAttribute("aria-label", open ? "Stäng menyn" : "Öppna menyn");
    }

    toggle.addEventListener("click", () => setOpen(!header.classList.contains("menu-open")));

    // Stäng när man klickar på en länk, trycker Esc, klickar utanför eller blir bredare än mobil
    header.querySelectorAll(".nav-panel a").forEach(a => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", e => { if (e.key === "Escape") setOpen(false); });
    document.addEventListener("click", e => { if (!header.contains(e.target)) setOpen(false); });
    window.matchMedia("(min-width: 769px)").addEventListener("change", e => { if (e.matches) setOpen(false); });
})();