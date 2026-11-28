"use strict";

const store = window.STORE;
const view = document.getElementById("view");
const $ = id => document.getElementById(id);

const ICONS = {
  star: "M12 2l3 6.3 6.9.9-5 4.8 1.2 6.8L12 17.5 5.9 20.8 7.1 14l-5-4.8 6.9-.9z",
  cart: "M2 3h3l1 3h16l-3 9H8L5 6zM9 17a2 2 0 100 4 2 2 0 000-4zm8 0a2 2 0 100 4 2 2 0 000-4z",
  pad: "M7 7h10a5 5 0 010 10H7A5 5 0 017 7zm0 2v2H5v2h2v2h2v-2h2v-2H9V9zm9 3a1.5 1.5 0 100 3 1.5 1.5 0 000-3z",
  chat: "M5 5c4-2 10-2 14 0 2 3 3 7 3 12-2 2-4 2-5 2l-1-2H8l-1 2c-1 0-3 0-5-2 0-5 1-9 3-12zm4 6a1.7 2 0 100 4 1.7 2 0 000-4zm6 0a1.7 2 0 100 4 1.7 2 0 000-4z",
  key: "M14 3a7 7 0 11-2 13.7L10 19H8v2H3v-5l6.3-6.3A7 7 0 0114 3zm2 4a2 2 0 100 4 2 2 0 000-4z",
  store: "M3 4h18v5H3zm1 7h16v9H4zm4 2v2h8v-2z",
  bars: "M4 10h4v10H4zm6-6h4v16h-4zm6 9h4v7h-4z",
  book: "M3 4c4-1 7 0 8 2v15c-2-2-5-2-8-1zm18 0c-4-1-7 0-8 2v15c2-2 5-2 8-1z",
  gift: "M4 8h3C5 5 8 2 12 6c4-4 7-1 5 2h3v4h-7V8h-2v4H4zm1 6h6v7H5zm8 0h6v7h-6z",
  shield: "M12 2l8 3v6c0 5-3 9-8 11-5-2-8-6-8-11V5zm0 3v14c3-1.5 5-4.5 5-8V7z",
  users: "M8 4a4 4 0 110 8 4 4 0 010-8zm9 2a3 3 0 110 6 3 3 0 010-6zM1 20c0-8 14-8 14 0zm15 0c0-2-1-4-2-5 4-2 9 0 9 5z",
  menu: "M3 5h18v2H3zm0 6h12v2H3zm0 6h18v2H3z",
  copy: "M8 3h12v14h-3v4H4V7h4zm2 2v2h7v8h1V5zM6 9v10h9V9z",
  mail: "M3 5h18v14H3zm3 2l6 5 6-5zm-1 2v8h14V9l-7 6z",
  check: "M12 2a10 10 0 110 20 10 10 0 010-20zm0 2a8 8 0 100 16 8 8 0 000-16zm4.3 4.8l1.4 1.4-6.6 6.6-3.8-3.8 1.4-1.4 2.4 2.4z",
  search: "M10 3a7 7 0 015.6 11.2l5.1 5.1-1.4 1.4-5.1-5.1A7 7 0 1110 3zm0 2a5 5 0 100 10 5 5 0 000-10z",
  lock: "M7 10V7a5 5 0 0110 0v3h2v11H5V10zm2 0h6V7a3 3 0 00-6 0z",
  bolt: "M13 2L4 14h6l-1 8 10-13h-6z",
  tag: "M3 3h9l9 9-9 9-9-9zm4.5 3a1.5 1.5 0 100 3 1.5 1.5 0 000-3z"
};

function icon(name) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "icon");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", ICONS[name]);
  path.setAttribute("fill-rule", "evenodd");
  svg.append(path);
  return svg;
}

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) node.setAttribute(key, value);
  node.append(...children.filter(child => child !== null));
  return node;
}

const hasPrice = tier => Number.isFinite(tier.price) && tier.price >= 0;
const isHttps = url => typeof url === "string" && url.startsWith("https://");
const money = value => "$" + value.toFixed(2);
const LOGO = "assets/brand/avatar.png";
const productIcon = (product, size) => el("img", {
  src: product.icon ? "assets/brand/" + product.icon : LOGO, alt: "", class: "product-icon", width: String(size), height: String(size)
});
const starRow = count => el("div", { class: "stars" }, ...Array.from({ length: Math.max(0, Math.min(5, count)) }, () => icon("star")));

// Optional product art: set image: true on a product and add assets/brand/<id>.webp.
function art(file, className) {
  const image = el("img", { src: "assets/brand/" + file, alt: "", class: className });
  image.addEventListener("error", () => image.remove());
  return image;
}

function fromPrice(product) {
  const prices = product.tiers.filter(hasPrice).map(tier => tier.price);
  return prices.length ? money(Math.min(...prices)) : "—";
}

function heading(title, sub) {
  return el("div", { class: "heading" }, el("h2", {}, title), sub ? el("p", {}, sub) : null);
}

const STATES = [
  { name: "Undetected", key: "undetected", note: "Available right now" },
  { name: "Updating", key: "updating", note: "Being updated. Hold off until it is back" },
  { name: "Down", key: "offline", note: "Unavailable at the moment" },
  { name: "Coming soon", key: "soon", note: "In development" }
];

