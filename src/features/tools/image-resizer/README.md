# Image Resizer

Client-side browser image resizer (`src/features/tools/image-resizer/`).

## Features & Implementation
- Reuses `validateImageFile` and `decodeImageFile` from Image Compressor (`20 MB` and `40 megapixel` limits, magic-byte + MIME validation).
- Custom width/height inputs, aspect ratio lock/unlock, dimension presets (`1920×1080`, `1280×720`, `1080×1080`, `800×600`, `50% scale`), and explicit upscaling warning.
- Preserves PNG/WebP transparency; flattens transparency onto `#ffffff` for JPEG output.
- Verifies output MIME type and releases canvas/bitmap/object URLs cleanly.

## Limitations & Testing
- Maximum `10,000` px per side and `40 megapixels` total.
- Unit tests: `src/test/imageResizer.test.ts`; E2E: `tests/e2e/all-tools.spec.ts`.
