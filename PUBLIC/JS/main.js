import { apiService, ticketService, scheduleService, promotionService } from '../SERVICES/api.js';

// DOM Elements
const listContainer = document.getElementById('attractionsList');
const modal = document.getElementById('modalAttr');
const form = document.getElementById('attrForm');
const btnAdd = document.getElementById('btnAdd');
const btnCancel = document.getElementById('btnCancel');
const modalTitle = document.getElementById('modalTitle');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.view-section');

// Ticket Elements
const ticketsContainer = document.getElementById('ticketsContainer');
const totalPurchase = document.getElementById('totalPurchase');
const btnBuyTickets = document.getElementById('btnBuyTickets');

// Schedule Elements
const scheduleContainer = document.getElementById('scheduleContainer');

// Purchase Elements
const purchasesList = document.getElementById('purchasesList');

// Promotion Elements
const promotionsContainer = document.getElementById('promotionsContainer');
const modalPromo = document.getElementById('modalPromo');
const promoTitle = document.getElementById('promoTitle');
const promoDesc = document.getElementById('promoDesc');
const promoBadge = document.getElementById('promoBadge');
const btnGoBuy = document.getElementById('btnGoBuy');
const btnCancelPromo = document.getElementById('btnCancelPromo');

const statTotal = document.getElementById('statTotal');
const statActive = document.getElementById('statActive');
const statMaint = document.getElementById('statMaint');

// State
let editingId = null;
let currentTickets = [];

// --- Navigation ---
const switchView = (viewName) => {
    sections.forEach(s => s.classList.remove('active'));
    navLinks.forEach(l => l.classList.remove('active'));

    document.getElementById(`view-${viewName}`).classList.add('active');
    document.querySelector(`[data-view="${viewName}"]`).classList.add('active');

    if (viewName === 'attractions') renderAttractions();
    if (viewName === 'tickets') renderTickets();
    if (viewName === 'schedules') renderSchedules();
    if (viewName === 'purchases') renderPurchases();
    if (viewName === 'promotions') renderPromotions();
};

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        const view = e.currentTarget.getAttribute('data-view');
        switchView(view);
    });
});

// --- Attractions Logic ---
const updateStats = (attractions) => {
    statTotal.textContent = attractions.length;
    statActive.textContent = attractions.filter(a => a.status === 'activa').length;
    statMaint.textContent = attractions.filter(a => a.status === 'en mantenimiento').length;
};

