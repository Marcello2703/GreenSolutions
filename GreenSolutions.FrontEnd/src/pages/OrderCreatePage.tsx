import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { http } from "../services/http";
import type { Client } from "../types/Client";
import type { Company } from "../types/Company";
import type { Product } from "../types/Product";
import type { Order, OrderPayload } from "../types/Order";
import { ordersApi } from "../services/ordersService";

type User = {
  id: number;
  name: string;
};

type ReferenceData = {
  users: User[];
  clients: Client[];
  companies: Company[];
  orders: Order[];
  products: Product[];
};

const emptyFormData: OrderPayload = {
  userId: 0,
  clientId: 0,
  companyId: 0,
  dueDate: "",
  shippingType: 0,
  description: "",
  orderItems: [],
};

export function OrderCreatePage() {
  const navigate = useNavigate();
  const [referenceData, setReferenceData] = useState<ReferenceData | null>(
    null,
  );
  const [orderInfoFormData, setOrderInfoFormData] = useState<OrderPayload>(emptyFormData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  
  const selectedClient = referenceData?.clients.find(
    (client) => client.id === orderInfoFormData.clientId,
  );

  const validItems = orderInfoFormData.orderItems.filter(
    (item) => item.productId > 0 && item.requestedQuantity > 0,
  );

  const productCount = new Set(validItems.map((item) => item.productId)).size;
  const unitCount = validItems.reduce((acc, item) => acc + item.requestedQuantity, 0);

  const estimatedSubtotal = selectedClient ? validItems.reduce((acc, item) => {
    const product = referenceData?.products.find(
        (product) => product.id === item.productId,
    );
    const multiplier = selectedClient?.state === "SP" ? 1 : 1.18;

    return acc + (product?.basePrice ?? 0) * item.requestedQuantity * multiplier;
  }, 0) : null;

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const [referenceDataResponse] = await Promise.all([
          http.get<ReferenceData>("/budgets/reference-data"),
        ]);
        setReferenceData(referenceDataResponse.data);
        setOrderInfoFormData({
          ...emptyFormData,
        });
      } catch (err) {
        if (!cancelled) {
          setError(
            "Não foi possível carregar os dados de referência. Por favor, tente novamente.",
          );
          setLoading(false);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  function updateItem(
    index: number,
    updatedItem: Partial<OrderPayload["orderItems"][number]>,
  ) {
    setOrderInfoFormData((current) => {
      const item = { ...current.orderItems[index], ...updatedItem };
      const existingIndex = item.productId > 0
        ? current.orderItems.findIndex(
            (existing, itemIndex) =>
              itemIndex !== index && existing.productId === item.productId,
          )
        : -1;

      if (existingIndex !== -1) {
        return {
          ...current,
          orderItems: current.orderItems
            .map((existing, itemIndex) => itemIndex === existingIndex
              ? {
                  ...existing,
                  requestedQuantity: existing.requestedQuantity + item.requestedQuantity,
                }
              : existing)
            .filter((_, itemIndex) => itemIndex !== index),
        };
      }

      return {
        ...current,
        orderItems: current.orderItems.map((existing, itemIndex) =>
          itemIndex === index ? item : existing,
        ),
      };
    });
  }
  function addItem() {
    setOrderInfoFormData((current) => ({
      ...current,
      orderItems: [
        ...current.orderItems,
        { productId: 0, requestedQuantity: 1 },
      ],
    }));
  }

  function removeItem(index: number) {
    setOrderInfoFormData((current) => ({
      ...current,
      orderItems: current.orderItems.filter((_, itemIndex) => itemIndex !== index),
    }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!orderInfoFormData.clientId || !orderInfoFormData.companyId) {
      setError("Por favor, selecione o cliente e a empresa.");
      return;
    }
    if (orderInfoFormData.orderItems.length === 0) {
      setError("Por favor, adicione pelo menos um item ao pedido.");
      return;
    }
    if (orderInfoFormData.orderItems.some((item) =>
      item.productId <= 0 ||
      !Number.isInteger(item.requestedQuantity) ||
      item.requestedQuantity <= 0,
    )) {
      setError("Selecione um produto e informe uma quantidade inteira positiva em cada linha.");
      return;
    }
    setSaving(true);

    try {
      const response = await ordersApi.create(orderInfoFormData);
      navigate(`/pedidos/${response.id}`);
    } catch (err) {
      setError("Não foi possível criar o pedido. Por favor, tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  if (loading)
    return (
      <section className="section-card">
        <p>Carregando...</p>
      </section>
    );

  return (
    <form className="page-stack" onSubmit={submit}>
      <section className="section-card">
        <div className="page-header">
          <div>
            <h1>Novo pedido</h1>
            <h2>Olá Usuário,</h2>
            <p>
              Registre a solicitação do cliente e os produtos que precisam ser
              orçados.
            </p>
          </div>
        </div>

        <div className="form-grid">
          <h2>Dados do pedido</h2>

          <div className="form-grid form-grid--order">
            <label>
              {" "}
              Cliente *
              <select required value={orderInfoFormData.clientId || ""} onChange={(e) => setOrderInfoFormData({
                    ...orderInfoFormData,
                    clientId: Number(e.target.value),
                  })}>
                <option value="">Selecione o cliente</option>
                {referenceData?.clients.map((client) => ( <option key={client.id} value={client.id}> {client.name}</option>))}
              </select>
            </label>

            <label>
              Empresa *
              <select
                required
                value={orderInfoFormData.companyId || ""}
                onChange={(e) =>
                  setOrderInfoFormData({
                    ...orderInfoFormData,
                    companyId: Number(e.target.value),
                  })
                }
              >
                <option value="">Selecione a empresa</option>
                {referenceData?.companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Responsável
              <select
                value={orderInfoFormData.userId}
                onChange={(e) =>
                  setOrderInfoFormData({
                    ...orderInfoFormData,
                    userId: Number(e.target.value),
                  })
                }
              >
                <option value={0}>Selecione o responsável</option>
                {referenceData?.users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Prazo (opcional)
              <input
                type="date"
                value={orderInfoFormData.dueDate}
                onChange={(e) =>
                  setOrderInfoFormData({
                    ...orderInfoFormData,
                    dueDate: e.target.value,
                  })
                }
              />
            </label>

            <label className="order-description">
              Entrega
              <select
                value={orderInfoFormData.shippingType || 0}
                onChange={(e) =>
                  setOrderInfoFormData({
                    ...orderInfoFormData,
                    shippingType: Number(e.target.value),
                  })
                }
              >
                <option value={0}>Motorista</option>
                <option value={1}>Correios</option>
              </select>
            </label>

            <label className="order-description">
              Descrição
              <textarea
                rows={3}
                value={orderInfoFormData.description}
                onChange={(e) =>
                  setOrderInfoFormData({
                    ...orderInfoFormData,
                    description: e.target.value,
                  })
                }
              />
            </label>
          </div>
        </div>
      </section>

      <section className="section-card">
        <div className="page-header">
          <div>
            <h2>Itens solicitados</h2>
            <p>Adicione produtos e quantidades.</p>
            <p>Selecionar um produto repetido soma a quantidade na linha existente.</p>
          </div>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Produto</th>
              <th>Quantidade</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {orderInfoFormData.orderItems.map((item, index) => (
              <tr key={index}>
                <td>
                  <select
                    required
                    value={item.productId || ''}
                    onChange={(e) =>
                      updateItem(index, { productId: Number(e.target.value) })
                    }
                  >
                    <option value="">Selecione um produto</option>
                    {referenceData?.products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <input
                    required
                    type="number"
                    min="1"
                    step="1"
                    value={item.requestedQuantity}
                    onChange={(e) =>
                      updateItem(index, {
                        requestedQuantity: Number(e.target.value),
                      })
                    }
                  />
                </td>
                <td>
                  <button type="button" onClick={() => removeItem(index)}>
                    Remover
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="actions">
          <button type="button" onClick={addItem}>
            Adicionar item
          </button>
        </div>
      </section>

      <section className="section-card">
        <h2>Resumo do pedido</h2>
        <dl className="order-summary-grid">
            <div className="order-summary">
                <dt>Cliente</dt>
                <dd>{selectedClient?.name ?? "Selecione um cliente"}</dd>
            </div>

            <div className="order-summary">
                <dt>Itens solicitados</dt>
                <dd>{productCount} produtos · {unitCount} unidades</dd>
            </div>

            <div className="order-summary">
                <dt>Status inicial</dt>
                <dd>Em aberto</dd>
            </div>

            <div className="order-summary">
                <dt>Subtotal estimado</dt>
                <dd>
                    {estimatedSubtotal === null
                    ? "Selecione um cliente"
                    : estimatedSubtotal.toLocaleString("pt-BR", {
                        style: "currency", currency: "BRL",
                        })}
                </dd>
            </div>
        </dl>

        <p>Estimativa dos produtos, sem frete. Valores sujeitos ao orçamento.</p>
        {error && <p role="alert">{error}</p>}

        <div className="actions">
            <button type="button" disabled={saving} onClick={() => navigate("/pedidos")}> Cancelar </button>
            <button type="submit" disabled={saving}> {saving ? "Salvando..." : "Criar pedido"} </button>
        </div>
      </section>
    </form>
  );
}
