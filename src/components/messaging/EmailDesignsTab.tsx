"use client";

import { useEffect, useState } from "react";
import { Eye } from "lucide-react";

import SidePanel from "@/components/SidePanel";
import { QueryError } from "@/components/queryStates";
import { useToast } from "@/components/toastContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { usePermissions } from "@/hooks/usePermissions";
import {
  useEmailTemplates,
  usePreviewEmailTemplate,
  useSaveEmailTemplate,
} from "@/hooks/useMessaging";
import { PERMISSIONS } from "@/lib/permissions";
import type { EmailTemplate, EmailTheme } from "@/services/staffMessaging";
import { EmptyState, Field, Pill, Select, formatWhen } from "./shared";

const sampleValues = (variables: string[]) =>
  Object.fromEntries(variables.map((name) => [name, `[${name.replace(/_/g, " ")}]`]));

export function EmailDesignsTab() {
  const query = useEmailTemplates();
  const [editing, setEditing] = useState<EmailTemplate | null>(null);
  const items = query.data ?? [];

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">
        The fixed emails the system sends: receipts, welcome emails, codes, payouts. Edit the wording and colours here.
        Reminder and campaign emails use the Messages tab.
      </p>
      { query.isError ? (
        <QueryError error={ query.error } onRetry={ query.refetch } />
      ) : query.isPending ? (
        <div className="space-y-2">
          { Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={ index } className="h-14 w-full bg-slate-100" />
          )) }
        </div>
      ) : items.length === 0 ? (
        <EmptyState title="No email designs" body="The system emails will appear here." />
      ) : (
        <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
          { items.map((template) => (
            <li key={ template.id }>
              <button
                type="button"
                onClick={ () => setEditing(template) }
                className="flex w-full items-center gap-4 px-4 py-3 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-brand-600"
              >
                <span className="size-3 shrink-0 rounded-full ring-1 ring-slate-200" style={ { background: template.theme?.brand_color } } aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-slate-900">{ template.name }</span>
                  <span className="block truncate text-xs text-slate-500">{ template.subject_template }</span>
                </span>
                { !template.is_active && <Pill tone="off">Off</Pill> }
                <span className="hidden shrink-0 text-xs text-slate-400 sm:block">Edited { formatWhen(template.updated_at) }</span>
              </button>
            </li>
          )) }
        </ul>
      ) }
      { editing && <EmailEditor key={ editing.id } template={ editing } onClose={ () => setEditing(null) } /> }
    </div>
  );
}

