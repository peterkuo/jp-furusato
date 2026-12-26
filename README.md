# Furusato Tax Cap & 5-City Tracker (JP) (`v001 · Beta`)

> **Region scope (A): Japan (`JP`)** — Tailored specifically for Japan's Furusato Nozei (ふるさと納税) tax credit system and One-Stop Exception (ワンストップ特例制度).

- Live URL: <https://peterkuo.github.io/jp-furusato/>
- Public Directory: <https://peterkuo.github.io/webApps/>

## What it does

- **Safe Cap Estimator**: Estimates your Furusato Nozei donation cap from gross annual salary, spouse/dependent deductions, iDeCo contributions, and mortgage tax credit (Year 1 vs. Year 2+), applying a default **90% safety margin** (adjustable 85% / 90% / 95% / 100%).
- **5-City One-Stop Tracker**: Logs donations per year, automatically deduplicates repeated donations to the same municipality toward the **5-municipality One-Stop Exception limit**, and warns if 6+ municipalities require a Tax Return (確定申告).
- **Jan 10 Deadline Countdown & Checklist**: Live countdown to the next **Jan 10 arrival deadline** (`1月10日必着`) plus a My Number / ID / submission checklist.
- **100% Local & Offline**: Zero server uploads, zero runtime external CDNs, works offline as an installed PWA or downloaded standalone `offline.html` (`Ctrl+S` / `⌘S` / `? → Download offline HTML`).

## Disclaimer

Calculations use 2025/2026 standard salary & resident tax brackets with ~15% estimated social insurance for local estimation reference only. This tool does **not** provide formal tax or legal advice; verify your exact limit with your withholding slip (源泉徴収票) or local tax office.

## Languages

Per the region-locked `(A)` UI policy, in-app UI supports **Japanese (`ja`)** and **English (`en`)**; other browser languages default to English.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under `/jp-furusato/` with no URL parameters, personal inputs, or tracking in offline/local copies.

## Development

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
