const renderUrl = "https://ugc-webapp.onrender.com";

// Var videorna hämtas ifrån.
// Om du kopplar en egen domän till din R2-bucket (t.ex. media.johannabredinger.se)
// byter du bara den här raden till: const VIDEO_BASE = "https://media.johannabredinger.se";
const VIDEO_BASE = `${renderUrl}/proxy-video`;

function videoUrl(fileName) {
    return `${VIDEO_BASE}/${encodeURIComponent(fileName)}`;
}

// Väck Render-servern direkt när sidan laddas, så att den är vaken
// när besökaren klickar på en video (gratisplanen somnar annars).
fetch(`${renderUrl}/health`).catch(() => {});

const isMobile = () => window.matchMedia("(max-width: 768px)").matches;

// =====================================================================
// MINA VIDEOR – lägg till en ny video genom att kopiera en rad.
//   file:   filnamnet i din R2-bucket (exakt, med stora/små bokstäver)
//   poster: miniatyrbild (valfri men rekommenderas – laddar mycket snabbare)
//   format: t.ex. "Paid ad", "Testimonial", "Unboxing", "GRWM", "Produktdemo"
//   niche:  "Skönhet", "Träning" eller "Lifestyle" (styr filterknapparna)
//   brand:  varumärket (visas i alt-texten)
// Den första videon i listan visas först – lägg din starkaste där.
// =====================================================================
const VIDEOS = [
    { file: "gallery-1786021265354.MP4", poster: "thumbnails/glamofsweden.jpg", format: "Kampanj", niche: "Skönhet", brand: "Glam of Sweden" },
    { file: "pureness.mp4", poster: "thumbnails/pureness.jpg", format: "Produktdemo", niche: "Träning", brand: "Pureness" },
    { file: "video6.MP4", poster: "thumbnails/snatched.jpg", format: "Testimonial", niche: "Lifestyle", brand: "Snatched" },
    { file: "en-dag-i-mitt-liv.mp4", poster: "thumbnails/en-dag-i-mitt-liv.jpg", format: "Day in my life", niche: "Lifestyle", brand: "Vardag" },
    { file: "sunda-selma.mp4", poster: "thumbnails/sunda-selma.jpg", format: "Med Selma", niche: "Lifestyle", brand: "Sunda"},
    { file: "koper-varandras-favoriter.mp4", poster: "thumbnails/koper-varandras-favoriter.jpg", format: "Par-format", niche: "Lifestyle", brand: "Shopping" },
    { file: "tanrevel.mp4", poster: "thumbnails/tanrevel.jpg", format: "Produktdemo", niche: "Skönhet", brand: "Tanrevel"},
    { file: "handla-hudvard-med-mig.mp4", poster: "thumbnails/handla-hudvard-med-mig.jpg", format: "Shop with me", niche: "Skönhet", brand: "Hudvård" },
    { file: "copy_131E8181-0CDB-42A5-8AFA-D9C017431573.MOV", poster: "thumbnails/hellomela.jpg", format: "Paid ad", niche: "Träning", brand: "Hellomela" },
    { file: "Trana-med-mig.mp4", poster: "thumbnails/Trana-med-mig.jpg", format: "Vlogg", niche: "Träning", brand: "Gym" },
    { file: "110-kcal-mugcake.mp4", poster: "thumbnails/110-kcal-mugcake.jpg", format: "Recept", niche: "Träning", brand: "Mat" },
    { file: "Inredningshack.mp4", poster: "thumbnails/Inredningshack.jpg", format: "Hack/tips", niche: "Lifestyle", brand: "Inredning" },
    // { file: "DITT-FILNAMN.mp4", poster: "thumbnails/DIN-BILD.jpg", format: "Unboxing", niche: "Lifestyle", brand: "Varumärke" },
];

// ---------------- LOGO-MARQUEE ----------------
const track = document.getElementById('logoTrack');
track.innerHTML += track.innerHTML;

let speed = 0.5;
let x = 0;

function animateMarquee() {
    x -= speed;
    if (x <= -track.scrollWidth / 2) {
        x = 0;
    }
    track.style.transform = `translateX(${x}px)`;
    requestAnimationFrame(animateMarquee);
}
animateMarquee();

// ---------------- POPUP-VIDEO ----------------
const overlay = document.getElementById("videoOverlay");
const popupVideo = document.getElementById("popupVideo");
const closeBtn = document.querySelector(".close-video");

