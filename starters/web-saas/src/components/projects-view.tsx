"use client"

import { FolderOpen, Plus } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { EmptyState } from "@/components/feedback/empty-state"
import { ErrorState } from "@/components/feedback/error-state"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useProjectsControllerListInfinite } from "~/api/generated/projects/projects"
import { ProjectCreateDialog } from "~/components/project-create-dialog"
import { formatMinor } from "~/lib/money"
import { usePermissions } from "~/lib/permissions"

export function ProjectsView() {
  const [creating, setCreating] = useState(false)
  const perms = usePermissions()
  const canCreate = perms.can("project:create")
  const list = useProjectsControllerListInfinite(
    { limit: 20 },
    { query: { initialPageParam: undefined as string | undefined, getNextPageParam: (last) => last.nextCursor ?? undefined } },
  )
  const projects = list.data?.pages.flatMap((p) => p.items) ?? []

  return (
    <div className="flex flex-col gap-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[length:var(--xf-text-display)] leading-tight font-semibold">Projects</h1>
          <p className="mt-1 text-body-lg text-fg-muted">Everything your organisation is working on.</p>
        </div>
        {canCreate && (
          <Button onClick={() => setCreating(true)}>
            <Plus /> New project
          </Button>
        )}
      </div>

      {list.isPending ? (
        <div className="flex flex-col gap-3" aria-label="Loading projects">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : list.isError ? (
        <ErrorState title="Could not load projects" description={list.error.message} onRetry={() => void list.refetch()} />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="size-8" aria-hidden="true" />}
          title="No projects yet"
          description={canCreate ? "Create the first one to start attaching files and tracking budget." : "Ask an admin to create a project, or check back soon."}
          action={
            canCreate ? (
              <Button onClick={() => setCreating(true)}>
                <Plus /> Create a project
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {projects.map((p) => (
              <li key={p.id}>
                <Link href={`/projects/${p.id}`} className="flex items-center justify-between gap-6 px-6 py-5 transition-colors hover:bg-accent/60 focus-visible:bg-accent/60 focus-visible:outline-none">
                  <span className="min-w-0">
                    <span className="block truncate text-title font-medium">{p.name}</span>
                    {p.description && <span className="mt-0.5 block truncate text-caption text-fg-muted">{p.description}</span>}
                  </span>
                  <span className="tabular shrink-0 text-body-lg font-medium">{formatMinor(p.budget.minor, p.budget.currency)}</span>
                </Link>
              </li>
            ))}
          </ul>
          {list.hasNextPage && (
            <Button variant="outline" className="self-center" loading={list.isFetchingNextPage} onClick={() => void list.fetchNextPage()}>
              Load more
            </Button>
          )}
        </>
      )}

      {canCreate && <ProjectCreateDialog open={creating} onOpenChange={setCreating} />}
    </div>
  )
}
