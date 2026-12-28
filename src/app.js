import { activate, deactivate } from "./player.js";
import * as stopwatch from "./timer-view.js";
import { $ } from "./ui.js";

const menu = $("menu");
const links = document.querySelectorAll("nav a");
const pages = {
  "#domu": { section: $("landing"), title: "Timer", ...stopwatch },
  "#algoritmy": {
    section: $("training"),
    title: "Učení algoritmů",
    activate,
    deactivate,
  },
};
let current;

function showPage() {
  const page = pages[location.hash] ?? pages["#domu"];
  if (menu.open) menu.close();
  if (current === page) return;

  if (current) {
    current.deactivate?.();
    current.section.hidden = true;
  }
  page.section.hidden = false;
  page.activate?.();
  document.title = page.title + " · Tah po tahu";
  for (const link of links) {
    if (pages[link.hash] === page) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (current) {
    page.section.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  current = page;
}

$("openMenu").onclick = () => menu.showModal();
$("closeMenu").onclick = () => menu.close();
menu.onclick = (event) => {
  if (
    event.target.closest("a") ||
    event.clientX > menu.getBoundingClientRect().right
  )
    menu.close();
};

window.addEventListener("hashchange", showPage);
showPage();
