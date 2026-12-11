// =============================================================================
// LIGHTBOX STATE
// Variables are module-scoped so changeSlide() and the visibilitychange
// listener can reference them outside the DOMContentLoaded closure.
// =============================================================================
let modal = null;
let modalImg = null;
let captionText = null;
let images = null;
let currentIndex = 0;

// =============================================================================
// HAMBURGER MENU
// =============================================================================
function toggleMenu() {
  const nav = document.getElementById("hamburger-nav");
  const menuLinks = document.querySelector(".menu-links");
  const hamburgerIcon = document.querySelector(".hamburger-icon");
  const aboutMeLink = document.querySelector(".about-me-link");
  const profileSection = document.querySelector(".profile-section");

  nav.classList.toggle("hamburger-menu-open");
  menuLinks.classList.toggle("open");
  hamburgerIcon.classList.toggle("open");
  if (aboutMeLink) aboutMeLink.classList.toggle("open");
  if (profileSection) profileSection.classList.toggle("menu-open");
}

function resetMenuOnResize() {
  const nav = document.getElementById("hamburger-nav");
  const menuLinks = document.querySelector(".menu-links");
  const hamburgerIcon = document.querySelector(".hamburger-icon");
  const aboutMeLink = document.querySelector(".about-me-link");
  const profileSection = document.querySelector(".profile-section");

  if (window.innerWidth > 900) {
    nav.classList.remove("hamburger-menu-open");
    menuLinks.classList.remove("open");
    hamburgerIcon.classList.remove("open");
    if (aboutMeLink) aboutMeLink.classList.remove("open");
    if (profileSection) profileSection.classList.remove("menu-open");
  }
}

window.addEventListener("resize", resetMenuOnResize);

// Hamburger icon click — toggles menu and updates case-study topnav height
const hamburgerIcon = document.querySelector(".hamburger-icon");
if (hamburgerIcon) {
  hamburgerIcon.addEventListener("click", function () {
    document.body.classList.toggle("menu-open");
    updateTopnavHeight();
  });
}

// Close menu when a menu link is clicked
document.querySelectorAll(".menu-links a").forEach((link) => {
  link.addEventListener("click", function () {
    document.body.classList.remove("menu-open");
    updateTopnavHeight();
  });
});

// Reset menu state and topnav height on desktop resize
window.addEventListener("resize", function () {
  if (window.innerWidth >= 900) {
    document.body.classList.remove("menu-open");
  }
  updateTopnavHeight();
});

