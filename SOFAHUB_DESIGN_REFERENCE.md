# Lux Sofa Kathmandu — Complete Design Reference

Primary design reference for the Lux Sofa storefront.
Source analysed: `https://luxsofakathmandu.com/` (homepage HTML, `themes/css/main-Bd8Oz_hn.min.css`, `themes/js/app-CkWvTVvH.min.js`, logo SVG, hero/deal/product WebP assets).

Reference stack (for behaviour parity only — the Lux Sofa app is Next.js 15 + Tailwind v4):
Laravel Blade + Tailwind (compiled) · Swiper 11 · Fancybox 5 · lazySizes · SweetAlert2 2 · Typeahead · icomoon icon font · Google Fonts (Mulish, Raleway).

---

## 1. Design tokens

Declared once on `:root` and consumed as `rgb(var(--color-x))`:

| Token | Value | Hex | Role |
|---|---|---|---|
| `--color-primary` | `238, 30, 67` | **#EE1E43** | Brand crimson. Buttons, badges, dropdown hovers, price accents, the red "About" panel, arrows. |
| `--color-text_color` | `55, 55, 55` | **#373737** | Body copy, nav links, dropdown links, muted text. |
| `--color-dim_bg` | `248, 248, 248` | **#F8F8F8** | Alternating band background (`homepage__featured`, `homepage__trending`), branch cards, image skeletons. |
| `--font-raleway` | `"Raleway", sans-serif` | — | Headings, nav, footer headings, buttons, footer bottom links. |
| `--font-mulish` | `"Mulish", sans-serif` | — | Everything else (body, product titles, prices, form fields). |

Supporting greys / accents (all literal, not tokens):

| Value | Use |
|---|---|
| `#8e8e8e` | Header icons, muted old prices, footer contact icons, mobile "Menu" label |
| `#b3b3b3` | Input placeholders |
| `#dddddd` | Footer background |
| `#c1c1c1` | Footer top hairline border |
| `#d9d9d9` | Branch card border |
| `#dfdfdf` | Section divider (`arrivals + featured`), empty star rating |
| `#e5e7eb` | Tailwind default border colour |
| `#fff3f5` | Blockquote / pull-quote background |
| `#ee1e431a` | Accordion header tint (primary @10%) |
| `#ffffffa1` | 60% white overlay |
| `#29A71A` | Floating WhatsApp button; `#30d14e` icon fill; `#8ead00` header WhatsApp icon |
| `#d4af34` | Filled star rating; `#2aaa6f` Trustpilot dot |
| `#dedede` / `#7f7f7f` | Standard input border / floating-form underline |
| `#b4b4b4` / `#ccc` / `#ddd` | Button borders, overlays, review card borders |
| Social brands | TikTok `#000`, Instagram `#e65068`, Facebook `#2d77d0`, YouTube `#ef000c`, Twitter `#32aaf2`, LinkedIn `#227bb7`, Pinterest `#c50f23` |

**Brand mark**: `logo.svg` 220×70 — a circular "S" monogram + "LUX SOFA" in **#EE1E43** (geometric grotesque, not Raleway) with "KATHMANDU" in **#6D6E71**.

### Radii
`5px` (default: images, cards, badges, dropdowns, search) · `10px` (deal circles ≤639px) · `18px` (branch cards) · `30px` (pills/buttons/newsletter) · `35px` (deal circles desktop) · `40px` (hero banner, USP panel) · `150px` (category circles) · `50%` (round icon buttons, socials, WhatsApp FAB).

### Shadows
`0 1px 4px #0261b333` (`.custom-shadow` — dropdowns, mobile nav) · `0 1px 4px #8a463533` (header top bar) · `0 1px 4px #47474733` (sticky nav) · `0 1px 2px #0000001a` (branch cards) · `0 11px 15px -7px #0003, 0 24px 38px 3px #00000024, 0 9px 46px 8px #0000001f` (modal).

---

## 2. Typography

