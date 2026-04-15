// ==================== DOM UTILITIES ====================
/**
 * Escape HTML special characters to prevent XSS
 * @param {string} unsafe - Untrusted string input
 * @returns {string} Escaped HTML string
 */
export function escapeHtml(unsafe) {
    if (!unsafe) return '';
    const div = document.createElement('div');
    div.textContent = unsafe;
    return div.innerHTML;
}

/**
 * Format date to Indonesian locale string
 * @param {string} dateString - ISO date string
 * @returns {string} Formatted date
 */
export function formatDateTime(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    const options = {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Jakarta'
    };
    return date.toLocaleString('id-ID', options);
}

/**
 * Debounce function to limit rapid calls
 * @param {Function} func - Function to debounce
 * @param {number} wait - Delay in milliseconds
 * @returns {Function} Debounced function
 */
export function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ==================== UI COMPONENTS ====================
/**
 * Show loading overlay
 */
export function showLoading() {
    let overlay = document.getElementById('loadingOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'loadingOverlay';
        overlay.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        overlay.innerHTML = `
            <div class="bg-white p-6 rounded-lg shadow-xl text-center min-w-[200px]">
                <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p class="text-gray-700 font-medium">Memproses...</p>
            </div>
        `;
        document.body.appendChild(overlay);
    }
    overlay.style.display = 'flex';
}

/**
 * Hide loading overlay
 */
export function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.style.display = 'none';
}

/**
 * Show toast notification
 * @param {string} message - Message to display
 * @param {'success'|'error'|'warning'|'info'} type - Toast type
 */
export function showToast(message, type = 'info') {
    // Remove existing toasts
    document.querySelectorAll('.toast-message').forEach(el => el.remove());

    const toast = document.createElement('div');
    toast.className = `toast-message fixed top-5 right-5 px-5 py-3 rounded-md shadow-lg z-50 text-white text-sm font-medium transform transition-all duration-300 ${
        type === 'success' ? 'bg-green-600' :
        type === 'error' ? 'bg-red-600' :
        type === 'warning' ? 'bg-yellow-500 text-gray-900' : 'bg-blue-600'
    }`;
    
    toast.textContent = message;
    document.body.appendChild(toast);

    // Animate in
    requestAnimationFrame(() => {
        toast.classList.add('translate-y-0', 'opacity-100');
    });

    // Auto-remove after 4 seconds
    setTimeout(() => {
        toast.classList.remove('translate-y-0', 'opacity-100');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// ==================== MODAL CONTROLS ====================
/**
 * Close edit modal
 */
export function closeEditModal() {
    const modal = document.getElementById('editModal');
    if (modal) {
        modal.classList.remove('flex');
        modal.classList.add('hidden');
    }
}

/**
 * Close all modals
 */
export function closeAllModals() {
    document.querySelectorAll('[data-modal]').forEach(modal => {
        modal.classList.remove('flex');
        modal.classList.add('hidden');
    });
}

// ==================== DATA FORMATTING ====================
/**
 * Format equipment list for display
 * @param {Array} equipmentList - List of equipment
 * @returns {string} Formatted string
 */
export function formatEquipmentList(equipmentList) {
    if (!Array.isArray(equipmentList) || equipmentList.length === 0) return '-';
    return equipmentList.map(item => 
        `${escapeHtml(item.nama_peralatan || '')} (${item.jumlah || 0})`
    ).join(', ');
}