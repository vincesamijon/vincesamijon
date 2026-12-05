const welcomeScreen = document.querySelector("#welcome");
const portfolio = document.querySelector("#portfolio");
const enterButton = document.querySelector("#enter-portfolio");
const welcomeAboutLink = document.querySelector("#welcome-about-link");
const welcomeInterestLinks = [...document.querySelectorAll(".welcome-interest")];
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#site-navigation");
const navigationLinks = [...navigation.querySelectorAll("a[href^='#']")];
const navigationSections = navigationLinks
  .map((link) => document.querySelector(link.hash))
  .filter((section) => section instanceof HTMLElement);
const welcomeProfileNext = document.querySelector("#welcome-profile-next");
const welcomeProfilePhotos = [...document.querySelectorAll(".welcome-carousel-photo")];
const welcomeCarouselIndicators = [...document.querySelectorAll(".welcome-carousel-indicator")];
const profileNext = document.querySelector("#profile-next");
const profilePhotos = [...document.querySelectorAll(".carousel-photo")];
const carouselIndicators = [...document.querySelectorAll(".carousel-indicator")];
const creatorPreviews = [...document.querySelectorAll(".creator-preview")];
const imageDialog = document.querySelector("#image-dialog");
const imageDialogContent = document.querySelector("#image-dialog-content");
const imageDialogClose = document.querySelector("#image-dialog-close");
const phoneContact = document.querySelector("#phone-contact");
const socialLinks = [...document.querySelectorAll(".social-link")];
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const themeToggleButtons = [...document.querySelectorAll("[data-theme-toggle]")];
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
const birthDate = document.querySelector(".fact-birthdate");
const ageValue = document.querySelector(".fact-age");

let activePhotoIndex = 0;
let activeWelcomePhotoIndex = 0;
let isEnteringPortfolio = false;

function getSavedTheme() {
  try {
    return window.localStorage.getItem("vince-portfolio-theme");
  } catch (error) {
    if (error instanceof DOMException && error.name === "SecurityError") {
      console.warn("Theme preference storage is unavailable; using light mode for this visit.");
      return null;
    }
    throw error;
  }
}

function saveTheme(theme) {
  try {
    window.localStorage.setItem("vince-portfolio-theme", theme);
  } catch (error) {
    if (error instanceof DOMException && ["SecurityError", "QuotaExceededError"].includes(error.name)) {
      console.warn("Theme preference could not be saved; the selected theme remains active for this visit.");
      return;
    }
    throw error;
  }
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeColorMeta.content = isDark ? "#0D100E" : "#F4F5F0";

  themeToggleButtons.forEach((button) => {
    button.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    button.setAttribute("aria-pressed", String(isDark));
    button.title = isDark ? "Switch to light mode" : "Switch to dark mode";
    button.querySelector(".theme-toggle-label").textContent = isDark ? "Day mode" : "Night mode";
  });
}

const savedTheme = getSavedTheme();
applyTheme(savedTheme === "dark" ? "dark" : "light");

function updateAge() {
  const [year, month, day] = birthDate.dateTime.split("-").map(Number);
  const today = new Date();
  let age = today.getFullYear() - year;

  if (today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day)) {
    age -= 1;
  }

  ageValue.textContent = `${age} years old`;
}

updateAge();

themeToggleButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    saveTheme(nextTheme);
  });
});

const phoneNumber = phoneContact.dataset.phone.trim();
if (phoneNumber) {
  phoneContact.href = `tel:${phoneNumber.replace(/[^\d+]/g, "")}`;
  phoneContact.querySelector(".contact-phone-value").textContent = phoneNumber;
  phoneContact.hidden = false;
}

socialLinks.forEach((link) => {
  const profileUrl = link.dataset.profileUrl.trim();
  if (!profileUrl) {
    link.classList.add("is-placeholder");
    link.setAttribute("aria-disabled", "true");
    return;
  }

  try {
    const url = new URL(profileUrl);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      throw new TypeError("Social profile URLs must use HTTP or HTTPS.");
    }

    link.href = url.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.querySelector("small").textContent = "Open profile";
    link.removeAttribute("aria-disabled");
  } catch {
    link.classList.add("is-placeholder");
    link.setAttribute("aria-disabled", "true");
    link.querySelector("small").textContent = "Add a valid profile URL";
  }
});

function showProfilePhoto(index) {
  activePhotoIndex = index;
  profilePhotos.forEach((photo, photoIndex) => {
    const stackPosition = (photoIndex - activePhotoIndex + profilePhotos.length) % profilePhotos.length;
    const isActive = stackPosition === 0;
    photo.classList.toggle("is-active", isActive);
    photo.classList.toggle("is-stack-one", stackPosition === 1);
    photo.classList.toggle("is-stack-two", stackPosition === 2);
    photo.setAttribute("aria-hidden", String(!isActive));
    carouselIndicators[photoIndex].classList.toggle("is-active", isActive);
    carouselIndicators[photoIndex].setAttribute("aria-pressed", String(isActive));
  });

  const nextPhoto = (activePhotoIndex + 1) % profilePhotos.length;
  profileNext.setAttribute("aria-label", `Show next profile photo, ${nextPhoto + 1} of ${profilePhotos.length}`);
}

