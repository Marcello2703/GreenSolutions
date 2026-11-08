import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { ordersApi } from "../services/ordersService";
import type { OrderSummary } from "../types/Order";
import type { OrderItemResponse } from "../types/OrderItem";
import { OrderStatus, type OrderStatusCode } from "../types/OrderStatus";
import { PageHeader } from "../components/layout/PageHeader";
import { Icon } from "../components/layout/Icon";
import { StatusBadge } from "../components/layout/StatusBadge";
import { currency, date } from "../utils/format";

function getCoverage(items: OrderItemResponse[]) {
  const requested = items.reduce((sum, item) => sum + item.requestedQuantity, 0);
  const budgeted = items.reduce((sum, item) => sum + item.budgetedQuantity, 0);
  return { requested, budgeted, coverage: requested === 0 ? 0 : Math.round(budgeted / requested * 100) };
}

export function OrderListPage() {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  async function loadOrders() {
    setLoading(true);
    setError("");
    try { setOrders(await ordersApi.list()); }
    catch { setError("Não foi possível carregar os pedidos."); }
    finally { setLoading(false); }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Deseja realmente excluir esse pedido?")) return;
    try { await ordersApi.remove(id); await loadOrders(); }
    catch { setError("Não foi possível excluir o pedido."); }
  }

  useEffect(() => {
    let cancelled = false;
    void ordersApi.list().then((data) => {
      if (!cancelled) setOrders(data);
    }).catch(() => {
      if (!cancelled) setError("Não foi possível carregar os pedidos.");
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, []);

  const query = search.trim().toLocaleLowerCase("pt-BR");
  const rows = orders.filter((order) =>
    (!status || order.status === Number(status)) &&
    (`#${order.id} ${order.clientName}`).toLocaleLowerCase("pt-BR").includes(query),
  );

  return (
    <div className="page-stack">
      <PageHeader title="Pedidos" description="Acompanhe as solicitações dos seus clientes."
        actions={<Link className="primary-link" to="/pedidos/novo"><Icon name="add" /> Novo pedido</Link>} />
      {!loading && !error && (
        <div className="order-status-summary">
          {([0, 1, 2] as const).map((code) => (
            <article className="status-card" key={code}>
              <p>{OrderStatus[code]}</p>
              <strong>{orders.filter((order) => order.status === code).length}</strong>
            </article>
          ))}
        </div>
      )}
      <section className="section-card" aria-label="Lista de pedidos">
        {error && <p className="error" role="alert">{error}</p>}
        {loading ? <p role="status">Carregando...</p> : (
          <>
            <div className="list-toolbar">
              <input type="search" aria-label="Buscar pedido ou cliente" placeholder="Buscar por pedido ou cliente"
                value={search} onChange={(e) => setSearch(e.target.value)} />
              <select aria-label="Filtrar status" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="">Todos os status</option>
                {Object.entries(OrderStatus).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
              </select>
            </div>
            <div className="table-scroll">
              <table className="data-table">
                <thead><tr>
                  <th scope="col">Pedido</th><th scope="col">Cliente</th><th scope="col">Empresa</th>
                  <th scope="col">Prazo</th><th scope="col">Cobertura</th><th scope="col">Total do pedido</th>
                  <th scope="col">Status</th><th scope="col">Ações</th>
                </tr></thead>
                <tbody>
                  {rows.map((order) => {
                    const coverage = getCoverage(order.orderItems);
                    return (
                      <tr key={order.id}>
                        <td><Link className="table-link" to={`/pedidos/${order.id}`}>#{order.id}</Link><small className="field-hint">{date(order.createdAt)}</small></td>
                        <td>{order.clientName}</td><td>{order.companyName}</td>
                        <td className="numeric">{date(order.dueDate)}</td>
                        <td><div className="coverage">
                          <progress max={100} value={coverage.coverage} aria-label={`Cobertura do pedido ${order.id}`} />
                          <strong>{coverage.coverage}%</strong>
                          <small>{coverage.budgeted} de {coverage.requested} un.</small>
                        </div></td>
                        <td className="numeric">{currency(order.totalPrice)}</td>
                        <td><StatusBadge status={order.status as OrderStatusCode} /></td>
                        <td><div className="row-actions">
                          <Link className="table-link" to={`/pedidos/${order.id}`}>Ver detalhes <Icon name="arrow" /></Link>
                          <button className="button button-danger" type="button" onClick={() => void handleDelete(order.id)}><Icon name="remove" /> Excluir</button>
                        </div></td>
                      </tr>
                    );
                  })}
                  {!rows.length && <tr><td colSpan={8} className="table-empty">{error ? "Lista indisponível." : orders.length ? "Nenhum pedido corresponde à busca." : "Nenhum pedido cadastrado. Crie o primeiro pedido para começar."}</td></tr>}
                </tbody>
              </table>
            </div>
            <footer className="section-footer"><p>{rows.length} de {orders.length} pedidos</p></footer>
          </>
        )}
      </section>
    </div>
  );
}