- **Body**: Mulish. `*{line-height:1.7rem}` and `div{line-height:1.7rem}` — a global 27.2px line-height on every element.
- `p` → `16px / 1.7rem`, weight 400, colour `#373737`, `margin-bottom:1rem`.
- **Headings**: Raleway, `text-transform:uppercase`, `font-weight:800` (extrabold), `letter-spacing:.05em` (tracking-wider).
- **Section title**: markup says `text-[35px] leading-[40px]`, but a base rule `.section-title,.text-\[35px\]{font-size:25px!important}` **overrides it to 25px at every width**. At ≤639px it drops to `18px/22px`. *Reference the rendered 25px, and keep the 35px intent only for the mobile hero-style headings.*
- **Nav item**: `14px` (text-sm), `font-bold`, uppercase, Raleway, `#000`.
- **Product title**: markup `text-xl` (20px) but `.product-list_single-content .text-xl{font-size:18px!important}` → **18px**, `leading-6` (24px), bold, black. ≤639px → `16px/20px`.
- **Price**: current price black (16px), old price `#8e8e8e` with `ml-1`. ≤639px → 14px, line-height 12px.
- **Discount badge**: 12px, white on primary.
- **Footer headings**: `text-lg`→`sm:text-xl`, Raleway, weight 500, uppercase, `opacity-80`.
- **Footer links**: 14px, `opacity-80`; bottom link row 12px uppercase Raleway.
- **USP labels**: 14px bold uppercase.
- **Branch title**: 18px → `lg:text-[22px]`.
- **Buttons (`.section-title-btn`)**: `text-sm` 14px uppercase, `px-[30px] py-[11px] rounded-[30px]`, `border border-text_color`.
- **Icons**: icomoon font (custom glyph set) — `icon-search`, `icon-heart`, `icon-wishlist`, `icon-open-eye`, `icon-down-arrow`, `icon-next`, `icon-call`, `icon-location`, `icon-marker`, `icon-user`, `icon-mail`, `icon-whatsapp`, `icon-facebook`, `icon-instagram`, `icon-tik-tok`, `icon-youtube`, `icon-star-full`, `icon-right-quote`, `icon-add-plus`/`icon-minus`, `icon-close`, `icon-loading`, `icon-share`, `icon-arrow-right`, `icon-qr-code`, `icon-filter`, `icon-calendar`, `icon-headphones`, `icon-highlight`, `icon-blog-list-ul`.

---

## 3. Layout, containers & spacing

