# Image Compressor

Client-side browser image compressor for UtilityBox (`src/features/tools/image-compressor/`).

## Architecture

- `types.ts`: Strongly typed error codes (`ImageCompressionError`), options, and result structures.
- `constants.ts`: Limits (`20 MB`, `40 megapixels`), default quality (`82%`), and output format metadata.
- `engine.ts`: Magic-byte + MIME validation, `createImageBitmap` / `HTMLImageElement` decoding, `OffscreenCanvas` / `<canvas>` encoding, transparency flattening (`#ffffff`) for JPEG output, abort handling, and resource cleanup.
- `components/ImageCompressorTool.tsx`: Upload dropzone, format/quality controls, live status banners, side-by-side previews, accurate size delta reporting, download trigger, and object URL lifecycle management.

## Behavior & Limitations

- **Supported inputs**: JPEG, PNG, WebP (validated by both declared MIME type and file magic bytes).
- **Supported outputs**: WebP, JPEG, PNG.
- **Resource limits**: Maximum `20 MB` file size and `40 megapixels` decoded dimensions.
- **PNG quality**: PNG encoding is lossless; the quality slider is disabled when PNG is selected.
- **JPEG transparency**: Converting transparent PNG/WebP images to JPEG flattens transparency onto a `#ffffff` background.
- **Larger outputs**: If the compressed output is larger than the original file, the UI reports the actual size increase.

## Testing

- Unit tests: `src/test/imageCompressorEngine.test.ts`, `src/test/formatBytes.test.ts`
- Component tests: `src/test/ImageCompressorTool.test.tsx`
- E2E tests: `tests/e2e/image-compressor.spec.ts`
