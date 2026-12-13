"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Bot,
  Check,
  Copy,
  FileText,
  History,
  MessageSquare,
  Phone,
  Send,
  ShieldAlert,
  Star,
  UserRound,
} from "lucide-react";
import { cn } from "cn";
import { useQueryClient } from "@tanstack/react-query";
import { usePermissions } from "@/hooks/usePermissions";
import { useSupportAgents, useSupportTicket } from "@/hooks/useSupportTickets";
import { TicketStatusBadge } from "@/components/statusBadges";
import { TicketPriorityBadge } from "@/components/supportTicketBadges";
import SidePanel from "@/components/SidePanel";
import { useToast } from "@/components/toastContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";
import { queryKeys } from "@/lib/queryKeys";
import { PERMISSIONS } from "@/lib/permissions";
import {
  formatTicketDateTime,
  formatTicketJoinedDate,
  formatTicketSlaSeconds,
  resolveSupportTicketMessageAuthor,
  SUPPORT_TICKET_PRIORITIES,
  TICKET_PRIORITY_LABELS,
  ticketAgentName,
  SupportTicketPriority,
  SupportTicketSla,
} from "@/lib/supportTickets";
import {
  addSupportTicketMessage,
  assignSupportTicket,
  claimSupportTicket,
  escalateSupportTicket,
  updateSupportTicketPriority,
  updateSupportTicketStatus,
} from "@/services/supportTickets";

const labelClass = "text-xs font-semibold uppercase tracking-wide text-slate-400";
const valueClass = "mt-1 text-sm text-slate-700";
const sectionTitleClass =
  "flex items-center gap-2 text-sm font-semibold text-slate-900";
const sectionIconClass =
  "flex size-7 items-center justify-center rounded-lg bg-slate-100 text-slate-500";
const cardClass = "rounded-xl border border-slate-200 bg-white p-4";

const slaColorClasses = (color?: string) => {
  const token = (color ?? "").trim().toLowerCase();

  if (["green", "success", "ok", "met", "on_time", "on_track"].includes(token)) {
    return {
      pill: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
      dot: "bg-emerald-500",
    };
  }

  if (
    ["amber", "yellow", "orange", "warning", "warn", "at_risk"].includes(token)
  ) {
    return {
      pill: "bg-amber-50 text-amber-700 ring-amber-600/20",
      dot: "bg-amber-500",
    };
  }

  if (
    [
      "red",
      "rose",
      "danger",
      "critical",
      "breach",
      "breached",
      "missed",
      "overdue",
    ].includes(token)
  ) {
    return {
      pill: "bg-rose-50 text-rose-700 ring-rose-600/20",
      dot: "bg-rose-500",
    };
  }

  if (["blue", "info", "sky"].includes(token)) {
    return {
      pill: "bg-sky-50 text-sky-700 ring-sky-600/20",
      dot: "bg-sky-500",
    };
  }

  return {
    pill: "bg-slate-50 text-slate-600 ring-slate-500/20",
    dot: "bg-slate-400",
  };
};

const slaStateLabel = (state: string) => {
  const value = state.trim();
  if (!value) return "Not provided";

  return value
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

function SlaBadge({ label, sla }: { label: string; sla?: SupportTicketSla }) {
  if (!sla) return null;

  const colors = slaColorClasses(sla.color);
  const remaining =
    !sla.completedAt && sla.remainingSeconds !== undefined
      ? ` · ${formatTicketSlaSeconds(sla.remainingSeconds)} left`
      : "";

  return (
    <span
      className={ cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        colors.pill,
      ) }
    >
      <span
        aria-hidden="true"
        className={ cn("size-2 rounded-full", colors.dot) }
      />
      { label }: { slaStateLabel(sla.state) }
      { remaining }
    </span>
  );
}