const renderAttractions = async () => {
    try {
        const attractions = await apiService.getAll();
        updateStats(attractions);

        listContainer.innerHTML = attractions.map(attr => `
            <tr>
                <td style="font-weight: 600;">${attr.name}</td>
                <td style="text-transform: capitalize;">${attr.category}</td>
                <td>
                    <span class="status-badge status-${attr.status.toLowerCase().replace(/\s+/g, '-')}">
                        ${attr.status}
                    </span>
                </td>
                <td>${attr.minHeight} cm</td>
                <td>${attr.avgWaitTime} min</td>
                <td>
                    <div class="action-btns">
                        <button class="btn-icon btn-edit" onclick="handleEdit('${attr.id}')" title="Editar">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                        </button>
                        <button class="btn-icon btn-delete" onclick="handleDelete('${attr.id}')" title="Eliminar">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error rendering attractions:', error);
    }
};

// --- Tickets Logic ---
const renderTickets = () => {
    const pricing = ticketService.getPricing();
    currentTickets = pricing.map(p => ({ ...p, quantity: 0 }));

    ticketsContainer.innerHTML = currentTickets.map((ticket, index) => `
        <div class="ticket-card">
            <div class="ticket-header">
                <div>
                    <h3 style="font-size: 1.25rem;">${ticket.name}</h3>
                    <p style="color: var(--text-muted); font-size: 0.9rem;">${ticket.description}</p>
                </div>
                <span class="ticket-price">₡${ticket.price.toLocaleString()}</span>
            </div>
            <div class="ticket-controls">
                <span>Cantidad</span>
                <div class="qty-control">
                    <button class="btn-icon" onclick="updateQty(${index}, -1)">-</button>
                    <span id="qty-${index}" style="font-weight: bold; min-width: 20px; text-align: center;">0</span>
                    <button class="btn-icon" onclick="updateQty(${index}, 1)">+</button>
                </div>
            </div>
        </div>
    `).join('');
    updateTotal();
};

window.updateQty = (index, delta) => {
    currentTickets[index].quantity = Math.max(0, currentTickets[index].quantity + delta);
    document.getElementById(`qty-${index}`).textContent = currentTickets[index].quantity;
    updateTotal();
};

const updateTotal = () => {
    let total = currentTickets.reduce((acc, t) => acc + (t.price * t.quantity), 0);
    const activePromos = promotionService.getActivePromotions();
    const totalItems = currentTickets.reduce((acc, t) => acc + t.quantity, 0);

    let discountInfo = '';

    activePromos.forEach(promo => {
        if (promo.type === 'percentage') {
            const discount = total * promo.discount;
            total -= discount;
            discountInfo += `<div style="font-size: 0.9rem; color: var(--success);">- ₡${discount.toLocaleString()} (${promo.name})</div>`;
        }
        if (promo.type === 'threshold' && totalItems >= promo.minItems) {
            const discount = total * promo.discount;
            total -= discount;
            discountInfo += `<div style="font-size: 0.9rem; color: var(--success);">- ₡${discount.toLocaleString()} (${promo.name})</div>`;
        }
    });

    totalPurchase.innerHTML = `
        ${discountInfo}
        <div style="font-size: 1.5rem; font-weight: 800;">Total: ₡${total.toLocaleString()}</div>
    `;
};

btnBuyTickets.addEventListener('click', async () => {
    const selected = currentTickets.filter(t => t.quantity > 0);
    if (selected.length === 0) return alert('Selecciona al menos un boleto');

    try {
        await ticketService.purchase(selected);
        alert('¡Compra realizada con éxito! Tus boletos han sido generados.');
        renderTickets(); // Reset
    } catch (error) {
        alert('Error al procesar la compra');
    }
});

// --- Schedules Logic ---
const renderSchedules = () => {
    const schedules = scheduleService.getGeneralSchedule();
    scheduleContainer.innerHTML = schedules.map(s => `
        <div class="schedule-item">
            <span class="schedule-day">${s.day}</span>
            <span class="schedule-hours">${s.hours}</span>
        </div>
    `).join('');
};

// --- Purchases Logic ---
const renderPurchases = async () => {
    try {
        const purchases = await ticketService.getPurchases();

        if (purchases.length === 0) {
            purchasesList.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted);">No hay compras registradas.</td></tr>`;
            return;
        }

        purchasesList.innerHTML = purchases.sort((a, b) => new Date(b.date) - new Date(a.date)).map(p => `
            <tr>
                <td>${new Date(p.date).toLocaleString()}</td>
                <td style="font-family: monospace;">#${p.id.slice(-6)}</td>
                <td>
                    ${p.items.map(item => `<div>${item.quantity}x ${item.name}</div>`).join('')}
                </td>
                <td style="font-weight: bold; color: var(--accent);">₡${p.total.toLocaleString()}</td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error rendering purchases:', error);
    }
};

// --- Promotions Logic ---
const renderPromotions = () => {
    const promotions = promotionService.getPromotions();
    const activePromos = promotionService.getActivePromotions();

    promotionsContainer.innerHTML = promotions.map(promo => {
        const isActive = activePromos.find(p => p.id === promo.id);
        return `
            <div class="ticket-card" onclick="handlePromoClick('${promo.id}')" style="${isActive ? 'border-color: var(--success); position: relative;' : ''}">
                ${isActive ? '<span class="status-badge status-activa" style="position: absolute; top: 1rem; right: 1rem;">ACTIVA</span>' : ''}
                <div class="ticket-header">
                    <div>
                        <h3 style="font-size: 1.25rem;">${promo.name}</h3>
                        <p style="color: var(--text-muted); font-size: 0.9rem; margin-top: 0.5rem;">${promo.description}</p>
                    </div>
                </div>
                <div style="margin-top: 1.5rem; color: var(--accent); font-weight: 800; font-size: 1.1rem;">
                    ${promo.type === 'percentage' ? `${promo.discount * 100}% de descuento` : `Especial ${promo.name}`}
                </div>
            </div>
        `;
    }).join('');
};

window.handlePromoClick = (id) => {
    const promo = promotionService.getPromotions().find(p => p.id === id);
    const activePromos = promotionService.getActivePromotions();
    const isActive = activePromos.find(p => p.id === id);

    promoTitle.textContent = promo.name;
    promoDesc.textContent = promo.description;

    promoBadge.textContent = isActive ? 'OFERTA ACTIVA' : 'PRÓXIMAMENTE';
    promoBadge.className = `status-badge ${isActive ? 'status-activa' : 'status-mantenimiento'}`;

    btnGoBuy.style.display = isActive ? 'flex' : 'none';

    modalPromo.style.display = 'flex';
};

const closePromoModal = () => {
    modalPromo.style.display = 'none';
};

btnCancelPromo.addEventListener('click', closePromoModal);
btnGoBuy.addEventListener('click', () => {
    closePromoModal();
    switchView('tickets');
});

// --- Modal & Form Handlers ---
const openModal = (id = null) => {
    editingId = id;
    modalTitle.textContent = id ? 'Editar Atracción' : 'Nueva Atracción';
    modal.style.display = 'flex';
    if (!id) form.reset();
};

const closeModal = () => {
    modal.style.display = 'none';
    form.reset();
    editingId = null;
};

window.handleEdit = async (id) => {
    try {
        const attr = await apiService.getById(id);
        if (attr) {
            document.getElementById('attrId').value = attr.id;
            document.getElementById('name').value = attr.name;
            document.getElementById('category').value = attr.category;
            document.getElementById('status').value = attr.status;
            document.getElementById('minHeight').value = attr.minHeight;
            document.getElementById('avgWaitTime').value = attr.avgWaitTime;
            openModal(id);
        }
    } catch (error) {
        alert('Error al cargar la atracción');
    }
};

window.handleDelete = async (id) => {
    if (confirm('¿Estás seguro de que deseas eliminar esta atracción?')) {
        try {
            await apiService.delete(id);
            renderAttractions();
        } catch (error) {
            alert('Error al eliminar');
        }
    }
};

btnAdd.addEventListener('click', () => openModal());
btnCancel.addEventListener('click', closeModal);

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = {
        name: document.getElementById('name').value,
        category: document.getElementById('category').value,
        status: document.getElementById('status').value,
        minHeight: parseInt(document.getElementById('minHeight').value),
        avgWaitTime: parseInt(document.getElementById('avgWaitTime').value)
    };

    try {
        if (editingId) {
            await apiService.update(editingId, formData);
        } else {
            await apiService.create(formData);
        }
        closeModal();
        renderAttractions();
    } catch (error) {
        alert('Error al guardar los datos');
    }
});

// Initial load
renderAttractions();
