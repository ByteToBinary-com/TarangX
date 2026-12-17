import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { cocktails } from "./cocktails.js";

const links = [
  ["#top", "Home"],
  ["#lounge", "The Lounge"],
  ["#bar", "Menu"],
  ["#events", "Events"],
  ["#visit", "Visit"],
];

const menuItems = [
  { category: "Mocktails", name: "Gondhoraj Highball", description: "Gondhoraj lime, basil, tonic, soda", price: "₹450" },
  { category: "Mocktails", name: "Rose & Pomegranate", description: "Fresh pomegranate, rose, lime, sparkling water", price: "₹480" },
  { category: "Mocktails", name: "Saffron Peach Elixir", description: "Saffron, white peach, green cardamom, soda", price: "₹520" },
  { category: "Mocktails", name: "Smoked Orange Tonic", description: "Charred orange, rosemary, cedar smoke, tonic", price: "₹500" },
  { category: "Small plates", name: "Chilli Cheese Toast", description: "Sourdough, vegetarian aged cheddar, green chilli", price: "₹580" },
  { category: "Small plates", name: "Kosha Mushroom Bao", description: "Slow-braised mushroom, sesame, pickled cucumber", price: "₹680" },
  { category: "Small plates", name: "Truffle Fries", description: "Hand-cut potatoes, truffle, vegetarian hard cheese, eggless herb aioli", price: "₹620" },
  { category: "Cocktails", name: "Hazratganj Martini", description: "Gin, dry vermouth, Gondhoraj lime oil", price: "₹850" },
  { category: "Cocktails", name: "Monsoon Negroni", description: "Gin, bitters, sweet vermouth, Darjeeling tea", price: "₹900" },
  { category: "Cocktails", name: "Midnight in Awadh", description: "Aged rum, tamarind, jaggery, aromatic bitters", price: "₹950" },
];

const events = [
  { day: "Thursday", title: "The Listening Room", detail: "Live acoustic sessions · 8:30 pm" },
  { day: "Friday", title: "Golden Hour Sessions", detail: "Guest DJ · soulful house · 9 pm" },
  { day: "Saturday", title: "Afterglow", detail: "Resident DJ · deep cuts · 9:30 pm" },
];

const loungeHighlights = [
  { id: "velvet", label: "Velvet Booths", detail: "Deep emerald banquettes and candlelit corners made for unhurried conversation." },
  { id: "vinyl", label: "Vinyl Bar", detail: "A warm brass bar, a considered backbar and records setting the evening’s pace." },
  { id: "terrace", label: "Late-Night Terrace", detail: "An open-air pause above the city, with soft lighting and room to linger." },
];

function openReservation(mode = "reservation") {
  window.dispatchEvent(new CustomEvent("reservation:open", { detail: mode }));
}

function GuestlistTrigger() {
  return <button className="guestlist-trigger" type="button" onClick={() => openReservation("guestlist")}>Join Priority Guestlist <span aria-hidden="true">↗</span></button>;
}

function CocktailSwitcher() {
  const [selected, setSelected] = useState(cocktails[0]);
  useEffect(() => {
    window.__tarangxCocktail = selected.id;
    window.dispatchEvent(new CustomEvent("cocktail:change", { detail: selected.id }));
  }, [selected]);
  return <div className="cocktail-switcher" aria-label="Explore signature mocktails">
    <p className="switcher-label">Tonight’s zero-proof signature</p>
    <div className="cocktail-options" role="group" aria-label="Select a signature mocktail">
      {cocktails.map((cocktail) => <button key={cocktail.id} type="button" aria-pressed={selected.id === cocktail.id}
        className={selected.id === cocktail.id ? "active" : ""} onClick={() => setSelected(cocktail)}>{cocktail.name}</button>)}
    </div>
    <p className="tasting-note" aria-live="polite"><span key={selected.id}>{selected.note}</span></p>
  </div>;
}

function LoungeHighlights() {
  const [active, setActive] = useState(loungeHighlights[0]);
  useEffect(() => {
    const figure = document.querySelector(".lounge-image");
    if (figure) figure.dataset.highlight = active.id;
  }, [active]);
  return <div className="lounge-highlights">
    <p className="highlight-label">A room for every mood</p>
    <div className="highlight-options" role="group" aria-label="Explore lounge spaces">
      {loungeHighlights.map((highlight) => <button key={highlight.id} type="button" aria-pressed={active.id === highlight.id}
        className={active.id === highlight.id ? "active" : ""} onClick={() => setActive(highlight)}>{highlight.label}</button>)}
    </div>
    <p className="highlight-detail" aria-live="polite"><span key={active.id}>{active.detail}</span></p>
  </div>;
}

