// "use client";

// import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import Link from "next/link";
// import { useParams, useRouter } from "next/navigation";
// import {
//   ArrowLeft,
//   ArrowUpRight,
//   CarFront,
//   CircleCheck,
//   CircleX,
//   Clock3,
//   Download,
//   EllipsisVertical,
//   FileText,
//   Mail,
//   MessageSquare,
//   Phone,
//   ShieldAlert,
//   UserRound,
//   X,
// } from "lucide-react";
// import { Can } from "@/components/Can";
// import { QueryError, RefreshIndicator } from "@/components/queryStates";
// import { ReasonDialog } from "@/components/reasonDialog";
// import DocumentRejectionDialog from "@/components/documentRejectionDialog";
// import DocumentReviewDialog from "@/components/documentReviewDialog";
// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import {
//   Card,
//   CardContent,
//   CardFooter,
//   CardHeader,
// } from "@/components/ui/card";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuLabel,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";
// import { Skeleton } from "@/components/ui/skeleton";
// import {
//   useApproveDocument,
//   useRejectDocument,
//   useRejectDriver,
//   useSubmitDriverToLatra,
//   useSubmitVehicleToLatra,
//   useSuspendDriver,
//   useUnsuspendDriver,
//   useVerifyDriver,
// } from "@/hooks/useAdminActions";
// import { useDriverDetails } from "@/hooks/useDriverDetails";
// import { useSession } from "@/hooks/useSession";
// import { useStaffDirectory } from "@/hooks/useStaff";
// import { useToast } from "@/components/toastContext";
// import { usePermissions } from "@/hooks/usePermissions";
// import { usePageViewField } from "@/store/pageViewStore";
// import { useRides } from "@/hooks/useRides";
// import { usePayouts } from "@/hooks/usePayouts";
// import {
//   formatDate,
//   formatDateTime,
//   formatMoney,
//   formatRelative,
// } from "@/services/mappers";
// import { ApiError } from "@/services/http";
// import type { DriverLatraStatus } from "@/types";
// import { PERMISSIONS } from "@/lib/permissions";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// const isRecord = (value) =>
//   value !== null && typeof value === "object" && !Array.isArray(value);

// const hasValue = (value) =>
//   value !== null &&
//   value !== undefined &&
//   value !== "" &&
//   !(typeof value === "string" && value.trim() === "—");

// const firstValue = (records, keys) => {
//   for (const record of records) {
//     if (!isRecord(record)) continue;

//     for (const key of keys) {
//       const value = record[key];
//       if (hasValue(value)) return value;
//     }
//   }

//   return null;
// };

// const displayValue = (value) => {
//   if (!hasValue(value)) return "—";
//   if (typeof value === "boolean") return value ? "Yes" : "No";
//   if (Array.isArray(value)) {
//     if (!value.length) return "—";
//     return value
//       .map((item) =>
//         isRecord(item)
//           ? item.summary ??
//           item.title ??
//           item.reason ??
//           item.name ??
//           item.id ??
//           "—"
//           : item,
//       )
//       .join(", ");
//   }
//   if (isRecord(value)) {
//     return value.full_name ?? value.name ?? value.label ?? value.id ?? "—";
//   }

//   return String(value);
// };

// const titleCaseText = (value) =>
//   String(value ?? "")
//     .replace(/_/g, " ")
//     .replace(/\b\w/g, (char) => char.toUpperCase());

// const numericValue = (value) => {
//   if (!hasValue(value)) return null;
//   const amount = Number(value);
//   return Number.isFinite(amount) ? amount : null;
// };

// const formatMoneyValue = (value) => {
//   const amount = numericValue(value);
//   return amount === null ? displayValue(value) : formatMoney(amount);
// };

// const toneStyles = {
//   emerald: {
//     badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
//     dot: "bg-emerald-500",
//     panel: "border-emerald-200 bg-emerald-50 text-emerald-800",
//   },
//   amber: {
//     badge: "border-amber-200 bg-amber-50 text-amber-800",
//     dot: "bg-amber-500",
//     panel: "border-amber-200 bg-amber-50 text-amber-900",
//   },
//   rose: {
//     badge: "border-rose-200 bg-rose-50 text-rose-700",
//     dot: "bg-rose-500",
//     panel: "border-rose-200 bg-rose-50 text-rose-800",
//   },
//   slate: {
//     badge: "border-slate-200 bg-slate-50 text-slate-600",
//     dot: "bg-slate-400",
//     panel: "border-slate-200 bg-slate-50 text-slate-700",
//   },
// };

// function StatusPill({ label, tone = "slate", icon: Icon = null }) {
//   const styles = toneStyles[tone] ?? toneStyles.slate;

//   return (
//     <Badge
//       variant="outline"
//       className={ `gap-1.5 font-semibold shadow-sm ${styles.badge}` }
//     >
//       <span className={ `size-1.5 rounded-full ${styles.dot}` } aria-hidden="true" />
//       { Icon && <Icon className="size-3.5" aria-hidden="true" /> }
//       { label }
//     </Badge>
//   );
// }

// function InfoField({ label, value, detail = null }) {
//   return (
//     <div className="min-w-0 border-t border-slate-100 py-3 first:border-t-0 sm:first:border-t-0">
//       <dt className="text-[11px] font-semibold tracking-[0.06em] text-slate-400 uppercase">
//         { label }
//       </dt>
//       <dd className="mt-1 wrap-break-words text-sm font-medium text-slate-800">
//         { displayValue(value) }
//       </dd>
//       { hasValue(detail) && (
//         <p className="mt-0.5 text-xs text-slate-500">{ displayValue(detail) }</p>
//       ) }
//     </div>
//   );
// }

// function Metric({ label, value, detail }) {
//   return (
//     <div className="min-w-0 bg-white px-4 py-3">
//       <p className="text-[11px] font-semibold tracking-[0.06em] text-slate-400 uppercase">
//         { label }
//       </p>
//       <p className="mt-1.5 text-xl font-semibold tracking-[-0.02em] text-slate-900 tabular-nums">
//         { value }
//       </p>
//       { hasValue(detail) && (
//         <p className="mt-0.5 truncate text-xs text-slate-500">{ detail }</p>
//       ) }
//     </div>
//   );
// }

// function EmptyState({ icon: Icon, title, description }) {
//   return (
//     <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 px-5 py-10 text-center">
//       { Icon && (
//         <span className="mx-auto flex size-10 items-center justify-center rounded-xl bg-white text-slate-400 shadow-card ring-1 ring-slate-200">
//           <Icon className="size-5" strokeWidth={ 1.8 } aria-hidden="true" />
//         </span>
//       ) }
//       <p className="mt-3 text-sm font-semibold text-slate-800">{ title }</p>
//       { hasValue(description) && (
//         <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
//           { description }
//         </p>
//       ) }
//     </div>
//   );
// }

// function PhotoTile({ photo, onOpen }) {
//   return (
//     <button
//       type="button"
//       onClick={ onOpen }
//       className="group relative h-24 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 text-left shadow-sm transition-shadow hover:shadow-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:h-28"
//     >
//       <img
//         src={ photo.url }
//         alt={ `${photo.label} photo` }
//         loading="lazy"
//         className="size-full object-cover transition-transform group-hover:scale-105"
//       />
//       <span className="absolute inset-x-0 bottom-0 truncate bg-slate-950/70 px-2 py-1 text-xs font-medium text-white">
//         { photo.label }
//       </span>
//     </button>
//   );
// }

// function DetailSection({
//   id = undefined,
//   icon: Icon,
//   title,
//   description = null,
//   action = null,
//   children,
//   className = "",
// }) {
//   const titleId = id ? `${id}-title` : undefined;

//   return (
//     <Card
//       id={ id }
//       aria-labelledby={ titleId }
//       className={ `gap-0 py-0 ${className}` }
//     >
//       <CardHeader className="border-b border-slate-200 bg-slate-50/60 px-5 py-4">
//         <div className="flex items-start justify-between gap-3">
//           <div className="flex min-w-0 items-start gap-3">
//             <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-slate-700 shadow-sm ring-1 ring-slate-200">
//               <Icon className="size-4" strokeWidth={ 1.8 } aria-hidden="true" />
//             </span>
//             <div className="min-w-0 pt-0.5">
//               <h2
//                 id={ titleId }
//                 className="text-sm font-semibold tracking-[-0.01em] text-slate-900"
//               >
//                 { title }
//               </h2>
//               { hasValue(description) && (
//                 <p className="mt-1 text-xs leading-relaxed text-slate-500">
//                   { description }
//                 </p>
//               ) }
//             </div>
//           </div>
//           { action && <div className="shrink-0">{ action }</div> }
//         </div>
//       </CardHeader>
//       <CardContent className="px-5 pt-5 pb-6">{ children }</CardContent>
//     </Card>
//   );
// }

// function DriverTripsPanel({ driverId, onViewAll }) {
//   const { data, isPending, isError, error, refetch } = useRides({
//     status: "all",
//     driverId: String(driverId),
//     page: 1,
//     limit: 8,
//   });
//   const trips = data?.items ?? [];

//   return (
//     <DetailSection
//       icon={ Clock3 }
//       title="Recent trips"
//       description="Trips recorded for this driver."
//       action={
//         <Button type="button" size="sm" variant="outline" onClick={ onViewAll }>
//           View all trips
//           <ArrowUpRight aria-hidden="true" />
//         </Button>
//       }
//     >
//       { isPending && (
//         <div className="space-y-3">
//           { Array.from({ length: 4 }, (_, index) => (
//             <Skeleton key={ index } className="h-14 w-full" />
//           )) }
//         </div>
//       ) }
//       { isError && <QueryError error={ error } onRetry={ refetch } /> }
//       { !isPending && !isError && trips.length === 0 && (
//         <EmptyState
//           icon={ Clock3 }
//           title="No trips recorded"
//           description="Completed or cancelled trips will appear here."
//         />
//       ) }
//       { trips.length > 0 && (
//         <ul className="divide-y divide-slate-100">
//           { trips.map((trip) => (
//             <li
//               key={ trip.rideId ?? trip.id }
//               className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
//             >
//               <div className="min-w-0">
//                 <p className="truncate text-sm font-semibold text-slate-800">
//                   { trip.route }
//                 </p>
//                 <p className="mt-1 text-xs text-slate-500">
//                   { trip.requestedAt } · { trip.status }
//                 </p>
//               </div>
//               <p className="text-sm font-semibold tabular-nums text-slate-900">
//                 { formatMoney(trip.fare) }
//               </p>
//             </li>
//           )) }
//         </ul>
//       ) }
//     </DetailSection>
//   );
// }

// function DriverEarningsPanel({ driverId, payoutRows, onViewAll }) {
//   const { data, isPending, isError, error, refetch } = usePayouts({
//     status: "all",
//     method: "all",
//     driverId: String(driverId),
//     from: "",
//     to: "",
//     page: 1,
//     limit: 8,
//   });
//   const payouts = data?.items ?? [];

//   return (
//     <div className="space-y-6">
//       { payoutRows.length > 0 && (
//         <DetailSection
//           icon={ Download }
//           title="Earnings summary"
//           description="Totals provided with this driver's profile."
//         >
//           <dl className="grid gap-x-8 sm:grid-cols-2">
//             { payoutRows.map(([label, value]) => (
//               <InfoField key={ label } label={ label } value={ value } />
//             )) }
//           </dl>
//         </DetailSection>
//       ) }
//       <DetailSection
//         icon={ Download }
//         title="Payout history"
//         description="Payout requests and their latest status."
//         action={
//           <Button type="button" size="sm" variant="outline" onClick={ onViewAll }>
//             View all earnings
//             <ArrowUpRight aria-hidden="true" />
//           </Button>
//         }
//       >
//         { isPending && (
//           <div className="space-y-3">
//             { Array.from({ length: 4 }, (_, index) => (
//               <Skeleton key={ index } className="h-14 w-full" />
//             )) }
//           </div>
//         ) }
//         { isError && <QueryError error={ error } onRetry={ refetch } /> }
//         { !isPending && !isError && payouts.length === 0 && (
//           <EmptyState
//             icon={ Download }
//             title="No payouts recorded"
//             description="Payout activity for this driver will appear here."
//           />
//         ) }
//         { payouts.length > 0 && (
//           <ul className="divide-y divide-slate-100">
//             { payouts.map((payout) => (
//               <li
//                 key={ payout.id ?? `${payout.requestedAt}-${payout.amount}` }
//                 className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
//               >
//                 <div className="min-w-0">
//                   <p className="text-sm font-semibold text-slate-800">
//                     { payout.method }
//                   </p>
//                   <p className="mt-1 text-xs text-slate-500">
//                     { payout.requestedAt } · { payout.status }
//                   </p>
//                 </div>
//                 <p className="text-sm font-semibold tabular-nums text-slate-900">
//                   { payout.amountLabel }
//                 </p>
//               </li>
//             )) }
//           </ul>
//         ) }
//       </DetailSection>
//     </div>
//   );
// }

// function DriverDetailsPage() {
//   const { id: routeId } = useParams<{ id: string | string[] }>();
//   const driverId = Array.isArray(routeId) ? routeId[0] : routeId;
//   const router = useRouter();
//   const toast = useToast();
//   const { has } = usePermissions();
//   const canProcessPayouts = has(PERMISSIONS.FINANCE_PAYOUTS_MANAGE);
//   const canSubmitDriverToLatraPermission = has(PERMISSIONS.COMPLIANCE_DRIVERS_SUBMIT);
//   const canSubmitVehicleToLatraPermission = has(PERMISSIONS.COMPLIANCE_VEHICLES_SUBMIT);
//   const [, setRidesDriverId] = usePageViewField("rides", "driverId");
//   const [, setPayoutDriverId] = usePageViewField("payouts", "driverId");
//   const [, setPayoutStatus] = usePageViewField("payouts", "status");
//   const [, setPayoutFrom] = usePageViewField("payouts", "from");
//   const [, setPayoutTo] = usePageViewField("payouts", "to");
//   const [, setRidesPage] = usePageViewField("rides", "page");
//   const [, setPayoutsPage] = usePageViewField("payouts", "page");
//   const [rejectTarget, setRejectTarget] = useState(null);
//   const [reviewTarget, setReviewTarget] = useState(null);
//   const [suspendOpen, setSuspendOpen] = useState(false);
//   const [suspendReason, setSuspendReason] = useState("");
//   const [rejectOpen, setRejectOpen] = useState(false);
//   const [rejectReason, setRejectReason] = useState("");
//   const [lightboxPhoto, setLightboxPhoto] = useState(null);
//   const [activeTab, setActiveTab] = useState("overview");
//   const [submittedLatraVehicleIds, setSubmittedLatraVehicleIds] = useState<
//     Set<string>
//   >(() => new Set());
//   const [submittedLatraDriverIds, setSubmittedLatraDriverIds] = useState<
//     Set<string>
//   >(() => new Set());
//   const lightboxCloseRef = useRef(null);
//   const {
//     data: driver,
//     dataUpdatedAt,
//     isPending: driverPending,
//     isFetching,
//     isError: driverIsError,
//     error: driverError,
//     refetch: refetchDriver,
//   } = useDriverDetails(driverId);
//   const session = useSession();
//   const staffDirectoryQuery = useStaffDirectory(
//     Boolean(driver?.documents?.some((document) => document.reviewedById)),
//   );
//   const reviewerNames = useMemo(() => {
//     const names = new Map<string, string>();

