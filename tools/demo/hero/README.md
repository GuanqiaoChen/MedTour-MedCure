# Home page slideshow assets

Scripts used to make the files in `site/public/demo/hero/` and the HD versions of the hospital photos.
Paths at the top of each script point to the temporary working folder they ran in; change them before running again.

| Script | Output |
| --- | --- |
| `glass_film.py` | `glass-film.mp4` / `glass-film-sm.mp4`: Pexels clips plus the purchased Shenzhen timelapse, hard cuts, slow push-in, one shared grade |
| `escort_upscale.py` | `escort.jpg`: "Guidance Through a Modern Hospital Corridor" upscaled 1.5x at low strength, faces kept as they are |
| `doctor_panes.py` | `doc-p0.jpg` to `doc-p3.jpg`: one Pexels studio portrait per glass pane, on one shared backdrop tone |
| `hd_upscale.py` | 2x Stable Diffusion upscales of the small hospital photos in `media/img` and `demo/hospitals` |
| `sdtools.py` | Shared helpers (Realistic Vision 5.1 img2img, tiled upscale) |

Video and photo sources are listed on `/image-credits`.
