# Mascot sources

Original exports live here and are **not shipped**. `public/` is what Vite copies
into the build, and these total ~55 MB.

`npm run mascots` turns each one into a trimmed 512px WebP in `public/mascots/`
(about 430 KB for all sixteen). Components address them by slug through
`<Mascot expression="…" />`.

## Why the pipeline exists

Each "SVG" is really **two embedded PNGs** (artwork + alpha mask) behind filters,
so it is raster art inside an SVG wrapper: heavy, and impossible to recolor like
an icon. The conversion trims the transparent margin, which is why the exported
sizes differ per pose.

## Two files need a browser

`puppy-eyes-love` and `sad` exceed libxml2's attribute limit (their base64
payload is over 10 MB), so librsvg refuses them and `npm run mascots` reports
them as failures. Rasterise those in a browser instead — draw the source to a
canvas at 512px, trim the alpha bounds, export WebP — and drop the result into
`public/mascots/`. Everything else is automated.

## Windows gotcha

`public/Mascots` and `public/mascots` are the **same folder** (NTFS is
case-insensitive). Dropping a new source SVG in `public/Mascots/` puts it among
the published WebPs, so deleting that folder to tidy up takes the published art
with it. Move sources to `design/mascots/` first, and never delete the output
folder to clean up.

## Using it

One mascot per screen, at moments that carry emotion (empty, success, error,
not-found), plus the decorative corner mascot on the Garden, Explore and My Shelf
pages (`PageMascot`, one expression per page in `pageMascots.ts`). The artwork
reads on both the light and the Stargaze card, so no special dark-mode treatment
is needed.
