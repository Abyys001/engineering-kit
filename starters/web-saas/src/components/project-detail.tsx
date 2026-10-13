"use client"

import { ArrowLeft } from "lucide-react"
import Link from "next/link"

import { ErrorState } from "@/components/feedback/error-state"
import { Skeleton } from "@/components/ui/skeleton"
import { useProjectsControllerGet } from "~/api/generated/projects/projects"
import { FileUploadPanel } from "~/components/file-upload-panel"
import { formatMinor } from "~/lib/money"
import { usePermissions } from "~/lib/permissions"

export function ProjectDetail({ id }: { id: string }) {
  const project = useProjectsControllerGet(id)
  const perms = usePermissions()

  return (
    <div className="flex flex-col gap-10">
      <Link href="/projects" className="inline-flex w-fit items-center gap-2 text-caption text-fg-muted hover:text-fg">
        <ArrowLeft className="size-4" aria-hidden="true" /> All projects
      </Link>

      {project.isPending ? (
        <Skeleton className="h-28 rounded-xl" />
      ) : project.isError ? (
        <ErrorState title={project.error.status === 404 ? "Project not found" : "Could not load the project"} description={project.error.message} onRetry={() => void project.refetch()} />
      ) : (
        <>
          <header className="flex flex-col gap-3">
            <h1 className="font-display text-[length:var(--xf-text-display)] leading-tight font-semibold">{project.data.name}</h1>
            {project.data.description && <p className="max-w-prose text-body-lg text-fg-muted">{project.data.description}</p>}
            <dl className="mt-2 flex flex-wrap gap-x-10 gap-y-3">
              <div>
                <dt className="text-caption text-fg-muted">Budget</dt>
                <dd className="tabular text-title font-medium">{formatMinor(project.data.budget.minor, project.data.budget.currency)}</dd>
              </div>
              <div>
                <dt className="text-caption text-fg-muted">Created</dt>
                <dd className="text-title font-medium">{new Date(project.data.createdAt).toLocaleDateString("en-GB", { dateStyle: "medium" })}</dd>
              </div>
            </dl>
          </header>
          <FileUploadPanel projectId={id} canUpload={perms.can("file:create")} />
        </>
      )}
    </div>
  )
}