function SupportTicketDetail({ ticketId }: { ticketId: string }) {
  const queryClient = useQueryClient();
  const ticketQuery = useSupportTicket(ticketId);
  const agentsQuery = useSupportAgents();
  const ticket = ticketQuery.data?.ticket;
  const detail = ticketQuery.data?.detail;
  const agents = agentsQuery.data ?? [];
  const toast = useToast();
  const { has } = usePermissions();
  const canAssign = has(PERMISSIONS.SUPPORT_TICKETS_ASSIGN);
  const canReply = has(PERMISSIONS.SUPPORT_TICKETS_REPLY);
  const canResolve = has(PERMISSIONS.SUPPORT_TICKETS_RESOLVE);
  const canManage = has(PERMISSIONS.SUPPORT_TICKETS_MANAGE);

  const [reply, setReply] = useState("");
  const [internalNote, setInternalNote] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [priorityPanel, setPriorityPanel] = useState<{
    priority: SupportTicketPriority;
    reason: string;
  } | null>(null);
  const [escalatePanel, setEscalatePanel] = useState(false);
  const [escalateNote, setEscalateNote] = useState("");
  const [resolutionPanel, setResolutionPanel] = useState(false);
  const [resolutionNote, setResolutionNote] = useState("");

  const runAction = async (
    action: Promise<unknown>,
    successMessage: string,
  ): Promise<boolean> => {
    setIsSaving(true);
    try {
      await action;
      await queryClient.invalidateQueries({
        queryKey: queryKeys.supportTickets.lists(),
      });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.supportTickets.detail(ticketId),
      });
      toast.success(successMessage);
      return true;
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The action could not be completed.",
      );
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  if (ticketQuery.isPending) {
    return (
      <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white px-6 py-12 text-center shadow-card">
        <p className="text-sm text-slate-500">Loading ticket details…</p>
      </div>
    );
  }

  if (ticketQuery.isError) {
    return (
      <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white px-6 py-12 text-center shadow-card">
        <p className="text-sm font-semibold text-rose-700">
          { ticketQuery.error instanceof Error
            ? ticketQuery.error.message
            : "Ticket details could not be loaded." }
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={ () => void ticketQuery.refetch() }
          className="mt-4"
        >
          Try again
        </Button>
      </div>
    );
  }

  if (!ticket || !detail) {
    return (
      <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white px-6 py-12 text-center shadow-card">
        <p className="text-sm font-semibold text-slate-900">
          Ticket not found
        </p>
        <p className="mt-1 text-sm text-slate-500">
          The ticket you are looking for is not available.
        </p>
        <Button asChild variant="outline" size="sm" className="mt-4">
          <Link href="/support-tickets">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Tickets
          </Link>
        </Button>
      </div>
    );
  }

  const requesterName = detail.user.name || ticket.requesterId;
  const requesterType = detail.user.type || ticket.requesterType;
  const profileHref = requesterType === "Driver" ? "/drivers" : "/customers";
  const phone = detail.user.phone || ticket.contactPhone;
  const phoneHref = phone ? `tel:${phone.replace(/\s/g, "")}` : undefined;
  const smsHref = phone ? `sms:${phone.replace(/\s/g, "")}` : undefined;
  const assigneeName = ticketAgentName(ticket, agents);

  const copyTicketId = async () => {
    try {
      await navigator.clipboard.writeText(ticket.id);
      toast.success(`${ticket.id} copied.`);
    } catch {
      toast.error("Could not copy the ticket ID.");
    }
  };

  const isUnassigned = !ticket.assigneeId;

  const handleAssign = () => {
    void runAction(
      claimSupportTicket(ticket.id, ticket.version),
      `${ticket.id} assigned to you.`,
    );
  };

  const handleReassign = (agentId: string) => {
    void runAction(
      assignSupportTicket(ticket.id, agentId, ticket.version),
      `${ticket.id} assignment updated.`,
    );
  };

  const openPriorityPanel = (priority: SupportTicketPriority) => {
    setPriorityPanel({ priority, reason: "" });
  };

  const confirmPriority = () => {
    if (!priorityPanel) return;

    const reason = priorityPanel.reason.trim();
    if (!reason) {
      toast.error("Enter a reason for the priority change.");
      return;
    }

    const priority = priorityPanel.priority;
    setPriorityPanel(null);

    void runAction(
      updateSupportTicketPriority(
        ticket.id,
        priority,
        ticket.version,
        reason,
      ),
      `Priority changed to ${TICKET_PRIORITY_LABELS[priority].toLowerCase()}.`,
    );
  };

  const handleToggleStatus = () => {
    setResolutionNote("");
    setResolutionPanel(true);
  };

  const confirmResolution = () => {
    const note = resolutionNote.trim();
    if (note.length < 10) {
      toast.error("Enter a resolution note of at least 10 characters.");
      return;
    }

    setResolutionPanel(false);
    void runAction(
      updateSupportTicketStatus(ticket.id, "resolved", ticket.version, note),
      `${ticket.id} marked resolved.`,
    );
  };

  const confirmEscalate = () => {
    const note = escalateNote.trim();
    if (!note) {
      toast.error("Enter a note explaining the escalation.");
      return;
    }

    setEscalatePanel(false);
    setEscalateNote("");

    void runAction(
      escalateSupportTicket(ticket.id, ticket.version, note),
      `${ticket.id} escalated.`,
    );
  };

  const handleSendReply = () => {
    const body = reply.trim();

    if (!body) {
      toast.error("Write a reply before sending.");
      return;
    }

    void (async () => {
      const saved = await runAction(
        addSupportTicketMessage(ticket.id, {
          message: body,
          version: ticket.version,
          internal: internalNote,
        }),
        internalNote ? "Internal note added." : "Reply sent.",
      );
      if (!saved) return;
      setReply("");
      setInternalNote(false);
    })();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/support-tickets"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Tickets
        </Link>

        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-semibold text-slate-700">
            Ticket { ticket.id }
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={ copyTicketId }
            aria-label={ `Copy ${ticket.id}` }
          >
            <Copy className="size-3.5" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
        <header className="border-b border-slate-200 bg-slate-50/60 px-5 py-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Support ticket
              </p>
              <h1 className="mt-1 wrap-break-words text-2xl font-bold tracking-tight text-slate-900">
                { ticket.subject }
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <TicketStatusBadge status={ ticket.status } />
                <TicketPriorityBadge priority={ ticket.priority } />
                <SlaBadge label="Response SLA" sla={ ticket.responseSla } />
                <SlaBadge label="Resolution SLA" sla={ ticket.resolutionSla } />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 xl:justify-end">
              { canAssign && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={ handleAssign }
                  disabled={ !isUnassigned || isSaving }
                >
                  <UserRound className="size-3.5" aria-hidden="true" />
                  { isUnassigned ? "Assign to Me" : `Assigned to ${assigneeName}` }
                </Button>
              )}

              { canAssign && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={ isSaving }
                    >
                      Reassign
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-56 rounded-lg border border-slate-200 bg-white p-1 shadow-elevated ring-0"
                  >
                    { agentsQuery.isPending && (
                      <DropdownMenuItem disabled>
                        Loading support agents…
                      </DropdownMenuItem>
                    ) }
                    { agentsQuery.isError && (
                      <DropdownMenuItem disabled>
                        Could not load support agents
                      </DropdownMenuItem>
                    ) }
                    { agents.map((agent) => (
                      <DropdownMenuItem
                        key={ agent.id }
                        onSelect={ () => handleReassign(agent.id) }
                        disabled={ isSaving }
                        className="px-2.5 py-1.5 text-xs font-medium text-slate-600 focus:bg-slate-50 focus:text-slate-700"
                      >
                        <span>
                          { agent.name }
                          <span className="ml-1 text-slate-400">
                            · { agent.role }
                          </span>
                        </span>
                        { ticket.assigneeId === agent.id && (
                          <Check
                            className="ml-auto size-3.5"
                            aria-hidden="true"
                          />
                        )}
                      </DropdownMenuItem>
                    )) }
                    { !agentsQuery.isPending &&
                      !agentsQuery.isError &&
                      agents.length === 0 && (
                        <DropdownMenuItem disabled>
                          No eligible agents
                        </DropdownMenuItem>
                      ) }
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              { canManage && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button type="button" variant="outline" size="sm">
                      <ShieldAlert className="size-3.5" aria-hidden="true" />
                      Change Priority
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-44 rounded-lg border border-slate-200 bg-white p-1 shadow-elevated ring-0"
                  >
                    { SUPPORT_TICKET_PRIORITIES.map((priority) => (
                      <DropdownMenuItem
                        key={ priority }
                        onSelect={ () => openPriorityPanel(priority) }
                        disabled={ isSaving }
                        className="px-2.5 py-1.5 text-xs font-medium text-slate-600 focus:bg-slate-50 focus:text-slate-700"
                      >
                        { TICKET_PRIORITY_LABELS[priority] }
                        { ticket.priority === priority && (
                          <Check
                            className="ml-auto size-3.5"
                            aria-hidden="true"
                          />
                        )}
                      </DropdownMenuItem>
                    )) }
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              { canResolve &&
                ticket.status !== "resolved" &&
                ticket.status !== "closed" && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={ handleToggleStatus }
                    disabled={ isSaving }
                  >
                    Close
                  </Button>
                ) }

              { canManage && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={ () => {
                    setEscalateNote("");
                    setEscalatePanel(true);
                  } }
                  disabled={ isSaving }
                >
                  Escalate
                </Button>
              )}
            </div>
          </div>
        </header>

        <div className="grid gap-6 p-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:p-6">
          <div className="min-w-0 space-y-6">
            <section aria-labelledby="ticket-user-heading">
              <div className="flex items-center justify-between gap-3">
                <h2 id="ticket-user-heading" className={ sectionTitleClass }>
                  <span className={ sectionIconClass }>
                    <UserRound className="size-4" aria-hidden="true" />
                  </span>
                  User Information
                </h2>
                <Button asChild variant="outline" size="xs">
                  <Link href={ profileHref }>
                    View Profile
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </Button>
              </div>

              <div className={ cn(cardClass, "mt-3") }>
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                    <UserRound className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      { requesterName }
                    </p>
                    <p className="text-xs text-slate-500">
                      { requesterType === "Rider"
                        ? "Customer"
                        : requesterType || "Requester" }
                    </p>
                  </div>
                </div>

                <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <dt className={ labelClass }>Phone</dt>
                    <dd className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="text-sm text-slate-700">
                        { phone ?? "—" }
                      </span>
                      { phoneHref && (
                        <Button asChild variant="outline" size="xs">
                          <a href={ phoneHref }>
                            <Phone className="size-3" aria-hidden="true" />
                            Call
                          </a>
                        </Button>
                      ) }
                      { smsHref && (
                        <Button asChild variant="outline" size="xs">
                          <a href={ smsHref }>
                            <MessageSquare
                              className="size-3"
                              aria-hidden="true"
                            />
                            SMS
                          </a>
                        </Button>
                      ) }
                    </dd>
                  </div>
                  {/* <div>
                    <dt className={ labelClass }>Account</dt>
                    <dd className={ valueClass }>
                      { detail.user.accountId ?? ticket.requesterId }
                    </dd>
                  </div> */}
                  <div>
                    <dt className={ labelClass }>Joined</dt>
                    <dd className={ valueClass }>
                      { detail.user.joinedAt
                        ? formatTicketJoinedDate(detail.user.joinedAt)
                        : "—" }
                    </dd>
                  </div>
                  <div>
                    <dt className={ labelClass }>Total rides</dt>
                    <dd className={ valueClass }>
                      { detail.user.totalRides ?? "—" }
                    </dd>
                  </div>
                  <div>
                    <dt className={ labelClass }>Rating</dt>
                    <dd className="mt-1 flex items-center gap-1.5 text-sm text-slate-700">
                      <Star
                        className="size-3.5 fill-amber-400 text-amber-400"
                        aria-hidden="true"
                      />
                      { detail.user.rating !== undefined
                        ? detail.user.rating.toFixed(1)
                        : "—" }
                    </dd>
                  </div>
                </dl>
              </div>
            </section>

            <section aria-labelledby="ticket-details-heading">
              <h2 id="ticket-details-heading" className={ sectionTitleClass }>
                <span className={ sectionIconClass }>
                  <FileText className="size-4" aria-hidden="true" />
                </span>
                Ticket Details
              </h2>

              <dl
                className={ cn(
                  cardClass,
                  "mt-3 grid gap-4 sm:grid-cols-2",
                ) }
              >
                <div className="sm:col-span-2">
                  <dt className={ labelClass }>Subject</dt>
                  <dd className={ valueClass }>{ ticket.subject }</dd>
                </div>
                { ticket.description && (
                  <div className="sm:col-span-2">
                    <dt className={ labelClass }>Description</dt>
                    <dd className="whitespace-pre-line text-sm text-slate-700">
                      { ticket.description }
                    </dd>
                  </div>
                ) }
                <div>
                  <dt className={ labelClass }>Category</dt>
                  <dd className={ valueClass }>{ ticket.category }</dd>
                </div>
                <div>
                  <dt className={ labelClass }>Created</dt>
                  <dd className={ valueClass }>
                    { ticket.createdAt ? formatTicketDateTime(ticket.createdAt) : "—" }
                  </dd>
                </div>
                <div>
                  <dt className={ labelClass }>Last updated</dt>
                  <dd className={ valueClass }>
                    { ticket.updatedAt ? formatTicketDateTime(ticket.updatedAt) : "—" }
                  </dd>
                </div>
                <div>
                  <dt className={ labelClass }>Assigned to</dt>
                  <dd className={ valueClass }>{ assigneeName }</dd>
                </div>
                {/* <div>
                  <dt className={ labelClass }>Requester ID</dt>
                  <dd className="break-all font-mono text-xs text-slate-600">
                    { ticket.requesterId || "—" }
                  </dd>
                </div> */}
              </dl>
            </section>

            <section aria-labelledby="ticket-conversation-heading">
              <div className="flex items-center justify-between gap-3">
                <h2
                  id="ticket-conversation-heading"
                  className={ sectionTitleClass }
                >
                  <span className={ sectionIconClass }>
                    <MessageSquare className="size-4" aria-hidden="true" />
                  </span>
                  Conversation
                </h2>
                <span className="text-xs text-slate-400">
                  { detail.messages.length } message
                  { detail.messages.length === 1 ? "" : "s" }
                </span>
              </div>

              { detail.messages.length === 0 ? (
                <p className={ cn(cardClass, "mt-3 text-sm text-slate-500") }>
                  No messages were returned for this ticket.
                </p>
              ) : (
                <div className="mt-3 space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                  { detail.messages.map((message) => {
                    const isOutgoing = message.role === "Agent";
                    const isBot =
                      message.role === "Bot" || message.role === "System";
                    const authorLabel = resolveSupportTicketMessageAuthor(message, {
                      requesterId: ticket.requesterId,
                      requesterName: detail.user.name,
                      agents,
                    });

                    return (
                      <article
                        key={ message.id }
                        aria-label={ `${isOutgoing ? "Sent by" : "Received from"} ${authorLabel}` }
                        className={ cn(
                          "flex items-start gap-3",
                          isOutgoing && "flex-row-reverse",
                        ) }
                      >
                        <span
                          aria-hidden="true"
                          className={ cn(
                            "flex size-9 shrink-0 items-center justify-center rounded-full",
                            message.internal
                              ? "bg-amber-100 text-amber-700"
                              : isOutgoing
                                ? "bg-slate-900 text-white"
                                : isBot
                                  ? "bg-slate-200 text-slate-600"
                                  : "bg-slate-100 text-slate-600",
                          ) }
                        >
                          { isBot ? (
                            <Bot className="size-4" />
                          ) : (
                            <UserRound className="size-4" />
                          ) }
                        </span>

                        <div
                          className={ cn(
                            "flex min-w-0 max-w-[85%] flex-col gap-1 sm:max-w-[75%]",
                            isOutgoing && "items-end",
                          ) }
                        >
                          <div className="flex flex-wrap items-center gap-2 px-1">
                            <span className="text-sm font-semibold text-slate-900">
                              { authorLabel }
                            </span>
                            { message.internal && (
                              <Badge
                                variant="outline"
                                className="rounded-full border-amber-200 bg-amber-100 px-2 text-[10px] font-semibold uppercase tracking-wide text-amber-700"
                              >
                                Internal note
                              </Badge>
                            ) }
                            <time
                              dateTime={ message.createdAt }
                              className="text-xs text-slate-400"
                            >
                              { formatTicketDateTime(message.createdAt) }
                            </time>
                          </div>

                          <div
                            className={ cn(
                              "rounded-2xl px-4 py-3 text-sm leading-6",
                              message.internal
                                ? "rounded-tr-sm border border-amber-200 bg-amber-50 text-amber-900"
                                : isOutgoing
                                  ? "rounded-tr-sm bg-brand-600 text-white"
                                  : isBot
                                    ? "rounded-tl-sm border border-slate-200 bg-slate-50 text-slate-600"
                                    : "rounded-tl-sm border border-slate-200 bg-white text-slate-700",
                            ) }
                          >
                            <p className="whitespace-pre-line wrap-break-words">
                              { message.body }
                            </p>
                          </div>
                        </div>
                      </article>
                    );
                  }) }
                </div>
              ) }
            </section>

            { canReply && (
              <section aria-labelledby="ticket-reply-heading">
                <h2 id="ticket-reply-heading" className={ sectionTitleClass }>
                  <span className={ sectionIconClass }>
                    <Send className="size-4" aria-hidden="true" />
                  </span>
                  Your Reply
                </h2>

                <div className={ cn(cardClass, "mt-3") }>
                  <label htmlFor="ticket-reply" className="sr-only">
                    Reply to ticket
                  </label>
                  <Textarea
                    id="ticket-reply"
                    rows={ 4 }
                    value={ reply }
                    onChange={ (event) => setReply(event.target.value) }
                    placeholder="Write a reply to the requester..."
                    className="min-h-28 bg-white"
                    disabled={ isSaving }
                  />

                  <div className="mt-3 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                    <label className="flex items-center gap-2 text-sm text-slate-600">
                      <Checkbox
                        checked={ internalNote }
                        onCheckedChange={ (checked) =>
                          setInternalNote(Boolean(checked))
                        }
                        disabled={ isSaving }
                      />
                      Internal note (not visible to user)
                    </label>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={ handleSendReply }
                        disabled={ isSaving || !reply.trim() }
                      >
                        <Send className="size-3.5" aria-hidden="true" />
                        { internalNote ? "Add Note" : "Send Reply" }
                      </Button>
                    </div>
                  </div>

                  <p className="mt-2 text-xs text-slate-400">
                    Replies and internal notes are sent to the support service.
                  </p>
                </div>
              </section>
            )}
          </div>

          <aside className="space-y-6">
            <section aria-labelledby="ticket-history-heading">
              <h2 id="ticket-history-heading" className={ sectionTitleClass }>
                <span className={ sectionIconClass }>
                  <History className="size-4" aria-hidden="true" />
                </span>
                Ticket History
              </h2>

              <div className={ cn(cardClass, "mt-3") }>
                { detail.history.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No ticket history was provided.
                  </p>
                ) : (
                  <ol className="space-y-4">
                    { [...detail.history].reverse().map((entry) => (
                      <li
                        key={ entry.id }
                        className="relative border-l border-slate-200 pl-4 last:border-transparent"
                      >
                        <span
                          className="absolute -left-1.25 top-1 size-2 rounded-full bg-slate-300 ring-4 ring-white"
                          aria-hidden="true"
                        />
                        <p className="text-sm font-medium text-slate-700">
                          { entry.label }
                        </p>
                        <time
                          dateTime={ entry.createdAt }
                          className="mt-0.5 block text-xs text-slate-400"
                        >
                          { formatTicketDateTime(entry.createdAt) }
                        </time>
                      </li>
                    )) }
                  </ol>
                ) }
              </div>
            </section>
          </aside>
        </div>
      </section>

      { priorityPanel && (
        <SidePanel
          open
          onClose={ () => setPriorityPanel(null) }
          title="Change priority"
          description={ `Set the ticket priority to ${TICKET_PRIORITY_LABELS[priorityPanel.priority]}.` }
          footer={
            <>
              <Button
                type="button"
                variant="outline"
                onClick={ () => setPriorityPanel(null) }
                disabled={ isSaving }
                className="h-9 border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={ confirmPriority }
                disabled={ isSaving }
                className="h-9 bg-brand-600 px-3.5 text-sm font-semibold text-white hover:bg-brand-700"
              >
                { isSaving ? "Saving…" : "Change priority" }
              </Button>
            </>
          }
        >
          <label className="space-y-1.5 text-sm font-medium text-slate-700">
            Reason
            <Textarea
              rows={ 4 }
              value={ priorityPanel.reason }
              onChange={ (event) =>
                setPriorityPanel((current) =>
                  current ? { ...current, reason: event.target.value } : current,
                )
              }
              placeholder="Explain why the priority is changing"
              className="min-h-28 bg-white"
            />
          </label>
        </SidePanel>
      ) }

      { escalatePanel && (
        <SidePanel
          open
          onClose={ () => setEscalatePanel(false) }
          title="Escalate ticket"
          description="Escalate this ticket to platform managers."
          footer={
            <>
              <Button
                type="button"
                variant="outline"
                onClick={ () => setEscalatePanel(false) }
                disabled={ isSaving }
                className="h-9 border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={ confirmEscalate }
                disabled={ isSaving }
                className="h-9 bg-brand-600 px-3.5 text-sm font-semibold text-white hover:bg-brand-700"
              >
                { isSaving ? "Saving…" : "Escalate" }
              </Button>
            </>
          }
        >
          <label className="space-y-1.5 text-sm font-medium text-slate-700">
            Note
            <Textarea
              rows={ 4 }
              value={ escalateNote }
              onChange={ (event) => setEscalateNote(event.target.value) }
              placeholder="Explain the escalation for platform managers"
              className="min-h-28 bg-white"
            />
          </label>
        </SidePanel>
      ) }

      { resolutionPanel && (
        <SidePanel
          open
          onClose={ () => setResolutionPanel(false) }
          title="Resolve ticket"
          description="Add a resolution note of at least 10 characters."
          footer={
            <>
              <Button type="button" variant="outline" onClick={ () => setResolutionPanel(false) } disabled={ isSaving }>
                Cancel
              </Button>
              <Button type="button" onClick={ confirmResolution } disabled={ isSaving || resolutionNote.trim().length < 10 }>
                { isSaving ? "Saving…" : "Resolve ticket" }
              </Button>
            </>
          }
        >
          <label className="space-y-1.5 text-sm font-medium text-slate-700">
            Resolution note
            <Textarea rows={ 4 } value={ resolutionNote } onChange={ (event) => setResolutionNote(event.target.value) } placeholder="Describe how this ticket was resolved" className="min-h-28 bg-white" />
          </label>
        </SidePanel>
      ) }

    </div>
  );
}

export default function SupportTicketDetailPage() {
  const params = useParams<{ id: string | string[] }>();
  const ticketId = Array.isArray(params.id) ? params.id[0] : params.id;

  if (!ticketId) {
    return (
      <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white px-6 py-12 text-center shadow-card">
        <p className="text-sm font-semibold text-slate-900">Ticket not found</p>
        <p className="mt-1 text-sm text-slate-500">
          The ticket you are looking for is not available.
        </p>
        <Button asChild variant="outline" size="sm" className="mt-4">
          <Link href="/support-tickets">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Tickets
          </Link>
        </Button>
      </div>
    );
  }

  return <SupportTicketDetail ticketId={ ticketId } />;
}