//     (staffDirectoryQuery.data ?? []).forEach((member) => {
//       if (hasValue(member.id) && hasValue(member.name)) {
//         names.set(String(member.id), member.name);
//       }
//     });

//     return names;
//   }, [staffDirectoryQuery.data]);

//   useEffect(() => {
//     if (!lightboxPhoto) return undefined;

//     const previouslyFocused = window.document.activeElement as HTMLElement | null;
//     lightboxCloseRef.current?.focus();

//     const handleKeyDown = (event) => {
//       if (event.key === "Escape") {
//         setLightboxPhoto(null);
//         return;
//       }
//       if (event.key === "Tab") {
//         event.preventDefault();
//         lightboxCloseRef.current?.focus();
//       }
//     };

//     window.addEventListener("keydown", handleKeyDown);
//     return () => {
//       window.removeEventListener("keydown", handleKeyDown);
//       previouslyFocused?.focus?.();
//     };
//   }, [lightboxPhoto]);

//   const documents = driver?.documents ?? [];
//   const vehicles = Array.isArray(driver?.vehicles) ? driver.vehicles : [];
//   const approveDocument = useApproveDocument();
//   const rejectDocument = useRejectDocument();
//   const verifyDriver = useVerifyDriver();
//   const rejectDriver = useRejectDriver();
//   const suspendDriver = useSuspendDriver();
//   const unsuspendDriver = useUnsuspendDriver();
//   const submitVehicleToLatra = useSubmitVehicleToLatra();
//   const submitDriverToLatra = useSubmitDriverToLatra();
//   const closeDocumentReview = useCallback(() => setReviewTarget(null), []);

//   if (driverPending) {
//     return (
//       <div className="space-y-5">
//         <Skeleton className="h-8 w-32" />
//         <Card className="gap-0 rounded-xl py-0 shadow-card ring-slate-200">
//           <CardContent className="px-5 py-6">
//             <div className="flex items-center gap-4">
//               <Skeleton className="size-20 rounded-xl" />
//               <div className="flex-1 space-y-2">
//                 <Skeleton className="h-6 w-48" />
//                 <Skeleton className="h-4 w-72 max-w-full" />
//               </div>
//             </div>
//             <div className="mt-6 grid gap-3 sm:grid-cols-3">
//               <Skeleton className="h-16" />
//               <Skeleton className="h-16" />
//               <Skeleton className="h-16" />
//             </div>
//           </CardContent>
//         </Card>
//         <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,0.8fr)]">
//           <Skeleton className="h-80" />
//           <Skeleton className="h-80" />
//         </div>
//       </div>
//     );
//   }

//   if (driverIsError) {
//     if (driverError instanceof ApiError && driverError.status === 404) {
//       return (
//         <div className="space-y-6">
//           <Button asChild variant="outline">
//             <Link href="/drivers">
//               <ArrowLeft aria-hidden="true" />
//               Back to Drivers
//             </Link>
//           </Button>
//           <Card className="p-8 text-center">
//             <h1 className="text-lg font-semibold text-slate-900">
//               Driver not found
//             </h1>
//             <p className="mt-2 text-sm text-slate-500">
//               This driver may have been removed or the profile link is invalid.
//             </p>
//           </Card>
//         </div>
//       );
//     }

//     return (
//       <Card className="rounded-xl shadow-card ring-slate-200">
//         <QueryError error={ driverError } onRetry={ refetchDriver } />
//       </Card>
//     );
//   }

//   const profile = driver.profile ?? {};
//   const latraFromDriver: DriverLatraStatus = driver.latra ?? {
//     submitted: null,
//     submittedAt: null,
//     submissionStatus: null,
//     referenceNumber: null,
//     errorMessage: null,
//   };
//   const nestedProfile = profile.profile ?? {};
//   const personal =
//     profile.personal_information ??
//     profile.personal ??
//     profile.account ??
//     nestedProfile.personal_information ??
//     nestedProfile.personal ??
//     nestedProfile.account ??
//     {};
//   const latra: DriverLatraStatus = latraFromDriver;
//   const activity = profile.activity ?? profile.activity_summary ?? {};
//   const items = documents ?? [];
//   const resolveReviewerLabel = (document) => {
//     if (hasValue(document.reviewedBy)) return document.reviewedBy;

//     const reviewerId = document.reviewedById;
//     if (!hasValue(reviewerId)) return null;

//     const normalizedId = String(reviewerId);
//     const directoryName = reviewerNames.get(normalizedId);
//     if (hasValue(directoryName)) return directoryName;

//     if (
//       session?.id != null &&
//       String(session.id) === normalizedId &&
//       hasValue(session.name)
//     ) {
//       return session.name;
//     }

//     return `Unknown reviewer (${normalizedId})`;
//   };
//   const documentMutationPending =
//     approveDocument.isPending || rejectDocument.isPending;
//   const isSuspended = driver.statusKey === "suspended";
//   const email = driver.email === "—" ? "" : driver.email;
//   const phone = driver.phone === "—" ? "" : driver.phone;
//   const profilePhotoUrl =
//     driver.profilePhotoUrl ??
//     firstValue([profile, personal], ["profile_photo_url", "photo_url"]);
//   const nationalId = firstValue(
//     [profile, personal],
//     ["national_id", "national_id_number", "identification_number", "id_number"],
//   );
//   const referralCode = firstValue([profile, personal], ["referral_code"]);
//   const referredBy = firstValue(
//     [profile, personal],
//     ["referred_by", "referrer", "referral_source"],
//   );
//   const online = firstValue(
//     [profile, personal, activity],
//     ["is_online", "online", "online_status", "availability_status"],
//   );
//   const lastOnline = firstValue(
//     [profile, personal, activity],
//     ["last_online", "last_seen_at", "last_active_at"],
//   );
//   const normalizedOnline = String(online ?? "").trim().toLowerCase();
//   const isOnline =
//     online === true ||
//     ["online", "available", "true", "1"].includes(normalizedOnline);
//   const onlineLabel = isOnline
//     ? "Online"
//     : online === false
//       ? "Offline"
//       : lastOnline
//         ? `Last seen ${formatRelative(lastOnline)}`
//         : null;
//   const missingDocuments = driver.missingDocuments ?? [];
//   const hasMissingDocuments = missingDocuments.length > 0;
//   const verifiedDocumentCount = items.filter(
//     (document) => document.isApproved,
//   ).length;
//   const totalDocumentCount = items.length + missingDocuments.length;
//   const documentsMetric = totalDocumentCount
//     ? `${verifiedDocumentCount}/${totalDocumentCount}`
//     : "—";
//   const isReadyForVerification =
//     !hasMissingDocuments &&
//     (driver.canBeVerified === true || driver.allDocumentsVerified === true);

//   const statusTone =
//     isSuspended || driver.statusKey === "rejected"
//       ? "rose"
//       : driver.statusKey === "pending"
//         ? "amber"
//         : driver.statusKey === "verified"
//           ? "emerald"
//           : "slate";
//   const statusLabel = hasValue(driver.status)
//     ? driver.status
//     : titleCaseText(driver.statusKey ?? "unknown");

//   const normalizedLatraStatus = String(latra.submissionStatus ?? "")
//     .trim()
//     .toLowerCase()
//     .replace(/[\s-]+/g, "_");
//   const latraSucceeded = ["approved", "verified", "success", "completed"].includes(
//     normalizedLatraStatus,
//   );
//   const latraPending = ["pending", "submitted", "in_review", "processing"].includes(
//     normalizedLatraStatus,
//   );
//   const driverLatraFailed =
//     ["failed", "failure", "error", "rejected"].includes(normalizedLatraStatus) ||
//     hasValue(latra.errorMessage);
//   const driverSubmittedToLatra =
//     !driverLatraFailed &&
//     (latra.submitted === true ||
//       latraSucceeded ||
//       latraPending ||
//       hasValue(latra.submittedAt) ||
//       hasValue(latra.referenceNumber) ||
//       (hasValue(driverId) && submittedLatraDriverIds.has(String(driverId))));
//   const submittingThisDriver =
//     submitDriverToLatra.isPending &&
//     hasValue(driverId) &&
//     String(submitDriverToLatra.variables?.driverId) === String(driverId);
//   const canSubmitDriverToLatra =
//     canSubmitDriverToLatraPermission && !driverSubmittedToLatra && hasValue(driverId);
//   const latraTone = driverLatraFailed
//     ? "rose"
//     : latraSucceeded || driverSubmittedToLatra
//       ? "emerald"
//       : latraPending
//         ? "amber"
//         : "slate";
//   const latraLabel = driverLatraFailed
//     ? "Submission failed"
//     : hasValue(latra.submissionStatus)
//       ? titleCaseText(latra.submissionStatus)
//       : driverSubmittedToLatra
//         ? "Submitted"
//         : latra.submitted === false
//           ? "Not submitted"
//           : "No status available";

//   const vehiclePhotoFields: [string, string[]][] = [
//     [
//       "Front",
//       [
//         "front_photo_url",
//         "front_photo",
//         "front_image",
//         "vehicle_front_photo",
//         "vehicle_front_photo_url",
//       ],
//     ],
//     [
//       "Rear",
//       [
//         "rear_photo_url",
//         "back_photo_url",
//         "rear_photo",
//         "back_photo",
//         "rear_image",
//         "back_image",
//         "vehicle_rear_photo",
//         "vehicle_back_photo",
//         "vehicle_rear_photo_url",
//         "vehicle_back_photo_url",
//       ],
//     ],
//     ["Left", ["left_photo", "left_image", "vehicle_left_photo"]],
//     ["Right", ["right_photo", "right_image", "vehicle_right_photo"]],
//     ["Interior", ["interior_photo", "interior_image", "vehicle_interior_photo"]],
//   ];
//   const getVehiclePhotos = (record) =>
//     vehiclePhotoFields
//       .map(([label, keys]) => ({ label, url: firstValue([record], keys) }))
//       .filter((photo) => typeof photo.url === "string" && photo.url.length > 0);
//   const primaryVehicle = vehicles[0] ?? driver.primaryVehicle ?? null;
//   const primaryVehiclePhoto = primaryVehicle
//     ? getVehiclePhotos(primaryVehicle)[0]
//     : null;
//   const primaryVehicleName = primaryVehicle
//     ? [primaryVehicle.make, primaryVehicle.model].filter(Boolean).join(" ")
//     : driver.vehicle;

//   const normalizeVehicleLatraStatus = (record) =>
//     String(firstValue([record], ["latra_submission_status"]) ?? "")
//       .trim()
//       .toLowerCase()
//       .replace(/[\s-]+/g, "_");

//   const hasFailedVehicleLatraSubmission = (record) =>
//     ["failed", "failure", "error", "rejected"].includes(
//       normalizeVehicleLatraStatus(record),
//     ) || hasValue(firstValue([record], ["latra_error_message"]));

//   const isVehicleSubmittedToLatra = (record) => {
//     if (hasFailedVehicleLatraSubmission(record)) return false;

//     const status = normalizeVehicleLatraStatus(record);

//     return (
//       record?.latra_submitted === true ||
//       record?.latra_verified === true ||
//       hasValue(record?.latra_submitted_at) ||
//       hasValue(record?.latra_reference_number) ||
//       [
//         "approved",
//         "verified",
//         "success",
//         "succeeded",
//         "completed",
//         "pending",
//         "submitted",
//         "in_review",
//         "processing",
//         "queued",
//       ].includes(status)
//     );
//   };

//   const getVehicleLatraStatus = (record, submitted = false) => ({
//     label: submitted ? "Submitted" : "Not submitted",
//     tone: submitted
//       ? "emerald"
//       : hasFailedVehicleLatraSubmission(record)
//         ? "rose"
//         : "slate",
//   });

//   const formatVehicleLatraSubmitted = (submitted) =>
//     submitted ? "Submitted" : "Not submitted";

//   const formatVehicleLatraVerified = (value) =>
//     value === true ? "Verified" : "Not verified";

//   const totalDrives = driver.driveStats?.total_drives ?? driver.totalDrives;

//   const navigateToRides = () => {
//     setRidesDriverId(String(driverId));
//     setRidesPage(1);
//     router.push("/rides");
//   };

//   const navigateToPayouts = () => {
//     setPayoutDriverId(String(driverId));
//     setPayoutStatus("all");
//     const end = new Date();
//     const start = new Date(end);
//     start.setDate(start.getDate() - 29);
//     setPayoutFrom(start.toISOString().slice(0, 10));
//     setPayoutTo(end.toISOString().slice(0, 10));
//     setPayoutsPage(1);
//     router.push("/payouts");
//   };

//   const navigateToPendingPayouts = () => {
//     setPayoutDriverId(String(driverId));
//     setPayoutStatus("pending");
//     setPayoutsPage(1);
//     router.push("/payouts");
//   };

//   const handleSubmitVehicleToLatra = (vehicleRecord) => {
//     const vehicleId = vehicleRecord?.id;
//     if (!hasValue(vehicleId)) return;

//     submitVehicleToLatra.mutate(
//       { driverId, vehicleId },
//       {
//         onSuccess: () => {
//           setSubmittedLatraVehicleIds((previous) => {
//             const next = new Set(previous);
//             next.add(String(vehicleId));
//             return next;
//           });
//         },
//       },
//     );
//   };

//   const handleSubmitDriverToLatra = () => {
//     if (!hasValue(driverId)) return;

//     const normalizedDriverId = String(driverId);
//     submitDriverToLatra.mutate(
//       { driverId: normalizedDriverId },
//       {
//         onSuccess: () => {
//           setSubmittedLatraDriverIds((previous) => {
//             const next = new Set(previous);
//             next.add(normalizedDriverId);
//             return next;
//           });
//         },
//       },
//     );
//   };

//   const exportProfile = () => {
//     try {
//       const exportData = {
//         driver: {
//           id: driver.id,
//           name: driver.name,
//           phone: driver.phone,
//           email: driver.email,
//           status: driver.status,
//           joined: driver.joined,
//           verifiedAt: driver.verifiedAt,
//           rides: driver.rides,
//           totalDrives: driver.totalDrives,
//           rating: driver.rating,
//           ratingCount: driver.ratingCount,
//           profile,
//           vehicle: driver.vehicle ?? null,
//           primaryVehicle: driver.primaryVehicle ?? null,
//           vehicles: driver.vehicles ?? [],
//           driveStats: driver.driveStats ?? null,
//           payoutStats: driver.payoutStats ?? null,
//           latra,
//         },
//         documents: items.map(({ fileUrl: _fileUrl, ...document }) => document),
//         exportedAt: new Date().toISOString(),
//       };
//       const blob = new Blob([JSON.stringify(exportData, null, 2)], {
//         type: "application/json",
//       });
//       const url = URL.createObjectURL(blob);
//       const link = document.createElement("a");
//       link.href = url;
//       link.download = `driver-${driver.id}-data.json`;
//       link.click();
//       URL.revokeObjectURL(url);
//       toast.success("Driver data exported.");
//     } catch (error) {
//       toast.error(error?.message ?? "Could not export driver data.");
//     }
//   };