function statusDot(product) {
  const state = STATES.find(item => item.name === product.status);
  return el("span", { class: "status " + (state ? state.key : "") }, product.status ?? "Status not set");
}

function brandIcon(slug) {
  const node = el("i", { class: "brand-icon" });
  const url = `url("https://cdn.jsdelivr.net/npm/simple-icons@13.21.0/icons/${slug}.svg")`;
  node.style.maskImage = url;
  node.style.webkitMaskImage = url;
  return node;
}

const PAYMENTS = [
  ["Visa", "visa", "#1a2f8f"], ["Mastercard", "mastercard", "#eb4a1f"], ["PayPal", "paypal", "#0a63b0"],
  ["Apple Pay", "applepay", "#000000"], ["Google Pay", "googlepay", "#3c4043"], ["Bitcoin", "bitcoin", "#e8860c"],
  ["Ethereum", "ethereum", "#4a5bd0"]
];

function paymentChips() {
  return PAYMENTS.map(([name, slug, color]) => {
    const mark = brandIcon(slug);
    mark.style.backgroundColor = color;
    return el("span", { class: "pay-chip", title: name, role: "img", "aria-label": name }, mark);
  });
}

let query = "";

function showProducts(term) {
  query = term.trim().toLowerCase();
  if (window.location.hash === "#/products") render();
  else window.location.hash = "#/products";
}

function hero() {
  const clean = store.products.filter(product => product.status === "Undetected").length;
  const allClean = clean === store.products.length;
  const input = el("input", { type: "search", placeholder: "Try \"Fortnite\" or \"spoofer\"", "aria-label": "Search products" });
  const search = el("form", { class: "search" }, icon("search"), input, el("button", { type: "submit", class: "btn primary" }, "Search products"));
  search.addEventListener("submit", event => {
    event.preventDefault();
    showProducts(input.value);
  });
  return el("section", { class: "hero" },
    store.heroImage ? art(store.heroImage, "hero-art") : null,
    el("div", { class: "embers", "aria-hidden": "true" }, ...Array.from({ length: 28 }, (_, index) => {
      const ember = el("i");
      ember.style.left = (index * 37 % 100) + "%";
      ember.style.animationDuration = (7 + index % 6 * 1.6) + "s";
      ember.style.animationDelay = -(index * 1.3) + "s";
      ember.style.scale = String(0.5 + index % 4 * 0.3);
      return ember;
    })),
    el("div", { class: "hero-body" },
      el("a", { class: allClean ? "pill" : "pill warn", href: "#/status" }, el("i"),
        allClean ? "All products undetected" : clean + " of " + store.products.length + " products undetected"),
      el("h1", {}, "Own and dominate the lobby."),
      el("p", {}, "Fortnite Private and Temp Spoofer, built for players who want the edge. Pick your duration, check the live status and drop in."),
      search,
      el("div", { class: "popular" }, el("small", {}, "Popular"), ...store.products.map(product =>
        el("a", { href: "#/product/" + product.id }, product.name)),
        el("a", { href: "#/guides" }, "Setup guides"), el("a", { href: "#/status" }, "Live status")),
      el("div", { class: "pay" }, el("small", {}, "Pay with"), ...paymentChips())),
    el("a", { class: "down", href: "#/products", "aria-label": "Scroll to products" }, "⌄"));
}

function catalogue() {
  const grid = el("div", { class: "grid products" });
  const filters = el("div", { class: "filters" });
  const options = ["All", ...new Set(store.products.map(product => product.category))];

  function show(category) {
    const matches = store.products.filter(product =>
      (category === "All" || product.category === category) &&
      (product.name + " " + product.category).toLowerCase().includes(query));
    grid.replaceChildren(...(matches.length ? matches.map(productCard) :
      [el("p", { class: "card empty" }, "No product matches that search.")]));
    for (const button of filters.children) button.setAttribute("aria-pressed", String(button.textContent === category));
  }

  for (const option of options) {
    const button = el("button", { type: "button" }, option);
    button.addEventListener("click", () => { query = ""; show(option); });
    filters.append(button);
  }
  show("All");
  return el("section", { class: "wrap block", id: "products" },
    el("div", { class: "split" }, heading("Best sellers", "Start here. Status updates show on every product."), filters),
    grid);
}

// Looping walkthrough of a sample order; the order number, address, times and key are placeholders.
function orderDemo() {
  const product = store.products[0];
  const tier = product.tiers[0];
  const badge = el("span", { class: "order-badge" });
  const progress = el("i");
  const paid = el("b");
  const delivered = el("b");
  const rows = [["Licence key", "FRAG-••••••••-q2"], ["Setup guide", "fragment / guides"], ["Support", "ticket FR-48213"]]
    .map(([label, value]) => el("div", { class: "order-row" }, el("span", {}, label), el("b", {}, value), icon("copy")));
  const card = el("div", { class: "card order" },
    el("header", {}, el("div", {}, el("b", { class: "order-id" }, "Order FR-48213"), el("small", {}, "Example · sent to f••••@gmail.com")), badge),
    el("div", { class: "bar" }, progress),
    el("div", { class: "times" }, el("span", {}, "Paid ", paid), el("span", {}, "Delivered ", delivered)),
    el("div", { class: "order-item" }, productIcon(product, 44),
      el("div", {}, el("b", {}, product.name), el("small", {}, tier.label + " · ×1")),
      el("strong", {}, hasPrice(tier) ? money(tier.price) : "—")),
    ...rows,
    el("p", { class: "order-foot" }, icon("lock"), "Keep your key private after you copy it."));

  const stages = [
    { name: "waiting", text: "Waiting for payment", width: 12, hold: 1800 },
    { name: "paying", text: "Paid, delivering", width: 76, hold: 2200 },
    { name: "done", text: "Delivered", width: 100, hold: 4600 }
  ];
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let stage = still ? stages.length - 1 : 0;

  function apply() {
    const current = stages[stage];
    card.dataset.stage = current.name;
    badge.textContent = current.text;
    progress.style.width = current.width + "%";
    paid.textContent = stage > 0 ? "14:02:11" : "–";
    delivered.textContent = stage > 1 ? "14:02:15" : "…";
  }

  function advance() {
    if (!card.isConnected) return;
    stage = (stage + 1) % stages.length;
    apply();
    setTimeout(advance, stages[stage].hold);
  }

  if (!still) setTimeout(advance, stages[0].hold);
  apply();
  return card;
}

