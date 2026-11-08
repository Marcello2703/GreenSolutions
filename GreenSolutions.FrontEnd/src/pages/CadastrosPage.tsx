import { NavLink, Navigate, useParams } from "react-router-dom";
import { ClientsPanel } from "../components/registers/ClientsPanel";
import { CompaniesPanel } from "../components/registers/CompaniesPanel";
import { PageHeader } from "../components/layout/PageHeader";

type CadastroSection = "clientes" | "empresas";

const tabs = [
  { to: "/cadastros/clientes", label: "Clientes" },
  { to: "/cadastros/empresas", label: "Empresas" },
] as const;

export function CadastrosPage() {
  const { section } = useParams<{ section: CadastroSection }>();

  if (!section || !["clientes", "empresas"].includes(section)) {
    return <Navigate to="/cadastros/clientes" replace />;
  }

  return (
    <div className="page-stack">
      <PageHeader title="Cadastros" description="Gerencie clientes e empresas." />

      <nav className="tab-list" aria-label="Seções de cadastro">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) =>
              isActive ? "tab-link tab-link--active" : "tab-link"
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>

      <div className="tab-panel">
        {section === "clientes" && <ClientsPanel />}
        {section === "empresas" && <CompaniesPanel />}
      </div>
    </div>
  );
}
