import { FileFormat } from '../types/index.js';

/**
 * Detect file format by inspecting magic bytes
 */
export function detectFormat(buffer: Buffer): FileFormat {
  if (buffer.length < 2) {
    return 'text';
  }

  // Check for gzip magic bytes (1f 8b)
  if (buffer[0] === 0x1f && buffer[1] === 0x8b) {
    return 'gzip';
  }

  // Check for zip magic bytes (50 4b - "PK")
  if (buffer[0] === 0x50 && buffer[1] === 0x4b) {
    return 'zip';
  }

  // Check for gob encoding markers
  // Gob typically starts with specific byte patterns
  // The gob format starts with a type definition, often 0x0e or 0x0f for common types
  // This is a heuristic - if it looks binary and isn't gzip/zip, assume gob
  const isBinary = buffer.slice(0, Math.min(512, buffer.length)).some(byte =>
    byte < 0x20 && byte !== 0x09 && byte !== 0x0a && byte !== 0x0d
  );

  if (isBinary) {
    return 'gob';
  }

  // Default to text format
  return 'text';
}