function openPopup(url, withNav = false) {
    overlay.classList.toggle("has-nav", withNav);
    if (!withNav) popupCounter.textContent = "";
    popupVideo.src = url;
    popupVideo.muted = false; // användaren klickade själv, så ljud är tillåtet
    popupVideo.playsInline = true;

    overlay.style.display = "flex";
    requestAnimationFrame(() => overlay.classList.add("active"));

    popupVideo.play().catch(() => { /* vissa mobiler kräver ett extra tryck på play */ });
}

function closePopup() {
    overlay.classList.remove("active");
    overlay.classList.add("closing");
    popupVideo.pause();

    setTimeout(() => {
        popupVideo.removeAttribute("src");
        popupVideo.load();
        overlay.classList.remove("closing");
        overlay.style.display = "none";
    }, 300);
}

closeBtn.addEventListener("click", closePopup);
overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closePopup();
});
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay.style.display === "flex") closePopup();
});

// ---------------- VIDEOPORTFOLIO ----------------
const grid = document.getElementById("ugcGrid");
const filterButtons = document.querySelectorAll(".filter-btn");

// Listan som visas just nu (efter filtrering) – används för att bläddra i popupen
let currentList = [];
let currentIndex = 0;

function showVideoAt(index) {
    currentIndex = (index + currentList.length) % currentList.length; // börjar om i början/slutet
    const v = currentList[currentIndex];
    openPopup(videoUrl(v.file), currentList.length > 1);
    popupCounter.textContent = currentList.length > 1
        ? `${currentIndex + 1} / ${currentList.length} · ${v.format} · ${v.niche}`
        : "";
}

// ---------------- FÖRHANDSVISNING VID HOVER (bara dator) ----------------
// Videon spelas tyst i kortet när muspekaren ligger över det.
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

function addHoverPreview(card, v) {
    if (!canHover) return; // mobil/surfplatta: tryck öppnar popupen som vanligt

    let timer = null;
    let preview = null;

    card.addEventListener("mouseenter", () => {
        // liten fördröjning så att videor inte laddas när man bara drar musen förbi
        timer = setTimeout(() => {
            preview = document.createElement("video");
            preview.className = "ugc-preview";
            preview.src = videoUrl(v.file);
            preview.muted = true;
            preview.loop = true;
            preview.playsInline = true;
            preview.preload = "auto";
            preview.addEventListener("playing", () => card.classList.add("previewing"));
            card.appendChild(preview);
            preview.play().catch(() => {});
        }, 250);
    });

    card.addEventListener("mouseleave", () => {
        clearTimeout(timer);
        card.classList.remove("previewing");
        if (preview) {
            preview.pause();
            preview.removeAttribute("src");
            preview.load();
            preview.remove();
            preview = null;
        }
    });
}

function renderVideos(filter = "Alla") {
    grid.innerHTML = "";
    currentList = VIDEOS.filter(v => filter === "Alla" || v.niche === filter);

    currentList.forEach((v, index) => {
            const card = document.createElement("button");
            card.type = "button";
            card.className = "ugc-card";
            card.setAttribute("aria-label", `Spela ${v.format} för ${v.brand}`);

            const media = v.poster
                ? `<img src="${v.poster}" alt="${v.format} för ${v.brand}" loading="lazy">`
                : `<video src="${videoUrl(v.file)}#t=0.1" preload="metadata" muted playsinline></video>`;

            card.innerHTML = `
                ${media}
                <span class="ugc-play" aria-hidden="true">▶</span>
                <span class="ugc-label">${v.format} · ${v.niche}</span>
            `;

            card.addEventListener("click", () => showVideoAt(index));
            addHoverPreview(card, v);
            grid.appendChild(card);
        });

    if (!grid.children.length) {
        grid.innerHTML = `<p class="ugc-empty">Fler videor kommer snart.</p>`;
    }

    grid.scrollLeft = 0;
    requestAnimationFrame(updateCarouselButtons);
}

// ---------------- KARUSELL I "MINA VIDEOR" ----------------
const carouselPrev = document.querySelector(".carousel-btn.prev");
const carouselNext = document.querySelector(".carousel-btn.next");

function updateCarouselButtons() {
    const scrollable = grid.scrollWidth > grid.clientWidth + 2;
    carouselPrev.hidden = carouselNext.hidden = !scrollable; // inga pilar om allt får plats
    carouselPrev.disabled = grid.scrollLeft <= 2;
    carouselNext.disabled = grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 2;
}