// =============================================================================
// LIGHTBOX — illustration page only
// =============================================================================
document.addEventListener("DOMContentLoaded", function () {
  if (!window.location.pathname.includes("illustration")) return;

  modal = document.getElementById("imageModal");
  modalImg = document.getElementById("modalImage");
  captionText = document.getElementById("caption");
  images = document.querySelectorAll(".grid-item img");
  currentIndex = 0;

  // Open lightbox on image click
  images.forEach((img, index) => {
    img.onclick = function () {
      modal.style.display = "flex";
      modal.classList.add("show");
      modalImg.src = this.dataset.full || this.src;
      captionText.innerHTML = this.alt;
      currentIndex = index;
    };
  });

  // Close via × button
  const span = document.getElementsByClassName("close")[0];
  if (span) {
    span.onclick = function () {
      modal.style.display = "none";
      modal.classList.remove("show");
    };
  }

  // Close by clicking the backdrop
  modal.onclick = function (event) {
    if (event.target === modal) {
      modal.style.display = "none";
      modal.classList.remove("show");
    }
  };

  // Swipe to navigate on mobile
  let touchStartX = 0;
  let touchStartY = 0;

  modal.addEventListener("touchstart", function (e) {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  modal.addEventListener("touchend", function (e) {
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    // Only trigger if horizontal swipe dominates
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      changeSlide(dx < 0 ? 1 : -1);
    }
  }, { passive: true });

  // Next / prev buttons
  const nextButton = document.getElementsByClassName("next")[0];
  const prevButton = document.getElementsByClassName("prev")[0];

  if (nextButton) {
    nextButton.onclick = function () {
      currentIndex = (currentIndex + 1) % images.length;
      modalImg.src = images[currentIndex].dataset.full || images[currentIndex].src;
      captionText.innerHTML = images[currentIndex].alt;
    };
  }

  if (prevButton) {
    prevButton.onclick = function () {
      currentIndex = (currentIndex - 1 + images.length) % images.length;
      modalImg.src = images[currentIndex].dataset.full || images[currentIndex].src;
      captionText.innerHTML = images[currentIndex].alt;
    };
  }
});

// Called by inline onclick="changeSlide(±1)" on the prev/next arrows
function changeSlide(n) {
  if (!images) return;
  currentIndex = (currentIndex + n + images.length) % images.length;
  modalImg.src = images[currentIndex].dataset.full || images[currentIndex].src;
  captionText.innerHTML = images[currentIndex].alt;
}

// Close lightbox when the tab loses/regains visibility
document.addEventListener("visibilitychange", function () {
  if (!modal) return;
  modal.style.display = "none";
  modal.classList.remove("show");
});

// =============================================================================
// SCROLL ANIMATIONS — fade-in / slide-up on scroll entry
// =============================================================================
// Standard scroll-reveal trigger, used across every fade-in on the site.
// Viewport-relative (not a % of each element's own height) so small text
// blocks and huge image grids all trigger at the same point on screen:
// once an element is ~15% up from the bottom of the viewport.
const REVEAL_OPTIONS = { root: null, rootMargin: "0px 0px -15% 0px", threshold: 0 };

document.addEventListener("DOMContentLoaded", function () {
  const elementsToAnimate = document.querySelectorAll(
    "" +
    ".illustration-grid, .illustration__text_title, .illustration__art, .illustration__tools, " +
    ".illustration__text_sub, .cases__image-container, .cases__titleembed, .hero, " +
    ".casestudy_section, .casestudy_section1, .casestudy_section2, .casestudy_section2_1, " +
    ".casestudy__steptitle, .casestudy__steptitlew, .casestudy__middletextbox, " +
    ".bigtitleright, .bigtitleleft, .bigtitleright2, .bigtitlebluesky, .bigtitlebluesky2"
  );

  const observer = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animate");
          observer.unobserve(entry.target);
        }
      });
    },
    REVEAL_OPTIONS
  );

  elementsToAnimate.forEach((element) => {
    observer.observe(element);
    // Animate immediately if already in viewport on load
    const rect = element.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      element.classList.add("animate");
    }
  });
});

// =============================================================================
// CASE CARD STAGGER — cards 3 & 4 animate shortly after card 2 (index only)
// =============================================================================
document.addEventListener("DOMContentLoaded", function () {
  const cases = document.querySelectorAll(".cases__image-container");

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const index = Array.from(cases).indexOf(entry.target);
        entry.target.classList.add("animate");

        if (index === 1) {
          setTimeout(() => { if (cases[2]) cases[2].classList.add("animate"); }, 200);
          setTimeout(() => { if (cases[3]) cases[3].classList.add("animate"); }, 400);
        }

        observer.unobserve(entry.target);
      }
    });
  }, REVEAL_OPTIONS);

  cases.forEach((caseItem) => observer.observe(caseItem));
});

// =============================================================================
// RIOT GAMES PASSWORD GATE
// =============================================================================
document.addEventListener("DOMContentLoaded", function () {
  ["riot-logo"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;

    el.addEventListener("click", function () {
      const password = prompt("Please enter the password to access this content:");
      if (password === "tunafish5") {
        alert("Access granted!");
        window.location.href = "./riotgames.html";
      } else {
        alert("Incorrect password. Please try again.");
      }
    });
  });
});