function steps() {
  const items = [
    ["Pick a product", "Choose Fortnite Private or Temp Spoofer and the duration you want."],
    ["Pay your way", "Card, PayPal, Apple Pay, Google Pay or crypto at checkout."],
    ["Get your key", "Your key and setup steps stay with your order."]
  ];
  const tags = [["shield", "Live product status"], ["book", "Guide for every product"], ["chat", "Help on our Discord"]];
  return el("section", { class: "wrap block columns checkout-flow" },
    el("div", {},
      heading("From checkout to key in a few steps", "Pick, pay and set up. Everything stays in one place."),
      el("ol", { class: "steps" }, ...items.map(([title, text], index) =>
        el("li", {}, el("em", {}, String(index + 1)), el("div", {}, el("h3", {}, title), el("p", {}, text))))),
      el("div", { class: "tags" }, ...tags.map(([name, text]) => el("span", {}, icon(name), text)))),
    orderDemo());
}

function reviewCard(review) {
  return el("article", { class: "card review" },
    starRow(review.stars),
    el("p", {}, review.text),
    el("footer", {}, el("b", {}, review.name), el("span", {}, [review.product, review.date].filter(Boolean).join(" · "))));
}

function reviews() {
  return el("section", { class: "wrap block" },
    heading("What buyers say", store.reviews.length ? store.reviews.length + " reviews" : null),
    store.reviews.length
      ? el("div", { class: "grid" }, ...store.reviews.slice(0, 6).map(reviewCard))
      : el("div", { class: "card empty" }, "No reviews yet. Real customer reviews will show here."));
}

function showcase() {
  const hasVideo = /^[\w-]{11}$/.test(store.youtubeId ?? "");
  return el("section", { class: "wrap block showcase" },
    heading("See it running before you buy"),
    hasVideo
      ? el("iframe", { class: "video", src: "https://www.youtube-nocookie.com/embed/" + store.youtubeId, title: "Product showcase", allowfullscreen: "" })
      : el("div", { class: "video placeholder" }, "YouTube video here"));
}

function faq() {
  const questions = [
    ["What happens after I pay?", "Delivery details are shown at checkout once a payment provider is connected."],
    ["Will I get banned for using your cheats?", "No software can guarantee you will never be detected. Use these products at your own risk."],
    ["Which payment methods can I use?", "The methods available are the ones listed by the checkout page."],
    ["What if my key does not work?", "Contact support. The Refund Policy explains when a refund applies."],
    ["How can I trust Fragment?", "Check the Status page and real customer reviews before you buy, and ask support anything first."],
    ["Do you accept media creators?", "Reach out through Support and tell us about your channel."]
  ];
  return el("section", { class: "wrap block faq faq-block" },
    heading("FAQ", "Quick answers before you buy."),
    el("div", {}, ...questions.map(([question, answer], index) =>
      el("details", index ? {} : { open: "" }, el("summary", {}, question), el("p", {}, answer)))));
}

function guidePage() {
  const email = el("input", { type: "email", id: "guide-email", placeholder: "you@email.com", required: "", autocomplete: "email" });
  const result = el("p", { class: "note", "aria-live": "polite" });
  const form = el("form", {},
    el("label", { for: "guide-email" }, "PURCHASE EMAIL"),
    el("div", {}, email, el("button", { type: "submit", class: "btn primary" }, "Continue  →")),
    result);
  form.addEventListener("submit", event => {
    event.preventDefault();
    result.textContent = "Guide lookup is not connected yet, so your email was not sent anywhere.";
  });
  return [el("section", { class: "guide" },
    el("a", { class: "guide-back", href: "#/" }, "← Store"),
    el("img", { src: LOGO, alt: "" }),
    el("span", {}, "FRAGMENT"),
    el("h1", {}, "Welcome to the", el("br"), "Product Guide"),
    el("p", {}, "Setup steps for your product. Enter the email on your purchase to continue."),
    form)];
}

function legalPage(doc) {
  return [el("div", { class: "page" }, el("div", { class: "sheet doc" },
    el("h1", {}, doc.title),
    el("p", { class: "note" }, "Last updated: " + window.LEGAL.updated),
    ...doc.sections.flatMap(([title, ...paragraphs], index) =>
      [el("h2", {}, (index + 1) + ". " + title), ...paragraphs.map(value => el("p", {}, value))])))];
}

