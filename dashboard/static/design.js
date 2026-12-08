"use strict";

// Renders the Domain Design as an interactive page. Text is set with textContent only.

const GROUP_ORDER = ["Edge", "Features", "Core", "Separate script"];

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function byName(name) {
  return DESIGN.components.find((c) => c.name === name);
}

function usedBy(name) {
  return DESIGN.components
    .filter((c) => c.dependsOn.some((d) => d.name === name))
    .map((c) => ({ name: c.name, why: c.dependsOn.find((d) => d.name === name).why }));
}

function matches(component, text) {
  if (!text) return true;
  const haystack = [
    component.name, component.summary, component.group, component.reqs,
    ...component.responsibilities, ...component.entities.map((e) => e.name),
  ].join(" ").toLowerCase();
  return haystack.includes(text.toLowerCase());
}

function chipList(items, label) {
  if (!items.length) return el("p", "None", "muted");
  const list = el("ul", undefined, "chips");
  list.setAttribute("aria-label", label);
  items.forEach((item) => {
    const li = el("li");
    const button = el("button", item.name, "secondary");
    button.type = "button";
    button.title = item.why;
    button.addEventListener("click", () => select(item.name, true));
    li.append(button);
    li.append(el("span", " " + item.why, "why"));
    list.append(li);
  });
  return list;
}

function select(name, moveFocus) {
  const c = byName(name);
  if (!c) return;
  document.querySelectorAll("#component-list button").forEach((b) => {
    b.setAttribute("aria-current", b.dataset.name === name ? "true" : "false");
  });

  const detail = document.getElementById("detail");
  detail.replaceChildren();
  const title = el("h2", c.name);
  title.id = "detail-title";
  title.tabIndex = -1;
  detail.append(title);
  detail.append(el("p", c.group + " - " + c.summary, "muted"));

  detail.append(el("h3", "Responsibilities"));
  const resp = el("ul");
  c.responsibilities.forEach((r) => resp.append(el("li", r)));
  detail.append(resp);

  detail.append(el("h3", "Uses"));
  detail.append(chipList(c.dependsOn, "Components " + c.name + " uses"));

  detail.append(el("h3", "Used by"));
  detail.append(chipList(usedBy(c.name), "Components that use " + c.name));

  detail.append(el("h3", "Data it owns"));
  if (!c.entities.length) {
    detail.append(el("p", "None", "muted"));
  } else {
    const ents = el("ul");
    c.entities.forEach((e) => {
      const li = el("li");
      li.append(el("strong", e.name));
      li.append(el("span", " (identified by " + e.id + "): "));
      li.append(el("span", e.attrs, "entity"));
      ents.append(li);
    });
    detail.append(ents);
  }

  if (c.external.length) {
    detail.append(el("h3", "Outside things it uses"));
    const ext = el("ul");
    c.external.forEach((x) => ext.append(el("li", x)));
    detail.append(ext);
  }

  detail.append(el("h3", "Requirements"));
  detail.append(el("p", c.reqs));

  detail.append(el("h3", "Decisions"));
  if (!c.adrs.length) {
    detail.append(el("p", "None specific to this component.", "muted"));
  } else {
    const adrs = el("ul");
    c.adrs.forEach((id) => {
      const adr = DESIGN.adrs.find((a) => a.id === id);
      const li = el("li");
      const link = el("a", id + ": " + adr.title);
      link.href = "#" + id;
      link.addEventListener("click", () => highlightAdr(id));
      li.append(link);
      adrs.append(li);
    });
    detail.append(adrs);
  }

  history.replaceState(null, "", "#" + encodeURIComponent(c.name));
  if (moveFocus) title.focus();
}

function highlightAdr(id) {
  document.querySelectorAll("#adr-list li").forEach((li) => li.classList.toggle("highlight", li.id === id));
}

function renderList(filterText) {
  const nav = document.getElementById("component-list");
  nav.replaceChildren();
  let shown = 0;
  GROUP_ORDER.forEach((group) => {
    const items = DESIGN.components.filter((c) => c.group === group && matches(c, filterText));
    if (!items.length) return;
    nav.append(el("h3", group));
    const list = el("ul");
    items.forEach((c) => {
      const li = el("li");
      const button = el("button", c.name, "secondary");
      button.type = "button";
      button.dataset.name = c.name;
      button.setAttribute("aria-current", "false");
      button.addEventListener("click", () => select(c.name, false));
      li.append(button);
      list.append(li);
      shown += 1;
    });
    nav.append(list);
  });
  document.getElementById("count").textContent =
    shown === DESIGN.components.length ? shown + " components" : shown + " of " + DESIGN.components.length + " components";
  if (!shown) nav.append(el("p", "No component matches '" + filterText + "'.", "muted"));
}

function renderAdrs() {
  const list = document.getElementById("adr-list");
  DESIGN.adrs.forEach((a) => {
    const li = el("li");
    li.id = a.id;
    li.append(el("span", a.id + ": " + a.title, "adr-id"));
    li.append(el("p", a.decision));
    list.append(li);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderList("");
  renderAdrs();
  const filter = document.getElementById("filter");
  filter.addEventListener("input", () => renderList(filter.value.trim()));
  const start = decodeURIComponent(location.hash.slice(1));
  select(byName(start) ? start : "ProjectLauncher", false);
});
