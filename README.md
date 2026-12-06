# Things & Thangs — website

A small, elegant storefront for luxury 3D-printed gifts & decor.
Plain HTML/CSS/JS: no build step, no monthly fees. Customers fill a bag and send the order to you on **WhatsApp** (an email option appears if you set an email in `js/config.js`). Nothing is charged online; you confirm and arrange payment yourself.

## Pages
| File | What it is |
|---|---|
| `index.html` | Home: hero, trust bar, best-sellers, shop by occasion, the craft, custom orders, reviews, FAQ |
| `shop.html` | All products, filter by category and occasion, sort by price |
| `product.html?id=…` | Product page: gallery, options and personalisation, quantity, add to bag |
| `about.html` | Brand story (replace the text with your own words) |

## Editing (no coding needed)
1. **`js/config.js`**: business name, WhatsApp number (digits only, with country code), email, Instagram, currency, delivery fee, free-delivery threshold, gift-wrap price, lead time, FAQ and **reviews**.
   - The sample reviews say "Sample text". Replace them with real customer quotes and set `placeholder: false`. Never publish made-up reviews.
2. **`js/products.js`**: one block per product. Copy a block to add a product.
   - Put photos in `images/` and list them: `images: ["images/lamp-1.jpg", "images/lamp-2.jpg"]`. The 2nd photo appears when someone hovers over the product.
   - Use 4:5 portrait photos (for example 1200×1500), on a plain light background, compressed to under 300 KB (try squoosh.app).
   - **Products without photos are hidden** from the home page, shop and menus (they still open by direct link). Add photos and they appear automatically.
   - Gallery thumbnails load small copies from `images/thumbs/` (same path, e.g. `images/thumbs/xmas/santa-front.jpg`, 320×400). If a thumbnail is missing, the full photo is used.
   - Only set `compareAt` (the crossed-out price) if the item really was sold at that price. Only set `stock` if it's true.
   - **Price add-ons**: a choice can add to the price, e.g. `{ label: "With tray", add: 600 }`. Cards then show "From LKR …".
   - **Build-your-own sets**: a `"pick"` option lets customers choose N items (see the Christmas Village product).
3. **Seasonal spotlight**: `spotlight` in `js/config.js` adds a menu link, a top-bar message and a home-page banner for one product. Set `id: ""` to turn it off after the season.
4. **About text**: edit the paragraphs in `about.html`.

## Preview locally
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000

## Publish free on GitHub Pages
Repo → Settings → Pages → Source: *Deploy from a branch* → pick the branch and `/ (root)` → Save. The site goes live at `https://<user>.github.io/thingsandthangs/`. You can attach a custom domain on the same page.

## Built-in conversion features
- A clear promise and one main button above the fold, with a trust bar right below it.
- Shop by occasion, because people buying gifts think "what's this for?" before "what category?".
- Personalisation options; people value things more when they helped shape them.
- A bar showing how close the customer is to free delivery, plus optional gift wrap, which raises order size.
- "Bestseller", "Limited edition" and low-stock labels, shown only when you set them in the product data.
- A slide-out bag that stays filled when the page reloads, an "Undo" when an item is removed, and an Add-to-bag button that stays visible on mobile.
- No payment is taken up front, so trying an order feels low-risk.
- Swipeable product gallery with a photo counter, a "Meet the family" strip while the range is small, and a WhatsApp chat button on every page.
- Until real reviews are added (`reviews.placeholder: true`), the reviews section shows real product photos linking to Instagram instead of sample text.
- Accessible: keyboard navigation, focus states, screen-reader labels, reduced-motion support. Includes SEO structured data for products and FAQs.
