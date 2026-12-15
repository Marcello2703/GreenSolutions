import { clientsApi } from "../../services/clientsService";
import { useCrudSection } from "../../hooks/useCrudSection";
import { Icon } from "../layout/Icon";
import type { ClientFormData } from "../../types/Client";

const emptyForm: ClientFormData = { name: "", cnpj: "", address: "", phone: "", state: "SP", email: "", responsible: "" };

export function ClientsPanel() {
  const crud = useCrudSection(clientsApi, emptyForm);
  const editing = crud.editingId !== null;

  return (
    <div className="page-stack">
      <section className="section-card">
        <div className="page-header">
          <div>
            <h2>{editing ? "Editar cliente" : "Novo cliente"}</h2>
            <p>Preencha os dados do cliente.</p>
          </div>
        </div>
        <form className="form-grid form-grid--columns" onSubmit={crud.submit}>
          <label>
            Nome
            <input required
              value={crud.form.name} placeholder="Empresa"
              onChange={(e) => crud.setForm({ ...crud.form, name: e.target.value })} />
          </label>
          <label>
            Responsável
            <input required
              value={crud.form.responsible} placeholder="Nome do responsável"
              onChange={(e) => crud.setForm({ ...crud.form, responsible: e.target.value })} />
          </label>
          <label>
            E-mail
            <input type="email"
              value={crud.form.email} placeholder="email@exemplo.com"
              onChange={(e) => crud.setForm({ ...crud.form, email: e.target.value })} />
          </label>
          <label>
            Telefone
            <input type="tel"
              value={crud.form.phone} placeholder="(11) 99999-9999"
              onChange={(e) => crud.setForm({ ...crud.form, phone: e.target.value })} />
          </label>
          <label>
            CNPJ
            <input required
              value={crud.form.cnpj} placeholder="00.000.000/0000-00"
              onChange={(e) => crud.setForm({ ...crud.form, cnpj: e.target.value })} />
          </label>
          <label className="form-full">
            Endereço
            <input
              value={crud.form.address} placeholder="Rua, número e bairro"
              onChange={(e) => crud.setForm({ ...crud.form, address: e.target.value })} />
          </label>
          <label>
            UF
            <input maxLength={2}
              value={crud.form.state} placeholder="SP"
              onChange={(e) => crud.setForm({ ...crud.form, state: e.target.value.toUpperCase() })} />
          </label>
          <div className="actions form-actions">
            {editing && <button type="button" onClick={crud.cancelEdit}>Cancelar</button>}
            <button type="submit">
              <Icon name={editing ? "edit" : "add"} />
              {editing ? "Salvar cliente" : "Adicionar cliente"}
            </button>
          </div>
        </form>
      </section>

      <section className="section-card">
        <h2>Clientes cadastrados {!crud.loading && <span className="count-badge">{crud.items.length}</span>}</h2>
        {crud.loading ? <p role="status">Carregando...</p> : (
          <>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr><th scope="col">Nome</th><th scope="col">Responsável</th><th scope="col">CNPJ</th><th scope="col">UF</th><th scope="col">Telefone</th><th scope="col">E-mail</th><th scope="col">Ações</th></tr>
                </thead>
                <tbody>
                  {crud.items.map((client) => (
                    <tr key={client.id} data-editing={crud.editingId === client.id}>
                      <td>{client.name} {crud.editingId === client.id && <span className="count-badge">Em edição</span>}</td>
                      <td>{client.responsible}</td>
                      <td>{client.cnpj}</td>
                      <td>{client.state}</td>
                      <td>{client.phone}</td>
                      <td>{client.email}</td>
                      <td>
                        <div className="row-actions">
                          <button className="button" type="button" onClick={() => crud.startEdit(client)}><Icon name="edit" /> Editar</button>
                          <button className="button button-danger" type="button"
                            onClick={() => window.confirm("Excluir cliente?") && void crud.remove(client.id)}><Icon name="remove" /> Excluir</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {crud.items.length === 0 && <tr><td className="table-empty" colSpan={5}>Nenhum cliente cadastrado.</td></tr>}
                </tbody>
              </table>
            </div>
            <footer className="section-footer"><p>{crud.items.length} clientes cadastrados</p></footer>
          </>
        )}
      </section>
    </div>
  );
}