function showWelcomeProfilePhoto(index) {
  activeWelcomePhotoIndex = index;
  welcomeProfilePhotos.forEach((photo, photoIndex) => {
    const isActive = photoIndex === activeWelcomePhotoIndex;
    photo.classList.toggle("is-active", isActive);
    photo.setAttribute("aria-hidden", String(!isActive));
    welcomeCarouselIndicators[photoIndex].classList.toggle("is-active", isActive);
    welcomeCarouselIndicators[photoIndex].setAttribute("aria-pressed", String(isActive));
  });

  const nextPhoto = (activeWelcomePhotoIndex + 1) % welcomeProfilePhotos.length;
  welcomeProfileNext.setAttribute("aria-label", `Show next welcome profile photo, ${nextPhoto + 1} of ${welcomeProfilePhotos.length}`);
}

function enterPortfolio(targetSelector = "#home") {
  if (isEnteringPortfolio) {
    return;
  }
  isEnteringPortfolio = true;

  portfolio.hidden = false;
  portfolio.setAttribute("aria-hidden", "false");

  requestAnimationFrame(() => {
    portfolio.classList.add("is-visible");
    welcomeScreen.classList.add("is-leaving");
  });

  const finishTransition = () => {
    welcomeScreen.hidden = true;
    const target = document.querySelector(targetSelector);
    target.focus({ preventScroll: true });
    if (targetSelector !== "#home") {
      target.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      });
    }
    updateActiveNavigation();
  };

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    finishTransition();
  } else {
    window.setTimeout(finishTransition, 680);
  }
}

function updateActiveNavigation() {
  if (portfolio.hidden || navigationSections.length === 0) {
    return;
  }

  const activationLine = Math.min(window.innerHeight * 0.35, 260);
  let currentSection = navigationSections[0];

  navigationSections.forEach((section) => {
    if (section.getBoundingClientRect().top <= activationLine) {
      currentSection = section;
    }
  });

  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    currentSection = navigationSections[navigationSections.length - 1];
  }

  navigationLinks.forEach((link) => {
    const isActive = link.hash === `#${currentSection.id}`;
    link.classList.toggle("is-active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

let activeNavigationFrame = 0;
window.addEventListener("scroll", () => {
  if (activeNavigationFrame) {
    return;
  }

  activeNavigationFrame = window.requestAnimationFrame(() => {
    activeNavigationFrame = 0;
    updateActiveNavigation();
  });
}, { passive: true });
window.addEventListener("resize", updateActiveNavigation);

enterButton.addEventListener("click", () => {
  enterPortfolio();
});

welcomeAboutLink.addEventListener("click", (event) => {
  event.preventDefault();
  enterPortfolio("#about");
});

welcomeInterestLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    enterPortfolio(link.getAttribute("href"));
  });
});

welcomeProfileNext.addEventListener("click", () => {
  showWelcomeProfilePhoto((activeWelcomePhotoIndex + 1) % welcomeProfilePhotos.length);
});

welcomeCarouselIndicators.forEach((indicator) => {
  indicator.addEventListener("click", () => {
    showWelcomeProfilePhoto(Number(indicator.dataset.slide));
  });
});

profileNext.addEventListener("click", () => {
  showProfilePhoto((activePhotoIndex + 1) % profilePhotos.length);
});

carouselIndicators.forEach((indicator) => {
  indicator.addEventListener("click", () => {
    showProfilePhoto(Number(indicator.dataset.slide));
  });
});

creatorPreviews.forEach((preview) => {
  preview.addEventListener("click", () => {
    const image = preview.querySelector("img");
    imageDialogContent.src = image.src;
    imageDialogContent.alt = `Enlarged ${image.alt}`;
    imageDialog.setAttribute("aria-label", image.alt);
    imageDialog.showModal();
  });
});

imageDialogClose.addEventListener("click", () => {
  imageDialog.close();
});

imageDialog.addEventListener("click", (event) => {
  if (event.target === imageDialog) {
    imageDialog.close();
  }
});

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
  navigation.classList.toggle("is-open", !isExpanded);
});

navigation.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    navigation.classList.remove("is-open");
  }
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!contactForm.reportValidity()) {
    return;
  }

  const formData = new FormData(contactForm);
  const body = [
    `Name: ${formData.get("name")}`,
    `Reply email: ${formData.get("email")}`,
    "",
    formData.get("message"),
  ].join("\r\n");
  const mailto = `mailto:jv.samijon@gmail.com?subject=${encodeURIComponent(formData.get("subject"))}&body=${encodeURIComponent(body)}`;

  formStatus.textContent = "Your email app should open with a draft. This site has not sent the message.";
  window.location.href = mailto;
});

const revealItems = document.querySelectorAll(".education-item, .achievement-card, .project-card");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealItems.forEach((item) => {
    item.classList.add("will-reveal");
    revealObserver.observe(item);
  });
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}