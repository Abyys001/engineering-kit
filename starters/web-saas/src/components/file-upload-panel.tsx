"use client"

import { Download } from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"

import { FileDropzone, type DropzoneFile } from "@/components/forms/file-dropzone"
import { Badge } from "@/components/ui/badge"
import {
  useFilesControllerComplete,
  useFilesControllerCreateUpload,
  useFilesControllerDownload,
  useFilesControllerGet,
} from "~/api/generated/files/files"
import { isProblem } from "~/api/problem"
import { putToStorage } from "~/lib/upload"

const ACCEPT = ["image/png", "image/jpeg", "image/webp", "application/pdf"]
const MAX_BYTES = 25 * 1024 * 1024

// Files are not linked to projects server-side yet, so each project remembers its own uploads locally.
const storeKey = (projectId: string) => `workroom.files.${projectId}`

function useStoredIds(projectId: string) {
  const [ids, setIds] = useState<string[]>([])
  useEffect(() => {
    try {
      setIds(JSON.parse(localStorage.getItem(storeKey(projectId)) ?? "[]") as string[])
    } catch {
      setIds([])
    }
  }, [projectId])
  const add = useCallback(
    (id: string) =>
      setIds((prev) => {
        const next = [id, ...prev]
        localStorage.setItem(storeKey(projectId), JSON.stringify(next))
        return next
      }),
    [projectId],
  )
  return [ids, add] as const
}

export function FileUploadPanel({ projectId, canUpload }: { projectId: string; canUpload: boolean }) {
  const [ids, remember] = useStoredIds(projectId)
  const [active, setActive] = useState<DropzoneFile[]>([])
  const createUpload = useFilesControllerCreateUpload()
  const complete = useFilesControllerComplete()

  async function upload(file: File) {
    const item: DropzoneFile = { id: crypto.randomUUID(), file, progress: 10 }
    const patch = (changes: Partial<DropzoneFile>) => setActive((all) => all.map((f) => (f.id === item.id ? { ...f, ...changes } : f)))
    setActive((all) => [...all, item])
    try {
      // 1. presign  2. PUT the bytes to storage  3. tell the API it landed (it verifies size/type, then scans).
      const presigned = await createUpload.mutateAsync({ data: { filename: file.name, contentType: file.type, size: file.size } })
      patch({ progress: 40 })
      await putToStorage(file, presigned)
      patch({ progress: 80 })
      await complete.mutateAsync({ id: presigned.fileId })
      remember(presigned.fileId)
      setActive((all) => all.filter((f) => f.id !== item.id))
    } catch (err) {
      const message = isProblem(err) ? err.detail ?? err.title : err instanceof Error ? err.message : "Upload failed"
      patch({ error: message, progress: undefined })
      toast.error(message)
    }
  }

  return (
    <section aria-labelledby="files-heading" className="flex flex-col gap-4">
      <h2 id="files-heading" className="font-display text-title-lg font-semibold">
        Files
      </h2>
      {canUpload ? (
        <FileDropzone
          files={active}
          multiple={false}
          accept={ACCEPT}
          maxFileSize={MAX_BYTES}
          label="Drop an image or PDF here, or click to browse"
          onFilesAdded={(files) => files[0] && void upload(files[0])}
          onFileRemove={(id) => setActive((all) => all.filter((f) => f.id !== id))}
        />
      ) : (
        <p className="text-caption text-fg-muted">Your role can view files but not upload them.</p>
      )}
      <ul className="flex flex-col gap-3">
        {ids.map((id) => (
          <UploadedFile key={id} id={id} />
        ))}
      </ul>
    </section>
  )
}

type FileInfo = { status: string; contentType: string; variants: string[] }

/** Keep polling while scanning, and after "clean" until an image's WebP variants exist. */
function pollInterval(file: FileInfo | undefined): number | false {
  if (!file) return 1000
  if (file.status === "infected" || file.status === "failed") return false
  if (file.status === "clean") return file.contentType.startsWith("image/") && file.variants.length === 0 ? 1000 : false
  return 1000
}

const STATUS: Record<string, { label: string; variant: "info" | "success" | "danger" }> = {
  pending: { label: "Waiting for upload", variant: "info" },
  scanning: { label: "Scanning", variant: "info" },
  clean: { label: "Clean", variant: "success" },
  infected: { label: "Blocked", variant: "danger" },
  failed: { label: "Failed", variant: "danger" },
}

function UploadedFile({ id }: { id: string }) {
  // Poll until the scan finishes; the worker then generates WebP variants shortly after "clean".
  const file = useFilesControllerGet(id, { query: { refetchInterval: (q) => pollInterval(q.state.data) } })
  const data = file.data
  const clean = data?.status === "clean"
  const variant = data?.variants.includes("1024") ? "1024" : data?.variants.includes("320") ? "320" : undefined
  const preview = useFilesControllerDownload(id, { variant: variant ?? "1024" }, { query: { enabled: clean && Boolean(variant), staleTime: 4 * 60_000 } })
  const original = useFilesControllerDownload(id, undefined, { query: { enabled: clean, staleTime: 4 * 60_000 } })
  const status = STATUS[data?.status ?? "pending"] ?? STATUS.pending!

  return (
    <li className="flex items-center gap-4 rounded-xl border border-border bg-card p-4" data-testid="uploaded-file">
      {preview.data ? (
        // Presigned storage URL: next/image cannot optimise it, so a plain img is intentional.
        <img src={preview.data.url} alt={data?.filename ?? "Uploaded file"} className="size-16 shrink-0 rounded-lg object-cover" />
      ) : (
        <div className="size-16 shrink-0 rounded-lg bg-surface-sunken" aria-hidden="true" />
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{data?.filename ?? "Uploading…"}</p>
        <div className="mt-1 flex items-center gap-2">
          <Badge variant={status.variant} data-testid="file-status">
            {status.label}
          </Badge>
          {data && variant && <span className="text-caption text-fg-muted">WebP {variant}px</span>}
        </div>
      </div>
      {original.data && (
        <a href={original.data.url} className="inline-flex items-center gap-2 text-caption text-primary hover:underline" download>
          <Download className="size-4" aria-hidden="true" /> Download
        </a>
      )}
    </li>
  )
}