function pageHead(name, title, sub) {
  return [
    el("div", { class: "crumbs" }, el("a", { href: "#/" }, "Home"), "›", el("span", {}, name)),
    el("h1", { class: "page-title" }, title),
    el("p", { class: "page-sub" }, sub)
  ];
}

function reviewsPage() {
  const all = store.reviews;
  const count = all.length;
  const PAGE = 6;
  const average = count ? all.reduce((sum, review) => sum + review.stars, 0) / count : 0;
  const bars = [5, 4, 3, 2, 1].map(stars => {
    const share = count ? Math.round(100 * all.filter(review => review.stars === stars).length / count) : 0;
    const fill = el("i");
    fill.style.width = share + "%";
    return el("div", { class: "rating-row" }, el("span", {}, String(stars), icon("star")), el("div", {}, fill), el("span", {}, share + "%"));
  });
  const list = el("div", { class: "review-list" });
  const total = el("p", { class: "note" });
  const filters = el("div", { class: "filters" });
  const more = el("button", { type: "button", class: "btn ghost more" }, "Show more reviews  ⌄");
  const sort = el("select", { "aria-label": "Sort reviews" },
    el("option", { value: "new" }, "Newest first"),
    el("option", { value: "high" }, "Highest rated"),
    el("option", { value: "low" }, "Lowest rated"));
  let chosen = "All";
  let limit = PAGE;

  function show() {
    const matches = all.filter(review => chosen === "All" || review.product === chosen);
    const time = review => Date.parse(review.date) || 0;
    matches.sort((a, b) => sort.value === "high" ? b.stars - a.stars : sort.value === "low" ? a.stars - b.stars : time(b) - time(a));
    total.textContent = matches.length + " reviews";
    list.replaceChildren(...(matches.length ? matches.slice(0, limit).map(reviewCard) : [
      el("div", { class: "no-results" }, icon("star"),
        el("b", {}, "No reviews match that filter"),
        el("p", {}, "Try another game or rating."))]));
    more.disabled = matches.length <= limit;
    for (const button of filters.children) button.setAttribute("aria-pressed", String(button.dataset.name === chosen));
  }

  const reviewed = store.products.map(product => product.name).filter(name => all.some(review => review.product === name));
  for (const name of ["All", ...reviewed]) {
    const matching = name === "All" ? count : all.filter(review => review.product === name).length;
    const button = el("button", { type: "button", "data-name": name }, name, el("small", {}, String(matching)));
    button.addEventListener("click", () => { chosen = name; limit = PAGE; show(); });
    filters.append(button);
  }
  sort.addEventListener("change", show);
  more.addEventListener("click", () => { limit += PAGE; show(); });
  show();

  return [el("div", { class: "wrap sub-page reviews-page" },
    ...pageHead("Reviews", "Reviews", "Feedback from buyers on Fragment products."),
    el("div", { class: "review-layout" },
      el("aside", { class: "card summary" },
        el("div", { class: "score" }, el("b", {}, average.toFixed(1)),
          el("div", {}, el("div", { class: "stars" }, ...[1, 2, 3, 4, 5].map(() => icon("star"))),
            el("small", {}, count + " reviews"))),
        ...bars,
        el("p", { class: "verify" }, icon("check"), "Only reviews from real purchases are listed here."),
        el("a", { class: "btn ghost", href: "https://discord.gg/fragment", target: "_blank", rel: "noopener" }, icon("star"), "Review your order")),
      el("div", {}, el("div", { class: "split" }, filters, sort), total, list, more)))];
}

const HELP = [
  ["Orders", "What happens after I pay?", "Delivery details are shown at checkout once a payment provider is connected."],
  ["Orders", "Where do I find my order number?", "It is on your order confirmation once ordering is open."],
  ["Orders", "I did not get my key", "Check your spam folder, then contact support with the email you used."],
  ["Payments", "Which payment methods can I use?", "The methods available are the ones listed by the checkout page."],
  ["Payments", "Do you give refunds?", "See the Refund Policy for when a refund applies."],
  ["Products", "What if my key does not work?", "Contact support with your order number and a screenshot of the error."],
  ["Products", "How do I set up my product?", "Open the Guides page and follow the steps for your product."],
  ["Spoofer", "What does the Temp Spoofer do?", "It is a temporary HWID spoofer. Check its product page for requirements before buying."],
  ["Spoofer", "Can using these get me banned?", "Yes. No software can guarantee it will not be detected. Use at your own risk."]
];

