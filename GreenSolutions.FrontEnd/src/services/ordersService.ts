import { http } from "./http";
import type { Order, OrderPayload, OrderSummary } from "../types/Order.ts";

export const ordersApi = {
    list: async () => {
        const { data } = await http.get<OrderSummary[]>("/order");
        return data;
    }, 

    create: async ( form: OrderPayload) => {
        const payload = {
            responsibleUserId: form.userId,
            clientId: form.clientId,
            companyId: form.companyId,
            dueDate: form.dueDate || null,
            shippingType: form.shippingType,
            description: form.description,
            items: form.orderItems,
        };

        const { data } = await http.post<{id: number}>("/order", payload);
        return data;
    },

    remove: async (id:number) => {
        await http.delete(`/order/${id}`);
    },
     
    getById: async (id:number) => {
        const { data } = await http.get<Order>(`/order/${id}`);
        return data;
    }
}