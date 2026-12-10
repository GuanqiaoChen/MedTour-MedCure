# Health Screening Programs 2027: illustration and download

## Banner illustration

`screening_scene.py` builds the clay-style doctor and patient scene in Blender and renders it with a transparent background.

```
blender -b --factory-startup -P screening_scene.py -- out.png 1600 900 160
```

Convert the render to WebP (quality 90) and save it as `site/public/demo/checkups/screening-scene.webp`.

## Downloadable table

`site/public/downloads/health-screening-programs-2027.png` is a 2x screenshot of the `#hsp-poster` element on `/specialties/health-checkups`. Re-export it whenever `PROGRAMS` or `TESTS` in `site/src/data/cn/checkups.ts` change:

1. Run the dev server.
2. Open the page in Playwright with `deviceScaleFactor: 2`.
3. Hide `.hsp-dl` and `.wa-float`, set `#hsp-poster` to `zoom: 1` and `.hsp-fit` to `width: 1280px`.
4. Take an element screenshot of `#hsp-poster` and save it as PNG.
