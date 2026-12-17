"use client";

import { useMemo, useRef, useState } from "react";
import { Send } from "lucide-react";

import SidePanel from "@/components/SidePanel";
import { useToast } from "@/components/toastContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { usePermissions } from "@/hooks/usePermissions";
import { useSaveTemplate, useTestTemplate } from "@/hooks/useMessaging";
import {
  CHANNELS,
  CHANNEL_FIELDS,
  CHANNEL_LABELS,
  LANGUAGES,
  LANGUAGE_LABELS,
  emptyContent,
  reasonLabel,
  smsSegments,
  unknownPlaceholders,
  type Catalog,
  type Channel,
  type Language,
  type MessageTemplate,
  type TemplateContent,
  type TextField,
} from "@/lib/messaging";
import { PERMISSIONS } from "@/lib/permissions";
import { ChannelIcon, ChannelPicker, Field, Select } from "./shared";

const SAMPLE: Record<Language, Record<string, string>> = {
  en: {
    first_name: "Asha",
    app_link: "https://dash.raut.app/download/",
    missing_items: "driving licence, vehicle details",
    document_name: "insurance certificate",
    expiry_date: "30 Jan 2027",
  },
  sw: {
    first_name: "Asha",
    app_link: "https://dash.raut.app/download/",
    missing_items: "leseni ya udereva, taarifa za gari",
    document_name: "cheti cha bima",
    expiry_date: "30 Jan 2027",
  },
};

function fill(text: string, language: Language) {
  return text.replace(/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g, (match, name) =>
    SAMPLE[language][name] ?? match,
  );
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .replace(/^[^a-z]+/, "")
    .slice(0, 64);
}

function normalise(content: Partial<TemplateContent> | undefined): TemplateContent {
  const base = emptyContent();
  for (const language of LANGUAGES) {
    base[language] = { ...base[language], ...(content?.[language] ?? {}) };
  }
  return base;
}

