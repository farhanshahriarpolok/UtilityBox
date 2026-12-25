import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ImageCompressorTool } from '@/features/tools/image-compressor/components/ImageCompressorTool';
import * as engine from '@/features/tools/image-compressor/engine';
import * as downloadUtils from '@/utils/download';

const PNG_HEADER = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
]);

describe('ImageCompressorTool component', () => {
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  beforeEach(() => {
    let counter = 0;
    URL.createObjectURL = vi.fn(() => `blob:mock-url-${++counter}`);
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    vi.restoreAllMocks();
  });

  it('rejects invalid files with an accessible error message', async () => {
    const user = userEvent.setup();
    render(<ImageCompressorTool />);

    const input = screen.getByLabelText('Select image file');
    const badFile = new File(['not an image'], 'notes.txt', { type: 'text/plain' });

    fireEvent.change(input, { target: { files: [badFile] } });

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/Unsupported file format/i);

    await user.click(screen.getByRole('button', { name: /Upload image/i }));
  });

  it('supports upload, format/quality selection, compression, download, and restart', async () => {
    const user = userEvent.setup();
    vi.spyOn(engine, 'validateImageFile').mockResolvedValue('image/png');

    let resolveCompress!: (value: Awaited<ReturnType<typeof engine.compressImage>>) => void;
    vi.spyOn(engine, 'compressImage').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveCompress = resolve;
        }),
    );
    const downloadSpy = vi.spyOn(downloadUtils, 'downloadBlob').mockImplementation(() => {});

    render(<ImageCompressorTool />);

    const input = screen.getByLabelText('Select image file');
    const pngFile = new File([PNG_HEADER], 'sample.png', { type: 'image/png' });
    Object.defineProperty(pngFile, 'size', { value: 2048 });

    fireEvent.change(input, { target: { files: [pngFile] } });

    expect(await screen.findByText('sample.png')).toBeInTheDocument();
    expect(screen.getByText(/Original size: 2\.0 KB/i)).toBeInTheDocument();

    // Selecting PNG disables the quality slider
    await user.click(screen.getByRole('button', { name: 'PNG' }));
    expect(screen.getByLabelText('Compression quality')).toBeDisabled();
    expect(screen.getByText(/PNG is lossless/i)).toBeInTheDocument();

    // Selecting JPEG on a PNG shows transparency warning and re-enables quality
    await user.click(screen.getByRole('button', { name: 'JPEG' }));
    expect(screen.getByLabelText('Compression quality')).not.toBeDisabled();
    expect(screen.getByText(/Transparency will be flattened/i)).toBeInTheDocument();

    // Trigger compression and verify processing state
    await user.click(screen.getByRole('button', { name: 'Compress Image' }));
    expect(screen.getByRole('button', { name: 'Compressing...' })).toBeDisabled();

    const outputBlob = new Blob([new Uint8Array(1024)], { type: 'image/jpeg' });
    resolveCompress({
      blob: outputBlob,
      objectUrl: 'blob:mock-output-url',
      inputMime: 'image/png',
      outputFormat: 'image/jpeg',
      outputFilename: 'sample-compressed.jpg',
      originalSize: 2048,
      compressedSize: 1024,
      width: 200,
      height: 150,
      hadTransparencyFlattened: true,
    });

    expect(await screen.findByText('3. Compression result')).toBeInTheDocument();
    expect(screen.getByText(/Saved 1\.0 KB \(50% smaller\)/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Download JPEG' }));
    expect(downloadSpy).toHaveBeenCalledWith(outputBlob, 'sample-compressed.jpg');

    await user.click(screen.getByRole('button', { name: 'Compress another image' }));
    await waitFor(() => {
      expect(screen.queryByText('3. Compression result')).not.toBeInTheDocument();
    });
  });
});