carouselPrev.addEventListener("click", () => grid.scrollBy({ left: -grid.clientWidth, behavior: "smooth" }));
carouselNext.addEventListener("click", () => grid.scrollBy({ left: grid.clientWidth, behavior: "smooth" }));
grid.addEventListener("scroll", updateCarouselButtons, { passive: true });
window.addEventListener("resize", updateCarouselButtons);
window.addEventListener("load", updateCarouselButtons);

filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        filterButtons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderVideos(btn.dataset.filter);
    });
});

renderVideos();

// ---------------- BLÄDDRA I POPUPEN ----------------
const prevBtn = document.querySelector(".popup-nav.prev");
const nextBtn = document.querySelector(".popup-nav.next");
const popupCounter = document.querySelector(".popup-counter");

prevBtn.addEventListener("click", (e) => { e.stopPropagation(); showVideoAt(currentIndex - 1); });
nextBtn.addEventListener("click", (e) => { e.stopPropagation(); showVideoAt(currentIndex + 1); });

// Piltangenterna på datorn
document.addEventListener("keydown", (e) => {
    if (!overlay.classList.contains("has-nav") || overlay.style.display !== "flex") return;
    if (e.key === "ArrowRight") showVideoAt(currentIndex + 1);
    if (e.key === "ArrowLeft") showVideoAt(currentIndex - 1);
});

// Svep åt vänster/höger i mobilen
let touchStartX = null;
const popupBox = document.querySelector(".video-popup");
popupBox.addEventListener("touchstart", (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
popupBox.addEventListener("touchend", (e) => {
    if (touchStartX === null || !overlay.classList.contains("has-nav")) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) showVideoAt(currentIndex + (dx < 0 ? 1 : -1));
    touchStartX = null;
});

// ---------------- VAD JAG ERBJUDER: tjänster + telefon ----------------
const offerItems = document.querySelectorAll(".offer-item");
const offerScreen = document.querySelector(".offer-screen");

if (offerItems.length && offerScreen) {
    const offerPoster = offerScreen.querySelector(".offer-poster");
    const offerVideo = offerScreen.querySelector(".offer-video");
    const offerPlay = offerScreen.querySelector(".offer-play");
    const offerCaption = offerScreen.querySelector(".offer-caption");
    let activeOffer = document.querySelector(".offer-item.active") || offerItems[0];

    function stopOfferVideo() {
        offerVideo.pause();
        offerVideo.removeAttribute("src");
        offerVideo.load();
        offerScreen.classList.remove("playing");
    }

    function selectOffer(item) {
        if (item === activeOffer) return;
        offerItems.forEach(i => {
            i.classList.toggle("active", i === item);
            i.setAttribute("aria-selected", i === item ? "true" : "false");
        });
        activeOffer = item;
        stopOfferVideo();
        offerScreen.classList.add("switching");
        setTimeout(() => {
            offerPoster.src = item.dataset.poster;
            offerPoster.alt = `Exempel: ${item.dataset.label}`;
            offerCaption.textContent = item.dataset.label;
            offerScreen.classList.remove("switching");
        }, 180);
    }

    function playOffer() {
        offerVideo.src = videoUrl(activeOffer.dataset.video);
        offerVideo.muted = false;
        offerVideo.controls = true;
        offerScreen.classList.add("playing");
        offerVideo.play().catch(() => {});
    }

    offerItems.forEach(item => item.addEventListener("click", () => selectOffer(item)));
    offerPlay.addEventListener("click", playOffer);
    offerPoster.addEventListener("click", playOffer);
    offerVideo.addEventListener("ended", stopOfferVideo);
}

// ---------------- REFERENSER: visa citatet vid tryck (mobil) ----------------
document.querySelectorAll('.video-trigger').forEach(item => {
    item.addEventListener('click', () => {
        const wasOpen = item.classList.contains('show-text');
        document.querySelectorAll('.video-trigger.show-text')
            .forEach(el => el.classList.remove('show-text'));
        if (!wasOpen) item.classList.add('show-text');
    });
});

// ---------------- MJUKA IN-ANIMATIONER VID SKROLL ----------------
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const revealTargets = document.querySelectorAll(
    ".stats .stat, .videos h2, .videos .section-intro, .video-filters, .carousel, " +
    ".services h2, .services .section-intro, .offer-list, .offer-phone, .process h2, .process .section-intro, .process-step, " +
    ".portfolio h2, .video-grid, " +
    ".about-container, .contact h2, .booking-buttons"
);

if (!reduceMotion && "IntersectionObserver" in window) {
    revealTargets.forEach((el, i) => {
        el.classList.add("reveal");
        // korten i siffraden kommer in lite efter varandra
        if (el.classList.contains("stat")) el.style.transitionDelay = `${(i % 3) * 120}ms`;
        if (el.classList.contains("process-step")) {
            const n = [...el.parentElement.children].indexOf(el);
            el.style.transitionDelay = `${n * 120}ms`;
        }
    });

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target); // bara en gång
        });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

    revealTargets.forEach(el => revealObserver.observe(el));
}