// =============================================================================
// CASE STUDY CONTAINER ANIMATIONS — slide in from left, right, or below
// =============================================================================
document.addEventListener("DOMContentLoaded", function () {
  const containers = document.querySelectorAll(".casestudy__container");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const leftBox = entry.target.querySelector(".casestudy__leftbox img");
        const rightBox = entry.target.querySelector(".casestudy__rightbox img");

        if (leftBox) {
          entry.target.classList.add("animate-left");
        } else if (rightBox) {
          entry.target.classList.add("animate-right");
        } else {
          entry.target.classList.add("animate-below");
        }

        observer.unobserve(entry.target);
      });
    },
    REVEAL_OPTIONS
  );

  containers.forEach((container) => observer.observe(container));
});

// =============================================================================
// VERTICAL NAV — case study pages (brushies, bluesky)
// =============================================================================

// Highlight the nav link matching the section currently in view
// Scroll-based: always picks the last section whose top is above 40% of viewport
document.addEventListener("DOMContentLoaded", function () {
  const navLinks = document.querySelectorAll(".vertical-nav a");
  if (!navLinks.length) return;

  const sections = Array.from(document.querySelectorAll("section[id]"));

  function updateActiveLink() {
    const trigger = window.innerHeight * 0.4;
    let active = null;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= trigger) {
        active = section;
      }
    }
    navLinks.forEach((link) => link.classList.remove("active"));
    if (active) {
      const activeLink = document.querySelector(`.vertical-nav a[href="#${active.id}"]`);
      if (activeLink) activeLink.classList.add("active");
    }
  }

  window.addEventListener("scroll", updateActiveLink, { passive: true });
  updateActiveLink();
});

// Show the vertical nav once the user reaches the #overview section
document.addEventListener("DOMContentLoaded", function () {
  const verticalNav = document.querySelector(".vertical-nav");
  if (!verticalNav) return;

  verticalNav.classList.remove("visible");

  const overviewSection = document.querySelector("#overview");
  if (!overviewSection) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.boundingClientRect.top < 0 || entry.isIntersecting) {
          verticalNav.classList.add("visible");
        } else {
          verticalNav.classList.remove("visible");
        }
      });
    },
    { threshold: 0.22 }
  );

  observer.observe(overviewSection);
});

// =============================================================================
// CASE STUDY TOPNAV — fades on scroll, adjusts height when mobile menu is open
// =============================================================================
function updateTopnavHeight() {
  const topnav = document.querySelector(".casestudy__topnav");
  if (!topnav) return;

  const isMenuOpen = document.body.classList.contains("menu-open");
  const isMobile = window.innerWidth < 900;

  topnav.style.height =
    isMenuOpen && isMobile && !topnav.classList.contains("faded")
      ? "130px"
      : "80px";
}

window.addEventListener("scroll", function () {
  const topnav = document.querySelector(".casestudy__topnav");
  if (!topnav) return;
  topnav.classList.toggle("faded", window.scrollY > 0);
});

window.addEventListener("scroll", updateTopnavHeight);
updateTopnavHeight();

// =============================================================================
// IMAGE CAROUSEL — bluesky research section
// =============================================================================
document.addEventListener("DOMContentLoaded", function () {
  const imgEl = document.getElementById("carousel-img");
  if (!imgEl) return;

  const carouselImages = [
    "./assets/Case2research.png",
    "./assets/Case2research2.png",
    "./assets/Case2research3.png",
  ];
  let current = 0;
  const dots = document.querySelectorAll(".carousel-dots .dot");

  function showImage(index) {
    imgEl.src = carouselImages[index];
    dots.forEach((dot, i) => dot.classList.toggle("active", i === index));
  }

  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");

  if (prevBtn) {
    prevBtn.onclick = () => {
      current = (current - 1 + carouselImages.length) % carouselImages.length;
      showImage(current);
    };
  }
  if (nextBtn) {
    nextBtn.onclick = () => {
      current = (current + 1) % carouselImages.length;
      showImage(current);
    };
  }

  // Dot navigation
  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => { current = i; showImage(current); });
  });

  // Swipe support
  let touchStartX = 0;
  imgEl.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX;
  });
  imgEl.addEventListener("touchend", (e) => {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (diff < -30) { current = (current + 1) % carouselImages.length; showImage(current); }
    if (diff > 30)  { current = (current - 1 + carouselImages.length) % carouselImages.length; showImage(current); }
  });

  showImage(current);
});

