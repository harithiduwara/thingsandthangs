/* ==========================================================================
   SITE SETTINGS — edit these values, everything else updates automatically.
   ========================================================================== */
window.SITE = {
  name: "Things & Thangs",
  tagline: "Luxury gifts, printed to order",

  // Seasonal spotlight: a product id to feature in the top bar, menu and a home-page banner.
  // Set to "" to switch it off after the season.
  spotlight: {
    id: "christmas-village",
    navLabel: "Christmas",
    announcement: "New: Build your own Christmas Village, from LKR 1,890",
    announcementShort: "New: Christmas Village from LKR 1,890",   // shown on phones
    eyebrow: "The Christmas edit",
    title: "Build your own <em>Christmas Village</em>",
    text: "Pick any 3 or 5 cosy, knitted-texture miniatures, mix and match your favourites, and add the display tray for a gift that's ready to unwrap.",
    points: ["7 festive characters to choose from", "Double up on favourites", "Display tray optional"]
  },

  // Where orders are sent. WhatsApp number in international format, digits only
  // (e.g. 94771234567 for +94 77 123 4567). Leave "" to hide the WhatsApp button.
  whatsapp: "94717679714",
  email: "",                // leave "" to order by WhatsApp only
  instagram: "https://www.instagram.com/thingsandthangs.co_lk/",

  // Money
  currency: "LKR",          // ISO code, used for price formatting
  locale: "en-LK",
  deliveryFee: 750,         // flat delivery fee
  freeDeliveryOver: 15000,  // order total for free delivery (0 to disable)
  giftWrapPrice: 500,       // optional luxury gift wrap

  // Shown in the trust bar, FAQ and product pages
  leadTime: "5–7 days",
  deliveryArea: "Island-wide delivery",

  // Reviews. Replace with REAL customer reviews before launch.
  // While `placeholder` is true the section shows a small "sample" label.
  reviews: {
    placeholder: true,
    items: [
      { name: "Customer name", text: "Replace this with a real review — e.g. what they bought, who it was for and how it was received.", rating: 5, product: "Product name" },
      { name: "Customer name", text: "Short, specific quotes convert best: mention the finish, the packaging or the reaction of the person who received it.", rating: 5, product: "Product name" },
      { name: "Customer name", text: "Ask happy customers for a one-line review and a photo of the gift in its new home.", rating: 5, product: "Product name" }
    ]
  },

  faq: [
    { q: "How long does an order take?", a: "Every piece is printed and hand-finished to order. Please allow 5–7 days before dispatch; personalised and large pieces may take a little longer — we'll always confirm a date with you." },
    { q: "Can I personalise a gift?", a: "Yes. Most pieces can carry a name, date or short message, and many come in several finishes. Choose your options on the product page, or message us for a fully custom design." },
    { q: "What are the pieces made from?", a: "We print in premium, plant-based PLA and specialty silk and marble-effect materials, then sand, seal and finish each piece by hand." },
    { q: "How do I pay?", a: "Add items to your bag and send the order to us on WhatsApp. We'll confirm availability, delivery date and send payment details — nothing is charged until you approve." },
    { q: "Do you do corporate or bulk gifting?", a: "Absolutely — branded desk pieces, awards and event favours. Tap “Create a custom piece” and tell us what you have in mind." }
  ]
};
