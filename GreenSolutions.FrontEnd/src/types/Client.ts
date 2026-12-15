export type Client = {
    id: number;
    name: string;
    responsible: string;
    cnpj: string;
    address: string;
    phone: string;
    state: string;
    email: string;
  };

  export type ClientFormData = Omit<Client, "id">;
