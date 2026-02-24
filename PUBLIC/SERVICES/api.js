import { getinfo, postinfo, patchinfo, deleteinfo } from './fetch.js';

export const apiService = {
    async getAll() {
        return await getinfo('attractions');
    },

    async getById(id) {
        return await getinfo(`attractions/${id}`);
    },

    async create(attraction) {
        return await postinfo('attractions', attraction);
    },

    async update(id, updatedData) {
        return await patchinfo(`attractions/${id}`, updatedData);
    },

    async delete(id) {
        return await deleteinfo(`attractions/${id}`);
    }
};

export const ticketService = {
    getPricing() {
        return [
            { id: 'adult', name: 'Adulto', price: 12500, description: 'Acceso general para adultos' },
            { id: 'child', name: 'Infantil', price: 7500, description: 'Acceso para niños menores de 12 años' },
            { id: 'fastpass', name: 'Fast Pass', price: 20000, description: 'Acceso prioritario a todas las atracciones' }
        ];
    },

    async purchase(tickets) {
        const newPurchase = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            items: tickets,
            total: tickets.reduce((acc, item) => acc + (item.price * item.quantity), 0)
        };

        return await postinfo('purchases', newPurchase);
    },

    async getPurchases() {
        return await getinfo('purchases');
    }
};

export const promotionService = {
    getPromotions() {
        return [
            {
                id: 'weekend',
                name: 'Súper Fin de Semana',
                description: '15% de descuento en todos tus boletos los sábados y domingos.',
                discount: 0.15,
                type: 'percentage'
            },
            {
                id: 'holiday',
                name: 'Pack Feriado Especial',
                description: 'Descuento del 10% adicional si compras 4 boletos o más en días festivos.',
                discount: 0.1,
                type: 'threshold',
                minItems: 4
            }
        ];
    },

    getActivePromotions() {
        const now = new Date();
        const day = now.getDay();
        const active = [];

        if (day === 0 || day === 6) {
            active.push(this.getPromotions().find(p => p.id === 'weekend'));
        }

        return active;
    }
};

export const scheduleService = {
    getGeneralSchedule() {
        return [
            { day: 'Lunes - Viernes', hours: '09:00 AM - 06:00 PM' },
            { day: 'Sábados', hours: '09:00 AM - 09:00 PM' },
            { day: 'Domingos y Feriados', hours: '10:00 AM - 08:00 PM' }
        ];
    }
};
