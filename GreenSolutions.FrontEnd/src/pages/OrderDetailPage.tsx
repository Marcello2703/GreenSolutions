import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ordersApi } from "../services/ordersService";
import { budgetsApi } from "../services/budgetsService";
import type { Order } from "../types/Order";
import { PageHeader } from "../components/layout/PageHeader";
import { Icon } from "../components/layout/Icon";
import { StatusBadge } from "../components/layout/StatusBadge";
import { currency, date } from "../utils/format";

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    void ordersApi.getById(Number(id)).then((data) => {
      if (!cancelled) { setOrder(data); setError(""); }
    }).catch(() => {
      if (!cancelled) { setOrder(null); setError("Não foi possível carregar os detalhes do pedido."); }
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, [id]);

  async function handleDeleteBudget(budgetId: number) {
    if (!window.confirm("Deseja realmente excluir esse orçamento?")) return;
    try {
      await budgetsApi.remove(budgetId);
      setOrder(await ordersApi.getById(Number(id)));
      setError("");
    } catch { setError("Não foi possível excluir o orçamento ou atualizar o pedido."); }
  }

  const requested = order?.orderItems.reduce((sum, item) => sum + item.requestedQuantity, 0) ?? 0;
  const budgeted = order?.orderItems.reduce((sum, item) => sum + item.budgetedQuantity, 0) ?? 0;
  const coverage = requested === 0 ? 0 : Math.round(budgeted / requested * 100);

  return (
    <div className="page-stack">
      <PageHeader title={`Pedido #${id ?? ""}`} breadcrumb={{ to: "/pedidos", label: "Pedidos" }}
        description={order ? <>{order.clientName} · {order.companyName}</> : "Acompanhe os itens e os orçamentos vinculados."}
        actions={order && <Link className="primary-link" to={`/orcamentos/novo?orderId=${order.id}`}><Icon name="add" /> Novo orçamento</Link>} />
      {loading && <section className="section-card"><p role="status">Carregando...</p></section>}
      {error && <p className="error" role="alert">{error}</p>}
      {!loading && order && (
        <>
          <div className="section-footer">
            <StatusBadge status={order.status} />
            <p>Criado em {date(order.createdAt)}</p>
          </div>
          <dl className="order-summary-grid">
            <div className="order-summary"><dt>Total do pedido</dt><dd>{currency(order.totalPrice)}</dd></div>
            <div className="order-summary"><dt>Total orçado</dt><dd>{currency(order.budgetedPrice)}</dd><small>Soma dos orçamentos ativos</small></div>
            <div className="order-summary"><dt>Cobertura</dt><dd>{coverage}%</dd>
              <progress max={100} value={coverage} aria-label="Cobertura do pedido" /><small>{budgeted} de {requested} unidades</small></div>
            <div className="order-summary"><dt>Entrega</dt><dd>{order.shippingType === 0 ? "Motorista" : order.shippingType === 1 ? "Correios" : "Não informado"}</dd></div>
            <div className="order-summary"><dt>Prazo</dt><dd>{date(order.dueDate)}</dd></div>
          </dl>
          {order.description && <section className="section-card"><h2>Descrição do pedido</h2><p>{order.description}</p></section>}
          <section className="section-card">
            <div className="page-header"><div><h2>Itens solicitados</h2><p>Confira o que ainda precisa ser orçado.</p></div></div>
            <div className="table-scroll">
              <table className="data-table">
                <thead><tr><th scope="col">Produto</th><th scope="col">Solicitado</th><th scope="col">Orçado</th><th scope="col">Restante</th></tr></thead>
                <tbody>
                  {order.orderItems.map((item) => (
                    <tr key={item.orderItemId}><td>{item.productName}</td><td>{item.requestedQuantity}</td><td>{item.budgetedQuantity}</td>
                      <td><span className="status-badge" data-tone={item.requestedQuantity > item.budgetedQuantity ? "warning" : "success"}>{item.requestedQuantity - item.budgetedQuantity}</span></td></tr>
                  ))}
                  {!order.orderItems.length && <tr><td className="table-empty" colSpan={4}>Este pedido não possui itens.</td></tr>}
                </tbody>
              </table>
            </div>
            <footer className="section-footer"><p>{requested} unidades solicitadas · {Math.max(0, requested - budgeted)} ainda a orçar</p></footer>
          </section>
          <section className="section-card">
            <h2>Orçamentos vinculados <span className="count-badge">{order.budgets.length}</span></h2>
            <div className="table-scroll">
              <table className="data-table">
                <thead><tr><th scope="col">Orçamento</th><th scope="col">Data</th><th scope="col">Itens</th><th scope="col">Status</th><th scope="col">Total</th><th scope="col">Ações</th></tr></thead>
                <tbody>
                  {order.budgets.map((budget) => (
                    <tr key={budget.id}>
                      <td><Link className="table-link" to={`/orcamentos/${budget.id}`}>#{budget.id}</Link></td>
                      <td className="numeric">{date(budget.createdAt)}</td>
                      <td>{budget.items.length} produtos · {budget.items.reduce((sum, item) => sum + item.quantity, 0)} un.</td>
                      <td><StatusBadge kind="budget" status={budget.status} /></td><td className="numeric">{currency(budget.totalPrice)}</td>
                      <td><div className="row-actions">
                        <Link className="table-link" to={`/orcamentos/${budget.id}`}>Ver detalhes <Icon name="arrow" /></Link>
                        <button className="button button-danger" type="button" onClick={() => void handleDeleteBudget(budget.id)} aria-label={`Excluir orçamento ${budget.id}`}><Icon name="remove" /></button>
                      </div></td>
                    </tr>
                  ))}
                  {!order.budgets.length && <tr><td className="table-empty" colSpan={6}>Nenhum orçamento vinculado a este pedido.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
      {!loading && !order && !error && <div className="empty-state">Pedido não encontrado.</div>}
      <Link className="table-link" to="/pedidos">Voltar para pedidos</Link>
    </div>
  );
}
