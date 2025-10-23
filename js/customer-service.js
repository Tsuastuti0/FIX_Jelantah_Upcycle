// customer-service.js - Customer service and support ticket system

const STORAGE_KEY_TICKETS = 'jelantah_support_tickets';

// Initialize customer service system
function initializeCustomerService() {
    if (!localStorage.getItem(STORAGE_KEY_TICKETS)) {
        localStorage.setItem(STORAGE_KEY_TICKETS, JSON.stringify([]));
    }
}

// Show customer service page
function showCustomerServicePage() {
    loadSupportTickets();
    updateTicketStats();
}

// Create new support ticket
function createSupportTicket() {
    const user = getCurrentUser();
    if (!user) {
        alert('Silakan login terlebih dahulu!');
        window.location.href = 'auth.html';
        return;
    }

    const subject = document.getElementById('ticketSubject').value.trim();
    const message = document.getElementById('ticketMessage').value.trim();
    const category = document.getElementById('ticketCategory').value;

    if (!subject || !message) {
        alert('Silakan isi semua field yang diperlukan!');
        return;
    }

    const newTicket = {
        id: 'TICKET_' + Date.now(),
        userId: user.email,
        userName: user.name || user.email,
        subject: subject,
        category: category,
        status: 'open',
        priority: 'medium',
        messages: [
            {
                sender: user.name || user.email,
                message: message,
                timestamp: new Date().toISOString(),
                type: 'user'
            }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    const tickets = JSON.parse(localStorage.getItem(STORAGE_KEY_TICKETS) || '[]');
    tickets.push(newTicket);
    localStorage.setItem(STORAGE_KEY_TICKETS, JSON.stringify(tickets));

    // Clear form
    document.getElementById('ticketSubject').value = '';
    document.getElementById('ticketMessage').value = '';
    document.getElementById('ticketCategory').value = 'general';

    alert('Tiket berhasil dibuat! Tim support akan segera meninjau permintaan Anda.');
    loadSupportTickets();
    updateTicketStats();
}

// Load support tickets for current user
function loadSupportTickets() {
    const container = document.getElementById('supportTicketsContainer');
    if (!container) return;

    const user = getCurrentUser();
    if (!user) return;

    const tickets = JSON.parse(localStorage.getItem(STORAGE_KEY_TICKETS) || '[]');
    const userTickets = tickets.filter(ticket => ticket.userId === user.email);

    if (userTickets.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 3rem; color: #666;">
                <div style="font-size: 4rem; margin-bottom: 1rem;">📝</div>
                <h3>Belum Ada Tiket Support</h3>
                <p>Silakan buat tiket pertama Anda untuk mendapatkan bantuan dari tim support kami.</p>
            </div>
        `;
        return;
    }

    // Sort tickets by update date (newest first)
    userTickets.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

    container.innerHTML = userTickets.map(ticket => `
        <div class="ticket-item">
            <div class="ticket-header">
                <div>
                    <h4 style="margin-bottom: 0.5rem;">${escapeHtml(ticket.subject)}</h4>
                    <div style="font-size: 0.9rem; color: #666;">
                        Kategori: ${escapeHtml(ticket.category)} • 
                        Prioritas: <span style="color: ${getPriorityColor(ticket.priority)}">${ticket.priority}</span> • 
                        Dibuat: ${new Date(ticket.createdAt).toLocaleDateString('id-ID')}
                    </div>
                </div>
                <span class="ticket-status status-${ticket.status.replace(' ', '-')}">
                    ${getStatusText(ticket.status)}
                </span>
            </div>
            
            <div class="ticket-messages">
                ${ticket.messages.map(msg => `
                    <div class="message ${msg.type}">
                        <div><strong>${escapeHtml(msg.sender)}:</strong> ${escapeHtml(msg.message)}</div>
                        <div class="message-time">
                            ${new Date(msg.timestamp).toLocaleString('id-ID')}
                        </div>
                    </div>
                `).join('')}
            </div>

            ${ticket.status !== 'closed' ? `
                <div class="reply-section">
                    <input 
                        type="text" 
                        class="reply-input" 
                        id="reply-${ticket.id}" 
                        placeholder="Ketik balasan Anda..."
                        onkeypress="if(event.key === 'Enter') addTicketReply('${ticket.id}')"
                    >
                    <button class="btn-primary" onclick="addTicketReply('${ticket.id}')" style="padding: 0.8rem 1.5rem;">
                        Kirim
                    </button>
                </div>
            ` : ''}

            ${ticket.status === 'open' ? `
                <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
                    <button class="btn-primary" onclick="closeTicket('${ticket.id}')" style="background: #6c757d; padding: 0.5rem 1rem;">
                        Tutup Tiket
                    </button>
                </div>
            ` : ''}
        </div>
    `).join('');
}

// Add reply to ticket
function addTicketReply(ticketId) {
    const user = getCurrentUser();
    if (!user) return;

    const replyInput = document.getElementById(`reply-${ticketId}`);
    const message = replyInput.value.trim();

    if (!message) {
        alert('Silakan ketik pesan terlebih dahulu!');
        return;
    }

    const tickets = JSON.parse(localStorage.getItem(STORAGE_KEY_TICKETS) || '[]');
    const ticketIndex = tickets.findIndex(t => t.id === ticketId);

    if (ticketIndex === -1) {
        alert('Tiket tidak ditemukan!');
        return;
    }

    const newMessage = {
        sender: user.name || user.email,
        message: message,
        timestamp: new Date().toISOString(),
        type: 'user'
    };

    tickets[ticketIndex].messages.push(newMessage);
    tickets[ticketIndex].updatedAt = new Date().toISOString();
    
    // If ticket was resolved, change back to in-progress when user replies
    if (tickets[ticketIndex].status === 'resolved') {
        tickets[ticketIndex].status = 'in-progress';
    }

    localStorage.setItem(STORAGE_KEY_TICKETS, JSON.stringify(tickets));
    replyInput.value = '';

    loadSupportTickets();
    updateTicketStats();
}

// Close ticket
function closeTicket(ticketId) {
    if (!confirm('Apakah Anda yakin ingin menutup tiket ini?')) {
        return;
    }

    const tickets = JSON.parse(localStorage.getItem(STORAGE_KEY_TICKETS) || '[]');
    const ticketIndex = tickets.findIndex(t => t.id === ticketId);

    if (ticketIndex === -1) {
        alert('Tiket tidak ditemukan!');
        return;
    }

    tickets[ticketIndex].status = 'closed';
    tickets[ticketIndex].updatedAt = new Date().toISOString();

    localStorage.setItem(STORAGE_KEY_TICKETS, JSON.stringify(tickets));
    loadSupportTickets();
    updateTicketStats();
}

// Update ticket statistics
function updateTicketStats() {
    const user = getCurrentUser();
    if (!user) return;

    const tickets = JSON.parse(localStorage.getItem(STORAGE_KEY_TICKETS) || '[]');
    const userTickets = tickets.filter(ticket => ticket.userId === user.email);

    const openTickets = userTickets.filter(t => t.status === 'open').length;
    const inProgressTickets = userTickets.filter(t => t.status === 'in-progress').length;
    const resolvedTickets = userTickets.filter(t => t.status === 'resolved').length;
    const closedTickets = userTickets.filter(t => t.status === 'closed').length;

    // Update stats display if elements exist
    const openEl = document.getElementById('openTicketsCount');
    const progressEl = document.getElementById('inProgressTicketsCount');
    const resolvedEl = document.getElementById('resolvedTicketsCount');
    const closedEl = document.getElementById('closedTicketsCount');

    if (openEl) openEl.textContent = openTickets;
    if (progressEl) progressEl.textContent = inProgressTickets;
    if (resolvedEl) resolvedEl.textContent = resolvedTickets;
    if (closedEl) closedEl.textContent = closedTickets;
}

// Helper functions
function getStatusText(status) {
    const statusMap = {
        'open': 'Terbuka',
        'in-progress': 'Dalam Proses',
        'resolved': 'Selesai',
        'closed': 'Ditutup'
    };
    return statusMap[status] || status;
}

function getPriorityColor(priority) {
    const colorMap = {
        'low': '#28a745',
        'medium': '#ffc107',
        'high': '#fd7e14',
        'urgent': '#dc3545'
    };
    return colorMap[priority] || '#6c757d';
}

// Admin functions (for future use)
function loadAllTickets() {
    // This would be used in an admin panel
    const tickets = JSON.parse(localStorage.getItem(STORAGE_KEY_TICKETS) || '[]');
    return tickets;
}

function updateTicketStatus(ticketId, status, adminMessage = null) {
    const tickets = JSON.parse(localStorage.getItem(STORAGE_KEY_TICKETS) || '[]');
    const ticketIndex = tickets.findIndex(t => t.id === ticketId);

    if (ticketIndex === -1) return false;

    tickets[ticketIndex].status = status;
    tickets[ticketIndex].updatedAt = new Date().toISOString();

    if (adminMessage) {
        tickets[ticketIndex].messages.push({
            sender: 'Admin Support',
            message: adminMessage,
            timestamp: new Date().toISOString(),
            type: 'admin'
        });
    }

    localStorage.setItem(STORAGE_KEY_TICKETS, JSON.stringify(tickets));
    return true;
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    initializeCustomerService();
});

// Export functions
window.createSupportTicket = createSupportTicket;
window.loadSupportTickets = loadSupportTickets;
window.addTicketReply = addTicketReply;
window.closeTicket = closeTicket;
window.showCustomerServicePage = showCustomerServicePage;