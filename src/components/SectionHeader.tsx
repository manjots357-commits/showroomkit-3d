import type { ReactNode } from 'react';

interface Props {
  id: string;
  eyebrow: string;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
}

export default function SectionHeader({ id, eyebrow, title, children, actions }: Props) {
  return (
    <div className="section-header reveal">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id} className="section-title">
          {title}
        </h2>
        {children && <p className="section-lede">{children}</p>}
      </div>
      {actions && <div className="section-header__actions">{actions}</div>}
    </div>
  );
}