// =============================================================================
// SECTION ITEM STAGGER — education, experience, projects
// =============================================================================
document.addEventListener('DOMContentLoaded', function () {
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('section--visible');
        observer.unobserve(entry.target);
        setTimeout(function() { entry.target.classList.add('section--done'); }, 900);
      }
    });
  }, REVEAL_OPTIONS);

  document.querySelectorAll('#education, #experience, #projects').forEach(function (s) {
    observer.observe(s);
  });
});

// =============================================================================
// TOP ALBUMS — about me page (ListenBrainz; replaced Last.fm, whose read API went Pro-only)
// =============================================================================
(function () {
  const grid = document.getElementById('lastfm-grid');
  if (!grid) return;

  const USER  = 'sgarvens'; // ListenBrainz username
  const label = document.querySelector('.lastfm-period');
  const col   = grid.closest('.aboutme__right-col');
  const hide  = () => { if (col) col.style.display = 'none'; else grid.style.display = 'none'; };
  const esc   = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Ask for extra so albums without cover art can be skipped and the grid still fills 9.
  const load = range =>
    fetch(`https://api.listenbrainz.org/1/stats/user/${encodeURIComponent(USER)}/release-groups?range=${range}&count=25`)
      .then(r => (r.status === 200 ? r.json() : null))
      .then(d => ((d && d.payload && d.payload.release_groups) || []).filter(a => a.caa_id && a.caa_release_mbid).slice(0, 9));

  load('this_month')
    .then(albums => {
      if (albums.length >= 9) return albums;
      // Early in the month there isn't enough data yet: fall back to the previous period.
      return load('month').then(prev => {
        if (prev.length > albums.length) {
          if (label) label.textContent = 'Recent top albums';
          return prev;
        }
        return albums;
      });
    })
    .then(albums => {
      if (!albums.length) return hide();
      grid.innerHTML = '';
      albums.forEach(album => {
        const src = `https://coverartarchive.org/release/${album.caa_release_mbid}/${album.caa_id}-500.jpg`;
        const el = document.createElement('div');
        el.className = 'lastfm-album';
        el.innerHTML = `
          <img src="${src}" alt="${esc(album.release_group_name)}" loading="lazy">
          <div class="lastfm-album__info">
            <span class="lastfm-album__name">${esc(album.release_group_name)}</span>
            <span class="lastfm-album__artist">${esc(album.artist_name)}</span>
            <span class="lastfm-album__plays">${Number(album.listen_count).toLocaleString()} plays</span>
          </div>`;
        grid.appendChild(el);
      });
    })
    .catch(hide);
})();

// =============================================================================
// ABOUT ME PAGE STAGGER
// =============================================================================
document.addEventListener('DOMContentLoaded', function () {
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

  const container = document.querySelector('.aboutme__container');
  if (!container) return;

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        container.classList.add('about--visible');
        observer.unobserve(container);
      }
    });
  }, REVEAL_OPTIONS);

  const rect = container.getBoundingClientRect();
  if (rect.top < window.innerHeight && rect.bottom > 0) {
    container.classList.add('about--visible');
  } else {
    observer.observe(container);
  }
});

// =============================================================================
// LAST.FM ALBUM TAP — mobile overlay toggle
// =============================================================================
document.addEventListener('DOMContentLoaded', function () {
  document.addEventListener('click', function (e) {
    const album = e.target.closest('.lastfm-album');
    document.querySelectorAll('.lastfm-album.tapped').forEach(function (el) {
      if (el !== album) el.classList.remove('tapped');
    });
    if (album) album.classList.toggle('tapped');
  });
});

// =============================================================================
// ANIMATION FALLBACK — force-animate grids missed by IntersectionObserver
// (Safari + lazy-load height-0 bug)
// =============================================================================
setTimeout(function () {
  document.querySelectorAll(
    '.illustration-grid, .illustration__text_title, .illustration__text_sub, .illustration__art, .illustration__tools'
  ).forEach(function (el) {
    el.classList.add('animate');
  });
}, 800);
