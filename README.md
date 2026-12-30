# My Store — personal storefront on Cloudflare Workers

Private dashboard + fast mobile landing pages + cash-on-delivery (COD) orders + Meta Pixel / Conversions API + Google Sheets sync.

**Test site (live now):** `https://mystore.akramblackoo.workers.dev`  
**Dashboard:** `https://mystore.akramblackoo.workers.dev/admin`  
**Database:** Cloudflare D1 `mystore-db` (`6e539866-0503-4475-bd25-8bd66926e65f`)

Your real domain and your YouCan store are untouched. Everything here runs on a free `*.workers.dev` URL until you decide to connect a domain.

---

## Step 1 — Create your dashboard password

1. Open `https://mystore.akramblackoo.workers.dev/admin/setup` in your browser.
2. Type a password with **at least 8 characters** (choose your own — do not send it to me).
3. Click **Create password**.
4. You will be logged in automatically and land on **Overview**.
5. From now on, sign in at `https://mystore.akramblackoo.workers.dev/admin/login`.

The password is salted and hashed with PBKDF2-SHA256 (10,000 iterations — tuned to stay inside the free Workers CPU budget) and stored in D1 `settings`. Sessions are HMAC-signed `HttpOnly` cookies valid for 7 days. There is no default password. If you open `/admin/login` before creating a password, you are automatically sent to `/admin/setup`.

---

## Step 2 — Image uploads (already working, no setup needed)

Every image upload button opens your device's file picker (File Explorer on a computer, Gallery/Files on a phone):

- **Upload images** (product photos): select several photos at once (JPG, PNG, WebP, GIF, AVIF, BMP, HEIC; up to 4 MB each). Each one uploads directly to your free Cloudflare KV namespace (`mystore-images`), appears immediately as a preview card with its own `×` delete button, and you can delete any image before or after saving. You can also drag photos onto the upload zone. Saved images appear as a gallery with thumbnails on the product page from any device.
- **Upload image** (page-builder image blocks): same picker, drag-drop zone, and preview/delete button, for one image per block.

You can also paste external `https://...` image URLs instead of uploading. If you later want Cloudinary too (optional), add your cloud name + unsigned upload preset in Settings, but it is not required.

---

## Step 3 — Create your first product (clothing offers, colors, sizes)

1. In the dashboard click **Products** in the left menu → **+ New product**.
2. **Details card**:
   - **Product title** (required)
   - **URL slug** (leave blank to generate automatically)
   - **Base price** in DZD — used only if you leave the Offers section empty; otherwise the cheapest offer becomes the displayed "from" price
   - **Compare-at price** (optional — struck-through old price)
   - **Description / offer explanation** — write in Arabic or French, e.g. what each offer includes
   - **Product images**: click **Upload images** to pick several photos from your PC or phone at once, or paste URLs. Preview cards let you delete any image with `×` before or after saving. Multiple photos show as a gallery with thumbnails on the product page and order form.
   - **Free delivery for this product?** — choose **No** (use wilaya delivery fees) or **Yes — free delivery (0 DZD)**. When enabled, the product page shows a "Free delivery" badge and every order for this product has `0 DZD` delivery for all 58 wilayas.
   - **Page design template** — choose one of three masculine looks (see below).
   - **Status**: Active (visible) or Hidden.
3. **1. Offers / packages** — add one row per buyer choice:
   - **Text buyer sees**: e.g. `1 قطعة`, `عرض 2 قطع`, or `ثلاثة تريكوات ب 5000` (write anything in Arabic). **Only this text is shown** — the system never appends a second price or "DZD".
   - **Pieces (qty)**: e.g. `1`, `2`, or `3`
   - **Total price**: e.g. `4000` for 1 piece, `5000` for 2 or 3 pieces
   - Click **+ Add another offer** for more rows, **Remove** to delete one.
   - When a buyer switches offers, the **price under the product title** and the **order total** update instantly to that offer's price, and the saved order stores that same price. You receive the exact quantity and total price you set, never a recalculated `price × quantity`.
