import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";


const links = [
  ["#top", "Home"],
  ["#lounge", "The Lounge"],
  ["#bar", "Menu"],
  ["#events", "Events"],
  ["#visit", "Visit"],
];

function Navigation() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(location.hash || "#top");

  useEffect(() => {
    const update = () => {
      setActive(location.hash || "#top");
      setOpen(false);
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  return (
    <div className="navigation" onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        event.currentTarget.querySelector("button").focus();
      }
    }}>
      <button className="menu-toggle" type="button" aria-expanded={open}
        aria-controls="site-navigation" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
      </button>
      <nav id="site-navigation" aria-label="Main navigation" data-open={open}>
        {links.map(([href, label]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}
            aria-current={active === href ? "location" : undefined}>{label}</a>
        ))}
      </nav>
    </div>
  );
}

const container = document.querySelector("#navigation-root");
createRoot(container).render(<Navigation />);

const art = document.querySelector(".art");
import("./scene.js").then(({ mountScene }) => mountScene(art)).catch((error) => {
  console.warn("The cocktail illustration is displayed without WebGL.", error);
});