// ---------------- HERO-VIDEO ----------------
// Stoppa bakgrundsvideon om besökaren har valt mindre rörelse i sina inställningar
const heroVideo = document.querySelector(".hero-video");
if (heroVideo && reduceMotion) {
    heroVideo.removeAttribute("autoplay");
    heroVideo.pause();
}

// ---------------- LEVANDE ORD I HERO ----------------
const rotatorWords = document.querySelectorAll(".rotator-word");
if (rotatorWords.length > 1 && !reduceMotion) {
    let wordIndex = 0;
    setInterval(() => {
        const current = rotatorWords[wordIndex];
        wordIndex = (wordIndex + 1) % rotatorWords.length;
        const next = rotatorWords[wordIndex];

        current.classList.remove("is-active");
        current.classList.add("is-leaving");
        next.classList.add("is-active");

        setTimeout(() => current.classList.remove("is-leaving"), 600);
    }, 2800);
}

// ---------------- SIFFROR SOM RÄKNAS UPP ----------------
function formatNumber(n) {
    return n.toLocaleString("sv-SE");
}

function countUp(el) {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const duration = 1400;
    const start = performance.now();

    function step(now) {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3); // saktar in mot slutet
        el.textContent = formatNumber(Math.round(target * eased)) + suffix;
        if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

const counters = document.querySelectorAll(".stat-number[data-count]");
if (!reduceMotion && "IntersectionObserver" in window) {
    const countObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            countUp(entry.target);
            countObserver.unobserve(entry.target);
        });
    }, { threshold: 0.6 });
    counters.forEach(el => countObserver.observe(el));
}

// ---------------- BOKA MIG-KNAPP SOM FÖLJER MED (mobil) ----------------
// Visas när man skrollat förbi hero, döljs när man redan är vid "Boka mig".
const stickyBook = document.querySelector(".sticky-book");
if (stickyBook && "IntersectionObserver" in window) {
    const heroEl = document.getElementById("hero");
    const contactEl = document.getElementById("contact");
    let heroVisible = true;
    let contactVisible = false;

    const updateSticky = () => {
        stickyBook.classList.toggle("show", !heroVisible && !contactVisible);
    };

    new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; updateSticky(); },
        { threshold: 0.1 }).observe(heroEl);
    new IntersectionObserver(([entry]) => { contactVisible = entry.isIntersecting; updateSticky(); },
        { threshold: 0.05 }).observe(contactEl);
}

// ---------------- CALENDLY & KONTAKTFORMULÄR ----------------
document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("contactForm");
    const introBtn = document.getElementById("introBtn");
    const meeting30Btn = document.getElementById("meeting30Btn");
    const modal = document.getElementById("calendlyModal");
    const iframe = document.getElementById("calendlyFrame");
    const closeModalBtn = document.querySelector(".close-modal");

    function openCalendly(url) {
        iframe.src = url;
        modal.style.display = "flex";
        document.body.style.overflow = "hidden";
    }

    function closeModal() {
        modal.style.display = "none";
        iframe.src = "";
        document.body.style.overflow = "";
    }

    if (introBtn) introBtn.addEventListener("click", () => openCalendly("https://calendly.com/ugc-johannabredinger/ugc-intro-samtal"));
    if (meeting30Btn) meeting30Btn.addEventListener("click", () => openCalendly("https://calendly.com/ugc-johannabredinger/30min"));
    if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
    if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

    function showToast(message, color = "#c58c84") {
        const toast = document.getElementById("toast");
        toast.innerText = message;
        toast.style.backgroundColor = color;
        toast.classList.add("show");
        setTimeout(() => toast.classList.remove("show"), 4000);
    }

    if (form) {
        form.addEventListener("submit", function (e) {
            e.preventDefault();
            const templateParams = {
                name: form.name.value,
                email: form.email.value,
                message: form.message.value,
            };
            emailjs.send("service_j2jcwwd", "template_odrgb19", templateParams)
                .then(() => { showToast("Tack! Ditt meddelande har skickats och du får ett bekräftelsemail"); form.reset(); })
                .catch((err) => { console.error("EmailJS error:", err); showToast("Oj! Något gick fel. Försök igen senare"); });
        });
    }
});