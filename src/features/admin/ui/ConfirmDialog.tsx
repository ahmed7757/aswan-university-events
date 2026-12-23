"use client";

import { useEffect, useId, useRef, useState } from "react";

/**
 * Internal confirmation dialog on the project tokens (Phase 15G, P1-4).
 * Built on the native <dialog> element: showModal() traps focus inside,
 * Escape closes, and focus returns to the control that opened it.
 * Replaces window.confirm / window.prompt across the admin surfaces.
 */
export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  cancelLabel = "إلغاء",
  tone = "primary",
  reason,
  pending = false,
  onConfirm,
  onClose,
}: {
  title: string;
  description?: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "primary" | "danger";
  /** When set, a labelled reason field is shown; required blocks confirm. */
  reason?: { label: string; required?: boolean; placeholder?: string };
  pending?: boolean;
  onConfirm: (reason: string | undefined) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const reasonRef = useRef<HTMLTextAreaElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<Element | null>(null);
  const [reasonValue, setReasonValue] = useState("");
  const [reasonError, setReasonError] = useState<string | null>(null);
  const titleId = useId();
  const descriptionId = useId();
  const reasonId = useId();
  const reasonErrorId = useId();

  useEffect(() => {
    openerRef.current = document.activeElement;
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    // Initial focus: the reason field when there is one, otherwise the
    // cancel control so a stray Enter never confirms a destructive action.
    if (reason) reasonRef.current?.focus();
    else cancelRef.current?.focus();
    return () => {
      if (dialog?.open) dialog.close();
      if (openerRef.current instanceof HTMLElement) {
        openerRef.current.focus();
      }
    };
    // Mount-only: the dialog is rendered conditionally by its parent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const requestClose = () => {
    if (pending) return;
    onClose();
  };

  const handleConfirm = () => {
    const trimmed = reasonValue.trim();
    if (reason?.required && !trimmed) {
      setReasonError("يجب إدخال سبب غير فارغ.");
      reasonRef.current?.focus();
      return;
    }
    onConfirm(reason ? trimmed || undefined : undefined);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        // Escape: native close is fine unless a decision is in flight.
        if (pending) event.preventDefault();
        else onClose();
      }}
      onClick={(event) => {
        // Click on the backdrop (the dialog element itself) closes.
        if (event.target === dialogRef.current) requestClose();
      }}
      className="w-[calc(100vw-2rem)] max-w-md rounded-2xl border border-border-default bg-surface-card p-0 text-on-surface shadow-lg backdrop:bg-scrim/50"
    >
      <div className="p-6">
        <h2 id={titleId} className="text-lg font-bold">
          {title}
        </h2>
        {description && (
          <p id={descriptionId} className="mt-2 break-words text-sm text-text-secondary">
            {description}
          </p>
        )}
        {reason && (
          <div className="mt-4">
            <label htmlFor={reasonId} className="mb-2 block text-sm font-medium">
              {reason.label}
              {reason.required && (
                <>
                  {" "}
                  <span aria-hidden="true" className="text-error">*</span>
                  <span className="sr-only">(مطلوب)</span>
                </>
              )}
            </label>
            <textarea
              ref={reasonRef}
              id={reasonId}
              value={reasonValue}
              onChange={(event) => {
                setReasonValue(event.target.value);
                if (reasonError) setReasonError(null);
              }}
              rows={3}
              placeholder={reason.placeholder}
              aria-required={reason.required || undefined}
              aria-invalid={reasonError ? true : undefined}
              aria-describedby={reasonError ? reasonErrorId : undefined}
              className="w-full rounded-lg border border-border-default bg-surface-page px-3 py-2"
            />
            {reasonError && (
              <p id={reasonErrorId} role="alert" className="mt-2 text-sm text-error">
                {reasonError}
              </p>
            )}
          </div>
        )}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            ref={cancelRef}
            type="button"
            disabled={pending}
            onClick={requestClose}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border-default px-4 py-2 text-sm font-semibold text-text-secondary hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={handleConfirm}
            className={
              tone === "danger"
                ? "inline-flex min-h-11 items-center justify-center rounded-lg border border-error px-4 py-2 text-sm font-semibold text-error hover:bg-error-container/10 disabled:cursor-not-allowed disabled:opacity-60"
                : "inline-flex min-h-11 items-center justify-center rounded-lg bg-primary-container px-4 py-2 text-sm font-semibold text-on-primary hover:bg-brand-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            }
          >
            {pending ? "جارٍ التنفيذ..." : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
