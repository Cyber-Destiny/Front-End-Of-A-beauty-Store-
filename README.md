# Divine Grace Hotel — Omu-Aran (concept demo)

A single-page hotel website: hero slideshow, booking bar with WhatsApp confirmation,
rooms, 360° virtual room tours, dining, experiences, offers, events, gallery, contact and map.

Plain HTML/CSS/JS — open `index.html` in a browser, or host the folder anywhere.

## Before showing the hotel

- **Photos:** everything in `images/` is a labelled placeholder. Replace each file with a real
  photo and update the file name in `index.html` (and in `ROOMS` in `script.js` for room photos).
- **Contact details:** edit the `HOTEL` block at the top of `script.js` (phone, WhatsApp, email,
  address, social links). The current values are dummies.
- **Rooms and rates:** edit the `ROOMS` list in `script.js`. Names, rates and features are samples.
- **Copy:** amenities, opening hours, offers and event capacities in `index.html` are sample text
  to be confirmed with the hotel.
- **Virtual tours:** the tour currently shows drawn sample rooms. For each room, take one 360°
  photo of the bedroom and one of the bathroom (2:1 equirectangular JPG, e.g. from a 360 camera or
  a phone 360 app), save them in `images/tours/`, and set the paths in `TOUR_PHOTOS` at the top of
  `tour.js`. Door-marker positions are in `TOUR_HOTSPOTS`. The tour needs the site to be served
  over http(s) (any host), not opened as a local file.

The 360° viewer is [Pannellum](https://pannellum.org) (MIT), bundled in `vendor/`.
