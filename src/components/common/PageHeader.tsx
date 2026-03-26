import type { PropsWithChildren } from 'react';

export function PageHeader({ title, subtitle, children }: PropsWithChildren<{ title: string; subtitle?: string }>) {
  return (
    <div className="page-header-row">
      <div>
        <h1>{title}</h1>
        {subtitle ? <p className="muted">{subtitle}</p> : null}
      </div>
      <div>{children}</div>
    </div>
  );
}
