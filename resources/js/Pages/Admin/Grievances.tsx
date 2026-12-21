import { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { MessageSquareWarning, Pencil, X } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { IconActionButton } from "@/Components/IconActionButton";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type {
  GrievanceItem,
  GrievanceStatus,
  SharedPageProps,
} from "@/types/trust";

interface AdminGrievancesProps {
  grievances: GrievanceItem[];
  selectedStatus: string;
}

const STATUSES: Array<"All" | GrievanceStatus> = [
  "All",
  "Pending",
  "In Review",
  "Resolved",
  "Closed",
];

function badgeClass(status: GrievanceStatus): string {
  switch (status) {
    case "Resolved":
      return "bg-emerald-100 text-emerald-800";
    case "In Review":
      return "bg-blue-100 text-blue-800";
    case "Closed":
      return "bg-stone-200 text-stone-700";
    default:
      return "bg-amber-100 text-amber-800";
  }
}

export default function AdminGrievances({
  grievances,
  selectedStatus,
}: AdminGrievancesProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [editingId, setEditingId] = useState<number | null>(null);
  const [updating, setUpdating] = useState(false);

  const editCtrl = useValidatedForm({
    initialValues: {
      status: "Pending" as GrievanceStatus,
      resolution_remarks: "",
    },
    rules: {
      status: validators.required(),
    },
    serverErrors,
  });

  const startEdit = (item: GrievanceItem) => {
    setEditingId(item.id);
    editCtrl.reset({
      status: item.status,
      resolution_remarks: item.resolution_remarks || "",
    });
  };

  const handleUpdate = (id: number) =>
    editCtrl.handleSubmit((vals) => {
      setUpdating(true);
      router.patch(`/admin/grievances/${id}`, vals, {
        preserveScroll: true,
        onSuccess: () => setEditingId(null),
        onFinish: () => setUpdating(false),
      });
    });

  return (
    <PortalLayout portal="admin" title="Complaints & Grievances">
      <Head title={t("Complaints & Grievances")} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <MessageSquareWarning className="h-5 w-5 text-primary" />
          <h2 className="font-serif text-xl font-bold text-maroon">
            {t("Grievance Tickets")}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() =>
                router.get(
                  "/admin/grievances",
                  st === "All" ? {} : { status: st },
                  { preserveState: true, preserveScroll: true }
                )
              }
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                selectedStatus === st
                  ? "bg-maroon text-white"
                  : "bg-white text-maroon border border-border hover:bg-surface"
              }`}
            >
              {t(st)}
            </button>
          ))}
        </div>
      </div>

      {grievances.length === 0 ? (
        <div className="rounded-2xl border border-border bg-white p-10 text-center text-sm text-muted">
          {t("No complaints or grievances found for this filter.")}
        </div>
      ) : (
        <div className="space-y-4">
          {grievances.map((item) => {
            const isEditing = editingId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-border bg-white p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-bold uppercase ${badgeClass(
                          item.status
                        )}`}
                      >
                        {t(item.status)}
                      </span>
                      <span className="font-mono font-bold text-primary">
                        {item.ticket_number}
                      </span>
                      <span className="text-muted">• {t(item.category)}</span>
                    </div>
                    <h3 className="font-serif text-base font-bold text-maroon">
                      {item.subject}
                    </h3>
                    <p className="text-xs text-muted">
                      <strong>{item.complainant_name}</strong> ({item.email}
                      {item.phone ? `, ${item.phone}` : ""}
                      {item.city ? `, ${item.city}` : ""})
                    </p>
                    <p className="text-sm text-foreground/90 leading-relaxed pt-1">
                      {item.description}
                    </p>
                    {item.resolution_remarks && !isEditing && (
                      <div className="mt-2 rounded-xl bg-surface/70 border border-border px-3 py-2 text-xs text-maroon">
                        <strong>{t("Resolution Remarks:")}</strong>{" "}
                        {item.resolution_remarks}
                      </div>
                    )}
                  </div>

                  {!isEditing && (
                    <IconActionButton
                      icon={Pencil}
                      label={t("Update Ticket Status")}
                      tooltipAlign="right"
                      onClick={() => startEdit(item)}
                    />
                  )}
                </div>

                {isEditing && (
                  <BaseForm
                    variant="plain"
                    title={t("Update Ticket Status")}
                    icon={Pencil}
                    onSubmit={handleUpdate(item.id)}
                    isDirty={editCtrl.isDirty}
                    isSubmitting={updating}
                    submitLabel={t("Save & Notify Complainant")}
                    validationBanner={editCtrl.validationBanner}
                    footerRight={
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-maroon hover:bg-surface cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                        {t("Cancel")}
                      </button>
                    }
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <FormField label={t("Status")} error={editCtrl.error("status")}>
                        <select
                          value={editCtrl.values.status}
                          onChange={(e) =>
                            editCtrl.setValue(
                              "status",
                              e.target.value as GrievanceStatus
                            )
                          }
                          className={editCtrl.fieldClass("status")}
                        >
                          <option value="Pending">{t("Pending")}</option>
                          <option value="In Review">{t("In Review")}</option>
                          <option value="Resolved">{t("Resolved")}</option>
                          <option value="Closed">{t("Closed")}</option>
                        </select>
                      </FormField>
                      <FormField
                        className="sm:col-span-2"
                        label={t("Resolution Remarks")}
                        error={editCtrl.error("resolution_remarks")}
                      >
                        <input
                          type="text"
                          placeholder={t("Enter resolution remarks for complainant")}
                          value={editCtrl.values.resolution_remarks}
                          onChange={(e) =>
                            editCtrl.setValue(
                              "resolution_remarks",
                              e.target.value
                            )
                          }
                          className={editCtrl.fieldClass("resolution_remarks")}
                        />
                      </FormField>
                    </div>
                  </BaseForm>
                )}
              </div>
            );
          })}
        </div>
      )}
    </PortalLayout>
  );
}
