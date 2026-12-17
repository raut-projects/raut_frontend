"use client";

import { History } from "lucide-react";

import {
  ConfigCard,
  ConfigField,
} from "@/components/platformConfig/ConfigPrimitives";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { usePermissions } from "@/hooks/usePermissions";
import type {
  ConfigDraft,
  ConfigFieldSpec,
  ConfigFieldUnit,
  ConfigSectionSpec,
} from "@/lib/configRegistry";
import {
  fieldRecordKey,
  humanizeKey,
  specsByRecordKey,
} from "@/lib/configRegistry";
import { PERMISSIONS } from "@/lib/permissions";
import type { ConfigRecord, FieldErrors } from "@/types/platformConfig";

const fieldId = (key: string) =>
  `config-${key.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;

const UNIT_HINTS: Record<ConfigFieldUnit, string> = {
  money: "Amount in TZS.",
  percent: "Percentage value.",
  multiplier: "Multiplier, for example 1.5×.",
  ratio: "Ratio between 0 and 1.",
  minutes: "Duration in minutes.",
  seconds: "Duration in seconds.",
  meters: "Distance in metres.",
  km: "Distance in kilometres.",
  count: "Whole number.",
};

function HistoryButton({
  onClick,
  label,
}: {
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={ onClick }
      aria-label={ `View history for ${label}` }
      title="View change history"
      className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
    >
      <History className="size-4" aria-hidden="true" />
    </button>
  );
}

function FieldControl({
  spec,
  draft,
  error,
  locked,
  onChange,
  onShowHistory,
  showHistory = true,
}: {
  spec: ConfigFieldSpec;
  draft: ConfigDraft;
  error?: string;
  locked: boolean;
  onChange: (key: string, value: string) => void;
  onShowHistory: (key: string) => void;
  showHistory?: boolean;
}) {
  const id = fieldId(spec.key);
  const hint = spec.hint ?? (spec.unit ? UNIT_HINTS[spec.unit] : undefined);

  return (
    <ConfigField
      label={ spec.label }
      hint={ hint }
      error={ error }
      htmlFor={ id }
      action={
        showHistory ? (
          <HistoryButton
            label={ spec.label }
            onClick={ () => onShowHistory(fieldRecordKey(spec.key)) }
          />
        ) : null
      }
    >
      { spec.type === "select" ? (
        <select
          id={ id }
          value={ String(draft[spec.key] ?? "") }
          onChange={ (event) => onChange(spec.key, event.target.value) }
          disabled={ locked }
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm text-slate-800 outline-none focus-visible:border-brand-400 focus-visible:ring-3 focus-visible:ring-brand-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500"
        >
          { spec.options?.map((option) => (
            <option key={ option.value } value={ option.value }>
              { option.label }
            </option>
          )) }
        </select>
      ) : spec.type === "phones" ? (
        <Textarea
          id={ id }
          value={ String(draft[spec.key] ?? "") }
          placeholder={ spec.placeholder }
          aria-invalid={ error ? true : undefined }
          disabled={ locked }
          onChange={ (event) => onChange(spec.key, event.target.value) }
          className="min-h-24 border-slate-200 bg-white font-mono text-sm disabled:text-slate-500"
        />
      ) : spec.type === "json" ? (
        <Textarea
          id={ id }
          value={ String(draft[spec.key] ?? "") }
          placeholder={ spec.placeholder ?? "{\n  \n}" }
          aria-invalid={ error ? true : undefined }
          disabled={ locked }
          onChange={ (event) => onChange(spec.key, event.target.value) }
          className="min-h-32 border-slate-200 bg-white font-mono text-sm disabled:text-slate-500"
        />
      ) : (
        <Input
          id={ id }
          type={ spec.type === "number" ? "number" : "text" }
          inputMode={ spec.type === "number" ? "decimal" : undefined }
          min={ spec.min }
          max={ spec.max }
          step={ spec.step ?? (spec.type === "number" ? "any" : undefined) }
          value={ String(draft[spec.key] ?? "") }
          placeholder={ spec.placeholder }
          aria-invalid={ error ? true : undefined }
          disabled={ locked }
          onChange={ (event) => onChange(spec.key, event.target.value) }
          className="h-10 border-slate-200 bg-white disabled:text-slate-500"
        />
      ) }
    </ConfigField>
  );
}

function SwitchControl({
  spec,
  draft,
  locked,
  onChange,
  onShowHistory,
  showHistory = true,
}: {
  spec: ConfigFieldSpec;
  draft: ConfigDraft;
  locked: boolean;
  onChange: (key: string, value: boolean) => void;
  onShowHistory: (key: string) => void;
  showHistory?: boolean;
}) {
  const enabled = Boolean(draft[spec.key]);

  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50/60 px-4 py-4 sm:col-span-2 lg:col-span-3">
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-base font-semibold text-slate-800">{ spec.label }</p>
          { showHistory ? (
            <HistoryButton
              label={ spec.label }
              onClick={ () => onShowHistory(fieldRecordKey(spec.key)) }
            />
          ) : null }
        </div>
        { spec.hint && (
          <p className="mt-1 text-sm leading-5 text-slate-500">{ spec.hint }</p>
        ) }
        <p
          className={
            enabled
              ? "mt-2 text-sm font-semibold text-emerald-600"
              : "mt-2 text-sm font-semibold text-slate-400"
          }
        >
          Currently: { enabled ? "ENABLED" : "DISABLED" }
        </p>
      </div>
      <Switch
        checked={ enabled }
        onCheckedChange={ (checked) => onChange(spec.key, checked) }
        aria-label={ spec.label }
        disabled={ locked }
      />
    </div>
  );
}

export function ConfigSection({
  section,
  records,
  draft,
  errors,
  onChange,
  onShowHistory,
}: {
  section: ConfigSectionSpec;
  records: ConfigRecord[];
  draft: ConfigDraft;
  errors: FieldErrors;
  onChange: (key: string, value: string | boolean) => void;
  onShowHistory: (key: string) => void;
}) {
  const { has } = usePermissions();
  const canManage = has(PERMISSIONS.PLATFORM_CONFIG_MANAGE);
  const recordByKey = new Map(records.map((record) => [record.key, record]));
  const groups = Array.from(specsByRecordKey(section.fields).entries());

  return (
    <ConfigCard title={ section.title } description={ section.description }>
      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
        { groups.flatMap(([recordKey, specs]) => {
          const record = recordByKey.get(recordKey);
          if (!record) return [];
          const enabledSpec = specs.find(
            (spec) => spec.valueKey === "enabled" && spec.type === "switch",
          );
          const enabled =
            !enabledSpec || specs.length === 1
              ? true
              : Boolean(draft[enabledSpec.key]);
          const grouped = specs.length > 1;
          const groupLabel =
            String(record.label ?? "").trim() || humanizeKey(recordKey);

          if (grouped) {
            const children = enabledSpec
              ? specs.filter((spec) => spec.key !== enabledSpec.key)
              : specs;
            return [
              <div
                key={ recordKey }
                className="space-y-5 rounded-lg border border-slate-200 bg-slate-50/40 p-5 sm:p-6 sm:col-span-2 lg:col-span-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-base font-semibold text-slate-800">
                      { groupLabel }
                    </p>
                    { record.description ? (
                      <p className="mt-1 text-sm leading-5 text-slate-500">{ record.description }</p>
                    ) : null }
                  </div>
                  <HistoryButton
                    label={ groupLabel }
                    onClick={ () => onShowHistory(recordKey) }
                  />
                </div>
                { enabledSpec ? (
                  <SwitchControl
                    spec={ enabledSpec }
                    draft={ draft }
                    locked={ Boolean(enabledSpec.readOnly) || !canManage }
                    onChange={ onChange }
                    onShowHistory={ onShowHistory }
                    showHistory={ false }
                  />
                ) : null }
                <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                  { children.map((spec) => (
                    <FieldControl
                      key={ spec.key }
                      spec={ spec }
                      draft={ draft }
                      error={ errors[spec.key] }
                      locked={
                        Boolean(spec.readOnly) ||
                        !canManage ||
                        (Boolean(enabledSpec) && !enabled && !spec.alwaysEditable)
                      }
                      onChange={ onChange }
                      onShowHistory={ onShowHistory }
                      showHistory={ false }
                    />
                  )) }
                </div>
              </div>,
            ];
          }

          return specs.map((spec) => {
            const locked = Boolean(spec.readOnly) || !canManage;
            if (spec.type === "switch") {
              return (
                <SwitchControl
                  key={ spec.key }
                  spec={ spec }
                  draft={ draft }
                  locked={ locked }
                  onChange={ onChange }
                  onShowHistory={ onShowHistory }
                />
              );
            }

            return (
              <FieldControl
                key={ spec.key }
                spec={ spec }
                draft={ draft }
                error={ errors[spec.key] }
                locked={ locked }
                onChange={ onChange }
                onShowHistory={ onShowHistory }
              />
            );
          });
        }) }
      </div>
    </ConfigCard>
  );
}



