import { cn } from "cn";
import {
  remittanceStatusClass,
  remittanceStatusLabel,
} from "@/lib/latraLevies";
import type { LatraRemittanceStatus } from "@/types/latra";

export function RemittanceStatusBadge({
  status,
  className,
}: {
  status: LatraRemittanceStatus;
  className?: string;
}) {
  return (
    <span
      className={ cn(
        "badge whitespace-nowrap ring-1 ring-inset",
        remittanceStatusClass(status),
        className,
      ) }
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      { remittanceStatusLabel(status) }
    </span>
  );
}