//   const getPayoutMetric = (keys) =>
//     firstValue([driver.payoutStats ?? {}], keys);
//   const payoutRows = [
//     ["Gross earnings", getPayoutMetric(["gross_earnings", "gross_amount", "total_gross"])],
//     ["Platform fee", getPayoutMetric(["platform_fee", "platform_fees", "commission_amount"])],
//     ["Paid out", getPayoutMetric(["paid_out", "paid_amount", "total_paid"])],
//     ["Pending payout", getPayoutMetric(["pending_payout", "pending_amount", "unpaid_amount"])],
//   ]
//     .filter(([, value]) => hasValue(value))
//     .map(([label, value]) => [label, formatMoneyValue(value)]);
//   const activityRows = [
//     ["Online status", onlineLabel],
//     ["Last activity", driver.lastActivity ? formatRelative(driver.lastActivity) : null],
//     ["Joined", hasValue(driver.joined) ? driver.joined : null],
//     ...payoutRows,
//   ].filter(([, value]) => hasValue(value));
//   const identityFields = [
//     ["Phone", phone],
//     ["Email", email],
//     ["National ID", nationalId],
//     ["Referral code", referralCode],
//     ["Referred by", referredBy],
//     ["Joined", driver.joined],
//     ["Driver ID", driver.id],
//   ].filter(([, value]) => hasValue(value));

//   return (
//     <>
//       <div className="mx-auto max-w-380 space-y-6 pb-10">
//         <div className="flex flex-wrap items-end justify-between gap-3">
//           <div className="min-w-0">
//             <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-slate-400 uppercase">
//               Driver management
//             </p>
//             <Link
//               href="/drivers"
//               className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
//             >
//               <ArrowLeft aria-hidden="true" />
//               Back to drivers
//             </Link>
//           </div>
//           <RefreshIndicator
//             isFetching={ isFetching }
//             updatedAt={ dataUpdatedAt }
//             onRefresh={ refetchDriver }
//           />
//         </div>

//         <Card className="gap-0 rounded-xl py-0 shadow-card ring-slate-200">
//           <CardContent className="px-5 pt-6">
//             <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
//               <div className="flex min-w-0 items-start gap-5">
//                 { hasValue(profilePhotoUrl) ? (
//                   <button
//                     type="button"
//                     onClick={ () =>
//                       setLightboxPhoto({
//                         label: `${driver.name} profile photo`,
//                         url: profilePhotoUrl,
//                       })
//                     }
//                     className="group size-24 shrink-0 overflow-hidden rounded-[100%] border border-slate-200 bg-slate-100 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
//                   >
//                     <img
//                       src={ profilePhotoUrl }
//                       alt={ `${driver.name} profile photo` }
//                       className="size-full object-cover transition-transform group-hover:scale-105"
//                     />
//                   </button>
//                 ) : (
//                   <div
//                     className="flex size-24 shrink-0 items-center justify-center rounded-[100%] bg-slate-100 text-slate-400 shadow-sm ring-1 ring-slate-200"
//                     aria-hidden="true"
//                   >
//                     <UserRound className="size-9" strokeWidth={ 1.6 } />
//                   </div>
//                 ) }
//                 <div className="min-w-0">
//                   <div className="flex flex-wrap items-center gap-2">
//                     <h1 className="text-2xl font-semibold tracking-[-0.03em] text-slate-900 sm:text-3xl">
//                       { driver.name }
//                     </h1>
//                     <StatusPill label={ statusLabel } tone={ statusTone } />
//                     <StatusPill
//                       label={ driver.isActive ? "Active" : "Inactive" }
//                       tone={ driver.isActive ? "emerald" : "slate" }
//                     />
//                     { driver.hasIssues === true && (
//                       <StatusPill
//                         label="Flagged"
//                         tone="amber"
//                         icon={ ShieldAlert }
//                       />
//                     ) }
//                   </div>
//                   <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
//                     { phone && (
//                       <a
//                         href={ `tel:${encodeURIComponent(phone)}` }
//                         className="inline-flex items-center gap-2 transition-colors hover:text-slate-900"
//                       >
//                         <Phone className="size-4 text-slate-400" aria-hidden="true" />
//                         { phone }
//                       </a>
//                     ) }
//                     { email && (
//                       <a
//                         href={ `mailto:${encodeURIComponent(email)}` }
//                         className="inline-flex min-w-0 items-center gap-2 transition-colors hover:text-slate-900"
//                       >
//                         <Mail className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
//                         <span className="min-w-0 wrap-break-words">{ email }</span>
//                       </a>
//                     ) }
//                   </div>
//                   <div className="mt-1 text-xs text-slate-500">
//                     Joined { displayValue(driver.joined) }
//                   </div>
//                 </div>
//               </div>
//             </div>

//             { hasMissingDocuments && (
//               <div
//                 className={ `mt-6 flex gap-3 rounded-xl border px-4 py-3 text-xs ${toneStyles.amber.panel}` }
//               >
//                 <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
//                 <div>
//                   <p className="font-semibold">
//                     Verification blocked — { missingDocuments.length } missing
//                     document{ missingDocuments.length === 1 ? "" : "s" }
//                   </p>
//                   <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
//                     { missingDocuments.map((doc, index) => (
//                       <li key={ index }>{ displayValue(doc) },</li>
//                     )) }
//                   </ul>
//                   { driver.canBeVerified === false && (
//                     <p className="mt-1 text-amber-800">
//                       Upload the missing documents before verifying this driver.
//                     </p>
//                   ) }
//                 </div>
//               </div>
//             ) }
//             { !hasMissingDocuments && isReadyForVerification &&
//               driver.statusKey === "pending" && (
//                 <div
//                   className={ `mt-6 flex gap-3 rounded-xl border px-4 py-3 text-xs ${toneStyles.emerald.panel}` }
//                 >
//                   <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
//                   <p className="font-semibold">
//                     All required documents are verified. This application is
//                     ready for review.
//                   </p>
//                 </div>
//               ) }
//           </CardContent>
//           <div className="grid gap-px border-t border-slate-200 bg-slate-200/70 sm:grid-cols-2 md:grid-cols-4">
//             <Metric
//               label="Total rides"
//               value={ displayValue(driver.rides) }
//               detail={ null }
//             />
//             <Metric
//               label="Rating"
//               value={
//                 numericValue(driver.rating) > 0
//                   ? `${Number(driver.rating).toFixed(1)} / 5`
//                   : "—"
//               }
//               detail={
//                 driver.ratingCount > 0
//                   ? `${driver.ratingCount} ratings`
//                   : null
//               }
//             />
//             <Metric
//               label="Total drives"
//               value={ hasValue(totalDrives) ? displayValue(totalDrives) : "—" }
//               detail={ null }
//             />
//             <Metric
//               label="Documents"
//               value={ documentsMetric }
//               detail={
//                 driver.allDocumentsVerified === true
//                   ? "Verified"
//                   : "Verified documents"
//               }
//             />
//           </div>

//           <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-5 py-4">
//             <div className="flex flex-wrap items-center gap-2">
//               { driver.statusKey === "pending" && (
//                 <>
//                   <Can permission={ PERMISSIONS.DRIVERS_VERIFY }>
//                     <Button
//                       type="button"
//                       disabled={
//                         verifyDriver.isPending || driver.canBeVerified === false
//                       }
//                       onClick={ () =>
//                         (
//                           verifyDriver.mutate as unknown as (variables: {
//                             driverId: string;
//                           }) => void
//                         )({ driverId: String(driverId) })
//                       }
//                     >
//                       <CircleCheck aria-hidden="true" />
//                       Verify driver
//                     </Button>
//                   </Can>
//                   <Can permission={ PERMISSIONS.DRIVERS_VERIFY }>
//                     <Button
//                       type="button"
//                       variant="ghost"
//                       className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
//                       onClick={ () => {
//                         setRejectReason("");
//                         setRejectOpen(true);
//                       } }
//                     >
//                       <CircleX aria-hidden="true" />
//                       Reject
//                     </Button>
//                   </Can>
//                 </>
//               ) }
//               { isSuspended && (
//                 <Can permission={ PERMISSIONS.DRIVERS_SUSPEND }>
//                   <Button
//                     type="button"
//                     variant="outline"
//                     disabled={ unsuspendDriver.isPending }
//                     onClick={ () =>
//                       (
//                         unsuspendDriver.mutate as unknown as (variables: {
//                           driverId: string;
//                         }) => void
//                       )({ driverId: String(driverId) })
//                     }
//                   >
//                     <CircleCheck aria-hidden="true" />
//                     Reactivate driver
//                   </Button>
//                 </Can>
//               ) }
//               { driver.statusKey === "verified" && driver.isActive && (
//                 <Can permission={ PERMISSIONS.DRIVERS_SUSPEND }>
//                   <Button
//                     type="button"
//                     variant="outline"
//                     className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
//                     onClick={ () => {
//                       setSuspendReason("");
//                       setSuspendOpen(true);
//                     } }
//                   >
//                     <ShieldAlert aria-hidden="true" />
//                     Suspend driver
//                   </Button>
//                 </Can>
//               ) }
//             </div>

//             <DropdownMenu>
//               <DropdownMenuTrigger asChild>
//                 <Button type="button" variant="outline" size="sm">
//                   <EllipsisVertical aria-hidden="true" />
//                   More actions
//                 </Button>
//               </DropdownMenuTrigger>
//               <DropdownMenuContent align="end" className="w-52">
//                 <DropdownMenuLabel>Driver</DropdownMenuLabel>
//                 { phone && (
//                   <DropdownMenuItem asChild>
//                     <a href={ `tel:${encodeURIComponent(phone)}` }>
//                       <Phone aria-hidden="true" />
//                       Call driver
//                     </a>
//                   </DropdownMenuItem>
//                 ) }
//                 { email && (
//                   <DropdownMenuItem asChild>
//                     <a href={ `mailto:${encodeURIComponent(email)}` }>
//                       <MessageSquare aria-hidden="true" />
//                       Email driver
//                     </a>
//                   </DropdownMenuItem>
//                 ) }
//                 <DropdownMenuSeparator />
//                 <DropdownMenuLabel>Related records</DropdownMenuLabel>
//                 <DropdownMenuItem onSelect={ navigateToRides }>
//                   <ArrowUpRight aria-hidden="true" />
//                   View rides
//                 </DropdownMenuItem>
//                 <DropdownMenuItem onSelect={ navigateToPayouts }>
//                   <Download aria-hidden="true" />
//                   View earnings
//                 </DropdownMenuItem>
//                 { canProcessPayouts && (
//                   <DropdownMenuItem onSelect={ navigateToPendingPayouts }>
//                     <CircleCheck aria-hidden="true" />
//                     Process payouts
//                   </DropdownMenuItem>
//                 ) }
//                 <DropdownMenuSeparator />
//                 <DropdownMenuItem onSelect={ exportProfile }>
//                   <FileText aria-hidden="true" />
//                   Export data
//                 </DropdownMenuItem>
//               </DropdownMenuContent>
//             </DropdownMenu>
//           </CardFooter>
//         </Card>

//         <Tabs
//           value={ activeTab }
//           onValueChange={ setActiveTab }
//           className="gap-5"
//         >
//           <TabsList className="w-full justify-start gap-5 overflow-x-auto rounded-none border-b border-slate-200 bg-transparent p-0 text-slate-500">
//             { [
//               ["overview", "Overview"],
//               ["documents", "Documents"],
//               ["vehicles", "Vehicles"],
//               ["trips", "Trips"],
//               ["earnings", "Earnings"],
//               ["activity", "Activity"],
//             ].map(([value, label]) => (
//               <TabsTrigger
//                 key={ value }
//                 value={ value }
//                 className="h-11 shrink-0 rounded-none border-b-2 border-transparent bg-transparent px-1 text-sm text-slate-500 shadow-none data-[state=active]:border-slate-900 data-[state=active]:bg-transparent data-[state=active]:font-semibold data-[state=active]:text-slate-900 data-[state=active]:shadow-none"
//               >
//                 { label }
//               </TabsTrigger>
//             )) }
//           </TabsList>

//           <TabsContent value="overview" className="space-y-6">
//             <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.8fr)]">
//               <DetailSection
//                 icon={ UserRound }
//                 title="Driver information"
//                 description="Contact and account details on file."
//               >
//                 <dl className="grid gap-x-8 sm:grid-cols-2">
//                   <InfoField label="Name" value={ driver.name } />
//                   <InfoField label="Email" value={ email } />
//                   <InfoField label="Phone" value={ phone } />
//                   <InfoField label="Registration date" value={ driver.joined } />
//                   <InfoField
//                     label="Last activity"
//                     value={
//                       driver.lastActivity
//                         ? formatRelative(driver.lastActivity)
//                         : null
//                     }
//                   />
//                 </dl>
//               </DetailSection>

//               <DetailSection
//                 icon={ ShieldAlert }
//                 title="Verification"
//                 description="Driver status and document review progress."
//                 action={
//                   <Button
//                     type="button"
//                     size="sm"
//                     variant="outline"
//                     onClick={ () => setActiveTab("documents") }
//                   >
//                     View documents
//                     <ArrowUpRight aria-hidden="true" />
//                   </Button>
//                 }
//               >
//                 <div className="flex flex-wrap items-center gap-2">
//                   <StatusPill label={ statusLabel } tone={ statusTone } />
//                   <StatusPill
//                     label={ driver.isActive ? "Active" : "Inactive" }
//                     tone={ driver.isActive ? "emerald" : "slate" }
//                   />
//                 </div>
//                 <p className="mt-4 text-sm font-medium text-slate-800">
//                   { totalDocumentCount > 0
//                     ? `${verifiedDocumentCount} of ${totalDocumentCount} documents verified`
//                     : "No documents submitted yet" }
//                 </p>
//                 { hasMissingDocuments && (
//                   <p className="mt-1 text-xs text-amber-700">
//                     { missingDocuments.length } required document
//                     { missingDocuments.length === 1 ? "" : "s" } missing
//                   </p>
//                 ) }
//               </DetailSection>
//             </div>

//             <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.8fr)]">
//               <DetailSection
//                 icon={ CarFront }
//                 title="Vehicle information"
//                 description="Primary vehicle and regulatory status."
//                 action={
//                   <Button
//                     type="button"
//                     size="sm"
//                     variant="outline"
//                     onClick={ () => setActiveTab("vehicles") }
//                   >
//                     View vehicles
//                     <ArrowUpRight aria-hidden="true" />
//                   </Button>
//                 }
//               >
//                 { primaryVehicle ? (
//                   <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
//                     { primaryVehiclePhoto ? (
//                       <button
//                         type="button"
//                         onClick={ () =>
//                           setLightboxPhoto({
//                             label: `${primaryVehicleName || "Vehicle"} photo`,
//                             url: primaryVehiclePhoto.url,
//                           })
//                         }
//                         className="size-24 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
//                       >
//                         <img
//                           src={ primaryVehiclePhoto.url }
//                           alt={ `${primaryVehicleName || "Vehicle"} photo` }
//                           loading="lazy"
//                           className="size-full object-cover"
//                         />
//                       </button>
//                     ) : (
//                       <div className="flex size-24 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
//                         <CarFront className="size-8" aria-hidden="true" />
//                       </div>
//                     ) }
//                     <div className="min-w-0 flex-1">
//                       <h3 className="text-base font-semibold text-slate-900">
//                         { displayValue(primaryVehicleName) }
//                       </h3>
//                       <p className="mt-1 text-sm text-slate-600">
//                         { displayValue(primaryVehicle.plate_number) }
//                       </p>
//                       <p className="mt-1 text-sm text-slate-500">
//                         { [
//                           primaryVehicle.color,
//                           primaryVehicle.year,
//                           hasValue(primaryVehicle.available_seats)
//                             ? `${primaryVehicle.available_seats} seats`
//                             : null,
//                         ]
//                           .filter(hasValue)
//                           .map(displayValue)
//                           .join(" | ") || "Vehicle details unavailable" }
//                       </p>
//                     </div>
//                     <StatusPill
//                       label={ `LATRA: ${driverSubmittedToLatra ? "Submitted" : "Not submitted"}` }
//                       tone={ driverSubmittedToLatra ? "emerald" : "slate" }
//                     />
//                   </div>
//                 ) : (
//                   <EmptyState
//                     icon={ CarFront }
//                     title="No vehicles registered"
//                     description="No vehicle records were returned for this driver."
//                   />
//                 ) }
//               </DetailSection>