export function TemplateEditor({
  template,
  catalog,
  onClose,
}: {
  template: MessageTemplate | null;
  catalog: Catalog | undefined;
  onClose: () => void;
}) {
  const toast = useToast();
  const { has } = usePermissions();
  const canManage = has(PERMISSIONS.MESSAGING_MANAGE);
  const save = useSaveTemplate();
  const test = useTestTemplate();

  const [name, setName] = useState(template?.name ?? "");
  const [key, setKey] = useState(template?.template_key ?? "");
  const [keyTouched, setKeyTouched] = useState(Boolean(template));
  const [description, setDescription] = useState(template?.description ?? "");
  const [category, setCategory] = useState<MessageTemplate["category"]>(template?.category ?? "reminder");
  const [active, setActive] = useState(template?.is_active ?? true);
  const [content, setContent] = useState<TemplateContent>(() => normalise(template?.content));
  const [language, setLanguage] = useState<Language>("sw");
  const [testChannels, setTestChannels] = useState<Channel[]>(["push"]);
  const focused = useRef<{ field: TextField; element: HTMLInputElement | HTMLTextAreaElement } | null>(null);

  const variables = catalog?.variables ?? [];
  const allowed = useMemo(
    () => (catalog?.variables ?? []).map((variable) => variable.name),
    [catalog],
  );
  const limits = catalog?.limits;
  const texts = content[language];

  const problems = useMemo(() => {
    const unknown = new Set<string>();
    for (const lang of LANGUAGES) {
      for (const value of Object.values(content[lang])) {
        unknownPlaceholders(value, allowed).forEach((item) => unknown.add(item));
      }
    }
    return [...unknown];
  }, [content, allowed]);

  const hasAnyText = LANGUAGES.some((lang) =>
    Object.values(content[lang]).some((value) => value.trim()),
  );

  const setText = (field: TextField, value: string) =>
    setContent((current) => ({
      ...current,
      [language]: { ...current[language], [field]: value },
    }));

  const insert = (name: string) => {
    const token = `{${name}}`;
    const target = focused.current;
    if (!target) {
      setText("push_body", `${texts.push_body}${texts.push_body ? " " : ""}${token}`);
      return;
    }
    const { element, field } = target;
    const start = element.selectionStart ?? element.value.length;
    const end = element.selectionEnd ?? start;
    const next = `${element.value.slice(0, start)}${token}${element.value.slice(end)}`;
    setText(field, next);
    requestAnimationFrame(() => {
      element.focus();
      element.setSelectionRange(start + token.length, start + token.length);
    });
  };

  const isNew = !template;
  const keyError =
    isNew && key && !/^[a-z][a-z0-9_]{1,63}$/.test(key)
      ? "Lowercase letters, numbers and _ only, starting with a letter."
      : null;
  const canSave =
    canManage && name.trim().length >= 2 && (!isNew || (key && !keyError)) && hasAnyText && problems.length === 0;

  const handleSave = async () => {
    try {
      await save.mutateAsync({
        key: template?.template_key ?? null,
        payload: {
          ...(isNew ? { template_key: key } : {}),
          name: name.trim(),
          description: description.trim() || null,
          category,
          content,
          is_active: active,
        },
      });
      toast.success(isNew ? "Template created." : "Template saved.");
      onClose();
    } catch (error) {
      toast.error(error, "Could not save the template.");
    }
  };

  const handleTest = async () => {
    if (!template && !key) return;
    try {
      const result = await test.mutateAsync({
        key: template?.template_key ?? key,
        channels: testChannels,
        language,
        content,
      });
      const lines = Object.entries(result.results).map(
        ([channel, item]) =>
          `${CHANNEL_LABELS[channel as Channel]}: ${item.status}${item.reason ? ` (${reasonLabel(item.reason)})` : ""}`,
      );
      toast.toast(lines.join(" · "), "info");
    } catch (error) {
      toast.error(error, "Could not send the test.");
    }
  };

  return (
    <SidePanel
      open
      onClose={ onClose }
      wide
      title={ isNew ? "New message" : name || "Edit message" }
      description="Write the text once per language. Placeholders fill in for each person."
      footer={
        <>
          <Button type="button" variant="outline" size="sm" onClick={ onClose }>
            Cancel
          </Button>
          { canManage && (
            <Button type="button" size="sm" disabled={ !canSave || save.isPending } onClick={ handleSave }>
              { save.isPending ? "Saving…" : "Save" }
            </Button>
          ) }
        </>
      }
    >
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name">
            <Input
              value={ name }
              disabled={ !canManage }
              onChange={ (event) => {
                setName(event.target.value);
                if (isNew && !keyTouched) setKey(slugify(event.target.value));
              } }
              placeholder="e.g. December promo"
            />
          </Field>
          <Field label="Key" hint={ isNew ? "Used by reminders. Can't change later." : undefined } error={ keyError }>
            <Input
              value={ key }
              disabled={ !isNew || !canManage }
              onChange={ (event) => {
                setKeyTouched(true);
                setKey(event.target.value.toLowerCase());
              } }
              className="font-mono text-xs"
            />
          </Field>
          <Field label="Type">
            <Select
              value={ category }
              disabled={ !canManage }
              onChange={ (event) => setCategory(event.target.value as MessageTemplate["category"]) }
            >
              <option value="reminder">Reminder</option>
              <option value="campaign">Campaign</option>
              <option value="announcement">Announcement</option>
            </Select>
          </Field>
          <div className="flex items-end justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2">
            <div>
              <p className="text-xs font-semibold text-slate-700">In use</p>
              <p className="text-xs text-slate-500">Off stops every reminder and campaign using it.</p>
            </div>
            <Switch checked={ active } disabled={ !canManage } onCheckedChange={ setActive } aria-label="Template in use" />
          </div>
        </div>
        <Field label="Note for the team (optional)">
          <Input value={ description } disabled={ !canManage } onChange={ (event) => setDescription(event.target.value) } />
        </Field>

        <div className="flex items-center justify-between gap-3 border-b border-slate-200">
          <div className="flex gap-1" role="tablist" aria-label="Language">
            { LANGUAGES.map((lang) => (
              <button
                key={ lang }
                type="button"
                role="tab"
                aria-selected={ language === lang }
                onClick={ () => setLanguage(lang) }
                className={ `-mb-px border-b-2 px-3 py-2.5 text-sm font-medium ${
                  language === lang ? "border-slate-900 text-slate-900" : "border-transparent text-slate-500 hover:text-slate-700"
                }` }
              >
                { LANGUAGE_LABELS[lang] }
              </button>
            )) }
          </div>
          <p className="text-xs text-slate-500">People get their app language; empty languages fall back to the other.</p>
        </div>

        { canManage && variables.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-500">Insert:</span>
            { variables.map((variable) => (
              <button
                key={ variable.name }
                type="button"
                title={ variable.description }
                onMouseDown={ (event) => event.preventDefault() }
                onClick={ () => insert(variable.name) }
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[11px] text-slate-700 hover:border-slate-300 hover:bg-white"
              >
                { `{${variable.name}}` }
              </button>
            )) }
          </div>
        ) }
        { problems.length > 0 && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
            Unknown placeholder: { problems.map((item) => `{${item}}`).join(", ") }. Use the buttons above.
          </p>
        ) }

        { CHANNELS.map((channel) => (
          <section key={ channel } className="grid gap-4 lg:grid-cols-[1fr_15rem]">
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <ChannelIcon channel={ channel } className="size-4 text-slate-500" />
                { CHANNEL_LABELS[channel] }
              </h3>
              { CHANNEL_FIELDS[channel].map(({ field, label, multiline }) => {
                const value = texts[field];
                const limit = limits?.[field];
                const counter =
                  field === "sms"
                    ? `${value.length} chars · ${smsSegments(fill(value, language))} SMS`
                    : limit
                      ? `${value.length}/${limit}`
                      : undefined;
                const props = {
                  value,
                  disabled: !canManage,
                  maxLength: limit,
                  onFocus: (event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                    focused.current = { field, element: event.currentTarget };
                  },
                  onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                    setText(field, event.target.value),
                };
                return (
                  <Field key={ field } label={ label } hint={ counter }>
                    { multiline ? (
                      <Textarea rows={ field === "email_body" ? 6 : 3 } { ...props } />
                    ) : (
                      <Input { ...props } />
                    ) }
                  </Field>
                );
              }) }
            </div>
            <Preview channel={ channel } language={ language } texts={ texts } />
          </section>
        )) }

        { canManage && (
          <section className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Send a test to yourself</h3>
              <p className="text-xs text-slate-500">
                Uses the text above in { LANGUAGE_LABELS[language] }, even before you save. SMS costs money.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ChannelPicker value={ testChannels } onChange={ setTestChannels } allowed={ CHANNELS } />
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={ !testChannels.length || test.isPending || (isNew && !key) || problems.length > 0 }
                onClick={ handleTest }
              >
                <Send className="size-3.5" aria-hidden="true" />
                { test.isPending ? "Sending…" : "Send test" }
              </Button>
            </div>
            { isNew && <p className="text-xs text-slate-500">Save first if the key is new — tests need a saved key.</p> }
          </section>
        ) }
      </div>
    </SidePanel>
  );
}

