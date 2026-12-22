"use strict";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* 1. Mobile menu */
const menuButton = $("#menu-toggle");
const navLinks = $("#nav-links");

function setMenu(open) {
  navLinks.classList.toggle("open", open);
  menuButton.textContent = open ? "✕" : "☰";
  menuButton.setAttribute("aria-expanded", open);
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menuButton.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
navLinks.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

/* 2. Dark / light theme (remembered) */
const themeButton = $("#theme-toggle");

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeButton.textContent = theme === "light" ? "🌙" : "☀️";
  themeButton.setAttribute("aria-label", `Switch to ${theme === "light" ? "dark" : "light"} theme`);
}
let savedTheme = null;
try { savedTheme = localStorage.getItem("theme"); } catch (e) { /* storage blocked */ }
setTheme(savedTheme || "dark");

themeButton.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  setTheme(next);
  try { localStorage.setItem("theme", next); } catch (e) { /* storage blocked */ }
});

/* 3. Scroll progress, active link, back-to-top */
const sections = $$("main section");
const topButton = $("#back-to-top");

function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  $("#scroll-progress").style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
  topButton.classList.toggle("visible", window.scrollY > 500);

  let current = sections[0].id;
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= 150) current = section.id;
  });
  if (max > 0 && window.scrollY >= max - 2) current = sections[sections.length - 1].id;

  $$("#nav-links a").forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
  });
}
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);
topButton.addEventListener("click", () => window.scrollTo({ top: 0 }));
onScroll();

/* 4. Typing effect */
const typing = $("#typing");
const roles = ["Software Engineer", "Full-Stack Developer", "Problem Solver"];

if (!reducedMotion) {
  let role = 0, length = 0, deleting = false;
  (function type() {
    length += deleting ? -1 : 1;
    typing.textContent = roles[role].slice(0, length) || "\u00a0";
    let delay = deleting ? 45 : 90;
    if (!deleting && length === roles[role].length) {
      deleting = true;
      delay = 1500;
    } else if (deleting && length === 0) {
      deleting = false;
      role = (role + 1) % roles.length;
      delay = 300;
    }
    setTimeout(type, delay);
  })();
}

/* 5. Animated counters and 6. scroll reveal */
function countUp(el) {
  const target = Number(el.dataset.count);
  const decimals = Number(el.dataset.decimals || 0);
  const suffix = el.dataset.suffix || "";
  const start = performance.now();
  requestAnimationFrame(function step(now) {
    const progress = Math.max(0, Math.min((now - start) / 1200, 1));
    el.textContent = (target * progress).toFixed(decimals) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  });
}

if ("IntersectionObserver" in window && !reducedMotion) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      if (target.dataset.count) return countUp(target);
      target.classList.add("show");
      target.addEventListener("animationend", () => target.classList.remove("reveal", "show"), { once: true });
    });
  }, { threshold: 0.15 });

  $$(".skill-group, .project-card, .achievement").forEach((el) => {
    el.classList.add("reveal");
    observer.observe(el);
  });
  $$("[data-count]").forEach((el) => observer.observe(el));
}

/* 7. Contact form: validation, character count, opens the email app */
const form = $("#contact-form");
const message = $("#message");
const statusText = $("#form-status");

message.addEventListener("input", () => {
  $("#char-count").textContent = `${message.value.length} / ${message.maxLength}`;
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#name").value.trim();
  const email = $("#email").value.trim();
  const text = message.value.trim();

  if (!name || !email || !text) {
    statusText.textContent = "Please fill in all fields.";
    return;
  }
  const subject = encodeURIComponent(`Portfolio message from ${name}`);
  const body = encodeURIComponent(`${text}\n\nFrom: ${name} (${email})`);
  window.location.href = `mailto:nehakudale1234@gmail.com?subject=${subject}&body=${body}`;
  statusText.textContent = "Opening your email app. Press send there to deliver the message.";
});

/* 8. Current year in footer */
$("#year").textContent = new Date().getFullYear();

/*
What I have used : 
- DOM manipulation for the mobile menu, footer year and character count, by changing classes and text.
- Event listeners to handle click, scroll, input, keypress and form submit actions.
- localStorage to remember the dark or light theme.
- Scroll position calculations for the progress bar, current section highlight and back-to-top button.
- setTimeout for the typing effect.
- IntersectionObserver to start animations when elements appear on screen.
- requestAnimationFrame for the counting numbers.
- Form validation to block empty fields, and a mailto link to open the email app."
*/