//               <DetailSection
//                 icon={ FileText }
//                 title="Recent documents"
//                 description="The latest documents submitted by this driver."
//                 action={
//                   <Button
//                     type="button"
//                     size="sm"
//                     variant="outline"
//                     onClick={ () => setActiveTab("documents") }
//                   >
//                     All documents
//                     <ArrowUpRight aria-hidden="true" />
//                   </Button>
//                 }
//               >
//                 { items.length === 0 ? (
//                   <EmptyState
//                     icon={ FileText }
//                     title="No documents uploaded"
//                     description={
//                       hasMissingDocuments
//                         ? "Required documents are still missing."
//                         : null
//                     }
//                   />
//                 ) : (
//                   <ul className="grid gap-3 md:grid-cols-3">
//                     { items.slice(0, 3).map((document) => (
//                       <li
//                         key={ document.id ?? document.fileName }
//                         className="rounded-lg border border-slate-200 bg-white p-4"
//                       >
//                         <p className="text-sm font-semibold text-slate-800">
//                           { document.typeLabel }
//                         </p>
//                         <div className="mt-2">
//                           <StatusPill
//                             label={ document.status }
//                             tone={
//                               document.isApproved
//                                 ? "emerald"
//                                 : document.isRejected
//                                   ? "rose"
//                                   : "amber"
//                             }
//                           />
//                         </div>
//                       </li>
//                     )) }
//                   </ul>
//                 ) }
//               </DetailSection>
//             </div>

//             <DetailSection
//               icon={ ShieldAlert }
//               title="LATRA compliance"
//               description="Regulatory submission status for this driver."
//             >
//               <div className="flex flex-wrap items-center gap-2">
//                 <StatusPill label={ latraLabel } tone={ latraTone } />
//               </div>
//               <dl className="mt-4 grid gap-x-6 sm:grid-cols-2 xl:grid-cols-3">
//                 <InfoField
//                   label="Submitted to LATRA"
//                   value={ driverSubmittedToLatra ? "Submitted" : "Not submitted" }
//                 />
//                 <InfoField
//                   label="Submitted at"
//                   value={
//                     hasValue(latra.submittedAt)
//                       ? formatDateTime(latra.submittedAt)
//                       : null
//                   }
//                 />
//                 <InfoField
//                   label="LATRA status"
//                   value={
//                     hasValue(latra.submissionStatus)
//                       ? titleCaseText(latra.submissionStatus)
//                       : null
//                   }
//                 />
//                 <InfoField
//                   label="Reference number"
//                   value={ latra.referenceNumber }
//                 />
//                 <InfoField label="Error message" value={ latra.errorMessage } />
//               </dl>
//               { !hasValue(latra.submitted) &&
//                 !hasValue(latra.submissionStatus) &&
//                 !hasValue(latra.errorMessage) && (
//                   <p className="mt-3 text-xs text-slate-500">
//                     No LATRA submission data was returned.
//                   </p>
//                 ) }
//               { canSubmitDriverToLatra && (
//                 <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
//                   <p className="text-xs text-slate-500">
//                     Submit this driver to LATRA.
//                   </p>
//                   <Button
//                     size="sm"
//                     variant="outline"
//                     disabled={ submittingThisDriver }
//                     onClick={ handleSubmitDriverToLatra }
//                   >
//                     { submittingThisDriver ? "Submitting..." : "Submit to LATRA" }
//                   </Button>
//                 </div>
//               ) }
//             </DetailSection>
//           </TabsContent>

//           { activeTab !== "overview" && (
//             <TabsContent value={ activeTab } className="space-y-6">
//               <div
//                 className={ `grid grid-cols-1 items-start gap-6 ${["documents", "vehicles", "activity"].includes(activeTab)
//                   ? ""
//                   : "hidden"
//                   }` }
//               >
//                 <div className={ `min-w-0 space-y-6 ${activeTab === "activity" ? "hidden" : ""}` }>
//                   { activeTab === "documents" && (
//                     <DetailSection
//                       id="driver-documents"
//                       icon={ FileText }
//                       title="Documents"
//                       description="Review submitted proof before verifying this application."
//                       action={
//                         <div className="flex items-center gap-2">
//                           { driver.allDocumentsVerified === true && (
//                             <StatusPill label="All verified" tone="emerald" />
//                           ) }
//                           <Badge variant="outline">
//                             { items.length } document{ items.length === 1 ? "" : "s" }
//                           </Badge>
//                         </div>
//                       }
//                     >
//                       { items.length === 0 ? (
//                         <EmptyState
//                           icon={ FileText }
//                           title="No documents uploaded"
//                           description={
//                             hasMissingDocuments
//                               ? "Required documents are still missing."
//                               : null
//                           }
//                         />
//                       ) : (
//                         <ul className="divide-y divide-slate-100">
//                           { items.map((document) => {
//                             const documentTone = document.isApproved
//                               ? "emerald"
//                               : document.isRejected
//                                 ? "rose"
//                                 : "amber";
//                             const reviewerLabel = resolveReviewerLabel(document);

//                             return (
//                               <li
//                                 key={ document.id ?? document.fileName }
//                                 className="-mx-5 flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition-colors first:pt-4 last:pb-4 hover:bg-slate-50/70"
//                               >
//                                 <div className="flex min-w-0 items-center gap-3">
//                                   { document.isImage && document.fileUrl ? (
//                                     <img
//                                       src={ document.fileUrl }
//                                       alt={ `${document.typeLabel} document thumbnail` }
//                                       loading="lazy"
//                                       className="size-11 shrink-0 rounded-lg border border-slate-200 object-cover shadow-sm"
//                                     />
//                                   ) : (
//                                     <div
//                                       className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 ring-1 ring-slate-200"
//                                       aria-hidden="true"
//                                     >
//                                       <FileText className="size-4" />
//                                     </div>
//                                   ) }
//                                   <div className="min-w-0">
//                                     <div className="flex flex-wrap items-center gap-2">
//                                       <p className="text-sm font-semibold text-slate-800">
//                                         { document.typeLabel }
//                                       </p>
//                                       <StatusPill
//                                         label={ document.status }
//                                         tone={ documentTone }
//                                       />
//                                     </div>
//                                     <p className="mt-1 text-xs text-slate-500">
//                                       { document.reviewedAt
//                                         ? `Reviewed ${document.reviewedAt}`
//                                         : `Uploaded ${document.uploadedAt}` }
//                                       {/* { document.reviewedAt && hasValue(reviewerLabel)
//                                 ? ` · by ${reviewerLabel}`
//                                 : "" } */}
//                                       {/* { hasValue(document.fileFormatLabel)
//                                 ? ` · ${document.fileFormatLabel}`
//                                 : "" } */}
//                                     </p>
//                                     { document.expiry !== "No expiry" && (
//                                       <p className="mt-0.5 text-xs text-slate-500">
//                                         Valid until { document.expiry }
//                                       </p>
//                                     ) }
//                                     { hasValue(document.rejectionReason) && (
//                                       <p className="mt-1 text-xs font-medium text-rose-700">
//                                         { document.rejectionReason }
//                                       </p>
//                                     ) }
//                                   </div>
//                                 </div>
//                                 <Can permission={ PERMISSIONS.DRIVERS_DOCUMENTS_REVIEW }>
//                                   <Button
//                                     type="button"
//                                     size="sm"
//                                     variant="outline"
//                                     disabled={ documentMutationPending }
//                                     onClick={ () => setReviewTarget(document) }
//                                   >
//                                     Review
//                                     <ArrowUpRight aria-hidden="true" />
//                                   </Button>
//                                 </Can>
//                               </li>
//                             );
//                           }) }
//                         </ul>
//                       ) }
//                     </DetailSection>
//                   ) }

//                   { activeTab === "vehicles" && (
//                     <DetailSection
//                       icon={ CarFront }
//                       title="Vehicle & media"
//                       description="Registered vehicles and photos stored on each vehicle record."
//                       action={
//                         <Badge variant="outline">
//                           { vehicles.length } vehicle{ vehicles.length === 1 ? "" : "s" }
//                         </Badge>
//                       }
//                     >
//                       { vehicles.length === 0 ? (
//                         <EmptyState
//                           icon={ CarFront }
//                           title="No vehicles registered"
//                           description="No vehicle records were returned for this driver."
//                         />
//                       ) : (
//                         <div className="space-y-4">
//                           { vehicles.map((vehicleRecord, index) => {
//                             const photos = getVehiclePhotos(vehicleRecord);
//                             const vehicleKey = hasValue(vehicleRecord?.id)
//                               ? String(vehicleRecord.id)
//                               : null;
//                             const vehicleLatraFailed =
//                               hasFailedVehicleLatraSubmission(vehicleRecord);
//                             const vehicleSubmittedToLatra =
//                               !vehicleLatraFailed &&
//                               (isVehicleSubmittedToLatra(vehicleRecord) ||
//                                 (vehicleKey !== null &&
//                                   submittedLatraVehicleIds.has(vehicleKey)));
//                             const vehicleLatraStatus = getVehicleLatraStatus(
//                               vehicleRecord,
//                               vehicleSubmittedToLatra,
//                             );
//                             const canSubmitVehicle =
//                               canSubmitVehicleToLatraPermission &&
//                               !vehicleSubmittedToLatra &&
//                               vehicleKey !== null;
//                             const submittingThisVehicle =
//                               submitVehicleToLatra.isPending &&
//                               vehicleKey !== null &&
//                               String(submitVehicleToLatra.variables?.vehicleId) ===
//                               vehicleKey;
//                             const activeLabel =
//                               vehicleRecord?.is_active === true
//                                 ? "Active"
//                                 : vehicleRecord?.is_active === false
//                                   ? "Inactive"
//                                   : "Unknown";
//                             const activeTone =
//                               vehicleRecord?.is_active === true
//                                 ? "emerald"
//                                 : vehicleRecord?.is_active === false
//                                   ? "rose"
//                                   : "slate";

//                             return (
//                               <article
//                                 key={ vehicleRecord?.id ?? index }
//                                 className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5"
//                               >
//                                 <div className="flex flex-wrap items-start justify-between gap-3">
//                                   <div className="flex items-center gap-3">
//                                     <span className="flex size-9 items-center justify-center rounded-xl bg-white text-slate-600 shadow-sm ring-1 ring-slate-200">
//                                       <CarFront className="size-4" aria-hidden="true" />
//                                     </span>
//                                     <h3 className="text-sm font-semibold tracking-[-0.01em] text-slate-900">
//                                       Vehicle { index + 1 }
//                                     </h3>
//                                   </div>
//                                   <div className="flex flex-wrap items-center gap-2">
//                                     { hasValue(vehicleRecord?.plate_number) && (
//                                       <Badge
//                                         variant="outline"
//                                         className="font-mono text-slate-700"
//                                       >
//                                         { displayValue(vehicleRecord.plate_number) }
//                                       </Badge>
//                                     ) }
//                                     <StatusPill
//                                       label={ `LATRA: ${vehicleLatraStatus.label}` }
//                                       tone={ vehicleLatraStatus.tone }
//                                     />
//                                     <StatusPill label={ activeLabel } tone={ activeTone } />
//                                   </div>
//                                 </div>

//                                 <dl className="mt-4 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
//                                   <InfoField label="Vehicle ID" value={ vehicleRecord?.id } />
//                                   <InfoField label="Driver ID" value={ vehicleRecord?.driver_id } />
//                                   <InfoField
//                                     label="Make / model"
//                                     value={
//                                       [vehicleRecord?.make, vehicleRecord?.model]
//                                         .filter(Boolean)
//                                         .join(" ") || null
//                                     }
//                                   />
//                                   {/* <InfoField label="Type" value={ vehicleRecord?.vehicle_type } /> */ }
//                                   <InfoField label="Year" value={ vehicleRecord?.year } />
//                                   <InfoField label="Color" value={ vehicleRecord?.color } />
//                                   <InfoField
//                                     label="Plate number"
//                                     value={ vehicleRecord?.plate_number }
//                                   />
//                                   <InfoField
//                                     label="Available seats"
//                                     value={ vehicleRecord?.available_seats }
//                                   />
//                                   <InfoField label="Active" value={ vehicleRecord?.is_active } />
//                                   <InfoField
//                                     label="Created"
//                                     value={
//                                       hasValue(vehicleRecord?.created_at)
//                                         ? formatDateTime(vehicleRecord.created_at)
//                                         : null
//                                     }
//                                   />
//                                   <InfoField
//                                     label="Updated"
//                                     value={
//                                       hasValue(vehicleRecord?.updated_at)
//                                         ? formatDateTime(vehicleRecord.updated_at)
//                                         : null
//                                     }
//                                   />
//                                   <InfoField
//                                     label="LATRA verified"
//                                     value={ formatVehicleLatraVerified(
//                                       vehicleRecord?.latra_verified,
//                                     ) }
//                                   />
//                                   <InfoField
//                                     label="Submitted to LATRA"
//                                     value={ formatVehicleLatraSubmitted(
//                                       vehicleSubmittedToLatra,
//                                     ) }
//                                   />
//                                   <InfoField
//                                     label="LATRA submitted at"
//                                     value={
//                                       hasValue(vehicleRecord?.latra_submitted_at)
//                                         ? formatDateTime(vehicleRecord.latra_submitted_at)
//                                         : null
//                                     }
//                                   />
//                                   <InfoField
//                                     label="LATRA status"
//                                     value={ vehicleRecord?.latra_submission_status }
//                                   />
//                                   <InfoField
//                                     label="LATRA reference"
//                                     value={ vehicleRecord?.latra_reference_number }
//                                   />
//                                   <InfoField
//                                     label="LATRA error"
//                                     value={ vehicleRecord?.latra_error_message }
//                                   />
//                                 </dl>

//                                 { canSubmitVehicle && (
//                                   <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
//                                     <p className="text-xs text-slate-500">
//                                       Submit this vehicle record to LATRA.
//                                     </p>
//                                     <Button
//                                       size="sm"
//                                       variant="outline"
//                                       disabled={ submittingThisVehicle }
//                                       onClick={ () => handleSubmitVehicleToLatra(vehicleRecord) }
//                                     >
//                                       { submittingThisVehicle
//                                         ? "Submitting..."
//                                         : "Submit to LATRA" }
//                                     </Button>
//                                   </div>
//                                 ) }

//                                 <div className="mt-5 border-t border-slate-200 pt-4">
//                                   <h4 className="mb-3 text-[11px] font-semibold tracking-[0.06em] text-slate-400 uppercase">
//                                     Photos
//                                   </h4>
//                                   { photos.length > 0 ? (
//                                     <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
//                                       { photos.map((photo) => (
//                                         <PhotoTile
//                                           key={ `${vehicleRecord?.id ?? index}-${photo.label}` }
//                                           photo={ photo }
//                                           onOpen={ () => setLightboxPhoto(photo) }
//                                         />
//                                       )) }
//                                     </div>
//                                   ) : (
//                                     <p className="text-xs text-slate-500">
//                                       No photos available for this vehicle.
//                                     </p>
//                                   ) }
//                                 </div>
//                               </article>
//                             );
//                           }) }
//                         </div>
//                       ) }
//                     </DetailSection>
//                   ) }
//                 </div>