function Navigation() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(location.hash || "#top");
  const toggleRef = useRef(null);

  useEffect(() => {
    const onHashChange = () => {
      setActive(location.hash || "#top");
      setOpen(false);
    };
    const sections = links.map(([href]) => document.querySelector(href)).filter(Boolean);
    const observer = new IntersectionObserver((entries) => {
      const visibleSections = entries.filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visibleSections[0]) setActive(`#${visibleSections[0].target.id}`);
    }, { rootMargin: "-25% 0px -60% 0px", threshold: [0, 0.1, 0.35, 0.65] });
    sections.forEach((section) => observer.observe(section));
    window.addEventListener("hashchange", onHashChange);
    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    const onScroll = () => setOpen(false);
    window.addEventListener("scroll", onScroll, { passive: true, once: true });
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll);
    };
  }, [open]);

  return (
    <div className="navigation">
      <button ref={toggleRef} className="menu-toggle" type="button" aria-label={open ? "Close navigation menu" : "Open navigation menu"} aria-expanded={open}
        aria-controls="site-navigation" onClick={() => setOpen(!open)}>
        <span>{open ? "Close" : "Menu"}</span>
      </button>
      <nav id="site-navigation" aria-label="Main navigation" data-open={open}>
        {links.map(([href, label]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}
            aria-current={active === href ? "location" : undefined}>{label}</a>
        ))}
      </nav>
      <button className="nav-reserve" type="button" onClick={() => openReservation()}>Reserve</button>
    </div>
  );
}

function Menu() {
  const categories = ["Mocktails", "Small plates", "Cocktails", "All"];
  const [category, setCategory] = useState("Mocktails");
  const visible = category === "All" ? menuItems : menuItems.filter((item) => item.category === category);
  return (
    <div className="menu-content">
      <div className="menu-filters" role="group" aria-label="Filter menu by category">
        {categories.map((item) => <button key={item} type="button" className={category === item ? "selected" : ""}
          aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}
      </div>
      <div className="menu-grid" aria-live="polite">
        {visible.map((item) => <article className="menu-item" key={item.name}>
          <div><p className="menu-category">{item.category}</p><h3>{item.name}</h3><p>{item.description}</p></div>
          <strong>{item.price}</strong>
        </article>)}
      </div>
      <p className="content-note">Sample menu and pricing for the TarangX concept. Final availability may vary.</p>
    </div>
  );
}

function Events() {
  return <div className="event-list">{events.map((event) => <article className="event-card" key={event.day}>
    <p className="event-day">{event.day}</p><h3>{event.title}</h3><p>{event.detail}</p>
  </article>)}<p className="content-note">Planned weekly programme for the concept; dates to be confirmed at opening.</p></div>;
}

function Visit() {
  return <div className="visit-content">
    <p className="visit-intro">An intimate, 100% vegetarian evening address, opening first in Lucknow.</p>
    <address>Lucknow, Uttar Pradesh</address>
    <p>The exact neighbourhood address will be revealed ahead of opening.</p>
    <div className="hours"><h3>Planned evening hours</h3><p>Tuesday–Thursday · 5 pm–11:30 pm</p><p>Friday–Sunday · 5 pm–1 am</p><p>Monday · Closed</p></div>
    <button className="button reserve-button" type="button" onClick={() => openReservation()}>Request a pre-opening table <span aria-hidden="true">↗</span></button>
    <p className="content-note">Concept venue details for presentation. Hours are to be confirmed before opening.</p>
  </div>;
}

function ReservationModal() {
  const [mode, setMode] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const open = mode !== null;
  useLayoutEffect(() => {
    const show = (event) => { setConfirmation(null); setMode(event.detail); };
    window.addEventListener("reservation:open", show);
    return () => window.removeEventListener("reservation:open", show);
  }, []);
  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    const dialog = document.querySelector(".reservation-modal");
    const firstField = dialog?.querySelector("input, select, textarea, button");
    firstField?.focus();
    const handleDialogKeys = (event) => {
      if (event.key === "Escape") {
        setMode(null);
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const focusable = [...dialog.querySelectorAll("button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]")];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleDialogKeys);
    document.body.classList.add("modal-open");
    return () => {
      document.removeEventListener("keydown", handleDialogKeys);
      document.body.classList.remove("modal-open");
      previous?.focus?.({ preventScroll: true });
    };
  }, [open]);
  if (!open) return null;
  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const submit = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setConfirmation(Object.fromEntries(data));
  };
  const close = () => setMode(null);
  const guestlist = mode === "guestlist";
  const nameField = <label>Your name<input name="name" type="text" autoComplete="name" minLength="2" required /></label>;
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
    <section className="reservation-modal" role="dialog" aria-modal="true" aria-labelledby="reservation-title">
      <button className="modal-close" type="button" aria-label={guestlist ? "Close guestlist form" : "Close reservation form"} onClick={close}>×</button>
      {confirmation ? <div className="confirmation" role="status">
        <p className="kicker">{guestlist ? "Priority guestlist" : "Priority pre-opening reservation"}</p><h2 id="reservation-title">Thank you, {confirmation.name}.</h2>
        <p>{guestlist ? `We’ve noted ${confirmation.email} for opening news.` : `We’ve noted your priority request for ${confirmation.guests} on ${confirmation.date} at ${confirmation.time}.`}</p>
        <p className="content-note">{guestlist ? "This is an on-page demo confirmation. Your details have not been sent or saved." : "This is an on-page demo confirmation. No reservation has been sent to a venue."}</p>
        <button className="button" type="button" autoFocus onClick={close}>Done</button>
      </div> : <>
        <p className="kicker">Opening First in Lucknow</p><h2 id="reservation-title">{guestlist ? "Be first through the door." : "Priority Pre-Opening Reservations."}</h2>
        <p className="modal-intro">{guestlist ? "Leave your details for priority word of our opening nights." : "Choose a preferred evening. Requests are confirmed once opening dates are set."}</p>
        <form key={mode} className="reservation-form" onSubmit={submit}>
          {guestlist ? <>
            {nameField}
            <label>Email<input name="email" type="email" autoComplete="email" required /></label>
          </> : <>
            <label>Preferred date<input name="date" type="date" min={minDate} required /></label>
            <label>Time<select name="time" required defaultValue=""><option value="" disabled>Select a time</option><option>5:30 pm</option><option>6:30 pm</option><option>7:30 pm</option><option>8:30 pm</option><option>9:30 pm</option><option>10:30 pm</option></select></label>
            <label>Party size<select name="guests" required defaultValue="2">{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n} {n === 1 ? "guest" : "guests"}</option>)}</select></label>
            {nameField}
            <label>Phone<input name="phone" type="tel" autoComplete="tel" inputMode="tel" pattern="[+0-9 ()-]{8,18}" title="Enter a valid phone number" required /></label>
            <label className="form-wide">Notes <span>(optional)</span><textarea name="notes" rows="3" maxLength="300" placeholder="A special occasion or seating request" /></label>
          </>}
          <button className="button form-wide" type="submit">{guestlist ? "Join the guestlist" : "Request priority booking"} <span aria-hidden="true">↗</span></button>
        </form>
        <p className="content-note">Demo flow: your details stay in this page and are not transmitted.</p>
      </>}
    </section>
  </div>;
}