function supportPage() {
  const search = el("input", { type: "search", placeholder: "Search help, like \"key not working\"", "aria-label": "Search help" });
  const filters = el("div", { class: "filters" });
  const list = el("div", { class: "faq" });
  let chosen = "All";

  function show() {
    const term = search.value.trim().toLowerCase();
    const matches = HELP.filter(([topic, question, answer]) =>
      (chosen === "All" || topic === chosen) && (question + " " + answer).toLowerCase().includes(term));
    list.replaceChildren(...(matches.length
      ? matches.map(([, question, answer]) => el("details", {}, el("summary", {}, question), el("p", {}, answer)))
      : [el("p", { class: "note" }, "No help article matches that search.")]));
    for (const button of filters.children) button.setAttribute("aria-pressed", String(button.textContent === chosen));
  }

  for (const topic of ["All", ...new Set(HELP.map(item => item[0]))]) {
    const button = el("button", { type: "button" }, topic);
    button.addEventListener("click", () => { chosen = topic; show(); });
    filters.append(button);
  }
  search.addEventListener("input", show);
  show();

  const channel = (brand, name, title, text, url, action) => {
    const live = isHttps(url);
    return el(live ? "a" : "div", live ? { class: "card channel " + name, href: url, target: "_blank", rel: "noopener" } : { class: "card channel " + name },
      el("i", {}, brand ? brandIcon(brand) : icon("chat")),
      el("h3", {}, title), el("p", {}, text),
      el("b", {}, live ? action + "  ↗" : "Link not set yet"));
  };
  const quick = (iconName, title, text, href) => el("a", { class: "card quick", href },
    icon(iconName), el("div", {}, el("b", {}, title), el("small", {}, text)), el("span", {}, "›"));

  const toTicket = el("button", { type: "button", class: "card channel ticket-link" },
    el("i", {}, icon("chat")), el("h3", {}, "Send a ticket"),
    el("p", {}, "No Discord? Fill in the form with everything we need."), el("b", {}, "Write a ticket  →"));

  const field = (label, control) => el("label", {}, label, control);
  const email = el("input", { type: "email", required: "", placeholder: "you@example.com", autocomplete: "email" });
  const topic = el("select", { required: "" }, el("option", { value: "" }, "Choose a topic"),
    ...["Order", "Payment", "Product", "Refund", "Other"].map(name => el("option", {}, name)));
  const message = el("textarea", { required: "", rows: "5", placeholder: "What happened? Add any error message you saw." });
  const result = el("p", { class: "note", "aria-live": "polite" });
  const form = el("form", { class: "card ticket", id: "ticket" },
    el("h2", {}, "Send a ticket"),
    el("p", { class: "note" }, "Add your order number if it is about an order."),
    field("Email", email),
    field("Order number (optional)", el("input", { type: "text", maxlength: "40" })),
    field("Topic", topic),
    field("Message", message),
    el("button", { type: "submit", class: "btn primary big" }, "Send ticket"),
    result);
  form.addEventListener("submit", event => {
    event.preventDefault();
    result.textContent = "Tickets are not connected yet, so nothing was sent.";
  });
  toTicket.addEventListener("click", () => { form.scrollIntoView({ block: "center" }); email.focus({ preventScroll: true }); });

  return [el("div", { class: "wrap sub-page" },
    ...pageHead("Support", "How can we help?", "Join our server for support, or search the help articles."),
    el("div", { class: "search help-search" }, icon("search"), search),
    el("div", { class: "channels" },
      channel("discord", "discord", "Join our server for support", "Open a ticket in our Discord with your order number and we will help.", store.discordUrl, "Join the Discord"),
      toTicket),
    el("div", { class: "channels" },
      quick("key", "Find my order", "Open your client area", "#/keys"),
      quick("bolt", "Key not working?", "See when refunds apply", "#/refund"),
      quick("book", "Setup help", "Open the product guide", "#/guides")),
    el("div", { class: "columns" },
      el("div", {}, heading("Help articles"), filters, list),
      form))];
}

const cart = [];
const cartTotal = () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  $("cart-count").textContent = String(count);
  $("cart-count").hidden = count === 0;
}

function statusPage() {
  const grouped = STATES.map(state => ({ ...state, products: store.products.filter(product => product.status === state.name) }));
  const unset = store.products.filter(product => !STATES.some(state => state.name === product.status));
  const affected = store.products.filter(product => product.status !== "Undetected");
  const title = !affected.length ? "All products undetected"
    : affected.length + (affected.length === 1 ? " product needs attention" : " products need attention");
  const detail = !affected.length ? "Every Fragment product is marked undetected."
    : affected.map(product => product.name + ": " + (product.status ?? "status not set")).join(" · ");

  const row = (product, key) => el("a", { class: "card state-card " + key, href: "#/product/" + product.id },
    productArt(product, "thumb"),
    el("div", {}, el("b", {}, product.name), el("small", {}, product.category), statusDot(product)),
    el("div", {}, el("small", {}, "From"), el("b", {}, fromPrice(product))));
  const group = (name, key, note, products) => el("div", { class: "state-group " + key },
    el("header", {}, el("i"), el("h2", {}, name),
      el("small", {}, products.length + (products.length === 1 ? " product" : " products") + " · " + note)),
    products.length
      ? el("div", { class: "state-grid" }, ...products.map(product => row(product, key)))
      : el("p", { class: "state-empty" }, "Nothing here right now."));

  return [el("div", { class: "wrap sub-page status-page" },
    el("div", { class: "state-top" },
      el("div", { class: affected.length ? "card headline warn" : "card headline" },
        el("span", {}, affected.length ? "Heads up" : "All clear"),
        el("h1", {}, title),
        el("p", {}, detail),
        el("small", {}, "Statuses are set by the Fragment team.")),
      el("div", { class: "counts" }, ...grouped.map(state =>
        el("div", { class: "card " + state.key }, el("b", {}, String(state.products.length)), el("small", {}, state.name))))),
    ...grouped.map(state => group(state.name, state.key, state.note, state.products)),
    unset.length ? group("Not set", "unset", "No status yet", unset) : null)].filter(Boolean);
}

