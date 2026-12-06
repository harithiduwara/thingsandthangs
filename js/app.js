/* ==========================================================================
   Things & Thangs — storefront logic (no dependencies)
   You normally don't need to edit this file: see js/config.js and js/products.js
   ========================================================================== */
(function () {
  "use strict";

  const S = window.SITE;
  const P = window.PRODUCTS || [];
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => new Intl.NumberFormat(S.locale, { style: "currency", currency: S.currency, maximumFractionDigits: 0 }).format(n);
  const byId = (id) => P.find((p) => p.id === id);
  const SP = S.spotlight && S.spotlight.id && byId(S.spotlight.id) ? S.spotlight : null;

  /* ---------- Option & price helpers ---------- */
  const vLabel = (v) => (typeof v === "string" ? v : v.label);
  const findVal = (o, label) => (o.values || []).find((v) => vLabel(v) === label);
  // price of one unit with the chosen options (select values may add to the base price)
  function priceFor(p, opts) {
    return (p.options || []).reduce((t, o) => {
      if (o.type !== "select" || !opts) return t;
      const v = findVal(o, opts[o.name]);
      return t + (v && v.add ? v.add : 0);
    }, p.price);
  }
  const hasVariablePrice = (p) => (p.options || []).some((o) => o.type === "select" && o.values.some((v) => v.add));
  const needsChoosing = (p) => (p.options || []).some((o) => (o.type === "text" && o.required) || o.type === "pick");
  const page = document.body.dataset.page;

  /* ---------- Placeholder artwork (used until real photos are added) ---------- */
  const TONES = [["#E9DFD2", "#D6C3AC"], ["#EFE4D8", "#C9A98A"], ["#E4E0D6", "#BFB6A3"], ["#F0E2DA", "#D3AE9C"], ["#E6E1D8", "#B8A893"], ["#EDE3D3", "#CDB48F"]];
  const SHAPES = {
    lamp: '<path d="M150 70c30 0 52 40 52 95s-22 85-52 85-52-30-52-85 22-95 52-95z" fill="#fff8ec" opacity=".9"/><g fill="none" stroke="#c9a27c" stroke-width="2" opacity=".55">' + Array.from({ length: 9 }, (_, i) => `<path d="M100 ${95 + i * 17}q50 ${i % 2 ? 10 : -10} 100 0"/>`).join("") + '</g><ellipse cx="150" cy="262" rx="40" ry="6" fill="#00000014"/>',
    vases: '<path d="M88 160c-14 0-18 30-18 55s6 45 18 45 18-20 18-45-4-55-18-55z" fill="#fbf6ef"/><path d="M150 110c-20 0-26 50-26 85s8 65 26 65 26-30 26-65-6-85-26-85z" fill="#fffaf3"/><path d="M212 140c-16 0-20 38-20 65s6 55 20 55 20-28 20-55-4-65-20-65z" fill="#f6efe5"/><path d="M150 110V60M147 70q-18-10-22-24M152 80q16-8 24-22" stroke="#8b7a5f" stroke-width="2" fill="none"/>',
    keepsake: '<rect x="80" y="120" width="140" height="110" rx="55" fill="#fffaf3"/><text x="150" y="190" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="34" fill="#a8693d">Amara</text><rect x="70" y="230" width="160" height="14" rx="4" fill="#f3ebdf"/>',
    desk: '<path d="M70 230h160c0-60-30-100-80-100s-80 40-80 100z" fill="#fffaf3"/><path d="M115 140l-8-60M135 135l4-62M165 138l14-58" stroke="#8b7a5f" stroke-width="4" stroke-linecap="round"/><circle cx="150" cy="200" r="14" fill="#efe5d6"/>',
    petal: Array.from({ length: 8 }, (_, i) => `<ellipse cx="150" cy="150" rx="24" ry="62" fill="#fffaf3" opacity=".85" transform="rotate(${i * 22.5} 150 190) translate(0 0)"/>`).join("") + '<circle cx="150" cy="190" r="22" fill="#f6d9a8"/>',
    box: '<rect x="70" y="130" width="160" height="110" rx="6" fill="#fffaf3"/><rect x="62" y="112" width="176" height="30" rx="6" fill="#f7efe3"/><rect x="142" y="112" width="16" height="128" fill="#a8693d" opacity=".75"/><path d="M150 112c-30-40-60-20-40-2zM150 112c30-40 60-20 40-2z" fill="none" stroke="#a8693d" stroke-width="6" opacity=".75"/>'
  };
  function placeholder(seed, art, label) {
    let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const [a, b] = TONES[h % TONES.length];
    const shape = SHAPES[art] || '<circle cx="150" cy="170" r="70" fill="#fffaf3"/>';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 375"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="300" height="375" fill="url(#g)"/><g transform="translate(0 25)">${shape}</g>${label ? `<text x="150" y="350" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="10" letter-spacing="2" fill="#6f6252" opacity=".7">${esc(label).toUpperCase()}</text>` : ""}</svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  // images can be "path.jpg" or { src: "path.jpg", label: "Actual product photo" }
  const imgSrc = (x) => (typeof x === "string" ? x : x.src);
  const imgLabel = (x) => (typeof x === "string" ? "" : x.label || "");
  const realImages = (p) => (p.images || []).map(imgSrc);
  const imagesOf = (p) => (p.images && p.images.length ? realImages(p) : [placeholder(p.id, p.art, "Photo coming soon"), placeholder(p.id + "x", p.art)]);
  window.TT_PLACEHOLDER = placeholder;
  // Products without real photos stay in products.js but are hidden from the shop until photos are added
  const LIVE = P.filter((p) => realImages(p).length);
  // small gallery thumbnails live in images/thumbs/ (falls back to the full photo if missing)
  const thumbOf = (src) => (/^images\//.test(src) ? src.replace(/^images\//, "images/thumbs/") : src);
  const OCC_TONES = { Christmas: "#9C4A3C", Birthday: "#C9A98A", Wedding: "#BFB09C", Anniversary: "#C49B8A", Housewarming: "#A9A58F", Corporate: "#8F8474" };
  const OCC_LINES = { Christmas: "Festive gifts & decor", Birthday: "Make it unforgettable", Wedding: "For the happy couple", Anniversary: "Years worth keeping", Housewarming: "Pieces for new homes", Corporate: "Gifts with your brand" };

  /* ---------- Cart state (saved in the browser) ---------- */
  const KEY = "tt-cart-v1";
  const state = Object.assign({ items: [], giftWrap: false, giftNote: "", customer: { name: "", phone: "", address: "" } }, safeParse(localStorage.getItem(KEY)));
  state.items = state.items.filter((i) => byId(i.id));
  function safeParse(s) { try { return JSON.parse(s) || {}; } catch { return {}; } }
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));
  const lineKey = (id, opts) => id + "|" + JSON.stringify(opts || {});
  const subtotal = () => state.items.reduce((t, i) => t + priceFor(byId(i.id), i.options) * i.qty, 0);
  const count = () => state.items.reduce((t, i) => t + i.qty, 0);
  const giftCost = () => (state.giftWrap ? S.giftWrapPrice : 0);
  const delivery = () => (state.items.length === 0 ? 0 : S.freeDeliveryOver && subtotal() >= S.freeDeliveryOver ? 0 : S.deliveryFee);
  const total = () => subtotal() + giftCost() + delivery();

  function addToCart(id, opts, qty = 1) {
    const k = lineKey(id, opts);
    const existing = state.items.find((i) => lineKey(i.id, i.options) === k);
    if (existing) existing.qty += qty; else state.items.push({ id, options: opts || {}, qty });
    save(); renderCart(); bumpCount();
    toast("Added to your bag", "View bag", openCart);
  }

  /* ---------- Shared layout: header, footer, drawer ---------- */
  const ICON = {
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    hand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9L12 3z"/></svg>',
    gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8S10 3 7.5 4.5 9 8 12 8zm0 0s2-5 4.5-3.5S15 8 12 8z"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 20l4-1 11-11-3-3L5 16l-1 4zM14 6l3 3"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.3 13.9c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .3-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.2-1.6-1.2-3s.8-2.2 1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>'
  };
  window.TT_ICON = ICON;

  const nameParts = S.name.split("&");
  const logoHTML = nameParts.length === 2 ? `${esc(nameParts[0].trim())} <span>&amp;</span> ${esc(nameParts[1].trim())}` : esc(S.name);

  function renderLayout() {
    const hasCorporate = LIVE.some((p) => (p.occasions || []).includes("Corporate"));
    const nav = [["shop.html", "Shop"], hasCorporate ? ["shop.html?occasion=Corporate", "Corporate"] : ["index.html#custom", "Custom orders"], ["about.html", "Our story"], ["index.html#faq", "FAQ"]];
    if (SP) nav.unshift([`product.html?id=${SP.id}`, SP.navLabel || byId(SP.id).name]);
    const current = (location.pathname.split("/").pop() || "index.html") + location.search;
    const freeMsg = S.freeDeliveryOver ? `Complimentary delivery on orders over ${money(S.freeDeliveryOver)}` : S.deliveryArea;
    const announce = SP && SP.announcement
      ? `<a href="product.html?id=${SP.id}" style="color:inherit"><span class="announce__full">${esc(SP.announcement)}</span><span class="announce__short">${esc(SP.announcementShort || SP.announcement)}</span></a><span class="long"> · ${esc(freeMsg)}</span>`
      : `${esc(freeMsg)}<span class="long"> · Handmade to order in ${esc(S.leadTime)}</span>`;
    document.body.insertAdjacentHTML("afterbegin", `
      <a class="skip-link" href="#main">Skip to content</a>
      <div class="announce">${announce}</div>
      <header class="header" id="header">
        <div class="wrap header__inner">
          <button class="icon-btn menu-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="nav">${ICON.menu}</button>
          <nav class="nav" id="nav" aria-label="Main">${nav.map(([h, l]) => `<a href="${h}"${h === current ? ' aria-current="page"' : ""}>${l}</a>`).join("")}</nav>
          <a class="logo" href="index.html" aria-label="${esc(S.name)} home">${logoHTML}</a>
          <div class="header__actions">
            <button class="icon-btn" id="cart-btn" aria-label="Open shopping bag" aria-haspopup="dialog">${ICON.bag}<span class="cart-count" id="cart-count" aria-hidden="true">0</span></button>
          </div>
        </div>
      </header>`);

    document.body.insertAdjacentHTML("beforeend", `
      <footer class="footer">
        <div class="wrap">
          <div class="footer__grid">
            <div class="footer__brand">
              <a class="logo" href="index.html">${logoHTML}</a>
              <p class="muted" style="max-width:320px;margin-top:1rem">${esc(S.tagline)}. Designed, 3D printed and hand-finished in small batches.</p>
            </div>
            <div><h4>Shop</h4><ul>
              <li><a href="shop.html">All gifts</a></li>
              ${SP ? `<li><a href="product.html?id=${SP.id}">${esc(byId(SP.id).name)}</a></li>` : ""}
              ${[...new Set(LIVE.map((p) => p.category))].map((c) => `<li><a href="shop.html?category=${encodeURIComponent(c)}">${esc(c)}</a></li>`).join("")}
              ${hasCorporate ? `<li><a href="shop.html?occasion=Corporate">Corporate gifting</a></li>` : ""}
            </ul></div>
            <div><h4>Help</h4><ul>
              <li><a href="index.html#faq">FAQ &amp; delivery</a></li>
              <li><a href="about.html">Our story</a></li>
              <li><a href="${customLink()}" target="_blank" rel="noopener">Custom orders</a></li>
            </ul></div>
            <div><h4>Contact</h4><ul>
              ${S.whatsapp ? `<li><a href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></li>` : ""}
              ${S.email ? `<li><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></li>` : ""}
              ${S.instagram ? `<li><a href="${esc(S.instagram)}" target="_blank" rel="noopener">Instagram ${esc(igHandle())}</a></li>` : ""}
            </ul></div>
          </div>
          <div class="footer__base"><span>© ${new Date().getFullYear()} ${esc(S.name)}</span><span>${esc(S.deliveryArea)}</span></div>
        </div>
      </footer>
      <div class="overlay" id="overlay"></div>
      <div class="nav-backdrop" id="nav-backdrop"></div>
      <aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" aria-hidden="true">
        <div class="drawer__head"><h2 id="drawer-title">Your bag</h2><button class="icon-btn" id="drawer-close" aria-label="Close bag">${ICON.close}</button></div>
        <div class="drawer__body" id="drawer-body"></div>
        <div class="drawer__foot" id="drawer-foot"></div>
      </aside>
      <div class="toast" id="toast" role="status" aria-live="polite"></div>
      ${S.whatsapp ? `<a class="wa-float" id="wa-float" href="https://wa.me/${S.whatsapp}?text=${encodeURIComponent(`Hi ${S.name}! I have a question.`)}" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp">${ICON.chat}<span>Chat with us</span></a>` : ""}`);

    // header interactions
    const header = $("#header");
    const onScroll = () => header.classList.toggle("is-scrolled", scrollY > 8);
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
    const toggle = $(".menu-toggle"), navEl = $("#nav");
    const setMenu = (open) => {
      navEl.classList.toggle("is-open", open); document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", open); toggle.innerHTML = open ? ICON.close : ICON.menu;
    };
    toggle.addEventListener("click", () => setMenu(!navEl.classList.contains("is-open")));
    $$("#nav a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
    $("#nav-backdrop").addEventListener("click", () => setMenu(false));
    addEventListener("resize", () => { if (innerWidth > 860) setMenu(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && navEl.classList.contains("is-open")) { setMenu(false); toggle.focus(); } });
    $("#cart-btn").addEventListener("click", openCart);
    $("#drawer-close").addEventListener("click", closeCart);
    $("#overlay").addEventListener("click", closeCart);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && $("#drawer").classList.contains("is-open")) closeCart();
      if (e.key === "Tab" && $("#drawer").classList.contains("is-open")) trapFocus(e);
    });
  }

  const igHandle = () => { const m = (S.instagram || "").match(/instagram\.com\/([^/?#]+)/i); return m ? "@" + m[1] : ""; };

  function customLink() {
    const msg = `Hi ${S.name}! I'd love to create a custom piece. Here's my idea:`;
    return S.whatsapp ? `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}` : `mailto:${S.email}?subject=${encodeURIComponent("Custom piece enquiry")}&body=${encodeURIComponent(msg)}`;
  }
  window.TT_customLink = customLink;

  /* ---------- Drawer ---------- */
  let lastFocus = null, checkoutStep = "bag";
  function openCart() {
    lastFocus = document.activeElement;
    clearTimeout(toastTimer); $("#toast").classList.remove("is-visible");
    checkoutStep = "bag"; renderCart();
    $("#drawer").classList.add("is-open"); $("#drawer").setAttribute("aria-hidden", "false");
    $("#overlay").classList.add("is-open");
    document.body.style.overflow = "hidden"; document.body.classList.add("cart-open");
    setTimeout(() => $("#drawer-close").focus(), 50);
  }
  function closeCart() {
    $("#drawer").classList.remove("is-open"); $("#drawer").setAttribute("aria-hidden", "true");
    $("#overlay").classList.remove("is-open");
    document.body.style.overflow = ""; document.body.classList.remove("cart-open");
    if (lastFocus) lastFocus.focus();
  }
  function trapFocus(e) {
    const f = $$('#drawer button, #drawer a, #drawer input, #drawer textarea').filter((el) => el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  function bumpCount() {
    const el = $("#cart-count"); el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump");
  }
  const optsText = (o) => Object.entries(o || {}).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join(" · ");

  function renderCart() {
    const c = count();
    const badge = $("#cart-count");
    badge.textContent = c; badge.classList.toggle("has-items", c > 0);
    $("#cart-btn").setAttribute("aria-label", `Open shopping bag, ${c} item${c === 1 ? "" : "s"}`);
    const body = $("#drawer-body"), foot = $("#drawer-foot");

    if (!state.items.length) {
      body.innerHTML = `<div class="cart-empty"><h3>Your bag is empty</h3><p>Discover pieces made to be treasured.</p><a class="btn" href="shop.html">Shop gifts</a></div>`;
      foot.innerHTML = ""; foot.hidden = true; return;
    }
    foot.hidden = false;

    if (checkoutStep === "details") return renderDetails(body, foot);

    // Free-delivery progress (goal-gradient)
    let progress = "";
    if (S.freeDeliveryOver) {
      const left = S.freeDeliveryOver - subtotal();
      const pct = Math.min(100, (subtotal() / S.freeDeliveryOver) * 100);
      progress = `<div class="progress">${left > 0 ? `You're <strong>${money(left)}</strong> away from complimentary delivery` : `<strong>You've unlocked complimentary delivery</strong> ✦`}<div class="progress__bar"><span style="width:${pct}%"></span></div></div>`;
    }

    body.innerHTML = progress + state.items.map((i, idx) => {
      const p = byId(i.id);
      return `<div class="line">
        <a class="line__img" href="product.html?id=${p.id}"><img src="${imagesOf(p)[0]}" alt="${esc(p.name)}"></a>
        <div>
          <a class="line__name" href="product.html?id=${p.id}">${esc(p.name)}</a>
          <div class="line__opts">${esc(optsText(i.options)) || "&nbsp;"}</div>
          <div class="qty" role="group" aria-label="Quantity for ${esc(p.name)}">
            <button data-dec="${idx}" aria-label="Decrease quantity">−</button><span>${i.qty}</span><button data-inc="${idx}" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <div class="line__right"><span class="price">${money(priceFor(p, i.options) * i.qty)}</span><button class="line__remove" data-rm="${idx}">Remove</button></div>
      </div>`;
    }).join("") + `
      <div class="gift">
        <label class="check"><input type="checkbox" id="gift-wrap" ${state.giftWrap ? "checked" : ""}><span><strong>Add luxury gift wrap</strong> (+${money(S.giftWrapPrice)})<br><span class="muted">Linen-textured box, ribbon and a handwritten card.</span></span></label>
        <textarea class="textarea" id="gift-note" placeholder="Gift message (optional) — we'll handwrite it on the card" maxlength="240" ${state.giftWrap ? "" : "hidden"}>${esc(state.giftNote)}</textarea>
      </div>`;

    foot.innerHTML = totalsHTML() + `<button class="btn btn--block" id="to-details">Continue to order</button>
      <p class="fineprint">No payment now — we confirm your order and delivery date first.</p>`;

    $$("[data-inc]", body).forEach((b) => b.addEventListener("click", () => { state.items[b.dataset.inc].qty++; save(); renderCart(); }));
    $$("[data-dec]", body).forEach((b) => b.addEventListener("click", () => { const it = state.items[b.dataset.dec]; it.qty > 1 ? it.qty-- : state.items.splice(b.dataset.dec, 1); save(); renderCart(); }));
    $$("[data-rm]", body).forEach((b) => b.addEventListener("click", () => {
      const removed = state.items.splice(b.dataset.rm, 1)[0]; save(); renderCart();
      toast(`Removed ${esc(byId(removed.id).name)}`, "Undo", () => { state.items.splice(b.dataset.rm, 0, removed); save(); renderCart(); });
    }));
    $("#gift-wrap").addEventListener("change", (e) => { state.giftWrap = e.target.checked; save(); renderCart(); });
    $("#gift-note").addEventListener("input", (e) => { state.giftNote = e.target.value; save(); });
    $("#to-details").addEventListener("click", () => { checkoutStep = "details"; renderCart(); $("#cust-name").focus(); });
  }

  function totalsHTML() {
    return `<div class="totals">
      <div><span>Subtotal</span><span>${money(subtotal())}</span></div>
      ${state.giftWrap ? `<div><span>Gift wrap</span><span>${money(giftCost())}</span></div>` : ""}
      <div><span>Delivery</span><span>${delivery() === 0 ? "Complimentary" : money(delivery())}</span></div>
      <div class="total"><span>Total</span><span>${money(total())}</span></div>
    </div>`;
  }

  function renderDetails(body, foot) {
    const c = state.customer;
    body.innerHTML = `<button class="back-link" id="back-bag">← Back to bag</button>
      <form class="details-form" id="details-form" novalidate>
        <p class="muted" style="margin:0">Where should we send it? We'll message you to confirm everything.</p>
        <div><label for="cust-name">Your name</label><input class="input" id="cust-name" autocomplete="name" required value="${esc(c.name)}"></div>
        <div><label for="cust-phone">Phone</label><input class="input" id="cust-phone" type="tel" autocomplete="tel" inputmode="tel" required value="${esc(c.phone)}"></div>
        <div><label for="cust-address">Delivery address <span class="muted" style="text-transform:none;letter-spacing:0;font-weight:400">(optional)</span></label><textarea class="textarea input" id="cust-address" autocomplete="street-address" rows="3">${esc(c.address)}</textarea></div>
      </form>`;
    foot.innerHTML = totalsHTML() + `<div class="checkout-actions">
        ${S.whatsapp ? `<a class="btn btn--whatsapp btn--block" id="send-wa" href="#" target="_blank" rel="noopener">${ICON.chat} Send order on WhatsApp</a>` : ""}
        ${S.email ? `<a class="btn btn--ghost btn--block" id="send-mail" href="#">${ICON.mail} Send order by email</a>` : ""}
      </div><p class="fineprint">No payment now — we'll confirm availability, delivery date and payment details.</p>`;

    $("#back-bag").addEventListener("click", () => { checkoutStep = "bag"; renderCart(); });
    ["name", "phone", "address"].forEach((f) => $("#cust-" + f).addEventListener("input", (e) => { state.customer[f] = e.target.value; e.target.classList.remove("is-invalid"); save(); }));

    const go = (e, channel) => {
      const missing = ["name", "phone"].filter((f) => !state.customer[f].trim());
      if (missing.length) {
        e.preventDefault();
        missing.forEach((f) => $("#cust-" + f).classList.add("is-invalid"));
        $("#cust-" + missing[0]).focus();
        toast("Please add your name and phone so we can confirm your order");
        return;
      }
      const msg = orderMessage();
      e.currentTarget.href = channel === "wa"
        ? `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`
        : `mailto:${S.email}?subject=${encodeURIComponent(`New order — ${state.customer.name}`)}&body=${encodeURIComponent(msg)}`;
      setTimeout(() => toast("Thank you! Your order is ready to send — we'll reply shortly ✦"), 300);
    };
    $("#send-wa") && $("#send-wa").addEventListener("click", (e) => go(e, "wa"));
    $("#send-mail") && $("#send-mail").addEventListener("click", (e) => go(e, "mail"));
  }

  function orderMessage() {
    const lines = state.items.map((i, n) => {
      const p = byId(i.id), o = optsText(i.options);
      return `${n + 1}. ${p.name} × ${i.qty} — ${money(priceFor(p, i.options) * i.qty)}${o ? `\n   ${o.split(" · ").join("\n   ")}` : ""}`;
    });
    const c = state.customer;
    return [
      `Hello ${S.name}! I'd like to place an order:`, "",
      ...lines, "",
      `Subtotal: ${money(subtotal())}`,
      state.giftWrap ? `Gift wrap: ${money(giftCost())}` : null,
      `Delivery: ${delivery() === 0 ? "Complimentary" : money(delivery())}`,
      `Total: ${money(total())}`,
      state.giftWrap && state.giftNote.trim() ? `\nGift message: "${state.giftNote.trim()}"` : null,
      "", `Name: ${c.name}`, `Phone: ${c.phone}`, c.address.trim() ? `Address: ${c.address.trim()}` : null
    ].filter((l) => l !== null).join("\n");
  }
  window.TT_orderMessage = orderMessage;

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(html, actionLabel, action) {
    const t = $("#toast");
    t.innerHTML = `<span>${html}</span>${actionLabel ? `<button type="button">${actionLabel}</button>` : ""}`;
    if (actionLabel) $("button", t).addEventListener("click", () => { t.classList.remove("is-visible"); action(); });
    t.classList.add("is-visible");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("is-visible"), 4000);
  }

  /* ---------- Product card ---------- */
  function priceHTML(p) {
    if (p.compareAt && p.compareAt > p.price) {
      const pct = Math.round((1 - p.price / p.compareAt) * 100);
      return `<span class="price">${money(p.price)}<s aria-label="was ${money(p.compareAt)}">${money(p.compareAt)}</s><span class="save">Save ${pct}%</span></span>`;
    }
    return `<span class="price">${hasVariablePrice(p) ? '<span class="from">From</span> ' : ""}${money(p.price)}</span>`;
  }
  const scarcityHTML = (p) => (typeof p.stock === "number" && p.stock > 0 && p.stock <= 5 ? `<div class="scarcity">Only ${p.stock} left this month</div>` : "");
  const badgeHTML = (p) => (p.badge ? `<span class="badge${/limited/i.test(p.badge) ? " badge--limited" : /christmas|festive/i.test(p.badge) ? " badge--festive" : ""}">${esc(p.badge)}</span>` : "");

  function cardHTML(p) {
    const imgs = imagesOf(p);
    const needsChoice = needsChoosing(p);
    const quickLabel = (p.options || []).some((o) => o.type === "pick") ? "Build your set" : "Personalise";
    return `<article class="card reveal">
      <div class="card__media">
        ${badgeHTML(p)}
        <img src="${imgs[0]}" alt="${esc(p.name)}" loading="lazy" width="300" height="375">
        ${imgs[1] ? `<img src="${imgs[1]}" alt="" loading="lazy" width="300" height="375" aria-hidden="true">` : ""}
        <button class="card__quick" data-quick="${p.id}" data-needs="${needsChoice}">${needsChoice ? quickLabel : "Quick add"}</button>
      </div>
      <div class="card__body">
        <div class="card__cat">${esc(p.category)}</div>
        <h3 class="card__title"><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
        <p class="card__short">${esc(p.short)}</p>
        ${priceHTML(p)}${scarcityHTML(p)}
      </div>
    </article>`;
  }
  function bindQuick(root) {
    $$("[data-quick]", root).forEach((b) => b.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      const p = byId(b.dataset.quick);
      if (b.dataset.needs === "true") { location.href = `product.html?id=${p.id}`; return; }
      const opts = {};
      (p.options || []).forEach((o) => { if (o.type === "select") opts[o.name] = vLabel(o.values[0]); });
      addToCart(p.id, opts);
    }));
  }
  function renderGrid(el, list) {
    el.innerHTML = list.map(cardHTML).join("");
    bindQuick(el); observeReveal(el);
  }

  /* ---------- Reveal on scroll ---------- */
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" }) : null;
  function observeReveal(root = document) { $$(".reveal:not(.is-in)", root).forEach((el) => (io ? io.observe(el) : el.classList.add("is-in"))); }

  /* ---------- Pages ---------- */
  function initHome() {
    const featured = LIVE.filter((p) => p.featured).slice(0, 4);
    const family = SP ? ((byId(SP.id).options || []).find((o) => o.type === "pick") || { values: [] }).values.filter((v) => v.photo) : [];
    if (LIVE.length < 3 && family.length) {
      // small catalogue: introduce the characters instead of a near-empty product grid
      const sp = byId(SP.id);
      $("#featured-eyebrow").textContent = "Meet the family";
      $("#featured-title").textContent = `${sp.options.find((o) => o.type === "pick").values.length} festive friends to choose from`;
      $("#featured-text").textContent = "Every miniature is printed with a cosy knitted texture and finished by hand. Pick your favourites, then build your set.";
      $("#featured").className = "family";
      $("#featured").innerHTML = family.map((v) => `<a class="family__card reveal" href="product.html?id=${sp.id}"><span class="family__img"><img src="${esc(v.photo)}" alt="${esc(v.label)} miniature" loading="lazy" width="240" height="300"></span><strong>${esc(v.label)}</strong></a>`).join("");
      $("#featured-cta").innerHTML = `<a class="btn" href="product.html?id=${sp.id}">Build your set · from ${money(sp.price)}</a>`;
    } else renderGrid($("#featured"), featured.length ? featured : LIVE.slice(0, 4));

    // shop by occasion: only occasions that have products
    const occs = [...new Set(LIVE.flatMap((p) => p.occasions || []))];
    if (occs.length >= 2) $("#occasions").innerHTML = occs.map((o) => `<a class="occasion reveal" href="shop.html?occasion=${encodeURIComponent(o)}" style="--bg:${OCC_TONES[o] || "#B8A893"}"><strong>${esc(o)}</strong><span>${esc(OCC_LINES[o] || "Gift ideas")}</span></a>`).join("");
    else $("#occasions-section").remove();

    const hero = (SP && byId(SP.id)) || LIVE.find((p) => p.featured) || LIVE[0] || P[0];
    if (hero) {
      $("#hero-img").src = hero.heroImage || realImages(hero)[0] || placeholder("hero", "lamp");
      $("#hero-img").alt = hero.name;
      $("#hero-tag").innerHTML = `<strong>${esc(hero.name)}</strong>${hasVariablePrice(hero) ? "From " : ""}${money(hero.price)} · <a href="product.html?id=${hero.id}">View</a>`;
    }

    // Seasonal spotlight banner
    if (SP) {
      const sp = byId(SP.id);
      const full = sp.spotlightImage || imagesOf(sp)[0];
      $("#spotlight").innerHTML = `<div class="wrap spotlight">
        <a class="spotlight__media" href="product.html?id=${sp.id}"><img src="${full}" alt="${esc(sp.name)}" loading="lazy" width="600" height="600"></a>
        <div class="spotlight__body">
          <span class="eyebrow">${esc(SP.eyebrow || "Seasonal")}</span>
          <h2>${SP.title || esc(sp.name)}</h2>
          <p>${esc(SP.text || sp.short)}</p>
          ${SP.points ? `<ul class="checklist">${SP.points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
          <div class="spotlight__price">${priceHTML(sp)}</div>
          <a class="btn btn--accent" href="product.html?id=${sp.id}">Build your set</a>
        </div></div>`;
    } else $("#spotlight").remove();
    $("#custom-img").src = "images/xmas/lineup-close-hd.jpg"; $("#custom-img").alt = "Hand-finished knitted-texture miniatures";

    const R = S.reviews || { items: [] };
    if (R.placeholder || !(R.items && R.items.length)) {
      // no real reviews yet: show real photos and point to Instagram instead of sample text
      if (!S.instagram) { $("#reviews-section").remove(); }
      else {
        $("#reviews-eyebrow").textContent = "Follow along";
        $("#reviews-title").textContent = "Fresh from the studio";
        $("#reviews-note").innerHTML = `<p>New pieces, behind the scenes and happy unboxings. Follow us on Instagram.</p>`;
        const shots = ["images/xmas/lineup-tree.jpg", "images/christmas-village-real-tray.jpg", "images/xmas/penguin-front.jpg", "images/xmas/santa-front.jpg"];
        $("#reviews").className = "insta";
        $("#reviews").innerHTML = shots.map((src) => `<a class="insta__tile reveal" href="${esc(S.instagram)}" target="_blank" rel="noopener" aria-label="Open our Instagram"><img src="${src}" alt="" loading="lazy" width="300" height="300"></a>`).join("");
        $("#reviews").insertAdjacentHTML("afterend", `<p class="center" style="margin-top:2.5rem"><a class="btn btn--ghost" href="${esc(S.instagram)}" target="_blank" rel="noopener">Follow ${esc(igHandle())}</a></p>`);
      }
    } else if (R.items && R.items.length) {
      $("#reviews").innerHTML = R.items.map((r) => `<figure class="review reveal"><span class="stars" aria-label="${r.rating} out of 5 stars">${"★".repeat(r.rating)}</span><blockquote>“${esc(r.text)}”</blockquote><figcaption><strong>${esc(r.name)}</strong>${r.product ? ` · ${esc(r.product)}` : ""}</figcaption></figure>`).join("");
      if (S.instagram) $("#reviews").insertAdjacentHTML("afterend", `<p class="center" style="margin-top:2.5rem"><a class="link-arrow" href="${esc(S.instagram)}" target="_blank" rel="noopener">See more on Instagram ${esc(igHandle())} →</a></p>`);
    }

    $("#faq-list").innerHTML = S.faq.map((f, i) => `<details${i === 0 ? " open" : ""}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");
    $$("[data-custom]").forEach((a) => { a.href = customLink(); a.target = "_blank"; a.rel = "noopener"; });
    $$("[data-leadtime]").forEach((el) => (el.textContent = S.leadTime));

    // FAQ structured data for SEO
    addJSONLD({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: S.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) });
  }

  function initShop() {
    const params = new URLSearchParams(location.search);
    const cats = ["All", ...new Set(LIVE.map((p) => p.category))];
    const occs = [...new Set(LIVE.flatMap((p) => p.occasions || []))];
    let cat = params.get("category") || "All", occ = params.get("occasion") || "", sort = "featured";

    if (LIVE.length <= 3) $(".toolbar").classList.add("is-simple"); // filters only help once there is a real range
    const catEl = $("#cat-chips"), occEl = $("#occ-select"), sortEl = $("#sort-select");
    catEl.innerHTML = cats.map((c) => `<button class="chip" data-cat="${esc(c)}" aria-pressed="${c === cat}">${esc(c)}</button>`).join("");
    occEl.innerHTML = `<option value="">Any occasion</option>` + occs.map((o) => `<option${o === occ ? " selected" : ""}>${esc(o)}</option>`).join("");

    function apply() {
      let list = LIVE.filter((p) => (cat === "All" || p.category === cat) && (!occ || (p.occasions || []).includes(occ)));
      if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
      if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
      if (sort === "featured") list = [...list].sort((a, b) => (b.featured ? 1 : 0) + (b.badge ? 1 : 0) - ((a.featured ? 1 : 0) + (a.badge ? 1 : 0)));
      $("#result-count").textContent = `${list.length} piece${list.length === 1 ? "" : "s"}`;
      $("#shop-title").textContent = occ ? `${occ} gifts` : cat === "All" ? "All gifts" : cat;
      if (list.length) renderGrid($("#shop-grid"), list);
      else $("#shop-grid").innerHTML = `<div class="empty" style="grid-column:1/-1"><p>Nothing here yet — but we can make it.</p><a class="btn btn--ghost" href="${customLink()}" target="_blank" rel="noopener">Request a custom piece</a></div>`;
      const u = new URL(location); cat === "All" ? u.searchParams.delete("category") : u.searchParams.set("category", cat); occ ? u.searchParams.set("occasion", occ) : u.searchParams.delete("occasion");
      history.replaceState(null, "", u);
    }
    catEl.addEventListener("click", (e) => { const b = e.target.closest("[data-cat]"); if (!b) return; cat = b.dataset.cat; $$(".chip", catEl).forEach((c) => c.setAttribute("aria-pressed", c === b)); apply(); });
    occEl.addEventListener("change", () => { occ = occEl.value; apply(); });
    sortEl.addEventListener("change", () => { sort = sortEl.value; apply(); });
    apply();
  }

  function initProduct() {
    const p = byId(new URLSearchParams(location.search).get("id")) || P[0];
    if (!p) return;
    document.title = `${p.name} — ${S.name}`;
    $('meta[name="description"]').setAttribute("content", p.short);
    const imgs = imagesOf(p);
    $("#crumb-cat").textContent = p.category; $("#crumb-cat").href = `shop.html?category=${encodeURIComponent(p.category)}`;
    $("#crumb-name").textContent = p.name;

    const labels = (p.images || []).map(imgLabel);
    // swipeable gallery: one scroll-snap track of slides, thumbnails and a counter kept in sync
    $("#gallery").innerHTML = `<div class="gallery__main">${badgeHTML(p)}
        <div class="gallery__track" id="g-track" tabindex="0" aria-label="Product photos, swipe or use arrow keys">${imgs.map((src, i) => `<figure class="gallery__slide"><img src="${src}" alt="${i === 0 ? esc(p.name) : `${esc(p.name)}, photo ${i + 1}`}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} width="600" height="750">${labels[i] ? `<span class="photo-label">${esc(labels[i])}</span>` : ""}</figure>`).join("")}</div>
        ${imgs.length > 1 ? `<span class="gallery__count" id="g-count" aria-hidden="true">1 / ${imgs.length}</span>
        <button class="gallery__nav gallery__nav--prev" type="button" data-step="-1" aria-label="Previous photo">‹</button><button class="gallery__nav gallery__nav--next" type="button" data-step="1" aria-label="Next photo">›</button>` : ""}
      </div>` +
      (imgs.length > 1 ? `<div class="gallery__thumbs" id="g-thumbs">${imgs.map((src, i) => `<button type="button" aria-label="Show photo ${i + 1}${labels[i] ? ` (${esc(labels[i])})` : ""}" aria-current="${i === 0}" data-i="${i}"><img src="${thumbOf(src)}" onerror="this.onerror=null;this.src='${src}'" alt="" loading="lazy" width="80" height="100"></button>`).join("")}</div>` : "");
    const track = $("#g-track");
    // wide photos (e.g. trays, line-ups) are shown whole instead of cropped
    $$("img", track).forEach((im) => { const f = () => im.classList.toggle("is-wide", im.naturalWidth > im.naturalHeight * 1.05); im.complete ? f() : im.addEventListener("load", f); });
    let cur = 0;
    const go = (i) => { i = Math.max(0, Math.min(imgs.length - 1, i)); track.scrollTo({ left: i * track.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
    const setCur = (i) => {
      if (i === cur) return; cur = i;
      if ($("#g-count")) $("#g-count").textContent = `${i + 1} / ${imgs.length}`;
      $$("#g-thumbs button").forEach((x, k) => { x.setAttribute("aria-current", k === i); if (k === i) x.scrollIntoView({ block: "nearest", inline: "nearest" }); });
    };
    track.addEventListener("scroll", () => setCur(Math.round(track.scrollLeft / Math.max(1, track.clientWidth))), { passive: true });
    track.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); } });
    $$(".gallery__nav").forEach((b) => b.addEventListener("click", () => go(cur + +b.dataset.step)));
    $$("#g-thumbs button").forEach((b) => b.addEventListener("click", () => go(+b.dataset.i)));

    const optsHTML = (p.options || []).map((o, i) => {
      if (o.type === "select") return `<fieldset class="field"><legend>${esc(o.name)}<span id="opt-val-${i}">${esc(vLabel(o.values[0]))}</span></legend><div class="swatches">${o.values.map((v, j) => `<input type="radio" name="opt-${i}" id="opt-${i}-${j}" value="${esc(vLabel(v))}" ${j === 0 ? "checked" : ""}><label for="opt-${i}-${j}">${esc(vLabel(v))}${v.add ? `<small>+${money(v.add)}</small>` : ""}</label>`).join("")}</div></fieldset>`;
      if (o.type === "pick") return `<fieldset class="field picker" id="pick-${i}"><legend>Choose your ${esc(o.name.toLowerCase())}<span id="pick-status-${i}" aria-live="polite"></span></legend>
        <div class="picker__meter"><span id="pick-bar-${i}"></span></div>
        <ul class="picker__list">${o.values.map((v, j) => `<li><span class="picker__name">${v.image ? `<img src="${esc(v.image)}" alt="" width="44" height="44" loading="lazy">` : `<span class="picker__noimg" aria-hidden="true">${esc(vLabel(v).charAt(0))}</span>`}${esc(vLabel(v))}</span><div class="qty" role="group" aria-label="${esc(vLabel(v))}"><button type="button" data-pick="${i}" data-j="${j}" data-d="-1" aria-label="Remove one ${esc(vLabel(v))}">−</button><span id="pick-${i}-${j}">0</span><button type="button" data-pick="${i}" data-j="${j}" data-d="1" aria-label="Add one ${esc(vLabel(v))}">+</button></div></li>`).join("")}</ul>
        <div class="field-hint"><span>Mix and match, or double up on favourites</span><button type="button" class="line__remove" data-pick-reset="${i}">Clear</button></div></fieldset>`;
      return `<div class="field"><label for="opt-${i}">${esc(o.name)}</label><input class="input" id="opt-${i}" data-opt="${i}" maxlength="${o.maxlength || 40}" placeholder="${esc(o.placeholder || "")}" ${o.required ? "required" : ""}><div class="field-hint"><span>${o.required ? "Required" : "Optional"} · printed exactly as typed</span><span id="opt-count-${i}">0/${o.maxlength || 40}</span></div></div>`;
    }).join("");

    $("#info").innerHTML = `
      <div class="eyebrow">${esc(p.category)}</div>
      <h1>${esc(p.name)}</h1>
      <div class="pdp__price">${priceHTML(p)}${scarcityHTML(p)}</div>
      <p class="pdp__lead">${esc(p.short)}</p>
      <form id="buy-form" novalidate>
        ${optsHTML}
        <div class="buy-row">
          <div class="qty" role="group" aria-label="Quantity"><button type="button" id="q-dec" aria-label="Decrease quantity">−</button><input id="qty" type="number" min="1" value="1" aria-label="Quantity" inputmode="numeric"><button type="button" id="q-inc" aria-label="Increase quantity">+</button></div>
          <button class="btn" type="submit" id="add-btn">Add to bag · <span id="btn-price">${money(p.price)}</span></button>
        </div>
      </form>
      <ul class="reassure">
        <li>${ICON.hand} Printed &amp; hand-finished to order · ready in ${esc(S.leadTime)}</li>
        <li>${ICON.gift} Luxury gift wrap &amp; handwritten card available</li>
        <li>${ICON.truck} ${esc(S.deliveryArea)}${S.freeDeliveryOver ? ` · complimentary over ${money(S.freeDeliveryOver)}` : ""}</li>
        <li>${ICON.shield} No payment until we confirm your order</li>
        ${S.whatsapp ? `<li>${ICON.chat} <a href="https://wa.me/${S.whatsapp}?text=${encodeURIComponent(`Hi ${S.name}! I have a question about the ${p.name}.`)}" target="_blank" rel="noopener">Questions? Chat with us on WhatsApp</a></li>` : ""}
      </ul>
      <details open><summary>Description</summary><div>${(p.description || []).map((d) => `<p>${esc(d)}</p>`).join("")}</div></details>
      ${p.details && p.details.length ? `<details><summary>Details &amp; care</summary><ul>${p.details.map((d) => `<li>${esc(d)}</li>`).join("")}</ul></details>` : ""}
      <details><summary>Want something bespoke?</summary><div><p>Different size, colour or a fully custom design? <a href="${customLink()}" target="_blank" rel="noopener">Message us</a> — we love a creative brief.</p></div></details>`;

    $("#sticky-name").textContent = p.name; $("#sticky-price").textContent = money(p.price);
    if ($("#wa-float")) $("#wa-float").href = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(`Hi ${S.name}! I have a question about the ${p.name}.`)}`;

    // interactions
    const qty = $("#qty");
    const picks = {}; // option index -> array of counts
    const selected = () => {
      const o = {};
      (p.options || []).forEach((opt, i) => { if (opt.type === "select") o[opt.name] = $(`input[name="opt-${i}"]:checked`).value; });
      return o;
    };
    const pickTarget = (opt) => { const src = (p.options || []).find((x) => x.name === opt.countFrom); const v = src && findVal(src, selected()[src.name]); return (v && v.count) || opt.count || 1; };
    const renderPick = (i) => {
      const opt = p.options[i], need = pickTarget(opt), have = picks[i].reduce((a, b) => a + b, 0);
      picks[i].forEach((c, j) => { $(`#pick-${i}-${j}`).textContent = c; });
      $$(`[data-pick="${i}"][data-d="1"]`).forEach((b) => (b.disabled = have >= need));
      $$(`[data-pick="${i}"][data-d="-1"]`).forEach((b) => (b.disabled = picks[i][b.dataset.j] === 0));
      $(`#pick-status-${i}`).textContent = have >= need ? `All ${need} chosen ✓` : `${have} of ${need} chosen`;
      $(`#pick-bar-${i}`).style.width = `${(have / need) * 100}%`;
      const done = have === need, was = $(`#pick-${i}`).classList.contains("is-complete");
      $(`#pick-${i}`).classList.toggle("is-complete", done);
      $("#add-btn") && $("#add-btn").classList.toggle("is-ready", done);
      if (done && !was && $("#add-btn")) { $("#add-btn").classList.remove("pulse"); void $("#add-btn").offsetWidth; $("#add-btn").classList.add("pulse"); }
    };
    const updatePrice = () => {
      const q = Math.max(1, parseInt(qty.value) || 1), unit = priceFor(p, selected());
      $("#btn-price").textContent = money(unit * q);
      $("#sticky-price").textContent = money(unit);
      $(".pdp__price .price").innerHTML = money(unit);
    };
    $("#q-dec").addEventListener("click", () => { qty.value = Math.max(1, (parseInt(qty.value) || 1) - 1); updatePrice(); });
    $("#q-inc").addEventListener("click", () => { qty.value = (parseInt(qty.value) || 1) + 1; updatePrice(); });
    qty.addEventListener("input", updatePrice);
    (p.options || []).forEach((o, i) => {
      if (o.type === "select") $$(`input[name="opt-${i}"]`).forEach((r) => r.addEventListener("change", () => {
        $(`#opt-val-${i}`).textContent = r.value; updatePrice();
        // pack got smaller: trim surplus picks from the most recently listed first
        (p.options || []).forEach((po, k) => {
          if (po.type !== "pick" || po.countFrom !== o.name) return;
          let over = picks[k].reduce((a, b) => a + b, 0) - pickTarget(po);
          for (let j = picks[k].length - 1; over > 0 && j >= 0; j--) { const t = Math.min(over, picks[k][j]); picks[k][j] -= t; over -= t; }
          renderPick(k);
        });
      }));
      else if (o.type === "pick") {
        picks[i] = o.values.map(() => 0);
        $$(`[data-pick="${i}"]`).forEach((b) => b.addEventListener("click", () => { picks[i][b.dataset.j] = Math.max(0, picks[i][b.dataset.j] + +b.dataset.d); renderPick(i); }));
        $(`[data-pick-reset="${i}"]`).addEventListener("click", () => { picks[i].fill(0); renderPick(i); });
        renderPick(i);
      }
      else $(`#opt-${i}`).addEventListener("input", (e) => { $(`#opt-count-${i}`).textContent = `${e.target.value.length}/${o.maxlength || 40}`; e.target.classList.remove("is-invalid"); });
    });
    updatePrice();
    $("#buy-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const opts = selected();
      for (const [i, o] of (p.options || []).entries()) {
        if (o.type === "pick") {
          const need = pickTarget(o), have = picks[i].reduce((a, b) => a + b, 0);
          if (have !== need) {
            $(`#pick-${i}`).scrollIntoView({ behavior: "smooth", block: "center" });
            $(`#pick-${i}`).classList.add("is-invalid"); setTimeout(() => $(`#pick-${i}`).classList.remove("is-invalid"), 1200);
            toast(`Please choose ${need - have} more ${need - have === 1 ? "miniature" : "miniatures"}`); return;
          }
          opts[o.name] = o.values.map((v, j) => (picks[i][j] ? `${vLabel(v)}${picks[i][j] > 1 ? ` ×${picks[i][j]}` : ""}` : "")).filter(Boolean).join(", ");
        } else if (o.type === "text") {
          const el = $(`#opt-${i}`), v = el.value.trim();
          if (o.required && !v) { el.classList.add("is-invalid"); el.focus(); toast(`Please add your ${o.name.toLowerCase()}`); return; }
          if (v) opts[o.name] = v;
        }
      }
      addToCart(p.id, opts, Math.max(1, parseInt(qty.value) || 1));
      // start a fresh set after adding
      Object.keys(picks).forEach((k) => { picks[k].fill(0); renderPick(k); });
    });
    $("#sticky-btn").addEventListener("click", () => $("#add-btn").click());
    const sticky = $("#sticky-buy");
    if (io) new IntersectionObserver(([e]) => sticky.classList.toggle("is-visible", !e.isIntersecting && e.boundingClientRect.top < 0)).observe($("#add-btn"));

    // related
    const related = LIVE.filter((x) => x.id !== p.id && (x.category === p.category || (x.occasions || []).some((o) => (p.occasions || []).includes(o)))).slice(0, 4);
    if (related.length) renderGrid($("#related"), related); else $("#related-section").remove();

    addJSONLD({ "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.short, image: p.images && p.images.length ? realImages(p).map((s) => new URL(s, location.href).href) : undefined, brand: { "@type": "Brand", name: S.name }, offers: { "@type": "Offer", price: p.price, priceCurrency: S.currency, availability: "https://schema.org/PreOrder" } });
  }

  function initAbout() { $$("[data-custom]").forEach((a) => { a.href = customLink(); a.target = "_blank"; a.rel = "noopener"; }); $("#about-img").src = "images/xmas/lineup-tree.jpg"; $("#about-img").alt = "Knitted-texture Christmas miniatures, printed and finished in our studio"; }

  function addJSONLD(obj) { const s = document.createElement("script"); s.type = "application/ld+json"; s.textContent = JSON.stringify(obj); document.head.appendChild(s); }

  /* ---------- Boot ---------- */
  renderLayout();
  renderCart();
  ({ home: initHome, shop: initShop, product: initProduct, about: initAbout }[page] || (() => {}))();
  observeReveal();
  window.TT = { addToCart, openCart, state };
})();