Object.entries({
  "reservation": ReservationModal,
  "navigation": Navigation,
  "guestlist": GuestlistTrigger,
  "menu": Menu,
  "events": Events,
  "visit": Visit,
  "cocktail-switcher": CocktailSwitcher,
  "lounge-highlights": LoungeHighlights,
}).forEach(([name, Component]) => {
  const root = document.querySelector(`#${name}-root`);
  if (root) createRoot(root).render(<Component />);
});

const revealElements = document.querySelectorAll("[data-reveal]");
revealElements.forEach((element) => { element.dataset.revealReady = "true"; });
const revealObserver = "IntersectionObserver" in window ? new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.dataset.revealed = "true";
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.14, rootMargin: "0px 0px -7% 0px" }) : null;
revealElements.forEach((element) => revealObserver ? revealObserver.observe(element) : element.setAttribute("data-revealed", "true"));

const loungeFigure = document.querySelector(".lounge-image");
const loungeImage = loungeFigure?.querySelector("img");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const hero = document.querySelector(".hero");
const art = document.querySelector(".art");
const fallbackStage = art?.querySelector(".stage");
const onFallbackPointerMove = (event) => {
  if (!fallbackStage || art.dataset.webgl || motionPreference.matches || event.pointerType === "touch") return;
  const bounds = hero.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  fallbackStage.style.setProperty("--rx", `${-y * 4}deg`);
  fallbackStage.style.setProperty("--ry", `${x * 5}deg`);
};
const resetFallbackParallax = () => {
  fallbackStage?.style.removeProperty("--rx");
  fallbackStage?.style.removeProperty("--ry");
};
hero?.addEventListener("pointermove", onFallbackPointerMove);
hero?.addEventListener("pointerleave", resetFallbackParallax);
const onLoungePointerMove = (event) => {
  if (!loungeImage || motionPreference.matches || event.pointerType === "touch") return;
  const bounds = loungeFigure.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  loungeImage.style.setProperty("--shift-x", `${x * 7}px`);
  loungeImage.style.setProperty("--shift-y", `${y * 7}px`);
};
const resetLoungeParallax = () => {
  loungeImage?.style.removeProperty("--shift-x");
  loungeImage?.style.removeProperty("--shift-y");
};
loungeFigure?.addEventListener("pointermove", onLoungePointerMove);
loungeFigure?.addEventListener("pointerleave", resetLoungeParallax);

let cleanupScene;
if (art) import("./scene.js").then(({ mountScene }) => {
  cleanupScene = mountScene(art);
  if (window.__tarangxPageLeaving) cleanupScene();
}).catch(() => {});
window.addEventListener("pagehide", () => {
  window.__tarangxPageLeaving = true;
  cleanupScene?.();
  revealObserver?.disconnect();
  loungeFigure?.removeEventListener("pointermove", onLoungePointerMove);
  loungeFigure?.removeEventListener("pointerleave", resetLoungeParallax);
  hero?.removeEventListener("pointermove", onFallbackPointerMove);
  hero?.removeEventListener("pointerleave", resetFallbackParallax);
}, { once: true });
