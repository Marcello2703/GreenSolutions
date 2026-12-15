import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { budgetsApi } from "../services/budgetsService";
import type { BudgetDetail } from "../types/Budget";
import { PageHeader } from "../components/layout/PageHeader";
import { Icon } from "../components/layout/Icon";
import { StatusBadge } from "../components/layout/StatusBadge";
import { currency, date } from "../utils/format";

export function BudgetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [budget, setBudget] = useState<BudgetDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    void budgetsApi.getById(Number(id)).then((data) => {
      if (!cancelled) { setBudget(data); setError(""); }
    }).catch(() => {
      if (!cancelled) { setBudget(null); setError("Não foi possível carregar os detalhes do orçamento."); }
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, [id]);

  return (
    <div className="page-stack">
      <PageHeader title={`Orçamento #${id ?? ""}`} breadcrumb={{ to: "/orcamentos", label: "Orçamentos" }}
        description={budget ? <>{budget.clientName} · {budget.companyName}</> : "Consulte os dados e os itens do orçamento."}
        actions={<button className="button button-outline" type="button" disabled title="PDF disponível em breve"><Icon name="print" /> Imprimir PDF</button>} />
      {loading && <section className="section-card"><p role="status">Carregando...</p></section>}
      {error && <p className="error" role="alert">{error}</p>}
      {!loading && budget && (
        <>
          <section className="section-card">
            <div className="page-header">
              <div>
                <p>Total do orçamento</p>
                <strong className="summary-total">{currency(budget.totalPrice)}</strong>
                <p className="field-hint">{budget.items.length} produtos · {budget.items.reduce((sum, item) => sum + item.quantity, 0)} unidades</p>
              </div>
              <StatusBadge kind="budget" status={budget.status} />
            </div>
          </section>
          <section className="section-card">
            <div className="page-header"><div><h2>Itens do orçamento</h2><p>Produtos, quantidades e preços do orçamento.</p></div></div>
            <div className="table-scroll">
              <table className="data-table">
                <thead><tr><th scope="col">Produto</th><th scope="col">Quantidade</th><th scope="col">Preço unitário</th><th scope="col">Total</th></tr></thead>
                <tbody>
                  {budget.items.map((item, index) => (
                    <tr key={index}><td>{item.productName}</td><td>{item.quantity}</td>
                      <td className="numeric">{currency(item.unitPrice)}</td><td className="numeric">{currency(item.totalPrice)}</td></tr>
                  ))}
                  {!budget.items.length && <tr><td className="table-empty" colSpan={4}>Este orçamento não possui itens cadastrados.</td></tr>}
                </tbody>
                <tfoot><tr><td colSpan={3}>Total</td><td className="numeric">{currency(budget.totalPrice)}</td></tr></tfoot>
              </table>
            </div>
          </section>
          <section className="section-card">
            <h2>Dados do orçamento</h2>
            <dl className="order-summary-grid summary-strip">
              <div className="order-summary"><dt>Cliente</dt><dd>{budget.clientName}</dd></div>
              <div className="order-summary"><dt>Empresa</dt><dd>{budget.companyName}</dd></div>
              <div className="order-summary"><dt>Responsável</dt><dd>{budget.userName}</dd></div>
              <div className="order-summary"><dt>Criado em</dt><dd>{date(budget.createdAt)}</dd></div>
            </dl>
            {budget.orderId > 0 && <p className="field-hint"><Link className="table-link" to={`/pedidos/${budget.orderId}`}>Ver pedido #{budget.orderId} <Icon name="arrow" /></Link></p>}
          </section>
        </>
      )}
      {!loading && !budget && !error && <div className="empty-state">Orçamento não encontrado.</div>}
      <Link className="table-link" to="/orcamentos">Voltar para orçamentos</Link>
    </div>
  );
}