function EmailEditor({ template, onClose }: { template: EmailTemplate; onClose: () => void }) {
  const toast = useToast();
  const { has } = usePermissions();
  const canManage = has(PERMISSIONS.PLATFORM_CONFIG_MANAGE);
  const save = useSaveEmailTemplate();
  const preview = usePreviewEmailTemplate();
  const [name, setName] = useState(template.name);
  const [subject, setSubject] = useState(template.subject_template);
  const [html, setHtml] = useState(template.html_template);
  const [text, setText] = useState(template.text_template ?? "");
  const [theme, setTheme] = useState<EmailTheme>(template.theme ?? { style: "light", brand_color: "#176b5b" });
  const [active, setActive] = useState(template.is_active);
  const [showCode, setShowCode] = useState(false);

  const htmlChanged = html !== template.html_template || subject !== template.subject_template || text !== (template.text_template ?? "");
  const validColor = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(theme.brand_color);
  const variables = template.variables ?? [];
  const variablesKey = variables.join(",");
  const { mutate: runPreview } = preview;

  useEffect(() => {
    if (!validColor) return;
    const timer = setTimeout(() => {
      runPreview({
        key: template.template_key,
        variables: sampleValues(variablesKey ? variablesKey.split(",") : []),
        theme,
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [runPreview, template.template_key, theme, validColor, variablesKey]);

  const handleSave = async () => {
    try {
      await save.mutateAsync({
        key: template.template_key,
        patch: {
          name: name.trim(),
          subject_template: subject,
          html_template: html,
          text_template: text.trim() ? text : null,
          theme,
          is_active: active,
        },
      });
      toast.success("Email saved.");
      runPreview({ key: template.template_key, variables: sampleValues(variables), theme });
    } catch (error) {
      toast.error(error, "Could not save the email.");
    }
  };

  return (
    <SidePanel
      open
      wide
      onClose={ onClose }
      title={ template.name }
      description={ `Key: ${template.template_key}` }
      footer={
        <>
          <Button type="button" variant="outline" size="sm" onClick={ onClose }>
            Close
          </Button>
          { canManage && (
            <Button type="button" size="sm" disabled={ save.isPending || !validColor || !name.trim() || !subject.trim() || !html.trim() } onClick={ handleSave }>
              { save.isPending ? "Saving…" : "Save" }
            </Button>
          ) }
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name">
            <Input value={ name } disabled={ !canManage } onChange={ (event) => setName(event.target.value) } />
          </Field>
          <div className="flex items-end justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2">
            <div>
              <p className="text-xs font-semibold text-slate-700">In use</p>
              <p className="text-xs text-slate-500">Off falls back to the built-in design.</p>
            </div>
            <Switch checked={ active } disabled={ !canManage } onCheckedChange={ setActive } aria-label="Email in use" />
          </div>
          <Field label="Style">
            <Select value={ theme.style } disabled={ !canManage } onChange={ (event) => setTheme({ ...theme, style: event.target.value as EmailTheme["style"] }) }>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </Select>
          </Field>
          <Field label="Brand colour" error={ validColor ? null : "Use a hex colour like #176B5B." }>
            <div className="flex gap-2">
              <input
                type="color"
                value={ validColor && theme.brand_color.length === 7 ? theme.brand_color : "#176b5b" }
                disabled={ !canManage }
                onChange={ (event) => setTheme({ ...theme, brand_color: event.target.value }) }
                className="h-9 w-12 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
                aria-label="Pick brand colour"
              />
              <Input value={ theme.brand_color } disabled={ !canManage } onChange={ (event) => setTheme({ ...theme, brand_color: event.target.value }) } className="font-mono text-xs" />
            </div>
          </Field>
        </div>

        <Field label="Subject" hint="Placeholders look like $name or ${name}.">
          <Input value={ subject } disabled={ !canManage } onChange={ (event) => setSubject(event.target.value) } />
        </Field>

        { variables.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-500">Available:</span>
            { variables.map((variable) => (
              <code key={ variable } className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] text-slate-700">
                ${ variable }
              </code>
            )) }
          </div>
        ) }

        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Eye className="size-4 text-slate-500" aria-hidden="true" />
              Preview
            </h3>
            { htmlChanged && <span className="text-xs text-amber-700">Save to see text and HTML changes. Colours update live.</span> }
          </div>
          { preview.data ? (
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <p className="truncate border-b border-slate-100 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700">{ preview.data.subject }</p>
              <iframe title="Email preview" sandbox="" srcDoc={ preview.data.html } className="h-[28rem] w-full bg-white" />
            </div>
          ) : preview.isError ? (
            <p className="text-xs text-red-600">Couldn&apos;t render the preview.</p>
          ) : (
            <Skeleton className="h-64 w-full bg-slate-100" />
          ) }
        </section>

        <section className="space-y-3">
          <button type="button" onClick={ () => setShowCode(!showCode) } className="text-xs font-medium text-slate-600 underline-offset-2 hover:underline">
            { showCode ? "Hide HTML" : "Edit HTML (advanced)" }
          </button>
          { showCode && (
            <>
              <Field label="HTML">
                <Textarea rows={ 16 } value={ html } disabled={ !canManage } onChange={ (event) => setHtml(event.target.value) } className="font-mono text-xs" spellCheck={ false } />
              </Field>
              <Field label="Plain-text version (optional)" hint="Left empty, it's made from the HTML.">
                <Textarea rows={ 5 } value={ text } disabled={ !canManage } onChange={ (event) => setText(event.target.value) } className="font-mono text-xs" />
              </Field>
            </>
          ) }
        </section>
      </div>
    </SidePanel>
  );
}
