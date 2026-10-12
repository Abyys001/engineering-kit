// Drag-event handling pattern (native DragEvent, not react-dropzone) adapted from KokonutUI's
// file-upload.tsx (MIT) sources/web/kokonutui@83eec6d — rebuilt multi-file, with caller-driven
// progress/state instead of the upstream's internal fake-upload simulation.
"use client"

import { File as FileIcon, Trash2, UploadCloud } from "lucide-react"
import { type DragEvent, useEffect, useId, useRef, useState } from "react"

import { cn } from "@/lib/utils"

export interface DropzoneFile {
  id: string
  file: File
  /** 0-100. Omit while queued; the parent drives this from its own upload call. */
  progress?: number
  error?: string
}

export interface FileDropzoneProps {
  files: DropzoneFile[]
  onFilesAdded: (files: File[]) => void
  onFileRemove: (id: string) => void
  accept?: string[]
  maxFileSize?: number
  multiple?: boolean
  disabled?: boolean
  label?: string
  className?: string
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B"
  const units = ["B", "KB", "MB", "GB"]
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  return `${(bytes / 1024 ** exponent).toFixed(exponent === 0 ? 0 : 1)} ${units[exponent]}`
}

function isImage(file: File) {
  return file.type.startsWith("image/")
}

/** Creates and revokes an object URL for an image preview, scoped to the file's lifetime. */
function useObjectUrl(file: File): string | null {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    const next = URL.createObjectURL(file)
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [file])
  return url
}

function FilePreview({ file }: { file: File }) {
  const url = useObjectUrl(file)
  if (!url) return <div className="size-8 shrink-0 animate-pulse rounded-sm bg-surface-sunken" />
  return <img src={url} alt="" className="size-8 shrink-0 rounded-sm object-cover" />
}

/**
 * Drag/drop + click-to-browse file upload. Validates accept/size client-side before calling
 * `onFilesAdded`; upload itself and per-file `progress` are owned by the parent.
 */
export function FileDropzone({ files, onFilesAdded, onFileRemove, accept, maxFileSize, multiple = true, disabled, label = "Drop files here or click to browse", className }: FileDropzoneProps) {
  const [dragging, setDragging] = useState(false)
  const [rejectionError, setRejectionError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const inputId = useId()

  function validate(candidate: File): string | null {
    if (accept && accept.length > 0 && !accept.some((type) => candidate.type === type || candidate.name.toLowerCase().endsWith(type))) {
      return `${candidate.name}: unsupported file type`
    }
    if (maxFileSize && candidate.size > maxFileSize) {
      return `${candidate.name}: exceeds ${formatBytes(maxFileSize)}`
    }
    return null
  }

  function handleFiles(fileList: FileList | null) {
    if (!fileList || disabled) return
    const incoming = Array.from(fileList)
    const errors: string[] = []
    const accepted: File[] = []
    for (const file of incoming) {
      const error = validate(file)
      if (error) errors.push(error)
      else accepted.push(file)
    }
    setRejectionError(errors[0] ?? null)
    if (accepted.length > 0) onFilesAdded(multiple ? accepted : accepted.slice(0, 1))
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    if (!disabled) handleFiles(event.dataTransfer.files)
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        aria-describedby={rejectionError ? `${inputId}-error` : undefined}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(event) => {
          if (!disabled && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragOver={(event) => {
          event.preventDefault()
          if (!disabled) setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border px-6 py-8 text-center transition-colors",
          dragging && "border-brand bg-brand-subtle",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <UploadCloud className="size-6 text-fg-subtle" aria-hidden="true" />
        <p className="text-body text-fg">{label}</p>
        {accept && <p className="text-micro text-fg-subtle">{accept.join(", ")}</p>}
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          multiple={multiple}
          accept={accept?.join(",")}
          disabled={disabled}
          onChange={(event) => {
            handleFiles(event.target.files)
            event.target.value = ""
          }}
          className="sr-only"
        />
      </div>
      {rejectionError && (
        <p id={`${inputId}-error`} role="alert" className="text-caption text-danger">
          {rejectionError}
        </p>
      )}

      {files.length > 0 && (
        <ul className="flex flex-col gap-2">
          {files.map((entry) => (
            <li key={entry.id} className="flex items-center gap-3 rounded-md border border-border bg-surface px-3 py-2">
              {isImage(entry.file) ? (
                <FilePreview file={entry.file} />
              ) : (
                <FileIcon className="size-8 shrink-0 text-fg-subtle" aria-hidden="true" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-caption font-medium text-fg">{entry.file.name}</p>
                <p className="text-micro text-fg-subtle">{formatBytes(entry.file.size)}</p>
                {entry.progress != null && entry.progress < 100 && !entry.error && (
                  <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-surface-sunken">
                    <div className="h-full bg-brand transition-all" style={{ width: `${entry.progress}%` }} />
                  </div>
                )}
                {entry.error && <p className="text-micro text-danger">{entry.error}</p>}
              </div>
              <button
                type="button"
                onClick={() => onFileRemove(entry.id)}
                aria-label={`Remove ${entry.file.name}`}
                className="shrink-0 text-fg-subtle hover:text-danger focus-visible:outline-2 focus-visible:outline-ring"
              >
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
