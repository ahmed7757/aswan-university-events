"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/features/admin/ui/ConfirmDialog";
import { buttonClassName } from "@/features/ui/Button";
import { Input } from "@/features/ui/Input";
import { MoreVertical } from "lucide-react";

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
  FACULTY_OFFICER: "مسؤول كلية",
};



export function relativeLastLogin(lastLoginAt: Date | string | null): string {
  if (!lastLoginAt) return "لم يسجل الدخول";
  const minutes = Math.floor((Date.now() - new Date(lastLoginAt).getTime()) / 60000);
  if (minutes < 1) return "آخر دخول الآن";
  if (minutes < 60) return `آخر دخول قبل ${minutes} دقيقة`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours === 1 ? "آخر دخول قبل ساعة" : `آخر دخول قبل ${hours} ساعة`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "آخر دخول أمس";
  if (days < 30) return `آخر دخول قبل ${days} يوم`;
  const months = Math.floor(days / 30);
  return months === 1 ? "آخر دخول قبل شهر" : `آخر دخول قبل ${months} شهر`;
}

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


export function UserIdentity({ user }: { user: StaffUser }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden="true"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[15px] font-semibold ${
          user.role === "PLATFORM_ADMIN"
            ? "bg-primary-container text-on-primary"
            : "bg-surface-subtle text-on-surface-variant"
        }`}
      >
        {user.name.trim().charAt(0)}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[15px] font-semibold leading-5 text-on-surface">{user.name}</span>
        <span className="block truncate text-[13px] leading-4 text-text-secondary">
          <bdi dir="ltr">{user.email}</bdi>
        </span>
      </span>
    </span>
  );
}

export function RoleChip({ role }: { role: string }) {
  return (
    <span className="rounded-full bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-text-secondary">
      {ROLE_LABELS[role] || role}
    </span>
  );
}

export function StatusChip({ isActive }: { isActive: boolean }) {
  if (isActive)
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-primary" />
        نشط
      </span>
    );
  return (
    <span className="rounded-full bg-error-container px-2 py-0.5 text-[11px] font-medium text-error">
      موقوف
    </span>
  );
}

export function LastSeen({ lastLoginAt }: { lastLoginAt: Date | string | null }) {
  return <span className="text-xs text-text-secondary">{relativeLastLogin(lastLoginAt)}</span>;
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
  const [password, setPassword] = useState("");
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
        ...(password ? { password } : {}),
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
        <div>
          <label htmlFor="edit-user-password" className="mb-1 block text-sm font-medium">
            كلمة مرور جديدة (اختياري)
          </label>
          <Input
            id="edit-user-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="اتركها فارغة للإبقاء على الحالية"
          />
          <p className="mt-1 text-xs text-text-secondary">8 أحرف على الأقل عند تغييرها.</p>
        </div>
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
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const closeMenu = (userId: string) => {
    setOpenMenuId(null);
    menuButtonRefs.current[userId]?.focus();
  };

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
      <ul className="divide-y divide-border-subtle md:hidden">
        {users.map((user, index) => {
          const roleLabel = ROLE_LABELS[user.role] || user.role;
          const meta = [user.faculty?.name, relativeLastLogin(user.lastLoginAt)]
            .filter(Boolean)
            .join(" · ");
          const menuOpen = openMenuId === user.id;
          return (
            <li key={user.id} className={`relative flex min-h-[76px] items-center gap-3 px-3 py-1.5 ${menuOpen ? "z-30" : ""}`}>
              <span
                aria-hidden="true"
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[15px] font-semibold ${
                  user.role === "PLATFORM_ADMIN"
                    ? "bg-primary-container text-on-primary"
                    : "bg-surface-subtle text-on-surface-variant"
                }`}
              >
                {user.name.trim().charAt(0)}
              </span>
              <button
                type="button"
                onClick={() => setEditing(user)}
                aria-label={`تعديل حساب ${user.name}`}
                className="min-w-0 flex-1 text-start"
              >
                <span className="flex flex-wrap items-center gap-2">
                  <span className="truncate text-[15px] font-semibold leading-5 text-on-surface">
                    {user.name}
                  </span>
                  <span className="rounded-full bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-text-secondary">
                    {roleLabel}
                  </span>
                  {!user.isActive && (
                    <span className="rounded-full bg-error-container px-2 py-0.5 text-[11px] font-medium text-error">
                      موقوف
                    </span>
                  )}
                </span>
                <span className="block truncate text-[13px] leading-4 text-text-secondary">
                  <bdi dir="ltr">{user.email}</bdi>
                </span>
                {meta && (
                  <span className="block truncate text-xs leading-4 text-text-secondary">
                    {meta}
                  </span>
                )}
              </button>
              <button
                type="button"
                ref={(el) => {
                  menuButtonRefs.current[user.id] = el;
                }}
                onClick={() => setOpenMenuId(menuOpen ? null : user.id)}
                aria-label={`إجراءات حساب ${user.name}`}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-subtle"
              >
                <MoreVertical aria-hidden="true" className="h-5 w-5" />
              </button>
              {menuOpen && (
                <div
                  role="menu"
                  aria-label={`إجراءات حساب ${user.name}`}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") closeMenu(user.id);
                  }}
                  className={`absolute end-3 z-30 w-40 rounded-xl border border-border-default bg-surface-card p-1 shadow-lg ${index === users.length - 1 && users.length > 1 ? "bottom-full mb-1" : "top-full mt-1"}`}
                >
                  <button
                    type="button"
                    role="menuitem"
                    autoFocus
                    onClick={() => {
                      setOpenMenuId(null);
                      setEditing(user);
                    }}
                    className="flex min-h-11 w-full items-center rounded-lg px-3 text-start text-sm font-medium text-on-surface hover:bg-surface-subtle"
                  >
                    تعديل
                  </button>
                  {user.isActive ? (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setOpenMenuId(null);
                        setDeactivating(user);
                      }}
                      className="flex min-h-11 w-full items-center rounded-lg px-3 text-start text-sm font-medium text-error hover:bg-error-container"
                    >
                      تعطيل
                    </button>
                  ) : (
                    <button
                      type="button"
                      role="menuitem"
                      disabled={pending}
                      onClick={() => {
                        setOpenMenuId(null);
                        setActive(user, true);
                      }}
                      className="flex min-h-11 w-full items-center rounded-lg px-3 text-start text-sm font-medium text-primary hover:bg-surface-subtle"
                    >
                      تفعيل
                    </button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="hidden md:block">
        <table className="w-full table-fixed text-start">
          <caption className="sr-only">دليل حسابات فريق العمل</caption>
          <thead>
            <tr className="border-b border-border-subtle text-xs font-semibold uppercase tracking-wide text-text-secondary">
              <th scope="col" className="w-[34%] px-3 py-2 text-start">المستخدم</th>
              <th scope="col" className="w-[14%] px-3 py-2 text-start">الدور</th>
              <th scope="col" className="w-[18%] px-3 py-2 text-start">الكلية</th>
              <th scope="col" className="w-[18%] px-3 py-2 text-start">آخر دخول</th>
              <th scope="col" className="w-[10%] px-3 py-2 text-start">الحالة</th>
              <th scope="col" className="w-[6%] px-3 py-2"><span className="sr-only">إجراءات</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {users.map((user, index) => {
              const menuOpen = openMenuId === `table-${user.id}`;
              return (
                <tr key={user.id} className={`relative h-16 ${menuOpen ? "z-30" : ""}`}>
                  <td className="px-3 py-2">
                    <button type="button" onClick={() => setEditing(user)} aria-label={`تعديل حساب ${user.name}`} className="block w-full min-w-0 text-start">
                      <UserIdentity user={user} />
                    </button>
                  </td>
                  <td className="px-3 py-2"><RoleChip role={user.role} /></td>
                  <td className="truncate px-3 py-2 text-sm text-text-secondary">{user.faculty?.name || "—"}</td>
                  <td className="px-3 py-2"><LastSeen lastLoginAt={user.lastLoginAt} /></td>
                  <td className="px-3 py-2"><StatusChip isActive={user.isActive} /></td>
                  <td className="relative px-3 py-2">
                    <button
                      type="button"
                      ref={(el) => { menuButtonRefs.current[`table-${user.id}`] = el; }}
                      onClick={() => setOpenMenuId(menuOpen ? null : `table-${user.id}`)}
                      aria-label={`إجراءات حساب ${user.name}`}
                      aria-haspopup="menu"
                      aria-expanded={menuOpen}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-subtle"
                    >
                      <MoreVertical aria-hidden="true" className="h-5 w-5" />
                    </button>
                    {menuOpen && (
                      <div
                        role="menu"
                        aria-label={`إجراءات حساب ${user.name}`}
                        onKeyDown={(event) => { if (event.key === "Escape") closeMenu(`table-${user.id}`); }}
                        className={`absolute end-3 z-30 w-40 rounded-xl border border-border-default bg-surface-card p-1 shadow-lg ${index === users.length - 1 && users.length > 1 ? "bottom-full mb-1" : "top-full mt-1"}`}
                      >
                        <button type="button" role="menuitem" autoFocus onClick={() => { setOpenMenuId(null); setEditing(user); }} className="flex min-h-11 w-full items-center rounded-lg px-3 text-start text-sm font-medium text-on-surface hover:bg-surface-subtle">تعديل</button>
                        {user.isActive ? (
                          <button type="button" role="menuitem" onClick={() => { setOpenMenuId(null); setDeactivating(user); }} className="flex min-h-11 w-full items-center rounded-lg px-3 text-start text-sm font-medium text-error hover:bg-error-container">تعطيل</button>
                        ) : (
                          <button type="button" role="menuitem" disabled={pending} onClick={() => { setOpenMenuId(null); setActive(user, true); }} className="flex min-h-11 w-full items-center rounded-lg px-3 text-start text-sm font-medium text-primary hover:bg-surface-subtle">تفعيل</button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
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

export function CreateUserButton({ faculties }: { faculties: { id: string; name: string }[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("FACULTY_OFFICER");
  const [facultyId, setFacultyId] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    nameRef.current?.focus();
  }, [open]);

  const close = () => {
    dialogRef.current?.close();
    setOpen(false);
    setError(null);
  };

  const save = async () => {
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          facultyId: role === "FACULTY_OFFICER" ? facultyId || null : null,
        }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error?.message || "تعذر إنشاء الحساب");
      }
      close();
      setName(""); setEmail(""); setPassword(""); setFacultyId("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر إنشاء الحساب");
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={buttonClassName({ className: "min-h-11 shrink-0" })}>
        إنشاء حساب
      </button>
      {open && (
        <dialog
          ref={dialogRef}
          aria-labelledby={titleId}
          onCancel={(event) => { event.preventDefault(); if (!pending) close(); }}
          className="w-[min(92vw,26rem)] rounded-2xl border border-border-default bg-surface-card p-5 text-on-surface backdrop:bg-scrim/50"
        >
          <h2 id={titleId} className="text-headline-sm">إنشاء حساب</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="create-user-name" className="mb-1 block text-sm font-medium">الاسم</label>
              <Input id="create-user-name" ref={nameRef} value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label htmlFor="create-user-email" className="mb-1 block text-sm font-medium">البريد الإلكتروني</label>
              <Input id="create-user-email" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <label htmlFor="create-user-password" className="mb-1 block text-sm font-medium">كلمة المرور الأولية</label>
              <Input id="create-user-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <p className="mt-1 text-xs text-text-secondary">8 أحرف على الأقل.</p>
            </div>
            <div>
              <label htmlFor="create-user-role" className="mb-1 block text-sm font-medium">الدور</label>
              <select
                id="create-user-role"
                value={role}
                onChange={(e) => { setRole(e.target.value); if (e.target.value === "PLATFORM_ADMIN") setFacultyId(""); }}
                className="min-h-11 w-full rounded-lg border border-border-default bg-surface-card px-3 text-sm"
              >
                {Object.entries(ROLE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
            {role === "FACULTY_OFFICER" && (
              <div>
                <label htmlFor="create-user-faculty" className="mb-1 block text-sm font-medium">الكلية</label>
                <select
                  id="create-user-faculty"
                  required
                  value={facultyId}
                  onChange={(e) => setFacultyId(e.target.value)}
                  className="min-h-11 w-full rounded-lg border border-border-default bg-surface-card px-3 text-sm"
                >
                  <option value="">اختر الكلية</option>
                  {faculties.map((faculty) => (
                    <option key={faculty.id} value={faculty.id}>{faculty.name}</option>
                  ))}
                </select>
              </div>
            )}
            {error && <p role="alert" className="text-sm text-error">{error}</p>}
          </div>
          <div className="mt-5 flex gap-2">
            <button type="button" onClick={save} disabled={pending} className={buttonClassName({ className: "min-h-11" })}>إنشاء</button>
            <button type="button" onClick={close} disabled={pending} className={buttonClassName({ variant: "secondary", className: "min-h-11" })}>إلغاء</button>
          </div>
        </dialog>
      )}
    </>
  );
}
