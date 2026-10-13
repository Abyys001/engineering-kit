/**
 * Virus/malware scanning hook. The default lets everything through and says so in the result; wire
 * ClamAV (clamd INSTREAM over TCP) or a cloud scanner in production by providing FILE_SCANNER.
 */
export interface FileScanner {
  scan(object: { key: string; contentType: string; body: Uint8Array }): Promise<{ clean: boolean; engine: string; detail?: string }>
}

export const FILE_SCANNER = Symbol("FILE_SCANNER")

export class NoopScanner implements FileScanner {
  async scan() {
    return { clean: true, engine: "none" }
  }
}
