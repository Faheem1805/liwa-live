# Check-in 2 plan (submitted text)

Liwa Live: find local sellers at Liwa International Festival, and keep buying from them after it ends

Problem: Liwa International Festival runs from 11 Dec 2026 to 2 Jan 2027. Local sellers and artisans get a short window to reach visitors. Visitors do not know what is inside each tent or when demonstrations happen, so they walk past sellers they would like, and once they leave the connection is lost.

What we will build (web app, no install):
1. Seller onboarding in about 5 minutes: booth photos or a short video, a 30-second intro, products and a WhatsApp or Instagram link.
2. Booth view: a 360 photo or 3D model made from the seller's phone video, with a plain-photo fallback for slow mobile data.
3. Live festival map with every booth and a "happening now / next" list of demonstrations that sellers update from their phone.
4. Saved booths: visitors keep a list; a QR code at each booth records visits that came through Liwa Live.
5. After the festival: saved booths stay online so visitors can message or reorder from the seller.

Steps:
10 Dec: repo, data model, seller form and map with sample booths deployed.
11-14 Dec: onboard real sellers at the festival, add 360/3D views and live events.
15 Dec: tested with at least 2 sellers and 2 visitors.
16-19 Dec: measurements, fixes, demo video, deck, partner proof.

How we will prove it: booths onboarded, views per booth, QR visits marked "found via Liwa Live", saved booths and WhatsApp clicks, and contacts or sales that sellers report after visitors leave.

Target partners: participating sellers and artisans at the festival.

Stack: React web app, Leaflet map, FastAPI, PostgreSQL, Azure storage, a phone-video-to-3D capture tool for booth models.