function addToCart(product, tier, quantity) {
  const existing = cart.find(item => item.id === product.id && item.tier === tier.label);
  if (existing) existing.quantity = Math.min(99, existing.quantity + quantity);
  else cart.push({ id: product.id, product: product.name, tier: tier.label, price: tier.price, quantity });
  updateCartCount();
}

function renderDrawer() {
  const drawer = $("cart-drawer");
  const close = el("button", { type: "button", class: "close-drawer", "aria-label": "Close cart" }, "✕");
  close.addEventListener("click", () => drawer.close());

  let body;
  if (!cart.length) {
    const shop = el("a", { class: "btn ghost", href: "#/products" }, "Shop products");
    shop.addEventListener("click", () => drawer.close());
    body = el("div", { class: "drawer-empty" }, icon("cart"), el("b", {}, "Your cart is empty"),
      el("p", {}, "Add a product and it shows up here."), shop);
  } else {
    body = el("div", { class: "drawer-items" }, ...cart.map((item, index) => {
      const change = (delta, label, text) => {
        const button = el("button", { type: "button", "aria-label": label }, text);
        button.addEventListener("click", () => {
          item.quantity = Math.max(1, Math.min(99, item.quantity + delta));
          refreshCart();
        });
        return button;
      };
      const remove = el("button", { type: "button", class: "remove" }, "Remove");
      remove.addEventListener("click", () => { cart.splice(index, 1); refreshCart(); });
      return el("div", { class: "drawer-item" },
        productIcon(store.products.find(product => product.id === item.id), 44),
        el("div", {}, el("b", {}, item.product), el("small", {}, item.tier),
          el("div", { class: "stepper" }, change(-1, "Decrease quantity", "−"), el("output", {}, String(item.quantity)), change(1, "Increase quantity", "+"))),
        el("div", {}, el("b", {}, money(item.price * item.quantity)), remove));
    }));
  }

  const note = el("p", { "aria-live": "polite" }, icon("mail"), el("span", {}, "Your key is tied to the email you use at checkout."));
  const checkout = el("button", { type: "button", class: "btn primary big" }, icon("lock"), "Check out");
  checkout.disabled = !cart.length;
  checkout.addEventListener("click", () => { note.lastChild.textContent = "Cart checkout is not connected yet."; });

  drawer.replaceChildren(
    el("header", {}, el("h2", {}, "Your cart"), close),
    body,
    el("footer", {}, el("div", {}, el("span", {}, "Total"), el("b", {}, money(cartTotal()))), checkout, note));
}

function openCart() {
  renderDrawer();
  if (!$("cart-drawer").open) $("cart-drawer").showModal();
}

function refreshCart() {
  updateCartCount();
  renderDrawer();
}

function productArt(product, className) {
  if (product.image) {
    const picture = el("div", { class: "card-art graphic " + (className ?? ""), role: "img", "aria-label": product.name });
    picture.style.backgroundImage = `url("assets/brand/${product.image}")`;
    return picture;
  }
  const box = el("div", { class: "card-art " + (className ?? "") },
    el("span", {}, product.category),
    el("div", { class: "art-title" }, el("b", {}, product.name), productIcon(product, 34)));
  if (store.heroImage) {
    box.style.backgroundImage = `linear-gradient(180deg, transparent 35%, rgba(8, 5, 14, .95)), url("assets/brand/${store.heroImage}")`;
    box.style.backgroundPosition = "center, " + product.artPosition;
  }
  return box;
}

function checklist(items) {
  return el("ul", { class: "checks" }, ...items.map(item => el("li", {}, item)));
}

function productCard(product) {
  return el("a", { class: "card product", href: "#/product/" + product.id },
    productArt(product),
    el("div", { class: "card-body" },
      statusDot(product),
      el("h3", {}, product.name),
      el("div", {}, el("strong", {}, fromPrice(product)), el("i", {}, "+"))));
}

