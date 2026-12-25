# UtilityBox Tools Reference

All eight MVP tools run locally in the user's browser.

## 1. Image Compressor (`/tools/image-compressor`)
- **Purpose**: Reduce image file size while balancing visual quality.
- **Inputs**: JPEG, PNG, WebP (validated by declared MIME type and 12-byte magic-byte signature).
- **Outputs**: WebP, JPEG, or PNG (`blob:` preview + downloadable file).
- **Browser APIs**: `File.slice().arrayBuffer()`, `createImageBitmap` (with `HTMLImageElement` fallback), `OffscreenCanvas.convertToBlob` / `HTMLCanvasElement.toBlob`, `URL.createObjectURL`.
- **Known Limits**: Max `20 MB` input file size; max `40 megapixels` decoded dimensions; PNG is lossless (quality slider disabled); JPEG flattens transparency onto `#ffffff`.

## 2. Image Resizer (`/tools/image-resizer`)
- **Purpose**: Resize images to custom pixel dimensions or presets.
- **Inputs**: JPEG, PNG, WebP (reuses magic-byte and MIME validation).
- **Outputs**: PNG, WebP, or JPEG (`blob:` preview + downloadable file).
- **Browser APIs**: `createImageBitmap` / `HTMLImageElement`, `OffscreenCanvas` / `HTMLCanvasElement` with `imageSmoothingQuality = 'high'`.
- **Known Limits**: Max `20 MB` input; max `10,000` px per side; max `40 megapixels` target area; explicit warning when upscaling; JPEG flattens transparency onto `#ffffff`.

## 3. QR Code Generator (`/tools/qr-generator`)
- **Purpose**: Generate scannable QR codes from text or URLs.
- **Inputs**: Plain text or URL (`1`–`2,000` characters), size (`192`–`512` px), error correction (`L`/`M`/`Q`/`H`), foreground/background hex colors.
- **Outputs**: PNG DataURL preview, downloadable PNG and SVG files, copyable input text.
- **Browser APIs / Libraries**: `qrcode` (`toDataURL`, `toString` SVG), `Blob`, `navigator.clipboard.writeText`.
- **Known Limits**: Max `2,000` characters; warns when color contrast ratio is below `3:1`.

## 4. Word Counter (`/tools/word-counter`)
- **Purpose**: Analyze text counts and estimated reading time in real time.
- **Inputs**: Any plain or multilingual text (English, Bangla, Unicode, emoji).
- **Outputs**: Words, characters, characters without spaces, sentences, paragraphs, reading time (`200 WPM`).
- **Browser APIs**: `Intl.Segmenter` (`grapheme`, `word`, `sentence`) with Unicode regex fallbacks.
- **Known Limits**: Reading time is an estimate based on 200 words per minute.

## 5. JSON Formatter (`/tools/json-formatter`)
- **Purpose**: Validate, pretty-print (`2` or `4` spaces), and minify JSON.
- **Inputs**: Any JSON object, array, or primitive value.
- **Outputs**: Formatted or minified JSON text, line count, byte size, and syntax error position when invalid.
- **Browser APIs**: Native `JSON.parse`, `JSON.stringify`, `TextEncoder`, `navigator.clipboard.writeText`.
- **Known Limits**: Very large payloads are bounded by browser tab memory.

## 6. Age Calculator (`/tools/age-calculator`)
- **Purpose**: Compute exact calendar age, total days lived, and next birthday countdown.
- **Inputs**: Date of birth (`YYYY-MM-DD`).
- **Outputs**: Years, months, days, total days lived, next birthday date and countdown.
- **Browser APIs**: `Date` / `Date.UTC` calendar arithmetic (no `365`-day division).
- **Known Limits**: Uses the user's local system date as the reference date; Feb 29 leap-year birthdays are observed on Feb 28 in non-leap years.

## 7. Unit Converter (`/tools/unit-converter`)
- **Purpose**: Convert Length, Weight / Mass, Temperature (`°C`, `°F`, `K`), and Volume units.
- **Inputs**: Finite numeric value, source unit, target unit.
- **Outputs**: Formatted conversion result with unit symbols.
- **Browser APIs**: Pure JavaScript arithmetic (`toPrecision(10)` / `toExponential(6)`).
- **Known Limits**: Volume imperial units use US customary definitions.

## 8. Typing Speed Test (`/tools/typing-speed-test`)
- **Purpose**: Measure typing speed (WPM) and accuracy on `30s` and `60s` timed tests.
- **Inputs**: Keyboard input against built-in local passages.
- **Outputs**: Live WPM (`(correctChars / 5) / elapsedMinutes`), accuracy %, error count, and final summary.
- **Browser APIs**: `window.setInterval` / `window.clearInterval`.
- **Known Limits**: Uses curated local passages only; no external persistence or leaderboards.
