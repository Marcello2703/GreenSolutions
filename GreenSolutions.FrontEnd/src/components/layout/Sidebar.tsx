import { NavLink } from "react-router-dom";
import { Icon } from "./Icon";

const links = [
  { to: "/pedidos", label: "Pedidos", icon: "document" },
  { to: "/orcamentos", label: "Orçamentos", icon: "document" },
  { to: "/cadastros", label: "Cadastros", icon: "people" },
  { to: "/produtos", label: "Produtos", icon: "box" },
] as const;

export function Sidebar() {
  return (
    <aside className="app-sidebar">
      <div className="brand">
        <h2><span>Green</span> Soluções</h2>
        <p>Menu</p>
      </div>

      <nav className="nav-list" aria-label="Menu principal">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              isActive ? "nav-link nav-link--active" : "nav-link"
            }
          >
            <Icon name={link.icon} />{link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
