<!-- cinematic-vfx-2026:begin -->
<p align="center"><img src="./readme-vfx/cinematic-2026.svg" width="100%" alt="Project-specific animated artwork" /></p>

<div align="center">

*Every petal carries a name. Every star remembers it.*

[**Enter the flower universe**](https://divyabharathi2006.github.io/petals_Rose/)

</div>

## A three-act visual sequence

**Act I — Bloom.** Multilingual words form a flower.  
**Act II — Collapse.** The flower becomes a luminous core.  
**Act III — Nova.** Text fragments scatter and reassemble.

<!-- cinematic-vfx-2026:end -->

<div align="center">
  <img src="./assets/petals-nova.svg" width="100%" alt="Petals Rose — animated cosmic flower and text supernova" />
  <h1>🌹 PETALS_ROSE</h1>
  <p><i>Every petal carries a name. Every star remembers it.</i></p>
  <h3>Divyabharathi · திவ்யபாரதி</h3>
  <a href="https://divyabharathi2006.github.io/petals_Rose/"><img src="https://img.shields.io/badge/Launch-Live_Experience-ec528f?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Launch website" /></a>
  <br/>
  <img src="https://img.shields.io/badge/HTML5-e34f26?style=flat-square&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-663399?style=flat-square&logo=css&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/JavaScript-f7df1e?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript" />
  <img src="https://img.shields.io/badge/Canvas-2D-ef83b6?style=flat-square" alt="Canvas 2D" />
  <br/><br/>
  <a href="#-the-cinematic-sequence">Sequence</a> · <a href="#-text-supernova">Supernova</a> · <a href="#-run-locally">Run locally</a>
</div>

---

## ✦ The concept

A live, procedural flower garden built from multilingual renderings of **Divyabharathi**. Every flower blooms, rotates, and reveals the words on its own curved surfaces. The flower then collapses into a luminous core and scatters into thousands of text fragments that reassemble into the name.

| Flower particles | Flower modes | Language entries | Text ejecta |
| :---: | :---: | :---: | :---: |
| **22,186** | **14** | **117 + Morse** | **Up to 140** |

No video playback, framework, backend, or external graphics library is required.

## 🎬 The cinematic sequence

```mermaid
flowchart LR
  A[Gather] --> B[Unfurl]
  B --> F[Full flower orbit]
  F --> G[Collapse]
  G --> H[Text supernova]
  H --> I[Name reveal]
  classDef rose fill:#542239,stroke:#ef8ab7,color:#fff0f6
  classDef nova fill:#30204a,stroke:#bba0ff,color:#fff0ff
  class B,F rose
  class G,H,I nova
```

| Time | Scene |
| --- | --- |
| 00–10 s | Word gathering and petal unfurling |
| 10–26 s | Full flower orbit and cinematic bloom passes |
| 26–33 s | Final orbit before collapse |
| 33–36.5 s | Energy collapse |
| 36.5–43 s | Expanding text supernova and word nebula |
| 43–50 s | Bilingual name assembly and reveal |

## 🌿 Flower presentation

This version keeps the camera focused on the whole flower instead of entering petal and stem macro modes. The experience now prioritizes a cleaner bloom, stronger orbit shots and a larger transition into the text supernova.

## ✹ Text supernova

The lightweight supernova uses at most 140 word particles sampled from the multilingual name catalog and colour palettes, not square debris. Rendering starts at 140 and reduces to as few as the number of distinct spellings (35 in the current catalog) when frame rendering is slow. The first complete cycle contains all distinct spellings, including Morse. Larger foreground words use pre-rendered glow and remain readable. The explosion now mixes multiple font styles so the supernova feels richer and more cinematic. A cached gas texture, a short flash and a single shockwave complement the text ejecta. The fragments gather into a bilingual text mask and resolve into the final name.

## ⚡ Supernova performance

- Font sprites and their glow are generated once per flower selection and reused.
- Hard cap of 140 text fragments, with downward-only adaptation during playback.
- Cached full-flower frame for the collapse instead of redrawing 22,186 particles each frame.
- Collapse and explosion render at no more than 640 × 480 physical pixels; normal resolution returns for the final name reveal.
- Three cached cloud sprites at most, one shockwave, no per-word transforms or live shadows.
- Reduced live source panel refresh frequency during the finale.

Actual frame rates depend on the browser and hardware.

## 🌸 Flower collection

Rose · Lotus · Jasmine · Sunflower · Daisy · Tulip · Lily · Orchid · Hibiscus · Marigold · Peony · Cherry blossom · Lavender · Camellia.

Each flower uses a different geometry and palette. The catalog contains approximate transliterations of a proper name, with some shared spellings, plus Morse encoding; it is not a universal translation database.

## 🎮 Controls

| Control | Action |
| --- | --- |
| Flower selector | Change species |
| Full flower | Pause on a full view |
| Cinematic | Resume automatic camera sequence |
| Text Supernova | Jump to the finale |
| Space / click canvas | Pause or play |
| R | Replay |
| Timeline / speed | Seek or adjust playback |
| Fullscreen | Immersive view |

The live source panel displays actual source functions and catalog entries, not a step-by-step debugger.

## 🚀 Run locally

Open `index.html` in Chrome, Edge or Firefox, or run:

```bash
python -m http.server 8000
```

Visit `http://localhost:8000`.

## 🌐 GitHub Pages

In the `petals_Rose` repository, open **Settings → Pages → Deploy from a branch**, select `main` and `/ (root)`, and save. The launch button points to `https://divyabharathi2006.github.io/petals_Rose/` and becomes usable after Pages deployment.

## 📂 Project structure

```text
petals_Rose/
├── index.html
├── style.css
├── languages.js
├── garden.js
├── README.md
└── assets/
    └── petals-nova.svg
```

All visuals are generated live. The flower shapes and cosmic finale are artistic approximations, not botanical or astronomical simulations. Performance and script glyph coverage depend on the device and installed fonts. The banner's SVG animations depend on viewer support.

<div align="center"><b>✦ One name. An entire universe. ✦</b></div>
