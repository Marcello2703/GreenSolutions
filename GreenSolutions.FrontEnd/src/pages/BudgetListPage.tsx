import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { budgetsApi } from "../services/budgetsService";
import type { BudgetSummary } from "../types/Budget";
import { PageHeader } from "../components/layout/PageHeader";
import { Icon } from "../components/layout/Icon";
import { StatusBadge } from "../components/layout/StatusBadge";
import { currency, date } from "../utils/format";

export function BudgetListPage() {
  const [loading, setLoading] = useState(true);
  const [budgets, setBudgets] = useState<BudgetSummary[]>([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  async function loadBudgets() {
    setLoading(true);
    setError("");
    try { setBudgets(await budgetsApi.list()); }
    catch { setError("Não foi possível carregar os orçamentos."); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    let cancelled = false;
    void budgetsApi.list().then((data) => {
      if (!cancelled) setBudgets(data);
    }).catch(() => {
      if (!cancelled) setError("Não foi possível carregar os orçamentos.");
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, []);

  async function handleDelete(id: number) {
    if (!window.confirm("Deseja realmente excluir esse orçamento?")) return;
    try { await budgetsApi.remove(id); await loadBudgets(); }
    catch { setError("Não foi possível excluir o orçamento."); }
  }

  const query = search.trim().toLocaleLowerCase("pt-BR");
  const rows = budgets.filter((budget) =>
    (`#${budget.id} ${budget.clientName} ${budget.companyName}`).toLocaleLowerCase("pt-BR").includes(query),
  );

  return (
    <div className="page-stack">
      <PageHeader title="Orçamentos" description="Consulte os orçamentos e acompanhe seus detalhes."
        actions={<Link className="primary-link" to="/orcamentos/novo"><Icon name="add" /> Novo orçamento</Link>} />
      <section className="section-card">
        <h2>Orçamentos cadastrados {!loading && <span className="count-badge">{budgets.length}</span>}</h2>
        {error && <p className="error" role="alert">{error}</p>}
        {loading ? <p role="status">Carregando...</p> : (
          <>
            <div className="list-toolbar">
              <input type="search" aria-label="Buscar orçamento, cliente ou empresa" placeholder="Buscar orçamento, cliente ou empresa"
                value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="table-scroll">
              <table className="data-table">
                <thead><tr>
                  <th scope="col">Orçamento</th><th scope="col">Data</th><th scope="col">Cliente</th>
                  <th scope="col">Empresa</th><th scope="col">Pedido</th><th scope="col">Responsável</th>
                  <th scope="col">Status</th><th scope="col">Total</th><th scope="col">Ações</th>
                </tr></thead>
                <tbody>
                  {rows.map((budget) => (
                    <tr key={budget.id}>
                      <td><Link className="table-link" to={`/orcamentos/${budget.id}`}>#{budget.id}</Link></td>
                      <td className="numeric">{date(budget.createdAt)}</td><td>{budget.clientName}</td><td>{budget.companyName}</td>
                      <td>{budget.orderId ? <Link className="table-link" to={`/pedidos/${budget.orderId}`}>#{budget.orderId}</Link> : "Avulso"}</td>
                      <td>{budget.userName}</td><td><StatusBadge kind="budget" status={budget.status} /></td>
                      <td className="numeric">{currency(budget.totalPrice)}</td>
                      <td><div className="row-actions">
                        <Link className="table-link" to={`/orcamentos/${budget.id}`}>Ver detalhes <Icon name="arrow" /></Link>
                        <button className="button" type="button" disabled title="PDF disponível em breve" aria-label={`Imprimir orçamento ${budget.id} (em breve)`}><Icon name="print" /></button>
                        <button className="button button-danger" type="button" onClick={() => void handleDelete(budget.id)} aria-label={`Excluir orçamento ${budget.id}`}><Icon name="remove" /></button>
                      </div></td>
                    </tr>
                  ))}
                  {!rows.length && <tr><td className="table-empty" colSpan={9}>{error ? "Lista indisponível." : budgets.length ? "Nenhum orçamento corresponde à busca." : "Nenhum orçamento cadastrado. Crie o primeiro para começar."}</td></tr>}
                </tbody>
              </table>
            </div>
            <footer className="section-footer"><p>{rows.length} de {budgets.length} orçamentos</p></footer>
          </>
        )}
      </section>
    </div>
  );
}
