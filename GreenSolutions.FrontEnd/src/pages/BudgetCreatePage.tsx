import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { http } from "../services/http";
import { useSearchParams } from "react-router-dom";
import type { Client } from "../types/Client";
import type { Company } from "../types/Company";
import type { Product } from "../types/Product";
import type { Order } from "../types/Order";
import type { CreateBudgetPayload } from "../types/CreateBudgetPayload";
import { ordersApi } from "../services/ordersService";
import { PageHeader } from "../components/layout/PageHeader";
import { Icon } from "../components/layout/Icon";
import { currency } from "../utils/format";

type User = {
  id: number;
  name: string;
};

type BudgetReferenceData = {
  users: User[];
  clients: Client[];
  companies: Company[];
  orders: Order[];
  products: Product[];
};

type DraftItem = {
  productId: number;
  quantity: number;
};

const emptyForm: CreateBudgetPayload = {
  userId: 0,
  clientId: 0,
  companyId: 0,
  orderId: 0,
  items: [],
};

export function BudgetCreatePage() {

  const navigate = useNavigate();
  const [reference, setReference] = useState<BudgetReferenceData | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [form, setForm] = useState<CreateBudgetPayload>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [searchParams] = useSearchParams();
  const orderIdFromQuery = searchParams.get("orderId");

  useEffect(() => {
    let cancelled = false;

    async function load(){
      setLoading(true);
      try {
        const orderId = orderIdFromQuery===null ? null : Number(orderIdFromQuery);
        if(orderId != null && !Number.isSafeInteger(orderId) || (orderId !=null && orderId <= 0)){
          setError("ID do pedido inválido.");
          return;
        }

        const [referenceResponse, orderResponse] = await Promise.all([
          http.get<BudgetReferenceData>("/budgets/reference-data"),
          orderId != null ? ordersApi.getById(orderId) : Promise.resolve(null),
        ]);
        
        const data = referenceResponse.data;

        const items = orderResponse
        ? orderResponse.orderItems
            .map((item) => ({
              orderItemId: item.orderItemId,
              productId: item.productId,
              quantity: item.requestedQuantity - item.budgetedQuantity,
            }))
            .filter((item) => item.quantity > 0)
        : data.products.length > 0
          ? [{ productId: data.products[0].id, orderItemId: 0, quantity: 1 }]
          : [];

        if(cancelled) return;
        
        setReference(data);
        setOrder(orderResponse);
        setForm({
          ...emptyForm,
          userId: data.users[0]?.id ?? 0,
          clientId: orderResponse?.clientId ?? 0,
          companyId: orderResponse?.companyId ?? 0,
          orderId: orderResponse?.id ?? 0,
          items,
        });

        if(orderResponse && orderResponse.orderItems.length === 0){
          setError("O pedido selecionado não possui itens disponíveis para orçamento.");
        }
        
      }catch{
        if (!cancelled) setError("Não foi possivel carregar os dados do formulario.");
      } finally {
        if (!cancelled) setLoading(false);
    }
  }

  void load();
    return () => {
      cancelled = true;
    };
  }, [orderIdFromQuery]);

  const selectedClient = reference?.clients.find((client) => client.id === form.clientId);

  const itemsPreview = useMemo(() => {
    if (!reference) return [];
    const surcharge = selectedClient?.state === "SP" ? 1 : 1.18;

    return form.items.map((item) => {
      const product = reference.products.find((p) => p.id === item.productId);
      const unitPrice = (product?.basePrice ?? 0) * surcharge;
      const totalPrice = unitPrice * item.quantity;

      return {
        ...item,
        productName: product?.name ?? "Produto",
        unitPrice,
        totalPrice,
      };
    });
  }, [form.items, reference, selectedClient]);

  const total = useMemo(
    () => itemsPreview.reduce((sum, item) => sum + item.totalPrice, 0),
    [itemsPreview]
  );

  function updateItem(index: number, patch: Partial<DraftItem>) {
    setForm((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item
      ),
    }));
  }

  function addItem() {
    setForm((current) => ({
      ...current,
      items: [...current.items, { productId: reference?.products[0]?.id || 0, orderItemId: 0, quantity: 1 }],
    }));
  }

  function removeItem(index: number) {
    setForm((current) => ({
      ...current,
      items: current.items.filter((_, itemIndex) => itemIndex !== index),
    }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const hasInvalidItem = form.items.some((item) => {
      if (!Number.isSafeInteger(item.quantity) || item.quantity <= 0) {
        return true;
      }

      if (!order) return false;

      const originalItem = order.orderItems.find(
        (original) => original.orderItemId === item.orderItemId
      );

      if (!originalItem) return true;

      const remaining =
        originalItem.requestedQuantity - originalItem.budgetedQuantity;

      return item.quantity > remaining;
    });

    if (form.items.length === 0 || hasInvalidItem) {
      setError("Informe quantidades válidas, dentro do saldo disponível.");
      return;
    }

    if (!form.userId || !form.clientId || !form.companyId || form.items.length === 0) {
      setError("Preencha usuario, cliente, empresa e pelo menos um item.");
      return;
    }

    setSaving(true);
    try {
      const { data } = await http.post<{ id: number }>("/budgets", form);
      navigate(`/orcamentos/${data.id}`);
    } catch {
      setError("Não foi possível criar o orçamento.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <section className="section-card"><p>Carregando...</p></section>;

  return (
    <form className="page-stack" onSubmit={submit}>
      <PageHeader title="Novo orçamento" breadcrumb={{ to: "/orcamentos", label: "Orçamentos" }}
        description={order ? `Monte o orçamento para o pedido #${order.id}.` : "Selecione os dados principais e monte os itens do orçamento."} />
      <section className="section-card">
        <h2>Dados principais</h2>
        <div className="form-grid form-grid--columns">
          <label>Responsável
          <select value={form.userId} onChange={(e) => setForm({ ...form, userId: Number(e.target.value) })}>
            <option value={0}>Selecione o usuario</option>
            {reference?.users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}
          </select>
          </label>
          <label>Pedido vinculado
          <select value={form.orderId} onChange={(e) => setForm({ ...form, orderId: Number(e.target.value) })}>
            <option value={0}>Selecione o pedido</option>
            {reference?.orders.map((order) => <option key={order.id} value={order.id}>#{order.id} - {order.clientName}</option>)}
          </select>
          </label>
          <label>Cliente
          <select value={form.clientId} onChange={(e) => setForm({ ...form, clientId: Number(e.target.value) })}>
            <option value={0}>Selecione o cliente</option>
            {reference?.clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}
          </select>
          </label>
          <label>Empresa
          <select value={form.companyId} onChange={(e) => setForm({ ...form, companyId: Number(e.target.value) })}>
            <option value={0}>Selecione a empresa</option>
            {reference?.companies.map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}
          </select>
          </label>
        </div>
      </section>

      <section className="section-card">
        <div className="page-header">
          <div>
            <h2>Itens do orçamento</h2>
            <p>Adicione produtos e quantidades.</p>
          </div>
        </div>

        <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Produto</th>
              <th>Quantidade</th>
              <th>Preço unitário</th>
              <th>Total</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {form.items.map((item, index) => (
              <tr key={index}>
                <td>
                  <select aria-label={`Produto do item ${index + 1}`} value={item.productId} onChange={(e) => updateItem(index, { productId: Number(e.target.value) })}>
                    {reference?.products.map((product) => (
                      <option key={product.id} value={product.id}>{product.name}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <input
                    aria-label={`Quantidade do item ${index + 1}`}
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateItem(index, { quantity: Number(e.target.value) })}
                  />
                </td>
                <td className="numeric">{currency(itemsPreview[index]?.unitPrice ?? 0)}</td>
                <td className="numeric">{currency(itemsPreview[index]?.totalPrice ?? 0)}</td>
                <td><button className="button button-text button-danger" type="button" onClick={() => removeItem(index)}><Icon name="remove" /> Remover</button></td>
              </tr>
            ))}
            {!form.items.length && <tr><td className="table-empty" colSpan={5}>Nenhum item disponível. Adicione um produto para começar.</td></tr>}
          </tbody>
        </table>
        </div>
        <footer className="section-footer">
          <div className="actions"><button type="button" onClick={addItem}><Icon name="add" /> Adicionar item</button></div>
          <p>{form.items.length} produtos · {form.items.reduce((sum, item) => sum + item.quantity, 0)} unidades</p>
        </footer>
      </section>

      <section className="section-card">
        <h2>Resumo</h2>
        <div className="summary-content">
          <dl className="order-summary-grid summary-strip">
            <div className="order-summary"><dt>Cliente</dt><dd>{selectedClient?.name ?? "Selecione um cliente"}</dd></div>
            <div className="order-summary"><dt>Pedido</dt><dd>{form.orderId ? `#${form.orderId}` : "Avulso"}</dd></div>
            <div className="order-summary"><dt>Itens</dt><dd>{form.items.length} produtos</dd></div>
            <div className="order-summary"><dt>Total estimado</dt><dd>{selectedClient ? currency(total) : "Selecione um cliente"}</dd></div>
          </dl>
        <div className="actions">
          <button type="button" disabled={saving} onClick={() => navigate(order ? `/pedidos/${order.id}` : "/orcamentos")}>Cancelar</button>
          <button type="submit" disabled={saving}>
            {saving ? "Salvando..." : "Criar orçamento"}
          </button>
        </div>
        </div>
        <p className="field-hint">O valor é calculado conforme o cliente selecionado e confirmado ao salvar.</p>
        {error && <p className="error" role="alert">{error}</p>}
      </section>
    </form>
  );
}