function Preview({
  channel,
  language,
  texts,
}: {
  channel: Channel;
  language: Language;
  texts: TemplateContent[Language];
}) {
  const empty = <p className="text-xs italic text-slate-400">Not sent on this channel</p>;
  if (channel === "push") {
    const title = fill(texts.push_title, language);
    const body = fill(texts.push_body, language);
    return (
      <div className="self-start rounded-2xl bg-slate-800 p-3">
        { title || body ? (
          <div className="rounded-xl bg-white/95 p-3 shadow-sm">
            <p className="text-[10px] font-semibold uppercase text-slate-400">raut · now</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">{ title }</p>
            <p className="mt-0.5 text-xs leading-snug text-slate-600">{ body }</p>
          </div>
        ) : (
          <div className="rounded-xl bg-white/95 p-3">{ empty }</div>
        ) }
      </div>
    );
  }
  if (channel === "sms") {
    const body = fill(texts.sms, language);
    return (
      <div className="self-start rounded-2xl border border-slate-200 bg-slate-50 p-3">
        { body ? (
          <p className="max-w-[13rem] whitespace-pre-wrap rounded-2xl rounded-bl-sm bg-white px-3 py-2 text-xs leading-snug text-slate-800 shadow-sm">
            { body }
          </p>
        ) : (
          empty
        ) }
      </div>
    );
  }
  const subject = fill(texts.email_subject, language);
  const body = fill(texts.email_body, language);
  return (
    <div className="self-start overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-100 bg-slate-50 px-3 py-2">
        <p className="truncate text-xs font-semibold text-slate-800">{ subject || "—" }</p>
      </div>
      <div className="px-3 py-3">
        { body ? <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-600">{ body }</p> : empty }
      </div>
    </div>
  );
}
