import type { ReactNode } from "react";
import { Link } from "react-router-dom";

type Props = {
  title: string;
  description?: ReactNode;
  breadcrumb?: { to: string; label: string };
  actions?: ReactNode;
};

export function PageHeader({ title, description, breadcrumb, actions }: Props) {
  return (
    <header className="page-heading">
      {breadcrumb && (
        <nav className="breadcrumb" aria-label="Caminho da página">
          <Link to={breadcrumb.to}>{breadcrumb.label}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{title}</span>
        </nav>
      )}
      <div className="page-header">
        <div><h1>{title}</h1>{description && <p>{description}</p>}</div>
        {actions && <div className="actions">{actions}</div>}
      </div>
    </header>
  );
}
