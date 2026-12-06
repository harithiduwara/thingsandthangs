/* ==========================================================================
   PRODUCT CATALOGUE — add, remove or edit products here.

   id          unique, lowercase, no spaces (used in the page link)
   name        product name
   price       number, in SITE.currency
   compareAt   optional "was" price (shown crossed out) — only use if true
   category    "Decor" | "Lighting" | "Desk" | "Keepsakes" | "Gift Sets" (or your own)
   occasions   any of "Birthday", "Wedding", "Anniversary", "Housewarming", "Corporate"
   images      list of photo paths, e.g. ["images/lumen-lamp-1.jpg", "images/lumen-lamp-2.jpg"]
               Leave [] to show an elegant placeholder until photos are ready.
   badge       optional: "Bestseller" | "New" | "Limited edition"
   stock       optional number — shows "Only N left this month" when 5 or fewer
   options     choices the customer picks; type "select" or "text" (personalisation)
   short       one line shown on cards
   description longer text on the product page (array of paragraphs)
   details     bullet points (size, material, care)
   featured    true to show on the home page
   ========================================================================== */
window.PRODUCTS = [
  {
    id: "lumen-wave-lamp",
    name: "Lumen Wave Lamp",
    price: 12500,
    category: "Lighting",
    occasions: ["Housewarming", "Wedding", "Anniversary"],
    images: [],
    art: "lamp",
    badge: "Bestseller",
    featured: true,
    short: "A sculptural ripple of light, warm and soft.",
    description: [
      "Printed in a single continuous spiral, the Lumen Wave diffuses light into a gentle, rippled glow that turns any corner into a moment.",
      "Each lamp is hand-finished and fitted with a warm-white LED and braided cable."
    ],
    details: ["Approx. 24 cm tall", "Silk-finish plant-based PLA", "Warm-white LED, USB-C", "Wipe clean with a dry cloth"],
    options: [
      { name: "Finish", type: "select", values: ["Ivory", "Sand", "Champagne"] }
    ]
  },
  {
    id: "marble-bud-vase",
    name: "Marble Bud Vase Trio",
    price: 8900,
    compareAt: 10500,
    category: "Gift Sets",
    occasions: ["Birthday", "Housewarming", "Wedding"],
    images: [],
    art: "vases",
    badge: "New",
    featured: true,
    short: "Three marble-effect vases, beautifully boxed.",
    description: [
      "A trio of softly faceted bud vases in a natural marble-effect finish — perfect for single stems, dried flowers or simply on their own.",
      "Includes a waterproof glass insert for fresh flowers."
    ],
    details: ["8, 12 and 16 cm", "Marble-effect PLA with glass inserts", "Arrives in a linen gift box"],
    options: [
      { name: "Tone", type: "select", values: ["White marble", "Grey marble", "Terracotta"] }
    ]
  },
  {
    id: "name-keepsake",
    name: "Personalised Name Keepsake",
    price: 6500,
    category: "Keepsakes",
    occasions: ["Birthday", "Wedding", "Anniversary"],
    images: [],
    art: "keepsake",
    featured: true,
    stock: 4,
    short: "A name or date, sculpted into a timeless piece.",
    description: [
      "An elegant freestanding keepsake carrying the name, initials or date of your choice in a refined serif script.",
      "A thoughtful way to mark a new arrival, a wedding or a milestone birthday."
    ],
    details: ["Approx. 18 × 10 cm", "Up to 14 characters", "Silk or matte finish"],
    options: [
      { name: "Finish", type: "select", values: ["Pearl white", "Rose gold", "Matte black"] },
      { name: "Personalisation", type: "text", placeholder: "Name or date (max 14)", maxlength: 14, required: true }
    ]
  },
  {
    id: "orbit-desk-organiser",
    name: "Orbit Desk Organiser",
    price: 7200,
    category: "Desk",
    occasions: ["Corporate", "Birthday"],
    images: [],
    art: "desk",
    featured: true,
    short: "Calm order for pens, cards and keys.",
    description: [
      "A curved, weighted organiser with places for pens, cards and the small things that matter.",
      "Can be engraved with initials or a company logo for corporate gifting."
    ],
    details: ["20 × 12 × 9 cm", "Weighted, non-slip base", "Logo engraving available for orders of 10+"],
    options: [
      { name: "Finish", type: "select", values: ["Stone", "Charcoal", "Sage"] },
      { name: "Initials (optional)", type: "text", placeholder: "e.g. A.R.", maxlength: 4 }
    ]
  },
  {
    id: "petal-tealight",
    name: "Petal Tealight Holders",
    price: 4800,
    category: "Decor",
    occasions: ["Wedding", "Housewarming", "Anniversary"],
    images: [],
    art: "petal",
    short: "Pair of blooming tealight holders.",
    description: [
      "Layered petals that cast delicate shadows when lit. Sold as a pair, ready to gift.",
      "Use with LED tealights (included)."
    ],
    details: ["9 cm diameter each", "Includes two LED tealights", "Heat-safe with LED only"],
    options: [
      { name: "Colour", type: "select", values: ["Blush", "Ivory", "Gold"] }
    ]
  },
  {
    id: "celebration-box",
    name: "The Celebration Box",
    price: 18500,
    compareAt: 22100,
    category: "Gift Sets",
    occasions: ["Birthday", "Anniversary", "Corporate", "Wedding"],
    images: [],
    art: "box",
    badge: "Limited edition",
    stock: 3,
    featured: true,
    short: "Lamp, keepsake and tealights — our signature gift.",
    description: [
      "Our most-loved pieces, curated into one luxurious keepsake box: a Lumen Wave Lamp, a personalised name keepsake and a pair of Petal tealight holders.",
      "Finished with ribbon and a handwritten card — the gift that does the talking."
    ],
    details: ["Includes 3 pieces", "Luxury rigid gift box with ribbon", "Handwritten card included"],
    options: [
      { name: "Colourway", type: "select", values: ["Ivory & gold", "Blush & champagne"] },
      { name: "Personalisation", type: "text", placeholder: "Name or date (max 14)", maxlength: 14, required: true }
    ]
  }
];