function productPage(product) {
  let selected = product.tiers.find(tier => tier.popular) ?? product.tiers[0];
  let quantity = 1;
  const total = el("b", { class: "total" });
  const amount = el("output", {}, "1");
  const note = el("p", { class: "note", "aria-live": "polite" });
  const buy = el("button", { type: "button", class: "btn primary big" }, "Buy now  →");
  const add = el("button", { type: "button", class: "btn ghost big" }, icon("cart"), "Add to cart");
  const options = el("div", { class: "options", role: "radiogroup", "aria-label": "Choose a duration" });

  function update() {
    product.tiers.forEach((tier, index) => options.children[index].setAttribute("aria-checked", String(tier === selected)));
    const priced = hasPrice(selected);
    total.textContent = priced ? money(selected.price * quantity) : "—";
    amount.textContent = String(quantity);
    add.disabled = !priced;
    buy.disabled = !(priced && isHttps(selected.checkoutUrl));
    note.textContent = buy.disabled ? "Buy now opens once a checkout link is set for this duration." : "";
  }

  for (const tier of product.tiers) {
    const option = el("button", { type: "button", role: "radio" },
      el("i"), el("span", {}, tier.label),
      tier.popular ? el("em", {}, "Popular") : null,
      el("b", {}, hasPrice(tier) ? money(tier.price) : "—"));
    option.addEventListener("click", () => { selected = tier; update(); });
    options.append(option);
  }

  const step = (label, change, text) => {
    const button = el("button", { type: "button", "aria-label": label }, text);
    button.addEventListener("click", () => { quantity = Math.max(1, Math.min(99, quantity + change)); update(); });
    return button;
  };
  buy.addEventListener("click", () => {
    addToCart(product, selected, quantity);
    window.location.assign(selected.checkoutUrl);
  });
  add.addEventListener("click", () => {
    addToCart(product, selected, quantity);
    openCart();
  });
  update();

  const prices = product.tiers.filter(hasPrice).map(tier => tier.price);
  const spec = (label, value, className) => el("div", {}, el("small", {}, label), el("b", { class: className ?? "" }, value));
  const others = store.products.filter(other => other !== product);

  return [el("div", { class: "wrap sub-page" },
    el("div", { class: "crumbs" }, el("a", { href: "#/" }, "Home"), "›", el("a", { href: "#/products" }, product.category), "›", el("span", {}, product.name)),
    el("div", { class: "product-top" },
      el("div", {},
        productArt(product, "feature-art"),
        el("div", { class: "card info details" },
          el("h2", {}, "Details"),
          el("div", { class: "specs" },
            spec("Category", product.category),
            spec("Status", product.status ?? "Not set", product.status === "Undetected" ? "ok" : ""),
            spec("Price range", prices.length ? money(Math.min(...prices)) + " – " + money(Math.max(...prices)) : "—"),
            spec("Durations", product.tiers.length + " options")),
          el("h4", {}, "Requirements"),
          el("ul", { class: "requirements" }, ...product.requirements.map(text => el("li", {}, icon("check"), text))))),
      el("div", {},
        el("small", { class: "category" }, product.category),
        el("h1", { class: "page-title" }, product.name),
        statusDot(product),
        el("p", { class: "page-sub" }, product.summary),
        el("div", { class: "options-head" }, el("b", {}, "Choose a duration"), el("span", {}, product.tiers.length + " options")),
        options,
        el("div", { class: "card checkout" },
          el("div", { class: "checkout-top" },
            el("div", {}, el("small", {}, "Total"), total),
            el("div", { class: "stepper" }, step("Decrease quantity", -1, "−"), amount, step("Increase quantity", 1, "+"))),
          el("div", { class: "checkout-actions" }, buy, add),
          checklist(["Card and crypto at checkout", "Status shown live", "Support on Discord"]),
          note),
        el("div", { class: "perks" }, ...product.perks.map((text, index) =>
          el("span", {}, icon(["bolt", "shield", "star"][index % 3]), text))))),
    el("div", { class: "card info highlights" }, el("h2", {}, "What you get"), checklist(product.highlights)),
    el("h2", { class: "section-title" }, "Features"),
    el("p", { class: "section-sub" }, "Click a category to open or close it."),
    el("div", { class: "feature-groups" }, ...Object.entries(product.features).map(([name, items], index) =>
      el("details", index ? { class: "card" } : { class: "card", open: "" },
        el("summary", {}, el("b", {}, name), el("small", {}, items.length + " items")),
        checklist(items)))),
    others.length ? el("div", {},
      el("h2", { class: "section-title" }, "More products"),
      el("div", { class: "grid products" }, ...others.map(productCard))) : null)];
}

function signInPage() {
  const email = el("input", { type: "email", required: "", placeholder: "you@example.com", autocomplete: "email", id: "signin-email" });
  const order = el("input", { type: "text", maxlength: "40", placeholder: "Order number", "aria-label": "Order number" });
  const submit = el("button", { type: "submit", class: "btn primary big" });
  const result = el("p", { class: "note", "aria-live": "polite" });
  const switcher = el("div", { class: "switcher" });
  const form = el("form", {}, el("label", { for: "signin-email" }, "Email"), email, order, submit, result);

  function mode(finding) {
    order.hidden = !finding;
    order.required = finding;
    submit.textContent = finding ? "Find my order  →" : "Email me a sign-in link  →";
    result.textContent = "";
    [...switcher.children].forEach((button, index) => button.setAttribute("aria-pressed", String(Boolean(index) === finding)));
  }
  ["Sign in", "Find an order"].forEach((label, index) => {
    const button = el("button", { type: "button" }, label);
    button.addEventListener("click", () => mode(index === 1));
    switcher.append(button);
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    result.textContent = "Sign-in is not connected yet, so nothing was sent.";
  });
  mode(false);

  const sample = store.products.map(product => {
    const tier = product.tiers[0];
    return el("div", { class: "sample-order" }, productIcon(product, 34),
      el("div", {}, el("b", {}, product.name), el("small", {}, tier.label)),
      el("div", {}, el("b", {}, hasPrice(tier) ? money(tier.price) : "—"), el("small", { class: "ok" }, "Delivered")));
  });
  const visual = el("div", { class: "signin-art" },
    el("div", { class: "sample card" }, el("header", {}, el("b", {}, "Your orders"), el("small", {}, "Example")), ...sample),
    el("div", { class: "signin-pitch" },
      el("h2", {}, "Every key you buy, in one place."),
      checklist(["Copy your keys again any time", "Open the guide for your product", "Get help from one list of orders"])));
  if (store.heroImage) {
    visual.prepend(el("div", { class: "pair" }, el("img", { src: "assets/brand/" + store.heroImage, alt: "" })));
  }

  return [el("section", { class: "signin-page" },
    el("div", { class: "signin-side" },
      el("header", {},
        el("a", { class: "brand", href: "#/" }, el("img", { src: LOGO, alt: "", width: "32", height: "32" }), el("span", {}, "Fragment")),
        el("a", { class: "btn ghost", href: "#/" }, "‹  Back to store")),
      el("div", { class: "signin-body" },
        el("span", { class: "tag" }, icon("lock"), "Customer area"),
        el("h1", {}, "Welcome back"),
        el("p", {}, "Sign in with the email you ordered with to see your orders, copy your keys and get help."),
        switcher, form),
      el("footer", {}, el("span", {}, "New here? Pick a product to get started."),
        el("nav", {}, el("a", { href: "#/terms" }, "Terms"), el("a", { href: "#/privacy" }, "Privacy"), el("a", { href: "#/support" }, "Support")))),
    visual)];
}

