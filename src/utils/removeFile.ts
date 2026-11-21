import { unlink } from "node:fs/promises";

/**
 * Safely delete a single uploaded file during error cleanup or entity removal.
 *
 * - `null` / `undefined` / empty paths are ignored.
 * - `ENOENT` (file already gone) is treated as success. Cleanup must never turn
 *   "the file is already deleted" into a server error (500).
 * - Any other filesystem error is logged (so it is not silently lost) but is
 *   NOT re-thrown, so a cleanup failure can never mask the original error that
 *   triggered the cleanup in the first place.
 */
export async function removeFile(
  filePath: string | null | undefined,
): Promise<void> {
  if (!filePath) return;

  try {
    await unlink(filePath);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;

    if (code === "ENOENT") {
      // File does not exist (already removed, or never written) — nothing to do.
      return;
    }

    console.error(`[removeFile] Failed to remove "${filePath}":`, error);
  }
}
