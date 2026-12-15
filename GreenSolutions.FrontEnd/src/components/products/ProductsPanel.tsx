import { productsApi } from "../../services/productsService";
import { useCrudSection } from "../../hooks/useCrudSection";
import { Icon } from "../layout/Icon";
import type { ProductFormData } from "../../types/Product";
import { currency } from "../../utils/format";

const emptyForm: ProductFormData = { name: "", basePrice: 0 };

export function ProductsPanel() {
  const crud = useCrudSection(productsApi, emptyForm);
  const editing = crud.editingId !== null;

  return (
    <div className="page-stack">
      <section className="section-card">
        <div className="page-header">
          <div>
            <h2>{editing ? "Editar produto" : "Novo produto"}</h2>
            <p>Informe o produto e o preço-base utilizado nos orçamentos.</p>
          </div>
        </div>
        <form className="form-grid form-grid--columns" onSubmit={crud.submit}>
          <label>
            Nome do produto
            <input required
              value={crud.form.name} placeholder="Digite o nome do produto"
              onChange={(e) => crud.setForm({ ...crud.form, name: e.target.value })} />
          </label>
          <label>
            Preço-base (R$)
            <input type="number" required min="0" step="0.01"
              value={crud.form.basePrice}
              onChange={(e) => crud.setForm({ ...crud.form, basePrice: Number(e.target.value) })} />
          </label>
          <div className="actions form-actions">
            {editing && <button type="button" onClick={crud.cancelEdit}>Cancelar</button>}
            <button type="submit">
              <Icon name={editing ? "edit" : "add"} />
              {editing ? "Salvar produto" : "Adicionar produto"}
            </button>
          </div>
        </form>
      </section>

      <section className="section-card">
        <h2>Produtos cadastrados {!crud.loading && <span className="count-badge">{crud.items.length}</span>}</h2>
        {crud.loading ? <p role="status">Carregando...</p> : (
          <>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr><th scope="col">Nome</th><th scope="col">Preço-base</th><th scope="col">Ações</th></tr>
                </thead>
                <tbody>
                  {crud.items.map((product) => (
                    <tr key={product.id} data-editing={crud.editingId === product.id}>
                      <td>{product.name} {crud.editingId === product.id && <span className="count-badge">Em edição</span>}</td>
                      <td className="numeric">{currency(product.basePrice)}</td>
                      <td>
                        <div className="row-actions">
                          <button className="button" type="button" onClick={() => crud.startEdit(product)}><Icon name="edit" /> Editar</button>
                          <button className="button button-danger" type="button"
                            onClick={() => window.confirm("Excluir produto?") && void crud.remove(product.id)}><Icon name="remove" /> Excluir</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {crud.items.length === 0 && <tr><td className="table-empty" colSpan={3}>Nenhum produto cadastrado.</td></tr>}
                </tbody>
              </table>
            </div>
            <footer className="section-footer"><p>{crud.items.length} produtos cadastrados</p></footer>
          </>
        )}
      </section>
    </div>
  );
}
