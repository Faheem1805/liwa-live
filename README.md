# Liwa Live

**Live prototype:** https://liwa-live.vercel.app (tap "Load demo data" to try it with clearly labelled demo content) · **Check-in 2 plan:** [docs/check-in-2-plan.md](docs/check-in-2-plan.md)

**Discover the sellers and artisans of Liwa International Festival, and keep the connection after the festival ends.**

Tatweer Hackathon Edition 2 · Community track · Al Dhafra, Abu Dhabi · Team CyberSound

## Problem

Liwa International Festival at Tal Moreeb draws very large crowds: the last edition had more than 700,000 visitors over 23 days ([Abu Dhabi Media Office, Feb 2026](https://www.mediaoffice.abudhabi/en/arts-culture/liwa-international-festival-2026-liwa-2026-highlights-al-dhafra-region-as-leading-winter-tourism-destination-in-abu-dhabi/)). This edition runs **11 Dec 2026 – 2 Jan 2027**.

- **Sellers and artisans have a short window.** They get a few weeks of exposure, then the visitors go home.
- **Visitors can't see inside the tents.** They don't know what each booth sells or when demonstrations happen.
- **The connection is lost when visitors leave.** There's no easy way to find the maker again or reorder.

## Users

- **Sellers and artisans:** local craftspeople, date and food producers, perfume and oud makers, textile and art sellers.
- **Visitors:** families, tourists and residents walking the festival site, and the same people weeks later when they want to reorder.

## Features

### Built in this prototype (working)

| Feature | Status |
|---|---|
| Seller onboarding: English and optional Arabic name, category, intro, products with AED prices, multiple photos (camera or gallery, resized to 1280 px JPEG), optional 360° panorama, optional short video (under 15 MB), WhatsApp and/or Instagram, booth location picked by tapping the map | Built |
| Festival map (Leaflet + OpenStreetMap) around Tal Moreeb (approximate location), category-coloured markers, filter chips, popups with photo and "Open booth" | Built |
| Booth page: photo gallery, 360° viewer (Pannellum, with a flat scrollable fallback), video, intro, products, this seller's demonstrations, Save/Unsave, WhatsApp message with prefilled text, Instagram link | Built |
| Booth QR code that links to the booth with `?src=qr`, plus a printable bilingual QR card and a PNG download | Built |
| QR discovery tracking: arrivals through a QR link are counted as "found via Liwa Live QR", with a thank-you banner. The seller dashboard shows QR visits, views, saves and WhatsApp/Instagram taps | Built (counts are **on this device only**) |
| Events: sellers add demonstrations; the list shows "Happening now" (with progress) and "Up next", worked out from the current time | Built |
| Saved booths with "After the festival" framing and Reorder on WhatsApp / Instagram buttons | Built |
| Home: search by name, category or product, category chips, happening-now strip, booth list | Built |
| "Load demo data" (6 invented booths labelled **DEMO** with canvas placeholder images and demo events) and "Clear all data" | Built |

### Planned (not built yet)

- Shared online database, so a booth registered on one phone is visible on every visitor's phone (today the data stays on the device where it was entered)
- Cross-device analytics for sellers (QR visits, saves, WhatsApp clicks across all visitors)
- 3D booth models from a phone video (through a capture tool, shown in an embedded viewer)
- Full Arabic interface (content can already be in Arabic)

## What already exists, and how we differ

- **The official Liwa festival app** handles bookings and camping. It doesn't help visitors discover individual sellers.
- **General maps** show the festival site, but not what's inside each tent or when demonstrations happen.
- **Liwa Live** turns short festival exposure into lasting connections: saved booths, persistent seller profiles with WhatsApp contact and reorder, and per-booth QR codes that measure discovery.

## Validation plan

This is a plan. **We have no results yet.**

- Metrics: booths onboarded, QR visits "found via Liwa Live", saves, WhatsApp clicks, and contacts that sellers report after visitors leave.
- Test with at least **2 sellers and 2 visitors by 15 Dec 2026**: sellers onboard and print their QR card; visitors scan, browse, save and message.
- Collect short feedback on onboarding time, clarity of booth pages and willingness to keep using it after the festival.

## Tech stack

- Vite + React (JavaScript), plain CSS (mobile-first, warm desert palette)
- Leaflet with OpenStreetMap tiles
- idb-keyval (IndexedDB) for sellers, events, photos (JPEG data URLs) and videos (Blobs)
- localStorage for saved booths and per-booth counters
- `qrcode` for QR generation
- Pannellum for the 360° equirectangular viewer
- No backend in this version. Simple hash routing (`#/`, `#/map`, `#/booth/:id`, `#/onboard`, `#/saved`, `#/events`, `#/about`)

## Run locally

```bash
npm install
npm run dev        # development server
npm run build      # production build to dist/
npm run preview    # serve the built app
```

`vite.config.js` uses `base: './'`, so you can host `dist/` from any static host or subfolder. Booth QR codes use the current page's origin and path, so they work on whatever host serves the app. Camera capture needs HTTPS (or localhost) on most phones.

## Roadmap

1. Shared backend (for example Supabase or Azure: database, storage for photos and video, auth for sellers)
2. Real cross-device analytics for sellers
3. 3D booth capture from a phone video, with an embedded viewer
4. Arabic UI and RTL layout
5. Seller profile editing and post-festival follow-ups (for example seasonal reorders)

## AI tools used

- **Claude (Anthropic)** helped with code generation, UI copy and this README. The team reviewed and tested the output.

## Team

**Team CyberSound**, Tatweer Hackathon Edition 2

## License

MIT © 2026 Team CyberSound. Map data © OpenStreetMap contributors.
