import { type DynamicModule, Module, type Provider } from "@nestjs/common"

import { FilesController } from "./files.controller"
import { FilesProcessor } from "./files.processor"
import { FILE_SCANNER, type FileScanner, NoopScanner } from "./scanner"
import { STORAGE_OPTIONS, type StorageOptions, StorageService } from "./storage.service"

@Module({})
export class FileStorageModule {
  static forRoot(options: StorageOptions & { scanner?: FileScanner; worker?: boolean }): DynamicModule {
    const providers: Provider[] = [
      { provide: STORAGE_OPTIONS, useValue: options },
      { provide: FILE_SCANNER, useValue: options.scanner ?? new NoopScanner() },
      StorageService,
      ...(options.worker === false ? [] : [FilesProcessor]),
    ]
    return { module: FileStorageModule, controllers: [FilesController], providers, exports: [StorageService] }
  }
}
