import { companiesApi } from "../../services/companiesService";
import { useCrudSection } from "../../hooks/useCrudSection";
import { Icon } from "../layout/Icon";
import type { CompanyFormData } from "../../types/Company";

const emptyForm: CompanyFormData = { name: "", address: "", phone: "", email: "", cnpj: "", responsible: "" };

export function CompaniesPanel() {
  const crud = useCrudSection(companiesApi, emptyForm);
  const editing = crud.editingId !== null;

  return (
    <div className="page-stack">
      <section className="section-card">
        <div className="page-header">
          <div>
            <h2>{editing ? "Editar empresa" : "Nova empresa"}</h2>
            <p>Cadastre os dados da sua empresa ou de uma parceira.</p>
          </div>
        </div>
        <form className="form-grid form-grid--columns" onSubmit={crud.submit}>
          <label>
            Nome
            <input required
              value={crud.form.name} placeholder="Nome da empresa"
              onChange={(e) => crud.setForm({ ...crud.form, name: e.target.value })} />
          </label>
          <label>
            CNPJ
            <input required
              value={crud.form.cnpj} placeholder="00.000.000/0000-00"
              onChange={(e) => crud.setForm({ ...crud.form, cnpj: e.target.value })} />
          </label>
          <label>
            E-mail
            <input type="email"
              value={crud.form.email} placeholder="contato@empresa.com.br"
              onChange={(e) => crud.setForm({ ...crud.form, email: e.target.value })} />
          </label>
          <label>
            Telefone
            <input type="tel"
              value={crud.form.phone} placeholder="(11) 3456-7890"
              onChange={(e) => crud.setForm({ ...crud.form, phone: e.target.value })} />
          </label>
          <label className="form-full">
            Endereço
            <input
              value={crud.form.address} placeholder="Rua, número e bairro"
              onChange={(e) => crud.setForm({ ...crud.form, address: e.target.value })} />
          </label>
          <label className="form-full">
            Responsável
            <input
              value={crud.form.responsible} placeholder="Nome do responsável"
              onChange={(e) => crud.setForm({ ...crud.form, responsible: e.target.value })} />
          </label>
          <div className="actions form-actions">
            {editing && <button type="button" onClick={crud.cancelEdit}>Cancelar</button>}
            <button type="submit">
              <Icon name={editing ? "edit" : "add"} />
              {editing ? "Salvar empresa" : "Adicionar empresa"}
            </button>
          </div>
        </form>
      </section>

      <section className="section-card">
        <h2>Empresas cadastradas {!crud.loading && <span className="count-badge">{crud.items.length}</span>}</h2>
        {crud.loading ? <p role="status">Carregando...</p> : (
          <>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr><th scope="col">Nome</th><th scope="col">CNPJ</th><th scope="col">E-mail</th><th scope="col">Responsável</th><th scope="col">Ações</th></tr>
                </thead>
                <tbody>
                  {crud.items.map((company) => (
                    <tr key={company.id} data-editing={crud.editingId === company.id}>
                      <td>{company.name} {crud.editingId === company.id && <span className="count-badge">Em edição</span>}</td>
                      <td>{company.cnpj}</td>
                      <td>{company.email}</td>
                      <td>{company.responsible}</td>
                      <td>
                        <div className="row-actions">
                          <button className="button" type="button" onClick={() => crud.startEdit(company)}><Icon name="edit" /> Editar</button>
                          <button className="button button-danger" type="button"
                            onClick={() => window.confirm("Excluir empresa?") && void crud.remove(company.id)}><Icon name="remove" /> Excluir</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {crud.items.length === 0 && <tr><td className="table-empty" colSpan={5}>Nenhuma empresa cadastrada.</td></tr>}
                </tbody>
              </table>
            </div>
            <footer className="section-footer"><p>{crud.items.length} empresas cadastradas</p></footer>
          </>
        )}
      </section>
    </div>
  );
}