4. **2. Colors (data name + buyer text + square)** — add each color once:
   - **Your data name (e.g. `red`)**: the plain name saved in Orders and sent to Google Sheets (`colors_data`), e.g. `red`, `blue`, `noir`.
   - **Buyer sees (optional)**: the Arabic/French text shown on the product page, e.g. `أحمر`. Leave it empty to show the data name to buyers too.
   - **Show a square?** — tick the box and pick a color to show **only a filled color square** on the product page (the buyer text is hidden from display, but its name is still saved in the order so you know what to send). Selected squares get a highlighted border + checkmark. Leave unticked to show the written color title only.
   - The live preview under each row shows exactly how the buyer will see the color.
   - **Connection to the offer**: if the buyer selects the 2-piece offer, they can select at most 2 colors. Trying to pick a 3rd shows a popup (`لقد اخترت عرض 2 قطع، يمكنك اختيار 2 ألوان كحد أقصى فقط.`) and the server also rejects it.
5. **3. Sizes / options (press Enter to add)**:
   - Type a size (`S`, `M`, `L`, `XL`, `M (60-70kg)`, `L (70-80kg)`) and press **Enter** or click **+ Add size**. Each size becomes its own removable chip — no stacked lines.
   - On the product page and order form, sizes appear as selectable option chips/buttons, plus an **Other size (optional)** box for free text.
   - **Size guide / variant note** appears under the selectors.
6. Click **Save product**, then **View** to check the public page `/product/your-slug`.

### Product page design templates (one per product)

Choose **Page design template** in the product form:

1. **Premium Drop** (`lf1`) — sage green hero, dark slate feature section, emerald buttons, amber offer highlight, coral CTA; modern COD landing-page look inspired by high-converting sales funnels.

More templates coming soon — the design is being refined with additional previews.

All templates use the exact same content, offers, color squares, size chips, gallery and COD order form — only the visual style changes. They are mobile-first and RTL-ready for Arabic.

---

## Step 4 — Build a landing page (stacked images + order form at the end)

1. Click **Pages** in the left menu → **+ New landing page**.
2. Fill in **Page title** and optionally **URL slug** (live at `/p/your-slug`) and **SEO description**.
3. Choose the **Linked product** from the dropdown — this is the product sold by the order form on this page.
4. In **Page builder**, add blocks in the order you want them to appear:
   - **+ Image** — paste an image URL or click **Upload image**. Optional caption, or paste an `https://...` link into the caption field to make the whole image clickable.
   - **+ Text** — heading and paragraph.
   - **+ Video** — YouTube link (embedded automatically) or a direct `.mp4` / `.webm` URL.
   - **+ Button** — custom label and link (`#order` scrolls to the order form).
   - **+ Order form** — put this **last**. It displays the linked product and the COD order form.
5. Use **↑** and **↓** to reorder blocks, **Remove** to delete a block.
6. Click **Save page**.
7. Click **View** to open `/p/your-slug` on mobile or desktop and test the flow.

Notes:

- The page is a narrow, mobile-first layout (max width 560px) designed for stacked "image after image" sales pages.
- If you forget the Order form block but select a linked product, one is automatically appended at the bottom.
- Set **Published = No (hidden)** to take a page offline without deleting it.

---

## Step 5 — How orders work (COD)

Every order form has:

- Product, offer (quantity + total price), colors (limited to the offer's piece count), size options + free-text size, 58 Algerian wilayas, full name, phone, address/commune, notes.
- **Total recomputed on the server** as `(selected offer price, or product price × quantity) + wilaya delivery fee` — `0` delivery if the product has **Free delivery** enabled. Buyers cannot tamper with the price. Each saved order records `offer_label`, `selected_colors` (buyer text), `selected_color_labels` (your data names), `selected_size`, `quantity`, `delivery_fee` and `unit_price` separately, and Google Sheets receives all of them.
- Anti-spam: hidden honeypot field, minimum 1.5s form fill time, max 5 orders per 10 minutes per phone/name, same-origin check.
- After saving to D1, the server fires two integrations in the background: Meta Conversions API and Google Sheets.

You can review orders at **Orders** in the dashboard, filter by status (`new`, `confirmed`, `shipped`, `delivered`, `canceled`), change status, or click **Retry sync** to resend an order to Meta/Sheets. Each row shows `Meta: ✓/—` and `Sheets: ✓/—` so you can see what synced.

---

## Step 6 — Connect Facebook Pixel + Conversions API

1. In Meta Events Manager, create (or open) a Pixel and copy its **numeric Pixel ID**.
2. Create a **Conversions API access token**:
   - Meta Business Suite → **Business Settings** → **System Users** → Add/select a System User → **Generate new token**.
   - Give it the `ads_management` permission for your ad account/pixel.
   - Copy the token (starts with `EAA...`) — treat it like a password; do not share it.
3. In your dashboard **Settings** → **Facebook Pixel + Conversions API**:
   - **Facebook Pixel ID**: paste the numeric ID
   - **Conversions API access token**: paste the token
4. Click **Save settings**.

How deduplication works: when the order succeeds, the browser fires `fbq('track', 'Purchase', {...}, { eventID })`, and the server sends a `Purchase` event to Conversions API with the **same `event_id`**, hashed phone (`ph`/`external_id`), IP, user agent, and `_fbp`/`_fbc` cookies from the request. Meta merges them into one Purchase event. Test in Events Manager → **Test events**.

---

## Step 7 — Connect Google Sheets (no OAuth credentials needed)

1. Open a blank Google Sheet at `https://sheets.google.com`.
2. Click **Extensions → Apps Script**.
3. Delete everything in the editor and paste this code:

```javascript
function doPost(e) {
	var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
	if (sheet.getLastRow() === 0) {
		sheet.appendRow([
			"Order Code",
			"Date",
			"Product",
			"Variant",
			"Qty",
			"Name",
			"Phone",
			"Wilaya",
			"Commune",
			"Notes",
			"Unit Price",
			"Delivery",
			"Total",
			"Currency",
			"Status",
		]);
	}
	var d = JSON.parse(e.postData.contents);
	Object.keys(d).forEach(function (k) {
		if (typeof d[k] === "string") d[k] = "'" + d[k];
	});
	sheet.appendRow([
		d.order_code,
		d.created_at,
		d.product,
		d.variant,
		d.quantity,
		d.customer_name,
		d.phone,
		d.wilaya,
		d.address,
		d.notes,
		d.unit_price,
		d.delivery_fee,
		d.total_price,
		d.currency,
		d.status,
	]);
	return ContentService.createTextOutput("ok");
}
```

4. Click **Deploy → New deployment**.
5. Click the gear icon next to **Select type** → choose **Web app**.
6. Set **Execute as** = **Me** and **Who has access** = **Anyone** → click **Deploy** → authorize when Google asks.
7. Copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).
8. In your dashboard **Settings** → **Google Sheets** → paste the URL → **Save settings**.

The exact same code is also shown inside your dashboard Settings page so you can copy it there.

---

## Step 8 — Test everything end to end

1. Create a product (e.g. price 2500 DZD) and a landing page with 2–3 image blocks + an Order form block linked to that product.
2. Open `/p/your-slug` and submit a test order using your own name and phone.
3. Confirm you see **"Order MS-... received!"** on the page.
4. Open **Orders** in the dashboard: the order appears with the correct total (`price × qty + delivery`), status `new`, and sync flags.
5. Check your Google Sheet for a new row.
6. Check Meta Events Manager for a deduplicated `Purchase` event.
7. If a sync shows `—`, check that the ID/token/URL are filled in Settings and click **Retry sync**.