function simplePage(title, ...body) {
  return [el("div", { class: "page" }, el("div", { class: "sheet" }, el("h1", {}, title), ...body))];
}

const text = value => () => [el("p", { class: "note" }, value)];
const PAGES = {
  claim: ["Claim", text("Claiming is not set up yet.")],
  affiliates: ["Affiliates", text("The affiliate program is not set up yet.")],
  about: ["About us", text("Fragment sells Fortnite Private and Temp Spoofer.")]
};

// Sections slide in as they reach the viewport. Content stays visible if the observer is unavailable.
const REVEAL = ".block, .sub-page > *, .grid.products > *, .steps li, .faq details, .contacts a, .channels > *, .highlights, .feature-groups > *, footer .cols > *";
const canAnimate = "IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealer = canAnimate ? new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add("in");
    revealer.unobserve(entry.target);
  }
}, { threshold: 0 }) : null;

function reveal() {
  if (!revealer) return;
  for (const node of document.querySelectorAll(REVEAL)) {
    if (node.classList.contains("reveal")) continue;
    const index = Array.prototype.indexOf.call(node.parentElement.children, node);
    node.style.transitionDelay = (node.matches(".block") ? 0 : Math.min(index, 6) * 70) + "ms";
    node.classList.add("reveal");
    revealer.observe(node);
  }
}

function render() {
  const [, page = "", id] = window.location.hash.split("/");
  const product = store.products.find(item => item.id === id);
  if (page === "login" && isHttps(store.loginUrl)) return window.location.assign(store.loginUrl);
  let content;
  if (page === "product" && product) content = productPage(product);
  else if (page === "guides") content = guidePage();
  else if (["terms", "privacy", "refund"].includes(page)) content = legalPage(window.LEGAL[page]);
  else if (page === "reviews") content = reviewsPage();
  else if (page === "status") content = statusPage();
  else if (page === "products") content = [catalogue()];
  else if (page === "support") content = supportPage();
  else if (page === "login" || page === "keys") content = signInPage();
  else if (Object.hasOwn(PAGES, page)) content = simplePage(PAGES[page][0], ...PAGES[page][1]());
  else content = [hero(), catalogue(), steps(), showcase(), reviews(), faq()];
  view.replaceChildren(...content);
  reveal();
  document.body.classList.toggle("home", Boolean(view.querySelector(".hero")));
  document.body.classList.toggle("focus", ["guides", "login", "keys"].includes(page));
  for (const link of $("tabs").children) {
    link.classList.toggle("active", link.getAttribute("href") === (Object.hasOwn(PAGES, page) || ["guides", "reviews", "support", "status", "products"].includes(page) ? "#/" + page : "#/"));
  }
  window.scrollTo({ top: 0, behavior: "instant" });
}

function runLoader() {
  const loader = $("loader");
  let percent = 0;
  const timer = setInterval(() => {
    percent = Math.min(100, percent + 10);
    $("load-bar").style.width = percent + "%";
    if (percent === 100) {
      clearInterval(timer);
      loader.classList.add("done");
      setTimeout(() => loader.remove(), 400);
    }
  }, 40);
}

$("pay-row").append(...paymentChips());
document.querySelectorAll("[data-icon]").forEach(node => node.prepend(icon(node.dataset.icon)));
$("categories").append(...store.products.map(product =>
  el("li", {}, el("a", { href: "#/product/" + product.id }, product.name))));
for (const [id, url] of [["foot-discord", store.discordUrl], ["nav-discord", store.discordUrl]]) {
  if (isHttps(url)) Object.assign($(id), { href: url, target: "_blank", rel: "noopener" });
}
document.querySelectorAll("[data-brand]").forEach(node => node.replaceWith(brandIcon(node.dataset.brand)));
window.addEventListener("hashchange", render);
window.addEventListener("hashchange", () => $("cart-drawer").close());
document.querySelector(".nav .cart").addEventListener("click", event => {
  event.preventDefault();
  openCart();
});
$("cart-drawer").addEventListener("click", event => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});
if (window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) {
  let frame = 0;
  window.addEventListener("pointermove", event => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const style = document.documentElement.style;
      style.setProperty("--mx", (event.clientX / window.innerWidth * 2 - 1).toFixed(3));
      style.setProperty("--my", (event.clientY / window.innerHeight * 2 - 1).toFixed(3));
    });
  }, { passive: true });
}
const markScroll = () => document.body.classList.toggle("scrolled", window.scrollY > 40);
window.addEventListener("scroll", markScroll, { passive: true });
markScroll();
render();
runLoader();
