# Bharat Cafe House

A multi-page cafe and fine-dining website for Bharat Cafe House in Vijay Nagar, Indore. The homepage keeps the supplied food film as a scroll-scrubbed hero and adds the cafe story, cuisine highlights, a campaign still collage, guest reviews, and contact details. `/menu` is a separate menu page with cuisine filters and an interactive 3D menu cover. `/experience` includes live daily open status, a linked guest-photo album, ambiance and accessibility questions, inquiry-by-WhatsApp, and FAQs.

## Run locally

```sh
npm install
npm run dev
```

Vite binds to `127.0.0.1` only. Create a production build with `npm run build`.

## Business details

The address, phone, daily hours, rating and review excerpts are based on the public Google Maps listing. Menu dishes and guide prices are based on public ordering listings; the menu page includes a note that items and prices can change and should be confirmed with the cafe.

Amenities, holiday hours, coffee sourcing, dietary alternatives, booking capacity and social profiles were not confirmed. The experience page labels these as questions for the cafe rather than promising availability. The gallery links to public guest photos; its editorial covers are not presented as venue photographs.

## Preview photography

The collage and 3D gallery use representative cafe, coffee and Indian-food images hosted by Unsplash, under the [Unsplash License](https://unsplash.com/license). They are clearly marked as moodboard imagery and do not depict Bharat Cafe House. Replace them with venue-approved photography before presenting the site as an accurate visual record of the cafe. Unsplash's copyright license does not grant separate rights to any recognizable person, brand or property shown in a photo.

## Media

`public/assets/burger-scroll.mp4` is the browser scrub export: H.264 Constrained Baseline, 1280×720, 24 fps, 190 frames, all intra, no B-frames, no audio. `burger-poster.jpg` is extracted from frame 0. The supplied source video is retained under `work/` for reference.