| Thing | Value |
|---|---|
| `.container` | `max-width:1272px`, `padding: 0 15px`, auto margins. (Tailwind's responsive max-widths 640/768/1024/1280/1536 are overridden by the 1272px cap.) |
| `.container-fluid` | `width:1404px; max-width:1404px; margin:auto` (hero). At ≤1440px → `width:100%; padding:0 15px`. |
| `.common-box` | `padding:60px 0` — the standard section rhythm. `common-box.pt-0` / `.pb-0` kill a side. `common-box[role=main]` → `padding:30px 0`. |
| `.grid` gap | `30px` desktop → `15px` at ≤1023px. Product/category grids hard-code `gap-[15px]`. |
| Section title spacing | `mb-3` (12px); the grid under it gets `margin-top:20px`. |
| Hero | 1400×500 desktop (`padding-top:35.714%`, radius 40px); 800×600 mobile (`padding-top:133.333%`, radius 0). |
| Product image | 1:1 (`padding-top:100%`). Category image: 4:3 (`133.333%`) but clipped to a 150px-radius circle. |
| Deal tile | 1:1 (600×600 source). |
| Vertical rhythm | Banner → (deals overlap −30px) → arrivals (`pt-0`, so it butts against the banner) → featured band → categories → about/reviews → branches → trending → for-you → USP panel → footer. |

### Image placeholder pattern (`.placeholder__img-wrapper`)
`position:relative` + `::after` painting a `dim_bg` sheet with the brand watermark SVG at 10% size, plus an absolutely-positioned `.placeholder__img` holding the real `<img>` (z-index 1). lazySizes swaps `data-src`→`src`; `opacity 0→1` over 0.3s when `.lazyloaded`. Always ship a `<noscript>` copy.

---

## 4. Header / navbar

Three stacked tiers inside `<header class="header">` (`z-index:100`, `border-bottom:1px solid rgba(primary,.3)` — removed below 1024px).

**Tier 1 — `.header__top`** (desktop only, `hidden lg:block`; `min-height:70px`; white; `padding:12px 0`; `::before` paints the `0 1px 4px #8a463533` shadow):
- Left third: social links — TikTok, Instagram, Facebook, YouTube, 18px, `#8e8e8e`, gap 24px.
- Middle third: logo, centred, `220×70`.
- Right third: search toggle → wishlist → WhatsApp + phone (`"Call or WhatsApp"` 14px `#8e8e8e` over `+977 9851152589` 15px bold black), gap 28px.

**Tier 2 — `.nav-menu`** (desktop only, `hidden lg:flex`, `padding:10px 0`, inner `pt-7 pb-5`): centred `ul`, gap `20px` (`xl:gap-[30px]`).
Items: `SOFA SETS`, `ROYAL COLLECTION`, `FURNITURE`, `MATTRESS`, `Company`, `Contact Us` — 14px bold uppercase Raleway black, with a 30px `icon-down-arrow` chevron on dropdown parents (`top:3px`).
- **Dropdown** (`.dropdown`): white, `custom-shadow`, `border-radius:0 0 5px 5px`, `top:57px`, `z-index:10`; one column of `270px`, `p-3`.
- **Flyout** (`.nested-dropdown`): opens on `:hover` of the parent link, positioned `right:-270px; top:0`, width 270px, own shadow, appears to the **right** of the panel.
- Dropdown link: 14px bold `--color-text_color`, hover → primary, `padding:10px 0`, separated by a `1px dashed #ebebeb` hairline; first/last items drop their padding/border.
- Parent rows show `icon-next` (24px) on the right.
- **Sticky behaviour** (JS): on `scrollY > 300` the nav row gains `.sticky` → `position:fixed; top:0; width:100%; background:#fff; box-shadow:0 1px 4px #47474733; padding:8px 0; min-height:52px`, the small `120px` logo appears at the left (`.biz-logo-sticky`), dropdown offset changes to `top:53px`. The `.header-height` spacer div is resized to the nav height to prevent jump. Disabled at ≤1023px.
- **Dropdowns are click-toggled** (JS), chevron rotates 180°, outside `mousedown` closes all.

**Tier 3 — `.mob-nav`** (`lg:hidden`, white, `custom-shadow`, `py-2`, `px-[15px]`): logo `190px` (→`150px` sticky, →`130px` ≤479px) on the left; right side = search icon, wishlist icon, and a hamburger (`3` bars, `2px`, `#8e8e8e`, `translateY(∓8px)`) labelled "Menu" (`#8e8e8e`, 14px).
- Hamburger → `.open` on the UL (`max-height:0→10000px`, 0.5s) and `nav-open` on `<body>` (bars rotate 45°/−45°, middle fades).
- Sub-lists: `border-top:1px solid rgba(primary,.1)`, `padding:15px 0`; nested items get a `6px × 1px` left tick and `14px` text.
- Mobile sticky at `scrollY > 150` → `position:fixed; top:0; z-index:99` with `slideDown` animation.

**Search**
- Desktop: icon toggles an expanding panel (`300px` wide, `right:-23px; top:-31px`, `transition: all 1s linear`, width + opacity animated) with a `28px` round grey close button and a `55px` tall white input.
- Mobile: `#mobile-search-popup` → `.modal-dialog.is-active` — full-screen `#0000005e` scrim, 1s `fadeIn`, inner card `max-width:660px`, radius 5px.

---

## 5. Homepage — section by section

1. **`homepage__banner`** — Swiper, 2 slides, `slidesPerView:1`, `spaceBetween:10`, `speed:1500`, `loop:true`, autoplay `3000ms` with `pauseOnMouseEnter` and `disableOnInteraction:false`. Arrows are `40px` black circles at `60%` opacity that **fade in on hover** (`0.3s → 0.7s`), vertically centred; chevrons rotated `90deg / -90deg` to point left/right. Below 768px a **separate** slider instance (`homepage-slider-device`) takes over with `object-fit:contain`.
2. **`homepage__deals`** — 6 promo tiles (Promo Code, Free Delivery, Hot Deals, Flash Sale, Combo Offers, Affiliate) as 600×600 images clipped to **circles** (35px radius, 2px white border). Slider: 2 / 3 / 4 / 6 per view at `<640 / 640 / 768 / 1024`. The row **overlaps the banner by 30px** on desktop; on ≤1023px it drops to `margin-top:25px`. Arrows are solid primary circles pinned to the outer edges (the wrapper is `pointer-events:none`, only the arrows are clickable).
3. **`homepage__arrivals`** — "New Arrivals" title + horizontal product slider (1.1 / 2 / 2.5 / 3.95 / 5 per view at `<640 / 640 / 768 / 1024 / 1280`, `spaceBetween:15`). Carries `border-top:1px solid #dfdfdf` on its next sibling.
4. **`homepage__featured`** — `bg-dim_bg` band. Title row = heading + `.section-title-btn` "View All Products" pill on the right. Grid `grid-cols-10` with `lg:col-span-2` → **5 products per row** desktop.
5. **`homepage__categories`** — 6 circular category tiles (SOFA SETS 91+, Beds 19+, Dining Table 6+, Daraz/Wardrobe 16+, TV Showcase 4+, Royal Sofa 8+). Grid `grid-cols-12`, each `col-span-6 sm:col-span-4 lg:col-span-2` → 6 across desktop. Tile = circle image + centred title + `16px` product count.
6. **`homepage__main-content`** — the About + Reviews split, and the signature moment of the design:
   - 12-col grid, `lg:col-span-6` each side.
   - A **crimson panel** is painted behind the left half: `::after { width:56%; height:100%; background: primary; border-radius:0 5px 5px 0; z-index:-1 }`.
   - Left: white `h1` "About Lux Sofa Kathmandu" (uppercase, extrabold, Raleway) + 3 paragraphs (white) + a white outline "Know More" button (`border-white`, `bg-secondary-effect`).
   - Right: `lg:pl-[170px]`; a 50px `icon-right-quote` + "Happy Customers" title; a review Swiper (`slidesPerView:1`, `autoHeight:true`) of white cards with a `read-more` toggle; then Google / Facebook / Trustpilot rating chips (white, radius 5px, `px-3 py-2`) with 5 gold stars; then 40px primary prev/next circles.
   - ≤1023px: the red panel becomes **full width** and the right column's headings flip to white.
7. **`homepage__branches`** — 2 branch cards (`bg-dim_bg`, radius 18px, `px-30 py-25`): name, person, phone (primary icon), address, a 180px-wide Google Maps iframe, a "More details" link with the sliding arrow, and a **crimson social chip** absolutely pinned at `left:25px; bottom:-18px` (radius 5px, `px-14 py-10`).
8. **`homepage__trending`** — `bg-dim_bg` band, "Trending Products" + View All, same 10/12-col grid as featured.
9. **`homepage__foryou`** — "Just For You" slider with its own overlay arrows (40px, white → primary on hover, `right/left:15px` ≤639px).
10. **`homepage__whyus`** — 4 USP items (Free Delivery · Money Back Guarantee · Online Support · High Quality Product) inside a `#eeeeee` panel, `rounded-[40px]`, `p-6 sm:py-[22px]`, `gap-0` grid, `col-span-6 lg:col-span-3`. Each = 35px line icon + 14px bold uppercase label, centred. ≤479px → 1 column, left-aligned.

**"View All" pill button behaviour** (`.bg-primary-effect`): `transition: all .5s`; on hover the element fills with primary from the inside out via `box-shadow: inset 0 0 0 2em primary` and the text turns white. At ≤1023px the pill is repositioned absolutely to `left:15px; bottom:50px` of the section (`.hav-title-btn { padding-bottom:110px }`).

---

## 6. Product card

```
.product-list_single
├── .product-list_single-image          (relative)
│   ├── .product-list_single-tag        absolute -left-[5px] top-[5px]·z-5·bg-primary·text-white·text-xs·px-2·py-1·rounded-[5px]
│   ├── .placeholder__img-wrapper       padding-top:100% · overflow:hidden · rounded-[5px]
│   └── .product-list_single-actions     absolute bottom-0 left-1/2 -translate-x-1/2 · flex gap-4 · pb-5 · opacity-0 → 1 (duration-500)
│        ├── a > .icon-open-eye          white, 30px
│        └── button > .icon-heart        white, 24px  (AJAX wishlist)
└── .product-list_single-content        py-2
     ├── h3 > a                          18px bold leading-6 black, mb-2
     └── .product-price                  current black + .line-through #8e8e8e ml-1
```

- **Hover**: the image `scale:1 → 1.2` (0.6s → 1s), a `#00000080` overlay fades in over 0.6s (pseudo-element, `z-index:2`), and the action row fades to `opacity:1`.
- **Struck price**: `text-decoration:none` + a real 1px `#8e8e8e` rule drawn at 48% height by `::before`.
- **Icon hover**: eye/heart turn primary, 0.5s.
- **Mobile**: title 16px/20px, price 14px/12px.
- **Category card variant**: circle image (`padding-top:133.333%`, `border-radius:150px`), zoom on hover, centred title + count, `mt-8` content offset.

---

## 7. Footer

- `.footer` is `position:relative` with `padding-top:150px` and a `::after` that renders `footer-illustrator.svg` (line-art sofa illustration) pinned across the top, full width — the illustration floats *behind/above* the footer body. Padding steps down: `100px` ≤1820px → `70px` ≤1280px → `50px` ≤1023px → `25px` ≤639px.
- `.footer__link` = `#dddddd` background, `padding:50px 0`, 12-col grid:
  - **3 cols** — logo (220px).
  - **4 cols** — contact list (location, email, phone, WhatsApp) with 20px `#8e8e8e` icons; then a social row of 40×40 brand-coloured squares (radius 2px) that invert to black on hover.
  - **5 cols** — "Subscribe to Our Newsletter" (input `rounded-[30px] px-[25px] py-3` + primary submit pill `px-[30px] py-[11px] rounded-[30px]`), then "We Accept" + payment badges.
  - **12 cols** — hairline `border-t border-[#c1c1c1] mt-[60px] pt-10`, centred flex-wrap row of 12px uppercase Raleway links (gap 16px, `lg:gap-10`).
- `.footer__copyright` — `pt-12 pb-10`, centred 14px, "© 2026 … All Rights Reserved." + "Crafted by" badge (30px logo).
- **Floating WhatsApp FAB** — fixed `bottom:90px; right:25px`, `60×60`, `#29A71A`, `rounded-full`, `z-[9999]`, 36px white glyph.
- **Cookie bar** — fixed bottom, white at 95% opacity, `py-5`, "Allow Cookies" primary button that turns white-on-primary on hover.
- **Floating inquiry form** — fixed popup (`lg:w-[30%]`, radius 5px) with floating labels, per-field red errors, SweetAlert2 toasts.
- Link underline: `.link-underline::after` grows a 2px rule from centre (0.3s ease, `width 0→100%`, `left 50%→0`); on dark surfaces the rule is white.

---

## 8. Motion inventory

| Element | Motion |
|---|---|
| Dropdown open | `growDown` — `scaleY(0→1)` from `transform-origin: top center`, 0.25s ease-in-out |
| Sticky nav / mobile nav | `slideDown` — `translateY(-100%→0)`, 0.8s ease-out |
| Modal dialogs | `fadeIn` / `fadeOut` 1s + `transition: opacity 1s` |
| Tab panels | `fadein` 0.7s ease on `.show` |
| Pulsing CTA | `pulse-border` 1.5s infinite (scale 1→1.5, opacity 1→0) |
| Spinners | `spin` 1.3s linear infinite (`.loader`); `spin` 11s infinite (decorative `.spin`) |
| Ripple | `ripple` (scale 0→25, opacity 1→0) |
| Hero slider | 1500ms transition, 3000ms autoplay, pauses on hover |
| Product image hover | `scale` 1→1.2, 0.6s → 1s |
| Card overlay + actions | `opacity` 0→1, 0.6s / 0.5s |
| Pill buttons | `box-shadow inset 0 0 0 2em primary`, 0.5s |
| Arrow links | `translateX(10px)` on hover, 0.4→0.5s |
| Link underlines | `width` + `left`, 0.3s ease |
| Icon hovers | `color`, 0.5s ease |
| Lazy images | `opacity` 0→1, 0.3s |

---

## 9. Responsive map

| Width | Changes |
|---|---|
| **≥1536** | Tailwind container max 1536 (overridden by `.container{1272px}`); `.container-fluid` 1404px |
| **≤1820** | Footer top padding 100px |
| **≤1440** | `.container-fluid` → `width:100%`, 15px gutters |
| **≤1280** | About panel inner padding 80px; footer top padding 70px |
| **≤1199** | `common-box[role=main]` → `padding:12px 0 30px`; featured/trending switch to a 12-col grid with **3** items per row; welcome heading 25px; trending band `padding-bottom:80px` |
| **≤1023** | **Desktop header/nav hidden, mobile nav shown**; header bottom border removed; `.grid` gap 30→15px; hero gains `margin-top:40px`; hero arrows hidden until hover; About red panel goes **full width** and the review-side headings turn white; featured/trending → **4** per row; branch cards stack (`flex-direction:column`); footer top padding 50px; deals row `margin-top:25px`; `.hav-title-btn` gets `padding-bottom:110px` and its pill is absolutely positioned bottom-left; **grid gap 15px** |
| **≤900** | *(project-side only)* |
| **≤767** | Hero swaps to the device slider; featured/trending → 4 per row; sitemap 2 columns; search filter becomes a bottom sheet |
| **≤639** | Hero `margin-top:0`, container gutters `0`, hero radius → 0; featured/trending → **2** per row; section titles **18px/22px**; page titles 18px/22px; footer top padding 25px; deal tiles radius 10px; product title 16px/20px; price 14px; "Just For You" arrows at 15px inset; sitemap 1 column |
| **≤479** | Mobile logo 130px; why-us → 1 column, left aligned; footer newsletter stacks vertically; branch card padding 15px; review card padding 25px |
| **≤420** | Quote icon 30px; welcome heading 18px; order buttons compress to `9px 12px` / 13px; qty buttons 32px |
| **≤350** | Listing product grids collapse to **1** column; thumb swiper max-height 250px |

Swiper slides-per-view (JS): deals `2 / 3 / 4 / 6` (640/768/1024) · arrivals & for-you `1.1 / 2 / 2.5 / 3.95 / 5` (640/768/1024/1280) · reviews `1` with `autoHeight`.

---

## 10. Components & behaviour to reproduce

- **Wishlist**: `POST /wishlist` JSON `{productId}` → SweetAlert2 toast (`top-end`, 2s, no button); button swaps icon ⇄ spinner; idempotent "already in favourites" message.
- **Newsletter**: `POST /subscribe_newsletter` form-encoded; per-field `error-<field>` spans in `text-red-500`; success toast + reset.
- **Inquiry form**: floating-label inputs, reCAPTCHA v3 (`render=` site key, action `popUpContact`), 422 validation errors mapped to fields.
- **Search**: desktop expand panel + mobile modal; suggestion dropdown links are primary-coloured with a 12px secondary line.
- **Toasts**: `Swal.mixin({toast:true, position:'top-end', showConfirmButton:false, timer:2000})`.
- **Lightbox**: Fancybox on `[data-fancybox]`, images radius 5px.
- **Read-more**: wrapper collapsed to `data-height` px with a "Read more / Show less" toggle.
- **Accordion**: 4px left border in primary @50%, `dim_bg` body, chevron rotates.
- **Filters**: range slider with primary track/thumb, custom primary checkbox (2px border, 2px tick), custom radio (primary dot, 0.2s scale-in), mobile bottom sheet `translateY(50px)→0`.
- **Rating stars**: 13px icomoon star, gold `#d4af34` for filled, `#dfdfdf` for empty.
- **SEO**: Organization JSON-LD, OG/Twitter cards, canonical, `rss.xml`, `robots max-image-preview:large`, semantic `<section>` per block.
- **Performance**: preload the first two hero images (`fetchpriority="high"`), async Google Fonts via `media="print" onload="this.media='all'"` with a `<noscript>` fallback, lazySizes for everything below the fold with `<noscript>` `<img>` copies.

---

## 11. Mapping onto Lux Sofa (Next.js 15 + Tailwind v4)

The current app uses `--primary: #9a0880` (magenta), Poppins/Cormorant/Inter and an editorial hero. To adopt this reference, change **globals.css** only — Tailwind v4 is CSS-first:

```css
@theme {
  --font-sans: 'Mulish', ui-sans-serif, system-ui, sans-serif;
  --font-display: 'Raleway', ui-sans-serif, system-ui, sans-serif;  /* headings/nav */
  --color-primary: #EE1E43;
  --color-ink: #373737;
  --color-muted: #8e8e8e;
  --color-surface: #F8F8F8;
  --color-footer: #dddddd;
}
```

Then, per component:
- `navbar.tsx` → three-tier layout; 14px bold uppercase Raleway items; 270px dropdown panels with dashed hairlines and right-hand flyouts; sticky at `scrollY > 300` with a 120px mini-logo; mobile hamburger below `lg`.
- `home-hero.tsx` → 1:2.8 banner (1400×500) with `border-radius:40px` (`0` under 640px), autoplay 3s / 1500ms, hover-revealed 40px arrow circles.
- `home-product-card.tsx` → 1:1 image, `rounded-[5px]`, crimson badge at `-left-[5px]`, 18px bold title, struck old price, hover zoom to 1.2 with a 50% black scrim and eye/heart actions fading in.
- `footer.tsx` → `#dddddd` band, 220px logo, 3/4/5 column grid, newsletter + payment row, hairline bottom nav row, WhatsApp FAB at `bottom:90px right:25px`.
- Section headings → 25px desktop / 18px mobile, Raleway 800 uppercase `tracking-wider`.
- Buttons → `rounded-[30px] px-[30px] py-[11px] text-sm uppercase`, hover fills with primary via `inset 0 0 0 2em`.

**Keep** the existing `prefers-reduced-motion` guards and the lazy-image `<noscript>` fallback pattern already in the codebase.

---

### Not covered
Product detail page, listing/search page, cart, checkout, blog, admin — analysed only where they share the homepage's tokens and components.
