import type { ReactNode } from "react";

/**
 * Phone card row shared by the four admin list surfaces (events, dashboard,
 * review queue, users) below `md`, where their tables do not fit. Tables
 * render from `md` up; this row is the only shape shown on a phone, so no
 * admin page scrolls sideways at 390px.
 */
export function AdminCardRow({
  thumbnail,
  title,
  meta,
  badge,
  extra,
  actions,
}: {
  thumbnail?: ReactNode;
  title: ReactNode;
  meta?: ReactNode;
  badge?: ReactNode;
  extra?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <li className="flex gap-3 p-3 transition-colors hover:bg-surface-page/70">
      {thumbnail}
      <div className="min-w-0 flex-1">
        <p className="break-words font-medium">{title}</p>
        {meta && (
          <p className="mt-1 break-words text-sm text-text-secondary [overflow-wrap:anywhere]">
            {meta}
          </p>
        )}
        {(badge || extra || actions) && (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {badge}
            {extra}
            {actions && <span className="ms-auto">{actions}</span>}
          </div>
        )}
      </div>
    </li>
  );
}
