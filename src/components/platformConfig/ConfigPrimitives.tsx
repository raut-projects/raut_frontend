"use client";

import type { ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import { cn } from "cn";

import { Can } from "@/components/Can";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { usePermissions } from "@/hooks/usePermissions";
import { PERMISSIONS } from "@/lib/permissions";

export function ConfigCard({
  title,
  description,
  action,
  children,
  footer,
  className,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={ cn(
        "overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card",
        className,
      ) }
    >
      { (title || description || action) && (
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div className="space-y-1">
            { title && (
              <h3 className="text-base font-semibold text-slate-900">{ title }</h3>
            ) }
            { description && (
              <p className="text-sm leading-6 text-slate-500">{ description }</p>
            ) }
          </div>
          { action }
        </header>
      ) }
      <div className="px-6 py-6">{ children }</div>
      { footer && (
        <div className="border-t border-slate-200 bg-slate-50 px-6 py-4">
          { footer }
        </div>
      ) }
    </section>
  );
}

export function ConfigField({
  label,
  hint,
  error,
  htmlFor,
  action,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  htmlFor?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={ className }>
      <div className="mb-2 flex items-center justify-between gap-2">
        <Label
          htmlFor={ htmlFor }
          className="block text-sm font-medium text-slate-700"
        >
          { label }
        </Label>
        { action }
      </div>
      { children }
      { error ? (
        <p className="mt-2 text-sm font-medium text-rose-600">{ error }</p>
      ) : hint ? (
        <p className="mt-2 text-sm leading-5 text-slate-500">{ hint }</p>
      ) : null }
    </div>
  );
}

export function TabActions({
  dirty,
  isSaving,
  onSave,
  onReset,
  saveLabel = "Save changes",
}: {
  dirty: boolean;
  isSaving: boolean;
  onSave: () => void;
  onReset: () => void;
  saveLabel?: string;
}) {
  const { has } = usePermissions();
  const canManage = has(PERMISSIONS.PLATFORM_CONFIG_MANAGE);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 bg-slate-50 px-6 py-4">
      <p className="text-sm text-slate-500">
        { isSaving
          ? "Saving configuration…"
          : !canManage
            ? "Read-only access. You can view these settings but cannot change them."
            : dirty
              ? "You have unsaved changes."
              : "All changes saved." }
      </p>
      { canManage ? (
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={ onReset }
            disabled={ !dirty || isSaving }
            className="h-10 border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Discard
          </Button>
          <Can permission={ PERMISSIONS.PLATFORM_CONFIG_MANAGE }>
            <Button
              type="button"
              onClick={ onSave }
              disabled={ !dirty || isSaving }
              className="h-10 bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
            >
              { isSaving ? (
                <>
                  <LoaderCircle className="animate-spin" />
                  Saving…
                </>
              ) : (
                saveLabel
              ) }
            </Button>
          </Can>
        </div>
      ) : null }
    </div>
  );
}

export function ConfigSkeleton({ fields = 6 }: { fields?: number }) {
  return (
    <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
      { Array.from({ length: fields }, (_, index) => (
        <div key={ index } className="space-y-2">
          <Skeleton className="h-4 w-28 bg-slate-200" />
          <Skeleton className="h-10 w-full bg-slate-100" />
        </div>
      )) }
    </div>
  );
}
