export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export async function validateUploadedFile(file: File): Promise<FileValidationResult> {
  // 1. Size check
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File size exceeds the 10 MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`,
    };
  }

  // 2. Extension check
  const name = file.name.toLowerCase();
  const validExtensions = ['.json', '.pdf', '.xlsx', '.txt'];
  const hasValidExt = validExtensions.some((ext) => name.endsWith(ext));

  if (!hasValidExt) {
    return {
      valid: false,
      error: 'Unsupported file format. Please upload .json, .pdf, .xlsx, or .txt files.',
    };
  }

  // 3. Magic bytes inspection (read first 8 bytes)
  try {
    const slice = file.slice(0, 8);
    const buffer = await slice.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    if (name.endsWith('.pdf')) {
      // PDF header: %PDF- (0x25, 0x50, 0x44, 0x46, 0x2D)
      const isPdf =
        bytes[0] === 0x25 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x44 &&
        bytes[3] === 0x46 &&
        bytes[4] === 0x2d;

      if (!isPdf) {
        return {
          valid: false,
          error: 'File extension is .pdf but binary magic bytes do not match a valid PDF header.',
        };
      }
    } else if (name.endsWith('.xlsx')) {
      // XLSX is a ZIP container: PK\x03\x04 (0x50, 0x4B, 0x03, 0x04)
      const isZip =
        bytes[0] === 0x50 &&
        bytes[1] === 0x4b &&
        bytes[2] === 0x03 &&
        bytes[3] === 0x04;

      if (!isZip) {
        return {
          valid: false,
          error: 'File extension is .xlsx but binary magic bytes do not match an Excel ZIP container.',
        };
      }
    } else if (name.endsWith('.json') || name.endsWith('.txt')) {
      // Check for binary executable bytes (e.g. ELF, PE/MZ, Mach-O)
      if (bytes[0] === 0x4d && bytes[1] === 0x5a) {
        // Windows PE/EXE
        return { valid: false, error: 'Suspicious executable payload detected in text file.' };
      }
      if (bytes[0] === 0x7f && bytes[1] === 0x45 && bytes[2] === 0x4c && bytes[3] === 0x46) {
        // Linux ELF
        return { valid: false, error: 'Suspicious binary executable detected in text file.' };
      }
    }

    return { valid: true };
  } catch (err: any) {
    return { valid: false, error: `Could not verify file integrity: ${err.message}` };
  }
}
