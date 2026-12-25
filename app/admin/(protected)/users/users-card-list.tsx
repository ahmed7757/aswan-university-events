"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/features/admin/ui/ConfirmDialog";
import { buttonClassName } from "@/features/ui/Button";
import { Input } from "@/features/ui/Input";

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: string;
  facultyId: string | null;
  isActive: boolean;
  lastLoginAt: Date | string | null;
  faculty: { name: string } | null;
}

const ROLE_LABELS: Record<string, string> = {
  PLATFORM_ADMIN: "مدير المنصة",
  SECTOR_OFFICER: "مسؤول قطاع",
  FACULTY_OFFICER: "مسؤول كلية",
};

const normalize = (value: string) => value.replace(/\s+/g, " ").trim();

async function patchUser(id: string, body: Record<string, unknown>) {
  const response = await fetch(`/api/admin/users/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new Error(data?.error?.message || "تعذر حفظ التغيير");
  }
}

function EditUserDialog({
  user,
  faculties,
  onClose,
  onSaved,
}: {
  user: StaffUser;
  faculties: { id: string; name: string }[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const openerRef = useRef<Element | null>(null);
  const [name, setName] = useState(user.name);
  const [role, setRole] = useState(user.role);
  const [facultyId, setFacultyId] = useState(user.facultyId ?? "");
  const [isActive, setIsActive] = useState(user.isActive);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const titleId = useId();

  useEffect(() => {
    openerRef.current = document.activeElement;
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    nameRef.current?.focus();
    return () => {
      if (dialog?.open) dialog.close();
      if (openerRef.current instanceof HTMLElement) openerRef.current.focus();
    };
  }, []);

  const save = async () => {
    setPending(true);
    setError(null);
    try {
      await patchUser(user.id, {
        name,
        role,
        facultyId: role === "FACULTY_OFFICER" ? facultyId || null : null,
        isActive,
      });
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر حفظ التغيير");
      setPending(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onClose();
      }}
      className="w-[min(92vw,26rem)] rounded-2xl border border-border-default bg-surface-card p-5 text-on-surface backdrop:bg-scrim/50"
    >
      <h2 id={titleId} className="text-headline-sm">
        تعديل حساب {user.name}
      </h2>
      <div className="mt-4 space-y-4">
        <div>
          <label htmlFor="edit-user-name" className="mb-1 block text-sm font-medium">
            الاسم
          </label>
          <Input
            id="edit-user-name"
            ref={nameRef}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label htmlFor="edit-user-role" className="mb-1 block text-sm font-medium">
            الدور
          </label>
          <select
            id="edit-user-role"
            value={role}
            onChange={(event) => setRole(event.target.value)}
            className="min-h-11 w-full rounded-lg border border-border-default bg-surface-card px-3 text-base"
          >
            {Object.entries(ROLE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        {role === "FACULTY_OFFICER" && (
          <div>
            <label htmlFor="edit-user-faculty" className="mb-1 block text-sm font-medium">
              الكلية
            </label>
            <select
              id="edit-user-faculty"
              value={facultyId}
              onChange={(event) => setFacultyId(event.target.value)}
              className="min-h-11 w-full rounded-lg border border-border-default bg-surface-card px-3 text-base"
            >
              <option value="">اختر الكلية</option>
              {faculties.map((faculty) => (
                <option key={faculty.id} value={faculty.id}>
                  {faculty.name}
                </option>
              ))}
            </select>
          </div>
        )}
        <label className="flex min-h-11 items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(event) => setIsActive(event.target.checked)}
            className="h-5 w-5 accent-primary"
          />
          حساب نشط
        </label>
        {error && (
          <p role="alert" className="text-sm text-error">
            {error}
          </p>
        )}
      </div>
      <div className="mt-5 flex gap-2">
        <button
          type="button"
          onClick={save}
          disabled={pending}
          className={buttonClassName({ className: "min-h-11" })}
        >
          حفظ
        </button>
        <button
          type="button"
          onClick={onClose}
          disabled={pending}
          className={buttonClassName({ variant: "secondary", className: "min-h-11" })}
        >
          إلغاء
        </button>
      </div>
    </dialog>
  );
}

export function UsersCardList({
  users,
  faculties,
}: {
  users: StaffUser[];
  faculties: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<StaffUser | null>(null);
  const [deactivating, setDeactivating] = useState<StaffUser | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = () => {
    setEditing(null);
    setDeactivating(null);
    router.refresh();
  };

  const setActive = async (user: StaffUser, isActive: boolean) => {
    setPending(true);
    setError(null);
    try {
      await patchUser(user.id, { isActive });
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر حفظ التغيير");
      setDeactivating(null);
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      {error && (
        <p role="alert" className="border-b border-border-subtle px-3 py-2 text-sm text-error">
          {error}
        </p>
      )}
      <ul className="divide-y divide-border-default md:hidden">
        {users.map((user) => {
          const roleLabel = ROLE_LABELS[user.role] || user.role;
          const showRole = !normalize(user.name).includes(normalize(roleLabel));
          const showFaculty =
            !!user.faculty?.name &&
            !normalize(user.name).includes(normalize(user.faculty.name));
          return (
            <li key={user.id} className="p-3">
              <div className="flex flex-wrap items-center gap-2">
                <p className="min-w-0 break-words font-medium text-on-surface">
                  {user.name}
                </p>
                <span
                  className={`status-badge shrink-0 ${user.isActive ? "status-badge--approved" : "status-badge--draft"}`}
                >
                  {user.isActive ? "نشط" : "غير نشط"}
                </span>
              </div>
              <p className="mt-1 text-sm text-text-secondary [overflow-wrap:anywhere]">
                <span dir="ltr">{user.email}</span>
              </p>
              <div className="mt-1.5 space-y-1">
                {(showRole || showFaculty) && (
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-secondary">
                    {showRole && (
                      <span className="rounded-full bg-surface-subtle px-2.5 py-1 font-medium text-on-surface-variant">
                        {roleLabel}
                      </span>
                    )}
                    {showFaculty && <span>{user.faculty?.name}</span>}
                  </p>
                )}
                <p className="text-xs tabular-nums text-text-secondary">
                  آخر دخول:{" "}
                  {user.lastLoginAt
                    ? new Date(user.lastLoginAt).toLocaleString("ar-EG", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })
                    : "لم يسجل الدخول"}
                </p>
              </div>
              <div className="mt-3 flex gap-2 border-t border-border-subtle pt-3">
                <button
                  type="button"
                  onClick={() => setEditing(user)}
                  aria-label={`تعديل حساب ${user.name}`}
                  className="inline-flex min-h-11 items-center rounded-lg border border-border-default px-4 text-sm font-medium text-text-secondary transition-colors hover:bg-surface-subtle"
                >
                  تعديل
                </button>
                {user.isActive ? (
                  <button
                    type="button"
                    onClick={() => setDeactivating(user)}
                    aria-label={`تعطيل حساب ${user.name}`}
                    className="inline-flex min-h-11 items-center rounded-lg border border-error px-4 text-sm font-medium text-error transition-colors hover:bg-error-container"
                  >
                    تعطيل
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActive(user, true)}
                    disabled={pending}
                    aria-label={`تفعيل حساب ${user.name}`}
                    className="inline-flex min-h-11 items-center rounded-lg border border-border-default px-4 text-sm font-medium text-primary transition-colors hover:bg-surface-subtle"
                  >
                    تفعيل
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {editing && (
        <EditUserDialog
          user={editing}
          faculties={faculties}
          onClose={() => setEditing(null)}
          onSaved={refresh}
        />
      )}
      {deactivating && (
        <ConfirmDialog
          title={`تعطيل حساب ${deactivating.name}؟`}
          description="لن يتمكن من تسجيل الدخول حتى يعاد تفعيل الحساب."
          confirmLabel="تعطيل الحساب"
          tone="danger"
          pending={pending}
          onConfirm={() => setActive(deactivating, false)}
          onClose={() => setDeactivating(null)}
        />
      )}
    </>
  );
}
