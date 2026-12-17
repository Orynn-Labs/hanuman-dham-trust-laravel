import { FormEvent, useState } from "react";
import { Head, router } from "@inertiajs/react";
import { Download, IdCard, Plus, Power } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import type { MemberProfileItem } from "@/types/trust";

interface AdminMembersProps {
  members: MemberProfileItem[];
}

export default function AdminMembers({ members }: AdminMembersProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    membership_tier: "Life Member",
    designation: "Seva Member",
    blood_group: "",
    city: "Bareilly",
    address: "",
  });
  const [photo, setPhoto] = useState<File | null>(null);

  const handleAddMember = (e: FormEvent) => {
    e.preventDefault();
    const payload = new FormData();
    Object.entries(form).forEach(([k, v]) => payload.append(k, v));
    if (photo) payload.append("photo", photo);

    router.post("/admin/members", payload, {
      forceFormData: true,
      onSuccess: () => {
        setShowAdd(false);
        setForm({
          name: "",
          email: "",
          phone: "",
          membership_tier: "Life Member",
          designation: "Seva Member",
          blood_group: "",
          city: "Bareilly",
          address: "",
        });
        setPhoto(null);
      },
    });
  };

  const issueCard = (profile: MemberProfileItem) => {
    router.post(`/admin/members/${profile.id}/issue-id-card`, {
      designation: profile.designation,
    });
  };

  const toggleStatus = (profile: MemberProfileItem) => {
    router.patch(`/admin/members/${profile.id}/status`);
  };

  return (
    <PortalLayout portal="admin" title="Members & Ready-Made ID Cards">
      <Head title="Members & ID Cards" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          Issue ready-made QR-verified ID cards, add members directly, or download PDFs.
        </p>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Member &amp; Issue ID Card
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAddMember}
          className="rounded-3xl border border-border bg-white p-6 space-y-4 shadow-xs"
        >
          <h2 className="font-serif text-lg font-bold text-maroon">
            Register Member &amp; Generate Ready-Made ID Card
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              placeholder="Full Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <input
              type="email"
              required
              placeholder="Email *"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <select
              value={form.membership_tier}
              onChange={(e) =>
                setForm({ ...form, membership_tier: e.target.value })
              }
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm"
            >
              <option value="Life Member">Life Member</option>
              <option value="Annual Member">Annual Member</option>
              <option value="Seva Volunteer">Seva Volunteer</option>
              <option value="Trustee">Trustee</option>
            </select>
            <input
              type="text"
              required
              placeholder="Designation *"
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Blood Group (e.g. O+)"
              value={form.blood_group}
              onChange={(e) => setForm({ ...form, blood_group: e.target.value })}
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
              className="rounded-xl border border-border px-3 py-2 text-xs"
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-maroon px-6 py-2.5 text-xs font-semibold text-white hover:bg-primary cursor-pointer"
          >
            Create Member &amp; Email ID Card
          </button>
        </form>
      )}

      <div className="rounded-3xl border border-border bg-white overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-maroon border-b border-border">
              <tr>
                <th className="px-5 py-3.5">Member</th>
                <th className="px-5 py-3.5">ID Number</th>
                <th className="px-5 py-3.5">Designation</th>
                <th className="px-5 py-3.5">ID Card</th>
                <th className="px-5 py-3.5">Account</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {members.map((m) => (
                <tr key={m.id}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={m.photo_path || "/images/trust-logo.jpg"}
                        alt={m.user?.name}
                        className="h-10 w-10 rounded-xl object-cover border border-border"
                      />
                      <div>
                        <div className="font-semibold text-maroon">{m.user?.name}</div>
                        <div className="text-xs text-muted">{m.user?.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs font-bold text-maroon">
                    {m.membership_number}
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    <div className="font-semibold">{m.designation}</div>
                    <div className="text-muted">{m.membership_tier}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        m.id_card_status === "issued"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {m.id_card_status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        m.status === "active"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {m.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => issueCard(m)}
                        className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover cursor-pointer"
                      >
                        <IdCard className="h-3.5 w-3.5" />
                        {m.id_card_status === "issued" ? "Re-Issue & Email" : "Issue ID Card"}
                      </button>
                      <a
                        href={`/admin/members/${m.id}/id-card/pdf`}
                        className="inline-flex items-center gap-1 rounded-full bg-maroon px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary"
                      >
                        <Download className="h-3.5 w-3.5" />
                        PDF
                      </a>
                      <button
                        type="button"
                        onClick={() => toggleStatus(m)}
                        title="Toggle Active/Suspended"
                        className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1.5 text-xs font-semibold text-maroon hover:bg-surface cursor-pointer"
                      >
                        <Power className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PortalLayout>
  );
}
