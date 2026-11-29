# MedAlarm poster

Project poster, 36 × 24 in (91.44 × 60.96 cm), landscape.

[![MedAlarm project poster](MedAlarm_Poster_preview.png)](MedAlarm_Poster.pdf)

| File | What it is |
|---|---|
| [`MedAlarm_Poster.pdf`](MedAlarm_Poster.pdf) | Print-ready poster (vector text, diagrams and QR code) |
| [`MedAlarm_Poster_preview.png`](MedAlarm_Poster_preview.png) | Preview image, used in the main README |
| [`latex/MedAlarm_Poster.tex`](latex/MedAlarm_Poster.tex) | LaTeX source (beamer + beamerposter) |
| [`latex/beamerposter.sty`](latex/beamerposter.sty), [`latex/beamerthemeconfposter.sty`](latex/beamerthemeconfposter.sty) | Poster template files |
| [`img/`](img) | Build photo tiles, cropped from `media/photos/` and from frames of `media/videos/medalarm-project-video.mp4` |

The CAD picture is `cad/medalarm-enclosure-assembly.png`. The block diagram, wiring diagram, phone page mock-up (drawn from the firmware's HTML) and the QR code to the project website are drawn in LaTeX (TikZ, CircuiTikZ, qrcode), so they stay sharp at any print size.

## Content

- **Problem, idea, phone use** — missed doses, the screen-free ESP32 concept, and the six steps to set a reminder from a phone.
- **How it works, CAD, build** — system block diagram, SOLIDWORKS enclosure with part sizes, and six photos from slicing to the printed box and lid.
- **Specifications, wiring, firmware logic** — pin map with schematic, and what the v1 firmware does for each event.
- **Status, testing plan, design choice, next steps, references** — testing is still in progress, so the poster claims no measured results.

## Rebuild

From `poster/latex/`:

```
tectonic MedAlarm_Poster.tex
```

[Tectonic](https://tectonic-typesetting.github.io) (XeLaTeX) downloads the packages it needs; this is how the PDF in this folder was built. `xelatex` or `pdflatex` from TeX Live / MiKTeX (run twice) should also work. Copy the resulting `MedAlarm_Poster.pdf` up into `poster/`.

## Credits

Layout based on the [stanford_beamer_poster](https://github.com/sanhacheong/stanford_beamer_poster) template by Sanha Cheong, MIT License (see [`latex/LICENSE-template.txt`](latex/LICENSE-template.txt)). Unofficial template, not affiliated with Stanford University; its Stanford logos are not used.