//                 <div className={ `min-w-0 space-y-6 ${activeTab !== "activity" ? "hidden" : ""}` }>
//                   { activeTab === "activity" && (
//                     <DetailSection
//                       icon={ Clock3 }
//                       title="Activity & payouts"
//                       description="Latest available signals and payout totals."
//                       action={
//                         canProcessPayouts ? (
//                           <Button
//                             type="button"
//                             size="sm"
//                             variant="outline"
//                             onClick={ navigateToPendingPayouts }
//                           >
//                             Process payouts
//                           </Button>
//                         ) : null
//                       }
//                     >
//                       { activityRows.length > 0 ? (
//                         <dl className="grid gap-x-6">
//                           { activityRows.map(([label, value]) => (
//                             <InfoField key={ label } label={ label } value={ value } />
//                           )) }
//                         </dl>
//                       ) : (
//                         <EmptyState
//                           icon={ Clock3 }
//                           title="No recent activity"
//                           description="No activity or payout totals were returned."
//                         />
//                       ) }
//                     </DetailSection>
//                   ) }
//                 </div>
//               </div>
//               { activeTab === "trips" && (
//                 <DriverTripsPanel
//                   driverId={ driverId }
//                   onViewAll={ navigateToRides }
//                 />
//               ) }
//               { activeTab === "earnings" && (
//                 <DriverEarningsPanel
//                   driverId={ driverId }
//                   payoutRows={ payoutRows }
//                   onViewAll={ navigateToPayouts }
//                 />
//               ) }
//             </TabsContent>
//           ) }
//         </Tabs>
//       </div>

//       <Can permission={ PERMISSIONS.DRIVERS_DOCUMENTS_REVIEW }>
//         { reviewTarget && (
//           <DocumentReviewDialog
//             key={ reviewTarget.id }
//             open
//             document={ reviewTarget }
//             onClose={ closeDocumentReview }
//             onApprove={ (documentId, notes) =>
//               (
//                 approveDocument.mutate as unknown as (
//                   variables: { documentId: string; notes: string },
//                   options: { onSuccess: () => void },
//                 ) => void
//               )(
//                 { documentId, notes },
//                 { onSuccess: () => setReviewTarget(null) },
//               )
//             }
//             onReject={ (document) => {
//               setReviewTarget(null);
//               setRejectTarget(document);
//             } }
//             pending={ documentMutationPending }
//           />
//         ) }
//       </Can>

//       { lightboxPhoto && (
//         <div
//           className="fixed inset-0 z-80 flex items-center justify-center bg-slate-950/90 p-4"
//           role="presentation"
//           onMouseDown={ (event) => {
//             if (event.target === event.currentTarget) setLightboxPhoto(null);
//           } }
//         >
//           <section
//             role="dialog"
//             aria-modal="true"
//             aria-label={ lightboxPhoto.label }
//             className="relative flex max-h-full max-w-full flex-col items-center gap-3"
//           >
//             <Button
//               ref={ lightboxCloseRef }
//               type="button"
//               variant="ghost"
//               size="icon"
//               onClick={ () => setLightboxPhoto(null) }
//               aria-label={ `Close ${lightboxPhoto.label}` }
//               className="absolute -right-2 -top-2 z-10 rounded-full bg-white text-slate-700 hover:bg-slate-100 sm:right-0 sm:top-0"
//             >
//               <X aria-hidden="true" />
//             </Button>
//             <img
//               src={ lightboxPhoto.url }
//               alt={ lightboxPhoto.label }
//               className="max-h-[80dvh] max-w-full rounded-lg object-contain"
//             />
//             <p className="text-sm font-medium text-white">{ lightboxPhoto.label }</p>
//           </section>
//         </div>
//       ) }

//       <ReasonDialog
//         open={ suspendOpen }
//         onClose={ () => setSuspendOpen(false) }
//         title="Suspend driver"
//         description={ `${driver.name} will be taken off the road.` }
//         confirmLabel="Suspend"
//         tone="danger"
//         placeholder="Why is the driver suspended?"
//         value={ suspendReason }
//         onChange={ setSuspendReason }
//         pending={ suspendDriver.isPending }
//         onConfirm={ async (reason) => {
//           await (
//             suspendDriver.mutateAsync as unknown as (variables: {
//               driverId: string;
//               reason: string;
//             }) => Promise<unknown>
//           )({ driverId: String(driverId), reason });
//           setSuspendOpen(false);
//         } }
//       />

//       <ReasonDialog
//         open={ rejectOpen }
//         onClose={ () => setRejectOpen(false) }
//         title="Reject driver application"
//         description={ `${driver.name} will not be able to take rides.` }
//         confirmLabel="Reject"
//         tone="danger"
//         placeholder="Why is the application rejected?"
//         value={ rejectReason }
//         onChange={ setRejectReason }
//         pending={ rejectDriver.isPending }
//         onConfirm={ async (reason) => {
//           await (
//             rejectDriver.mutateAsync as unknown as (variables: {
//               driverId: string;
//               reason: string;
//             }) => Promise<unknown>
//           )({ driverId: String(driverId), reason });
//           setRejectOpen(false);
//         } }
//       />

//       <Can permission={ PERMISSIONS.DRIVERS_DOCUMENTS_REVIEW }>
//         <DocumentRejectionDialog
//           key={ rejectTarget?.id ?? "closed" }
//           open={ Boolean(rejectTarget) }
//           onClose={ () => setRejectTarget(null) }
//           description={
//             rejectTarget
//               ? `${rejectTarget.typeLabel} for ${driver.name} will be rejected.`
//               : undefined
//           }
//           pending={ rejectDocument.isPending }
//           onConfirm={ async (reason) => {
//             await (
//               rejectDocument.mutateAsync as unknown as (variables: {
//                 documentId: string;
//                 reason: string;
//               }) => Promise<unknown>
//             )({ documentId: rejectTarget.id, reason });
//             setRejectTarget(null);
//           } }
//         />
//       </Can>
//     </>
//   );
// }

// export default DriverDetailsPage;

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  CarFront,
  CircleCheck,
  CircleX,
  Clock3,
  Download,
  EllipsisVertical,
  FileText,
  Mail,
  MessageSquare,
  Phone,
  Route,
  ShieldAlert,
  Star,
  UserRound,
  X,
} from "lucide-react";
import { Can } from "@/components/Can";
import { QueryError, RefreshIndicator } from "@/components/queryStates";
import { ReasonDialog } from "@/components/reasonDialog";
import DocumentRejectionDialog from "@/components/documentRejectionDialog";
import DocumentReviewDialog from "@/components/documentReviewDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useApproveDocument,
  useRejectDocument,
  useRejectDriver,
  useSubmitDriverToLatra,
  useSubmitVehicleToLatra,
  useSuspendDriver,
  useUnsuspendDriver,
  useVerifyDriver,
} from "@/hooks/useAdminActions";
import { useDriverDetails } from "@/hooks/useDriverDetails";
import { useSession } from "@/hooks/useSession";
import { useStaffDirectory } from "@/hooks/useStaff";
import { useToast } from "@/components/toastContext";
import { usePermissions } from "@/hooks/usePermissions";
import { usePageViewField } from "@/store/pageViewStore";
import { useRides } from "@/hooks/useRides";
import { usePayouts } from "@/hooks/usePayouts";
import {
  formatDateTime,
  formatMoney,
  formatRelative,
} from "@/services/mappers";
import { ApiError } from "@/services/http";
import type { DriverLatraStatus } from "@/types";
import { PERMISSIONS } from "@/lib/permissions";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/* ------------------------------ helpers ------------------------------ */

const isRecord = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const hasValue = (value) =>
  value !== null &&
  value !== undefined &&
  value !== "" &&
  !(typeof value === "string" && value.trim() === "—");

const firstValue = (records, keys) => {
  for (const record of records) {
    if (!isRecord(record)) continue;

    for (const key of keys) {
      const value = record[key];
      if (hasValue(value)) return value;
    }
  }

  return null;
};

const displayValue = (value) => {
  if (!hasValue(value)) return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) {
    if (!value.length) return "—";
    return value
      .map((item) =>
        isRecord(item)
          ? item.summary ??
          item.title ??
          item.reason ??
          item.name ??
          item.id ??
          "—"
          : item,
      )
      .join(", ");
  }
  if (isRecord(value)) {
    return value.full_name ?? value.name ?? value.label ?? value.id ?? "—";
  }

  return String(value);
};

const titleCaseText = (value) =>
  String(value ?? "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const numericValue = (value) => {
  if (!hasValue(value)) return null;
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : null;
};

const formatMoneyValue = (value) => {
  const amount = numericValue(value);
  return amount === null ? displayValue(value) : formatMoney(amount);
};

const toneStyles = {
  emerald: {
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
    panel: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  amber: {
    badge: "border-amber-200 bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
    panel: "border-amber-200 bg-amber-50 text-amber-900",
  },
  rose: {
    badge: "border-rose-200 bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
    panel: "border-rose-200 bg-rose-50 text-rose-800",
  },
  slate: {
    badge: "border-slate-200 bg-slate-50 text-slate-600",
    dot: "bg-slate-400",
    panel: "border-slate-200 bg-slate-50 text-slate-700",
  },
};

/* --------------------------- building blocks --------------------------- */

function StatusPill({ label, tone = "slate", icon: Icon = null }) {
  const styles = toneStyles[tone] ?? toneStyles.slate;

  return (
    <Badge
      variant="outline"
      className={ `gap-1.5 rounded-full font-semibold ${styles.badge}` }
    >
      <span className={ `size-1.5 rounded-full ${styles.dot}` } aria-hidden="true" />
      { Icon && <Icon className="size-3.5" aria-hidden="true" /> }
      { label }
    </Badge>
  );
}

function InfoField({ label, value, detail = null }) {
  return (
    <div className="min-w-0 py-2">
      <dt className="text-xs text-slate-500">{ label }</dt>
      <dd className="mt-0.5 wrap-break-words text-sm font-medium text-slate-900">
        { displayValue(value) }
      </dd>
      { hasValue(detail) && (
        <p className="mt-0.5 text-xs text-slate-500">{ displayValue(detail) }</p>
      ) }
    </div>
  );
}

/** Small KPI tile, like the overview strip in the fleet dashboards. */
function Metric({ icon: Icon, label, value, detail = null }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
        <Icon className="size-4" strokeWidth={ 1.8 } aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{ label }</p>
        <p className="mt-0.5 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
          { value }
        </p>
        { hasValue(detail) && (
          <p className="mt-0.5 truncate text-xs text-slate-500">{ detail }</p>
        ) }
      </div>
    </div>
  );
}

function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 px-5 py-10 text-center">
      { Icon && (
        <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-white text-slate-400 ring-1 ring-slate-200">
          <Icon className="size-5" strokeWidth={ 1.8 } aria-hidden="true" />
        </span>
      ) }
      <p className="mt-3 text-sm font-semibold text-slate-800">{ title }</p>
      { hasValue(description) && (
        <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
          { description }
        </p>
      ) }
    </div>
  );
}

function PhotoTile({ photo, onOpen }) {
  return (
    <button
      type="button"
      onClick={ onOpen }
      className="group relative h-24 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 text-left transition-shadow hover:shadow-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:h-28"
    >
      <img
        src={ photo.url }
        alt={ `${photo.label} photo` }
        loading="lazy"
        className="size-full object-cover transition-transform group-hover:scale-105"
      />
      <span className="absolute inset-x-0 bottom-0 truncate bg-slate-950/70 px-2 py-1 text-xs font-medium text-white">
        { photo.label }
      </span>
    </button>
  );
}

/** Bento panel with an optional header (icon chip, title, description, action). */
function DetailSection({
  id = undefined,
  icon: Icon,
  title,
  description = null,
  action = null,
  children,
  className = "",
}) {
  const titleId = id ? `${id}-title` : undefined;

  return (
    <section
      id={ id }
      aria-labelledby={ titleId }
      className={ `min-w-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-card ${className}` }
    >
      <header className="mb-5 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
            <Icon className="size-4" strokeWidth={ 1.8 } aria-hidden="true" />
          </span>
          <div className="min-w-0 pt-0.5">
            <h2 id={ titleId } className="text-sm font-semibold text-slate-900">
              { title }
            </h2>
            { hasValue(description) && (
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                { description }
              </p>
            ) }
          </div>
        </div>
        { action && <div className="shrink-0">{ action }</div> }
      </header>
      { children }
    </section>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-3">
      { Array.from({ length: 4 }, (_, index) => (
        <Skeleton key={ index } className="h-14 w-full rounded-2xl" />
      )) }
    </div>
  );
}

function DriverTripsPanel({ driverId, onViewAll }) {
  const { data, isPending, isError, error, refetch } = useRides({
    status: "all",
    driverId: String(driverId),
    page: 1,
    limit: 8,
  });
  const trips = data?.items ?? [];

  return (
    <DetailSection
      icon={ Clock3 }
      title="Recent trips"
      description="Trips recorded for this driver."
      action={
        <Button type="button" size="sm" variant="outline" className="rounded-full" onClick={ onViewAll }>
          View all trips
          <ArrowUpRight aria-hidden="true" />
        </Button>
      }
    >
      { isPending && <ListSkeleton /> }
      { isError && <QueryError error={ error } onRetry={ refetch } /> }
      { !isPending && !isError && trips.length === 0 && (
        <EmptyState
          icon={ Clock3 }
          title="No trips recorded"
          description="Completed or cancelled trips will appear here."
        />
      ) }
      { trips.length > 0 && (
        <ul className="space-y-2">
          { trips.map((trip) => (
            <li
              key={ trip.rideId ?? trip.id }
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">
                  { trip.route }
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  { trip.requestedAt } · { trip.status }
                </p>
              </div>
              <p className="text-sm font-semibold tabular-nums text-slate-900">
                { formatMoney(trip.fare) }
              </p>
            </li>
          )) }
        </ul>
      ) }
    </DetailSection>
  );
}

function DriverEarningsPanel({ driverId, payoutRows, onViewAll }) {
  const { data, isPending, isError, error, refetch } = usePayouts({
    status: "all",
    method: "all",
    driverId: String(driverId),
    from: "",
    to: "",
    page: 1,
    limit: 8,
  });
  const payouts = data?.items ?? [];

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      { payoutRows.length > 0 && (
        <DetailSection
          icon={ Download }
          title="Earnings summary"
          description="Totals provided with this driver's profile."
          className="lg:col-span-4"
        >
          <dl className="grid gap-x-6">
            { payoutRows.map(([label, value]) => (
              <InfoField key={ label } label={ label } value={ value } />
            )) }
          </dl>
        </DetailSection>
      ) }
      <DetailSection
        icon={ Download }
        title="Payout history"
        description="Payout requests and their latest status."
        className={ payoutRows.length > 0 ? "lg:col-span-8" : "lg:col-span-12" }
        action={
          <Button type="button" size="sm" variant="outline" className="rounded-full" onClick={ onViewAll }>
            View all earnings
            <ArrowUpRight aria-hidden="true" />
          </Button>
        }
      >
        { isPending && <ListSkeleton /> }
        { isError && <QueryError error={ error } onRetry={ refetch } /> }
        { !isPending && !isError && payouts.length === 0 && (
          <EmptyState
            icon={ Download }
            title="No payouts recorded"
            description="Payout activity for this driver will appear here."
          />
        ) }
        { payouts.length > 0 && (
          <ul className="space-y-2">
            { payouts.map((payout) => (
              <li
                key={ payout.id ?? `${payout.requestedAt}-${payout.amount}` }
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800">
                    { payout.method }
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    { payout.requestedAt } · { payout.status }
                  </p>
                </div>
                <p className="text-sm font-semibold tabular-nums text-slate-900">
                  { payout.amountLabel }
                </p>
              </li>
            )) }
          </ul>
        ) }
      </DetailSection>
    </div>
  );
}