---

## Optional design & conversion settings (all in `/admin/settings`)

These are inspired by good patterns on your old store, but the layout is original:

- **Text direction / Language**: switch to `Right to left` + `العربية` for Arabic pages and form labels (or Français / English).
- **Theme / Accent color / Logo URL**: switch to dark mode, set your brand color (e.g. `#dc2626`), and show a logo in the store header.
- **Wilaya-specific delivery fees**: one `Wilaya = fee` per line, e.g. `Alger=400` and `Oran=600`. The order form total updates live when the buyer picks a wilaya; unlisted wilayas use the default fee.
- **WhatsApp / contact URL** and **Contact button label**: shows a floating contact button on every page.
- **Social links** (one `Label=https://...` per line) and **Footer text**: shown in the footer.
- **Product variant help / size guide**: set per product; appears under the size/variant selector in the order form.
- **Extra Facebook Pixel IDs** (comma-separated) and **TikTok Pixel ID + Events API token**: track ViewContent and Purchase across multiple ad pixels with deduplicated event IDs.
- **Gallery thumbnails, sticky mobile "Order now" button**: automatic on every product/order page.

---

## Step 9 — Going live on your own domain (later, when ready)

Nothing in this project touches your YouCan store or its domain. When the whole build is finished and tested:

1. In Cloudflare dashboard → **Workers & Pages** → `mystore` → **Settings** → **Domains & Routes** → **Add** → **Custom Domain**.
2. Enter a domain or subdomain you own (for example `shop.yourdomain.com` or a brand-new domain). Do **not** use the domain currently serving YouCan unless you have changed YouCan's DNS/routing first.
3. Cloudflare adds the DNS record automatically; SSL is issued for free.
4. Your dashboard is then at `https://shop.yourdomain.com/admin`, and your landing pages at `https://shop.yourdomain.com/p/your-slug`.

---

## Useful commands (on this Windows PC)

Open PowerShell in `C:\Users\Blackoo\Desktop\mystore-project\mystore` and run:

```powershell
$env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")

# Local preview
& "C:\Program Files\nodejs\npx.cmd" cf dev

# Format, lint, typecheck and unit tests
& "C:\Program Files\nodejs\npx.cmd" npm run format
& "C:\Program Files\nodejs\npx.cmd" npm run check
& "C:\Program Files\nodejs\npx.cmd" npm test

# Deploy to https://mystore.akramblackoo.workers.dev
& "C:\Program Files\nodejs\npx.cmd" cf deploy

# Apply a new database migration (only when adding a migrations/*.sql file)
& "C:\Program Files\nodejs\npx.cmd" cf d1 migrations apply 6e539866-0503-4475-bd25-8bd66926e65f --remote
```

If Cloudflare CLI auth expires, run `& "C:\Program Files\nodejs\npx.cmd" cf auth login` and complete the device flow in the browser.

---

## Project structure

| File                       | Purpose                                                                 |
| -------------------------- | ----------------------------------------------------------------------- |
| `src/index.ts`             | Router: `/api/order`, `/admin/*`, public pages                          |
| `src/lib.ts`               | Types, 58 wilayas, escaping, slugs, settings/JSON helpers               |
| `src/auth.ts`              | Password hashing, signed session cookie, admin guard, CSRF origin check |
| `src/render.ts`            | CSS, layouts, Pixel snippet, block renderer, COD order form             |
| `src/admin.ts`             | Setup/login, Overview, Products CRUD, Pages builder, Orders, Settings   |
| `src/public.ts`            | Home storefront, `/p/:slug`, `/product/:slug`, `/health`                |
| `src/integrations.ts`      | Order creation, spam checks, Meta CAPI, Google Sheets webhook           |
| `migrations/0001_init.sql` | D1 schema (`settings`, `products`, `pages`, `orders`)                   |
| `cloudflare.config.ts`     | Worker name, D1 binding `DB`                                            |