/* -------------------------------- page -------------------------------- */

function DriverDetailsPage() {
  const { id: routeId } = useParams<{ id: string | string[] }>();
  const driverId = Array.isArray(routeId) ? routeId[0] : routeId;
  const router = useRouter();
  const toast = useToast();
  const { has } = usePermissions();
  const canProcessPayouts = has(PERMISSIONS.FINANCE_PAYOUTS_MANAGE);
  const canSubmitDriverToLatraPermission = has(PERMISSIONS.COMPLIANCE_DRIVERS_SUBMIT);
  const canSubmitVehicleToLatraPermission = has(PERMISSIONS.COMPLIANCE_VEHICLES_SUBMIT);
  const [, setRidesDriverId] = usePageViewField("rides", "driverId");
  const [, setPayoutDriverId] = usePageViewField("payouts", "driverId");
  const [, setPayoutStatus] = usePageViewField("payouts", "status");
  const [, setPayoutFrom] = usePageViewField("payouts", "from");
  const [, setPayoutTo] = usePageViewField("payouts", "to");
  const [, setRidesPage] = usePageViewField("rides", "page");
  const [, setPayoutsPage] = usePageViewField("payouts", "page");
  const [rejectTarget, setRejectTarget] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [suspendOpen, setSuspendOpen] = useState(false);
  const [suspendReason, setSuspendReason] = useState("");
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [submittedLatraVehicleIds, setSubmittedLatraVehicleIds] = useState<
    Set<string>
  >(() => new Set());
  const [submittedLatraDriverIds, setSubmittedLatraDriverIds] = useState<
    Set<string>
  >(() => new Set());
  const lightboxCloseRef = useRef(null);
  const {
    data: driver,
    dataUpdatedAt,
    isPending: driverPending,
    isFetching,
    isError: driverIsError,
    error: driverError,
    refetch: refetchDriver,
  } = useDriverDetails(driverId);
  const session = useSession();
  const staffDirectoryQuery = useStaffDirectory(
    Boolean(driver?.documents?.some((document) => document.reviewedById)),
  );
  const reviewerNames = useMemo(() => {
    const names = new Map<string, string>();

    (staffDirectoryQuery.data ?? []).forEach((member) => {
      if (hasValue(member.id) && hasValue(member.name)) {
        names.set(String(member.id), member.name);
      }
    });

    return names;
  }, [staffDirectoryQuery.data]);

  useEffect(() => {
    if (!lightboxPhoto) return undefined;

    const previouslyFocused = window.document.activeElement as HTMLElement | null;
    lightboxCloseRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setLightboxPhoto(null);
        return;
      }
      if (event.key === "Tab") {
        event.preventDefault();
        lightboxCloseRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [lightboxPhoto]);

  const documents = driver?.documents ?? [];
  const vehicles = Array.isArray(driver?.vehicles) ? driver.vehicles : [];
  const approveDocument = useApproveDocument();
  const rejectDocument = useRejectDocument();
  const verifyDriver = useVerifyDriver();
  const rejectDriver = useRejectDriver();
  const suspendDriver = useSuspendDriver();
  const unsuspendDriver = useUnsuspendDriver();
  const submitVehicleToLatra = useSubmitVehicleToLatra();
  const submitDriverToLatra = useSubmitDriverToLatra();
  const closeDocumentReview = useCallback(() => setReviewTarget(null), []);

  if (driverPending) {
    return (
      <div className="mx-auto max-w-380 space-y-4">
        <Skeleton className="h-8 w-32 rounded-full" />
        <div className="grid gap-4 lg:grid-cols-12">
          <Skeleton className="h-72 rounded-3xl lg:col-span-8" />
          <Skeleton className="h-72 rounded-3xl lg:col-span-4" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          { Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={ index } className="h-20 rounded-2xl" />
          )) }
        </div>
        <Skeleton className="h-10 w-96 max-w-full rounded-full" />
        <div className="grid gap-4 lg:grid-cols-12">
          <Skeleton className="h-64 rounded-3xl lg:col-span-7" />
          <Skeleton className="h-64 rounded-3xl lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (driverIsError) {
    if (driverError instanceof ApiError && driverError.status === 404) {
      return (
        <div className="space-y-6">
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/drivers">
              <ArrowLeft aria-hidden="true" />
              Back to Drivers
            </Link>
          </Button>
          <Card className="rounded-3xl p-8 text-center">
            <h1 className="text-lg font-semibold text-slate-900">
              Driver not found
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              This driver may have been removed or the profile link is invalid.
            </p>
          </Card>
        </div>
      );
    }

    return (
      <Card className="rounded-3xl shadow-card ring-slate-200">
        <QueryError error={ driverError } onRetry={ refetchDriver } />
      </Card>
    );
  }

  /* ---- derived data (unchanged logic) ---- */

  const profile = driver.profile ?? {};
  const latraFromDriver: DriverLatraStatus = driver.latra ?? {
    submitted: null,
    submittedAt: null,
    submissionStatus: null,
    referenceNumber: null,
    errorMessage: null,
  };
  const nestedProfile = profile.profile ?? {};
  const personal =
    profile.personal_information ??
    profile.personal ??
    profile.account ??
    nestedProfile.personal_information ??
    nestedProfile.personal ??
    nestedProfile.account ??
    {};
  const latra: DriverLatraStatus = latraFromDriver;
  const activity = profile.activity ?? profile.activity_summary ?? {};
  const items = documents ?? [];
  const resolveReviewerLabel = (document) => {
    if (hasValue(document.reviewedBy)) return document.reviewedBy;

    const reviewerId = document.reviewedById;
    if (!hasValue(reviewerId)) return null;

    const normalizedId = String(reviewerId);
    const directoryName = reviewerNames.get(normalizedId);
    if (hasValue(directoryName)) return directoryName;

    if (
      session?.id != null &&
      String(session.id) === normalizedId &&
      hasValue(session.name)
    ) {
      return session.name;
    }

    return `Unknown reviewer (${normalizedId})`;
  };
  void resolveReviewerLabel;
  const documentMutationPending =
    approveDocument.isPending || rejectDocument.isPending;
  const isSuspended = driver.statusKey === "suspended";
  const email = driver.email === "—" ? "" : driver.email;
  const phone = driver.phone === "—" ? "" : driver.phone;
  const profilePhotoUrl =
    driver.profilePhotoUrl ??
    firstValue([profile, personal], ["profile_photo_url", "photo_url"]);
  const online = firstValue(
    [profile, personal, activity],
    ["is_online", "online", "online_status", "availability_status"],
  );
  const lastOnline = firstValue(
    [profile, personal, activity],
    ["last_online", "last_seen_at", "last_active_at"],
  );
  const normalizedOnline = String(online ?? "").trim().toLowerCase();
  const isOnline =
    online === true ||
    ["online", "available", "true", "1"].includes(normalizedOnline);
  const onlineLabel = isOnline
    ? "Online"
    : online === false
      ? "Offline"
      : lastOnline
        ? `Last seen ${formatRelative(lastOnline)}`
        : null;
  const missingDocuments = driver.missingDocuments ?? [];
  const hasMissingDocuments = missingDocuments.length > 0;
  const verifiedDocumentCount = items.filter(
    (document) => document.isApproved,
  ).length;
  const totalDocumentCount = items.length + missingDocuments.length;
  const documentsMetric = totalDocumentCount
    ? `${verifiedDocumentCount}/${totalDocumentCount}`
    : "—";
  const documentsProgress = totalDocumentCount
    ? Math.round((verifiedDocumentCount / totalDocumentCount) * 100)
    : 0;
  const isReadyForVerification =
    !hasMissingDocuments &&
    (driver.canBeVerified === true || driver.allDocumentsVerified === true);

  const statusTone =
    isSuspended || driver.statusKey === "rejected"
      ? "rose"
      : driver.statusKey === "pending"
        ? "amber"
        : driver.statusKey === "verified"
          ? "emerald"
          : "slate";
  const statusLabel = hasValue(driver.status)
    ? driver.status
    : titleCaseText(driver.statusKey ?? "unknown");

  const normalizedLatraStatus = String(latra.submissionStatus ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
  const latraSucceeded = ["approved", "verified", "success", "completed"].includes(
    normalizedLatraStatus,
  );
  const latraPending = ["pending", "submitted", "in_review", "processing"].includes(
    normalizedLatraStatus,
  );
  const driverLatraFailed =
    ["failed", "failure", "error", "rejected"].includes(normalizedLatraStatus) ||
    hasValue(latra.errorMessage);
  const driverSubmittedToLatra =
    !driverLatraFailed &&
    (latra.submitted === true ||
      latraSucceeded ||
      latraPending ||
      hasValue(latra.submittedAt) ||
      hasValue(latra.referenceNumber) ||
      (hasValue(driverId) && submittedLatraDriverIds.has(String(driverId))));
  const submittingThisDriver =
    submitDriverToLatra.isPending &&
    hasValue(driverId) &&
    String(submitDriverToLatra.variables?.driverId) === String(driverId);
  const canSubmitDriverToLatra =
    canSubmitDriverToLatraPermission && !driverSubmittedToLatra && hasValue(driverId);
  const latraTone = driverLatraFailed
    ? "rose"
    : latraSucceeded || driverSubmittedToLatra
      ? "emerald"
      : latraPending
        ? "amber"
        : "slate";
  const latraLabel = driverLatraFailed
    ? "Submission failed"
    : hasValue(latra.submissionStatus)
      ? titleCaseText(latra.submissionStatus)
      : driverSubmittedToLatra
        ? "Submitted"
        : latra.submitted === false
          ? "Not submitted"
          : "No status available";

  const vehiclePhotoFields: [string, string[]][] = [
    [
      "Front",
      [
        "front_photo_url",
        "front_photo",
        "front_image",
        "vehicle_front_photo",
        "vehicle_front_photo_url",
      ],
    ],
    [
      "Rear",
      [
        "rear_photo_url",
        "back_photo_url",
        "rear_photo",
        "back_photo",
        "rear_image",
        "back_image",
        "vehicle_rear_photo",
        "vehicle_back_photo",
        "vehicle_rear_photo_url",
        "vehicle_back_photo_url",
      ],
    ],
    ["Left", ["left_photo", "left_image", "vehicle_left_photo"]],
    ["Right", ["right_photo", "right_image", "vehicle_right_photo"]],
    ["Interior", ["interior_photo", "interior_image", "vehicle_interior_photo"]],
  ];
  const getVehiclePhotos = (record) =>
    vehiclePhotoFields
      .map(([label, keys]) => ({ label, url: firstValue([record], keys) }))
      .filter((photo) => typeof photo.url === "string" && photo.url.length > 0);
  const primaryVehicle = vehicles[0] ?? driver.primaryVehicle ?? null;
  const primaryVehiclePhoto = primaryVehicle
    ? getVehiclePhotos(primaryVehicle)[0]
    : null;
  const primaryVehicleName = primaryVehicle
    ? [primaryVehicle.make, primaryVehicle.model].filter(Boolean).join(" ")
    : driver.vehicle;

  const normalizeVehicleLatraStatus = (record) =>
    String(firstValue([record], ["latra_submission_status"]) ?? "")
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, "_");

  const hasFailedVehicleLatraSubmission = (record) =>
    ["failed", "failure", "error", "rejected"].includes(
      normalizeVehicleLatraStatus(record),
    ) || hasValue(firstValue([record], ["latra_error_message"]));

  const isVehicleSubmittedToLatra = (record) => {
    if (hasFailedVehicleLatraSubmission(record)) return false;

    const status = normalizeVehicleLatraStatus(record);

    return (
      record?.latra_submitted === true ||
      record?.latra_verified === true ||
      hasValue(record?.latra_submitted_at) ||
      hasValue(record?.latra_reference_number) ||
      [
        "approved",
        "verified",
        "success",
        "succeeded",
        "completed",
        "pending",
        "submitted",
        "in_review",
        "processing",
        "queued",
      ].includes(status)
    );
  };

  const getVehicleLatraStatus = (record, submitted = false) => ({
    label: submitted ? "Submitted" : "Not submitted",
    tone: submitted
      ? "emerald"
      : hasFailedVehicleLatraSubmission(record)
        ? "rose"
        : "slate",
  });

  const formatVehicleLatraSubmitted = (submitted) =>
    submitted ? "Submitted" : "Not submitted";

  const formatVehicleLatraVerified = (value) =>
    value === true ? "Verified" : "Not verified";

  const totalDrives = driver.driveStats?.total_drives ?? driver.totalDrives;

  const navigateToRides = () => {
    setRidesDriverId(String(driverId));
    setRidesPage(1);
    router.push("/rides");
  };

  const navigateToPayouts = () => {
    setPayoutDriverId(String(driverId));
    setPayoutStatus("all");
    const end = new Date();
    const start = new Date(end);
    start.setDate(start.getDate() - 29);
    setPayoutFrom(start.toISOString().slice(0, 10));
    setPayoutTo(end.toISOString().slice(0, 10));
    setPayoutsPage(1);
    router.push("/payouts");
  };

  const navigateToPendingPayouts = () => {
    setPayoutDriverId(String(driverId));
    setPayoutStatus("pending");
    setPayoutsPage(1);
    router.push("/payouts");
  };

  const handleSubmitVehicleToLatra = (vehicleRecord) => {
    const vehicleId = vehicleRecord?.id;
    if (!hasValue(vehicleId)) return;

    submitVehicleToLatra.mutate(
      { driverId, vehicleId },
      {
        onSuccess: () => {
          setSubmittedLatraVehicleIds((previous) => {
            const next = new Set(previous);
            next.add(String(vehicleId));
            return next;
          });
        },
      },
    );
  };

  const handleSubmitDriverToLatra = () => {
    if (!hasValue(driverId)) return;

    const normalizedDriverId = String(driverId);
    submitDriverToLatra.mutate(
      { driverId: normalizedDriverId },
      {
        onSuccess: () => {
          setSubmittedLatraDriverIds((previous) => {
            const next = new Set(previous);
            next.add(normalizedDriverId);
            return next;
          });
        },
      },
    );
  };

  const exportProfile = () => {
    try {
      const exportData = {
        driver: {
          id: driver.id,
          name: driver.name,
          phone: driver.phone,
          email: driver.email,
          status: driver.status,
          joined: driver.joined,
          verifiedAt: driver.verifiedAt,
          rides: driver.rides,
          totalDrives: driver.totalDrives,
          rating: driver.rating,
          ratingCount: driver.ratingCount,
          profile,
          vehicle: driver.vehicle ?? null,
          primaryVehicle: driver.primaryVehicle ?? null,
          vehicles: driver.vehicles ?? [],
          driveStats: driver.driveStats ?? null,
          payoutStats: driver.payoutStats ?? null,
          latra,
        },
        documents: items.map(({ fileUrl: _fileUrl, ...document }) => document),
        exportedAt: new Date().toISOString(),
      };
      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `driver-${driver.id}-data.json`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success("Driver data exported.");
    } catch (error) {
      toast.error(error?.message ?? "Could not export driver data.");
    }
  };

  const getPayoutMetric = (keys) =>
    firstValue([driver.payoutStats ?? {}], keys);
  const payoutRows = [
    ["Gross earnings", getPayoutMetric(["gross_earnings", "gross_amount", "total_gross"])],
    ["Platform fee", getPayoutMetric(["platform_fee", "platform_fees", "commission_amount"])],
    ["Paid out", getPayoutMetric(["paid_out", "paid_amount", "total_paid"])],
    ["Pending payout", getPayoutMetric(["pending_payout", "pending_amount", "unpaid_amount"])],
  ]
    .filter(([, value]) => hasValue(value))
    .map(([label, value]) => [label, formatMoneyValue(value)]);
  const activityRows = [
    ["Online status", onlineLabel],
    ["Last activity", driver.lastActivity ? formatRelative(driver.lastActivity) : null],
    ["Joined", hasValue(driver.joined) ? driver.joined : null],
    ...payoutRows,
  ].filter(([, value]) => hasValue(value));

  const tabs = [
    ["overview", "Overview"],
    ["documents", "Documents"],
    ["vehicles", "Vehicles"],
    ["trips", "Trips"],
    ["earnings", "Earnings"],
    ["activity", "Activity"],
  ];

  const documentTone = (document) =>
    document.isApproved ? "emerald" : document.isRejected ? "rose" : "amber";

  /* -------------------------------- render -------------------------------- */

  return (
    <>
      <div className="mx-auto max-w-380 space-y-4 pb-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/drivers"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            <ArrowLeft aria-hidden="true" />
            Back to drivers
          </Link>
          <RefreshIndicator
            isFetching={ isFetching }
            updatedAt={ dataUpdatedAt }
            onRefresh={ refetchDriver }
          />
        </div>

        {/* ---------- row 1: profile + verification ---------- */ }
        <div className="grid gap-4 lg:grid-cols-12">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              { hasValue(profilePhotoUrl) ? (
                <button
                  type="button"
                  onClick={ () =>
                    setLightboxPhoto({
                      label: `${driver.name} profile photo`,
                      url: profilePhotoUrl,
                    })
                  }
                  className="group size-24 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
                >
                  <img
                    src={ profilePhotoUrl }
                    alt={ `${driver.name} profile photo` }
                    className="size-full object-cover transition-transform group-hover:scale-105"
                  />
                </button>
              ) : (
                <div
                  className="flex size-24 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400 ring-1 ring-slate-200"
                  aria-hidden="true"
                >
                  <UserRound className="size-9" strokeWidth={ 1.6 } />
                </div>
              ) }

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                    { driver.name }
                  </h1>
                  <StatusPill label={ statusLabel } tone={ statusTone } />
                  <StatusPill
                    label={ driver.isActive ? "Active" : "Inactive" }
                    tone={ driver.isActive ? "emerald" : "slate" }
                  />
                  { driver.hasIssues === true && (
                    <StatusPill label="Flagged" tone="amber" icon={ ShieldAlert } />
                  ) }
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                  { phone && (
                    <a
                      href={ `tel:${encodeURIComponent(phone)}` }
                      className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 transition-colors hover:bg-slate-200 hover:text-slate-900"
                    >
                      <Phone className="size-3.5 text-slate-500" aria-hidden="true" />
                      { phone }
                    </a>
                  ) }
                  { email && (
                    <a
                      href={ `mailto:${encodeURIComponent(email)}` }
                      className="inline-flex min-w-0 items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 transition-colors hover:bg-slate-200 hover:text-slate-900"
                    >
                      <Mail className="size-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                      <span className="min-w-0 wrap-break-words">{ email }</span>
                    </a>
                  ) }
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  Joined { displayValue(driver.joined) }
                </p>
              </div>
            </div>

            { hasMissingDocuments && (
              <div
                className={ `mt-5 flex gap-3 rounded-2xl border px-4 py-3 text-xs ${toneStyles.amber.panel}` }
              >
                <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold">
                    Verification blocked — { missingDocuments.length } missing
                    document{ missingDocuments.length === 1 ? "" : "s" }
                  </p>
                  <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                    { missingDocuments.map((doc, index) => (
                      <li key={ index }>{ displayValue(doc) },</li>
                    )) }
                  </ul>
                  { driver.canBeVerified === false && (
                    <p className="mt-1 text-amber-800">
                      Upload the missing documents before verifying this driver.
                    </p>
                  ) }
                </div>
              </div>
            ) }
            { !hasMissingDocuments && isReadyForVerification &&
              driver.statusKey === "pending" && (
                <div
                  className={ `mt-5 flex gap-3 rounded-2xl border px-4 py-3 text-xs ${toneStyles.emerald.panel}` }
                >
                  <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <p className="font-semibold">
                    All required documents are verified. This application is
                    ready for review.
                  </p>
                </div>
              ) }

            {/* actions */ }
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                { driver.statusKey === "pending" && (
                  <>
                    <Can permission={ PERMISSIONS.DRIVERS_VERIFY }>
                      <Button
                        type="button"
                        variant="default"
                        disabled={
                          verifyDriver.isPending || driver.canBeVerified === false
                        }
                        onClick={ () =>
                          (
                            verifyDriver.mutate as unknown as (variables: {
                              driverId: string;
                            }) => void
                          )({ driverId: String(driverId) })
                        }
                      >
                        <CircleCheck aria-hidden="true" />
                        Verify driver
                      </Button>
                    </Can>
                    <Can permission={ PERMISSIONS.DRIVERS_VERIFY }>
                      <Button
                        type="button"
                        variant="ghost"
                        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        onClick={ () => {
                          setRejectReason("");
                          setRejectOpen(true);
                        } }
                      >
                        <CircleX aria-hidden="true" />
                        Reject
                      </Button>
                    </Can>
                  </>
                ) }
                { isSuspended && (
                  <Can permission={ PERMISSIONS.DRIVERS_SUSPEND }>
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-full"
                      disabled={ unsuspendDriver.isPending }
                      onClick={ () =>
                        (
                          unsuspendDriver.mutate as unknown as (variables: {
                            driverId: string;
                          }) => void
                        )({ driverId: String(driverId) })
                      }
                    >
                      <CircleCheck aria-hidden="true" />
                      Reactivate driver
                    </Button>
                  </Can>
                ) }
                { driver.statusKey === "verified" && driver.isActive && (
                  <Can permission={ PERMISSIONS.DRIVERS_SUSPEND }>
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={ () => {
                        setSuspendReason("");
                        setSuspendOpen(true);
                      } }
                    >
                      <ShieldAlert aria-hidden="true" />
                      Suspend driver
                    </Button>
                  </Can>
                ) }
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button type="button" variant="secondary">
                    <EllipsisVertical aria-hidden="true" />
                    More actions
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuLabel>Driver</DropdownMenuLabel>
                  { phone && (
                    <DropdownMenuItem asChild>
                      <a href={ `tel:${encodeURIComponent(phone)}` }>
                        <Phone aria-hidden="true" />
                        Call driver
                      </a>
                    </DropdownMenuItem>
                  ) }
                  { email && (
                    <DropdownMenuItem asChild>
                      <a href={ `mailto:${encodeURIComponent(email)}` }>
                        <MessageSquare aria-hidden="true" />
                        Email driver
                      </a>
                    </DropdownMenuItem>
                  ) }
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>Related records</DropdownMenuLabel>
                  <DropdownMenuItem onSelect={ navigateToRides }>
                    <ArrowUpRight aria-hidden="true" />
                    View rides
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={ navigateToPayouts }>
                    <Download aria-hidden="true" />
                    View earnings
                  </DropdownMenuItem>
                  { canProcessPayouts && (
                    <DropdownMenuItem onSelect={ navigateToPendingPayouts }>
                      <CircleCheck aria-hidden="true" />
                      Process payouts
                    </DropdownMenuItem>
                  ) }
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={ exportProfile }>
                    <FileText aria-hidden="true" />
                    Export data
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </section>

          {/* the one filled panel: verification progress */ }
          <section className="flex flex-col rounded-3xl border border-brand-600 bg-brand-600 p-5 text-white shadow-card lg:col-span-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <span className="flex size-7 items-center justify-center rounded-full bg-white/15">
                <ShieldAlert className="size-3.5" aria-hidden="true" />
              </span>
              Document verification
            </h2>
            <p className="mt-5 text-5xl font-bold tracking-tight tabular-nums">
              { documentsMetric }
            </p>
            <p className="mt-1 text-sm text-white/70">
              { totalDocumentCount > 0
                ? "documents verified"
                : "No documents submitted yet" }
            </p>
            <div
              className="mt-4 h-2 overflow-hidden rounded-full bg-white/20"
              role="progressbar"
              aria-label="Documents verified"
              aria-valuemin={ 0 }
              aria-valuemax={ 100 }
              aria-valuenow={ documentsProgress }
            >
              <div
                className="h-full rounded-full bg-white"
                style={ { width: `${documentsProgress}%` } }
              />
            </div>
            { hasMissingDocuments && (
              <p className="mt-3 text-xs text-white/80">
                { missingDocuments.length } required document
                { missingDocuments.length === 1 ? "" : "s" } missing
              </p>
            ) }
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                { statusLabel }
              </span>
              <Button
                variant="outline"
                type="button"
                size="sm"
                onClick={ () => setActiveTab("documents") }
              >
                View documents
                <ArrowUpRight aria-hidden="true" />
              </Button>
            </div>
          </section>
        </div>

        {/* ---------- row 2: KPI tiles ---------- */ }
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Metric icon={ Route } label="Total rides" value={ displayValue(driver.rides) } />
          <Metric
            icon={ Star }
            label="Rating"
            value={
              numericValue(driver.rating) > 0
                ? `${Number(driver.rating).toFixed(1)} / 5`
                : "—"
            }
            detail={ driver.ratingCount > 0 ? `${driver.ratingCount} ratings` : null }
          />
          <Metric
            icon={ CarFront }
            label="Total drives"
            value={ hasValue(totalDrives) ? displayValue(totalDrives) : "—" }
          />
          <Metric
            icon={ Activity }
            label="Availability"
            value={ displayValue(onlineLabel) }
            detail={
              driver.lastActivity
                ? `Active ${formatRelative(driver.lastActivity)}`
                : null
            }
          />
        </div>

        {/* ---------- tabs ---------- */ }
        <Tabs value={ activeTab } onValueChange={ setActiveTab } className="gap-4">
          <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto rounded-full bg-slate-100 p-1 sm:w-fit">
            { tabs.map(([value, label]) => (
              <TabsTrigger
                key={ value }
                value={ value }
                className="h-9 shrink-0 rounded-full border-0 bg-transparent px-4 text-sm text-slate-600 shadow-none data-[state=active]:bg-white data-[state=active]:font-semibold data-[state=active]:text-slate-900 data-[state=active]:shadow-sm"
              >
                { label }
              </TabsTrigger>
            )) }
          </TabsList>

          {/* ---- overview ---- */ }
          <TabsContent value="overview">
            <div className="grid items-start gap-4 lg:grid-cols-12">
              <DetailSection
                icon={ UserRound }
                title="Driver information"
                description="Contact and account details on file."
                className="lg:col-span-7"
              >
                <dl className="grid gap-x-8 sm:grid-cols-2">
                  <InfoField label="Name" value={ driver.name } />
                  <InfoField label="Email" value={ email } />
                  <InfoField label="Phone" value={ phone } />
                  <InfoField label="Registration date" value={ driver.joined } />
                  <InfoField
                    label="Last activity"
                    value={
                      driver.lastActivity
                        ? formatRelative(driver.lastActivity)
                        : null
                    }
                  />
                </dl>
              </DetailSection>

              <DetailSection
                icon={ CarFront }
                title="Vehicle"
                description="Primary vehicle on file."
                className="lg:col-span-5 row-span-4"
                action={
                  <Button
                    type="button"
                    size="sm"
                    variant="link"
                    // className="rounded-full"
                    onClick={ () => setActiveTab("vehicles") }
                  >
                    All vehicles
                    <ArrowUpRight aria-hidden="true" />
                  </Button>
                }
              >
                { primaryVehicle ? (
                  <div className="space-y-4">
                    { primaryVehiclePhoto ? (
                      <button
                        type="button"
                        onClick={ () =>
                          setLightboxPhoto({
                            label: `${primaryVehicleName || "Vehicle"} photo`,
                            url: primaryVehiclePhoto.url,
                          })
                        }
                        className="block aspect-video w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
                      >
                        <img
                          src={ primaryVehiclePhoto.url }
                          alt={ `${primaryVehicleName || "Vehicle"} photo` }
                          loading="lazy"
                          className="size-full object-cover"
                        />
                      </button>
                    ) : (
                      <div className="flex aspect-video w-full items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <CarFront className="size-10" aria-hidden="true" />
                      </div>
                    ) }
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-slate-900">
                          { displayValue(primaryVehicleName) }
                        </h3>
                        <p className="mt-0.5 text-sm text-slate-600">
                          { displayValue(primaryVehicle.plate_number) }
                        </p>
                        <p className="mt-0.5 text-sm text-slate-500">
                          { [
                            primaryVehicle.color,
                            primaryVehicle.year,
                            hasValue(primaryVehicle.available_seats)
                              ? `${primaryVehicle.available_seats} seats`
                              : null,
                          ]
                            .filter(hasValue)
                            .map(displayValue)
                            .join(" | ") || "Vehicle details unavailable" }
                        </p>
                      </div>
                      <StatusPill
                        label={ `LATRA: ${driverSubmittedToLatra ? "Submitted" : "Not submitted"}` }
                        tone={ driverSubmittedToLatra ? "emerald" : "slate" }
                      />
                    </div>
                  </div>
                ) : (
                  <EmptyState
                    icon={ CarFront }
                    title="No vehicles registered"
                    description="No vehicle records were returned for this driver."
                  />
                ) }
              </DetailSection>

              <DetailSection
                icon={ ShieldAlert }
                title="LATRA compliance"
                description="Regulatory submission status for this driver."
                className="lg:col-span-7"
                action={ <StatusPill label={ latraLabel } tone={ latraTone } /> }
              >
                <dl className="grid gap-x-6 sm:grid-cols-2">
                  <InfoField
                    label="Submitted to LATRA"
                    value={ driverSubmittedToLatra ? "Submitted" : "Not submitted" }
                  />
                  <InfoField
                    label="Submitted at"
                    value={
                      hasValue(latra.submittedAt)
                        ? formatDateTime(latra.submittedAt)
                        : null
                    }
                  />
                  <InfoField
                    label="LATRA status"
                    value={
                      hasValue(latra.submissionStatus)
                        ? titleCaseText(latra.submissionStatus)
                        : null
                    }
                  />
                  <InfoField label="Reference number" value={ latra.referenceNumber } />
                </dl>
                { hasValue(latra.errorMessage) && (
                  <div
                    role="alert"
                    className={ `mt-3 rounded-2xl border px-4 py-3 text-sm ${toneStyles.rose.panel}` }
                  >
                    <p className="font-semibold">LATRA error</p>
                    <p className="mt-0.5 text-xs">{ displayValue(latra.errorMessage) }</p>
                  </div>
                ) }
                { !hasValue(latra.submitted) &&
                  !hasValue(latra.submissionStatus) &&
                  !hasValue(latra.errorMessage) && (
                    <p className="mt-3 text-xs text-slate-500">
                      No LATRA submission data was returned.
                    </p>
                  ) }
                { canSubmitDriverToLatra && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">
                      Submit this driver to LATRA.
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={ submittingThisDriver }
                      onClick={ handleSubmitDriverToLatra }
                    >
                      { submittingThisDriver ? "Submitting..." : "Submit to LATRA" }
                    </Button>
                  </div>
                ) }
              </DetailSection>

              {/* <DetailSection
                icon={ FileText }
                title="Recent documents"
                description="Latest documents submitted by this driver."
                className="lg:col-span-5"
                action={
                  <Button
                    type="button"
                    size="sm"
                    variant="link"
                    onClick={ () => setActiveTab("documents") }
                  >
                    All documents
                    <ArrowUpRight aria-hidden="true" />
                  </Button>
                }
              >
                { items.length === 0 ? (
                  <EmptyState
                    icon={ FileText }
                    title="No documents uploaded"
                    description={
                      hasMissingDocuments ? "Required documents are still missing." : null
                    }
                  />
                ) : (
                  <ul className="space-y-2">
                    { items.slice(0, 3).map((document) => (
                      <li
                        key={ document.id ?? document.fileName }
                        className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3"
                      >
                        <p className="min-w-0 truncate text-sm font-semibold text-slate-800">
                          { document.typeLabel }
                        </p>
                        <StatusPill label={ document.status } tone={ documentTone(document) } />
                      </li>
                    )) }
                  </ul>
                ) }
              </DetailSection> */}
            </div>
          </TabsContent>

          {/* ---- other tabs ---- */ }
          { activeTab !== "overview" && (
            <TabsContent value={ activeTab }>
              { activeTab === "documents" && (
                <DetailSection
                  id="driver-documents"
                  icon={ FileText }
                  title="Documents"
                  description="Review submitted proof before verifying this application."
                  action={
                    <div className="flex items-center gap-2">
                      { driver.allDocumentsVerified === true && (
                        <StatusPill label="All verified" tone="emerald" />
                      ) }
                      <Badge variant="outline" className="rounded-full">
                        { items.length } document{ items.length === 1 ? "" : "s" }
                      </Badge>
                    </div>
                  }
                >
                  { items.length === 0 ? (
                    <EmptyState
                      icon={ FileText }
                      title="No documents uploaded"
                      description={
                        hasMissingDocuments ? "Required documents are still missing." : null
                      }
                    />
                  ) : (
                    <ul className="grid gap-3 lg:grid-cols-2">
                      { items.map((document) => (
                        <li
                          key={ document.id ?? document.fileName }
                          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4 transition-colors hover:bg-slate-50"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            { document.isImage && document.fileUrl ? (
                              <img
                                src={ document.fileUrl }
                                alt={ `${document.typeLabel} document thumbnail` }
                                loading="lazy"
                                className="size-12 shrink-0 rounded-xl border border-slate-200 object-cover"
                              />
                            ) : (
                              <div
                                className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500"
                                aria-hidden="true"
                              >
                                <FileText className="size-4" />
                              </div>
                            ) }
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-800">
                                { document.typeLabel }
                              </p>
                              <div className="mt-1">
                                <StatusPill
                                  label={ document.status }
                                  tone={ documentTone(document) }
                                />
                              </div>
                              <p className="mt-1 text-xs text-slate-500">
                                { document.reviewedAt
                                  ? `Reviewed ${document.reviewedAt}`
                                  : `Uploaded ${document.uploadedAt}` }
                                { document.expiry !== "No expiry"
                                  ? ` · Valid until ${document.expiry}`
                                  : "" }
                              </p>
                              { hasValue(document.rejectionReason) && (
                                <p className="mt-1 text-xs font-medium text-rose-700">
                                  { document.rejectionReason }
                                </p>
                              ) }
                            </div>
                          </div>
                          <Can permission={ PERMISSIONS.DRIVERS_DOCUMENTS_REVIEW }>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="rounded-full"
                              disabled={ documentMutationPending }
                              onClick={ () => setReviewTarget(document) }
                            >
                              Review
                              <ArrowUpRight aria-hidden="true" />
                            </Button>
                          </Can>
                        </li>
                      )) }
                    </ul>
                  ) }
                </DetailSection>
              ) }

              { activeTab === "vehicles" && (
                <DetailSection
                  icon={ CarFront }
                  title="Vehicle & media"
                  description="Registered vehicles and photos stored on each vehicle record."
                  action={
                    <Badge variant="outline" className="rounded-full">
                      { vehicles.length } vehicle{ vehicles.length === 1 ? "" : "s" }
                    </Badge>
                  }
                >
                  { vehicles.length === 0 ? (
                    <EmptyState
                      icon={ CarFront }
                      title="No vehicles registered"
                      description="No vehicle records were returned for this driver."
                    />
                  ) : (
                    <div className="space-y-4">
                      { vehicles.map((vehicleRecord, index) => {
                        const photos = getVehiclePhotos(vehicleRecord);
                        const vehicleKey = hasValue(vehicleRecord?.id)
                          ? String(vehicleRecord.id)
                          : null;
                        const vehicleLatraFailed =
                          hasFailedVehicleLatraSubmission(vehicleRecord);
                        const vehicleSubmittedToLatra =
                          !vehicleLatraFailed &&
                          (isVehicleSubmittedToLatra(vehicleRecord) ||
                            (vehicleKey !== null &&
                              submittedLatraVehicleIds.has(vehicleKey)));
                        const vehicleLatraStatus = getVehicleLatraStatus(
                          vehicleRecord,
                          vehicleSubmittedToLatra,
                        );
                        const canSubmitVehicle =
                          canSubmitVehicleToLatraPermission &&
                          !vehicleSubmittedToLatra &&
                          vehicleKey !== null;
                        const submittingThisVehicle =
                          submitVehicleToLatra.isPending &&
                          vehicleKey !== null &&
                          String(submitVehicleToLatra.variables?.vehicleId) ===
                          vehicleKey;
                        const activeLabel =
                          vehicleRecord?.is_active === true
                            ? "Active"
                            : vehicleRecord?.is_active === false
                              ? "Inactive"
                              : "Unknown";
                        const activeTone =
                          vehicleRecord?.is_active === true
                            ? "emerald"
                            : vehicleRecord?.is_active === false
                              ? "rose"
                              : "slate";

                        return (
                          <article
                            key={ vehicleRecord?.id ?? index }
                            className="rounded-3xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <span className="flex size-9 items-center justify-center rounded-full bg-white text-slate-600 ring-1 ring-slate-200">
                                  <CarFront className="size-4" aria-hidden="true" />
                                </span>
                                <h3 className="text-sm font-semibold text-slate-900">
                                  Vehicle { index + 1 }
                                </h3>
                              </div>
                              <div className="flex flex-wrap items-center gap-2">
                                { hasValue(vehicleRecord?.plate_number) && (
                                  <Badge
                                    variant="outline"
                                    className="rounded-full font-mono text-slate-700"
                                  >
                                    { displayValue(vehicleRecord.plate_number) }
                                  </Badge>
                                ) }
                                <StatusPill
                                  label={ `LATRA: ${vehicleLatraStatus.label}` }
                                  tone={ vehicleLatraStatus.tone }
                                />
                                <StatusPill label={ activeLabel } tone={ activeTone } />
                              </div>
                            </div>

                            <dl className="mt-4 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
                              <InfoField label="Vehicle ID" value={ vehicleRecord?.id } />
                              <InfoField label="Driver ID" value={ vehicleRecord?.driver_id } />
                              <InfoField
                                label="Make / model"
                                value={
                                  [vehicleRecord?.make, vehicleRecord?.model]
                                    .filter(Boolean)
                                    .join(" ") || null
                                }
                              />
                              <InfoField label="Year" value={ vehicleRecord?.year } />
                              <InfoField label="Color" value={ vehicleRecord?.color } />
                              <InfoField label="Plate number" value={ vehicleRecord?.plate_number } />
                              <InfoField label="Available seats" value={ vehicleRecord?.available_seats } />
                              <InfoField label="Active" value={ vehicleRecord?.is_active } />
                              <InfoField
                                label="Created"
                                value={
                                  hasValue(vehicleRecord?.created_at)
                                    ? formatDateTime(vehicleRecord.created_at)
                                    : null
                                }
                              />
                              <InfoField
                                label="Updated"
                                value={
                                  hasValue(vehicleRecord?.updated_at)
                                    ? formatDateTime(vehicleRecord.updated_at)
                                    : null
                                }
                              />
                              <InfoField
                                label="LATRA verified"
                                value={ formatVehicleLatraVerified(vehicleRecord?.latra_verified) }
                              />
                              <InfoField
                                label="Submitted to LATRA"
                                value={ formatVehicleLatraSubmitted(vehicleSubmittedToLatra) }
                              />
                              <InfoField
                                label="LATRA submitted at"
                                value={
                                  hasValue(vehicleRecord?.latra_submitted_at)
                                    ? formatDateTime(vehicleRecord.latra_submitted_at)
                                    : null
                                }
                              />
                              <InfoField label="LATRA status" value={ vehicleRecord?.latra_submission_status } />
                              <InfoField label="LATRA reference" value={ vehicleRecord?.latra_reference_number } />
                              <InfoField label="LATRA error" value={ vehicleRecord?.latra_error_message } />
                            </dl>

                            { canSubmitVehicle && (
                              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
                                <p className="text-xs text-slate-500">
                                  Submit this vehicle record to LATRA.
                                </p>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="rounded-full"
                                  disabled={ submittingThisVehicle }
                                  onClick={ () => handleSubmitVehicleToLatra(vehicleRecord) }
                                >
                                  { submittingThisVehicle ? "Submitting..." : "Submit to LATRA" }
                                </Button>
                              </div>
                            ) }

                            <div className="mt-5">
                              <h4 className="mb-3 text-xs font-medium text-slate-500">Photos</h4>
                              { photos.length > 0 ? (
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
                                  { photos.map((photo) => (
                                    <PhotoTile
                                      key={ `${vehicleRecord?.id ?? index}-${photo.label}` }
                                      photo={ photo }
                                      onOpen={ () => setLightboxPhoto(photo) }
                                    />
                                  )) }
                                </div>
                              ) : (
                                <p className="text-xs text-slate-500">
                                  No photos available for this vehicle.
                                </p>
                              ) }
                            </div>
                          </article>
                        );
                      }) }
                    </div>
                  ) }
                </DetailSection>
              ) }

              { activeTab === "activity" && (
                <DetailSection
                  icon={ Clock3 }
                  title="Activity & payouts"
                  description="Latest available signals and payout totals."
                  action={
                    canProcessPayouts ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="rounded-full"
                        onClick={ navigateToPendingPayouts }
                      >
                        Process payouts
                      </Button>
                    ) : null
                  }
                >
                  { activityRows.length > 0 ? (
                    <dl className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
                      { activityRows.map(([label, value]) => (
                        <InfoField key={ label } label={ label } value={ value } />
                      )) }
                    </dl>
                  ) : (
                    <EmptyState
                      icon={ Clock3 }
                      title="No recent activity"
                      description="No activity or payout totals were returned."
                    />
                  ) }
                </DetailSection>
              ) }

              { activeTab === "trips" && (
                <DriverTripsPanel driverId={ driverId } onViewAll={ navigateToRides } />
              ) }
              { activeTab === "earnings" && (
                <DriverEarningsPanel
                  driverId={ driverId }
                  payoutRows={ payoutRows }
                  onViewAll={ navigateToPayouts }
                />
              ) }
            </TabsContent>
          ) }
        </Tabs>
      </div>

      {/* ---------------------------- dialogs ---------------------------- */ }
      <Can permission={ PERMISSIONS.DRIVERS_DOCUMENTS_REVIEW }>
        { reviewTarget && (
          <DocumentReviewDialog
            key={ reviewTarget.id }
            open
            document={ reviewTarget }
            onClose={ closeDocumentReview }
            onApprove={ (documentId, notes) =>
              (
                approveDocument.mutate as unknown as (
                  variables: { documentId: string; notes: string },
                  options: { onSuccess: () => void },
                ) => void
              )(
                { documentId, notes },
                { onSuccess: () => setReviewTarget(null) },
              )
            }
            onReject={ (document) => {
              setReviewTarget(null);
              setRejectTarget(document);
            } }
            pending={ documentMutationPending }
          />
        ) }
      </Can>

      { lightboxPhoto && (
        <div
          className="fixed inset-0 z-80 flex items-center justify-center bg-slate-950/90 p-4"
          role="presentation"
          onMouseDown={ (event) => {
            if (event.target === event.currentTarget) setLightboxPhoto(null);
          } }
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={ lightboxPhoto.label }
            className="relative flex max-h-full max-w-full flex-col items-center gap-3"
          >
            <Button
              ref={ lightboxCloseRef }
              type="button"
              variant="ghost"
              size="icon"
              onClick={ () => setLightboxPhoto(null) }
              aria-label={ `Close ${lightboxPhoto.label}` }
              className="absolute -right-2 -top-2 z-10 rounded-full bg-white text-slate-700 hover:bg-slate-100 sm:right-0 sm:top-0"
            >
              <X aria-hidden="true" />
            </Button>
            <img
              src={ lightboxPhoto.url }
              alt={ lightboxPhoto.label }
              className="max-h-[80dvh] max-w-full rounded-2xl object-contain"
            />
            <p className="text-sm font-medium text-white">{ lightboxPhoto.label }</p>
          </section>
        </div>
      ) }

      <ReasonDialog
        open={ suspendOpen }
        onClose={ () => setSuspendOpen(false) }
        title="Suspend driver"
        description={ `${driver.name} will be taken off the road.` }
        confirmLabel="Suspend"
        tone="danger"
        placeholder="Why is the driver suspended?"
        value={ suspendReason }
        onChange={ setSuspendReason }
        pending={ suspendDriver.isPending }
        onConfirm={ async (reason) => {
          await (
            suspendDriver.mutateAsync as unknown as (variables: {
              driverId: string;
              reason: string;
            }) => Promise<unknown>
          )({ driverId: String(driverId), reason });
          setSuspendOpen(false);
        } }
      />

      <ReasonDialog
        open={ rejectOpen }
        onClose={ () => setRejectOpen(false) }
        title="Reject driver application"
        description={ `${driver.name} will not be able to take rides.` }
        confirmLabel="Reject"
        tone="danger"
        placeholder="Why is the application rejected?"
        value={ rejectReason }
        onChange={ setRejectReason }
        pending={ rejectDriver.isPending }
        onConfirm={ async (reason) => {
          await (
            rejectDriver.mutateAsync as unknown as (variables: {
              driverId: string;
              reason: string;
            }) => Promise<unknown>
          )({ driverId: String(driverId), reason });
          setRejectOpen(false);
        } }
      />

      <Can permission={ PERMISSIONS.DRIVERS_DOCUMENTS_REVIEW }>
        <DocumentRejectionDialog
          key={ rejectTarget?.id ?? "closed" }
          open={ Boolean(rejectTarget) }
          onClose={ () => setRejectTarget(null) }
          description={
            rejectTarget
              ? `${rejectTarget.typeLabel} for ${driver.name} will be rejected.`
              : undefined
          }
          pending={ rejectDocument.isPending }
          onConfirm={ async (reason) => {
            await (
              rejectDocument.mutateAsync as unknown as (variables: {
                documentId: string;
                reason: string;
              }) => Promise<unknown>
            )({ documentId: rejectTarget.id, reason });
            setRejectTarget(null);
          } }
        />
      </Can>
    </>
  );
}

export default DriverDetailsPage;