import { showLoading, hideLoading, showToast } from './utils.js';
import { submitLoanForm, updateLoan } from './api.js';

// ==================== FORM VALIDATION ====================
/**
 * Validate loan form data
 * @param {FormData} formData - Form data to validate
 * @throws {Error} Validation error with message
 */
export function validateLoanForm(formData) {
    // Validate borrower name
    const borrowerName = formData.get('borrower_name')?.trim();
    if (!borrowerName) {
        throw new Error('Nama peminjam harus diisi');
    }
    if (borrowerName.length < 3) {
        throw new Error('Nama peminjam minimal 3 karakter');
    }

    // Validate equipment
    const equipmentNames = formData.getAll('nama_peralatan[]');
    const quantities = formData.getAll('jumlah[]');

    if (equipmentNames.length === 0) {
        throw new Error('Minimal satu peralatan harus diisi');
    }

    equipmentNames.forEach((name, index) => {
        if (!name.trim()) {
            throw new Error(`Nama peralatan ke-${index + 1} tidak boleh kosong`);
        }

        const quantity = parseInt(quantities[index]);
        if (isNaN(quantity)) {
            throw new Error(`Jumlah peralatan ke-${index + 1} harus berupa angka`);
        }
        if (quantity <= 0) {
            throw new Error(`Jumlah peralatan ke-${index + 1} harus lebih dari 0`);
        }
    });
}

// ==================== FORM DATA CONVERSION ====================
/**
 * Convert FormData to JSON structure for API
 * @param {FormData} formData - Form data to convert
 * @returns {Object} JSON data structure
 */
export function convertFormDataToJson(formData) {
    return {
        borrower_name: formData.get('borrower_name')?.trim(),
        committee: formData.get('committee')?.trim(),
        event_name: formData.get('event_name')?.trim(),
        purpose: formData.get('purpose')?.trim(),
        location: formData.get('location')?.trim(),
        peralatan: Array.from(
            { length: formData.getAll('nama_peralatan[]').length },
            (_, i) => ({
                nama_peralatan: formData.getAll('nama_peralatan[]')[i]?.trim(),
                jumlah: parseInt(formData.getAll('jumlah[]')[i]) || 1
            })
        )
    };
}

// ==================== FORM SUBMISSION HANDLERS ====================
/**
 * Handle loan form submission
 * @param {HTMLFormElement} formElement - Form element
 * @returns {Promise<Object>} API response
 */
export async function handleLoanFormSubmit(formElement) {
    showLoading();
    try {
        const formData = new FormData(formElement);
        validateLoanForm(formData);
        const jsonData = convertFormDataToJson(formData);
        const result = await submitLoanForm(jsonData);

        if (!result.success) {
            throw new Error(result.error || 'Gagal menyimpan data peminjaman');
        }

        return result;
    } finally {
        hideLoading();
    }
}

/**
 * Handle edit form submission
 * @param {HTMLFormElement} formElement - Form element
 * @returns {Promise<Object>} API response
 */
export async function handleEditFormSubmit(formElement) {
    showLoading();
    try {
        const formData = new FormData(formElement);
        const result = await updateLoan(formData);

        if (!result.success) {
            throw new Error(result.error || 'Gagal memperbarui peminjaman');
        }

        return result;
    } finally {
        hideLoading();
    }
}

// ==================== EQUIPMENT MANAGEMENT ====================
/**
 * Add equipment field to form
 * @param {HTMLElement} container - Container element
 * @param {string} name - Default equipment name
 * @param {number} quantity - Default quantity
 */
export function addEquipmentField(container, name = '', quantity = 1) {
    const fieldId = `equipment-${Date.now()}`;
    container.insertAdjacentHTML('beforeend', `
        <div class="equipment-item flex items-center gap-3 mb-3" data-id="${fieldId}">
            <div class="flex-grow">
                <input type="text" name="nama_peralatan[]" value="${name}" 
                    placeholder="Nama Peralatan" required
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
            </div>
            <div class="w-24">
                <input type="number" name="jumlah[]" value="${quantity}" min="1"
                    placeholder="Jumlah" required
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
            </div>
            <button type="button" class="remove-equipment p-2 text-red-500 hover:text-red-700 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                </svg>
            </button>
        </div>
    `);
}

/**
 * Initialize equipment field event listeners
 * @param {HTMLElement} container - Container element
 */
export function initEquipmentFields(container) {
    container.addEventListener('click', (e) => {
        const removeBtn = e.target.closest('.remove-equipment');
        if (removeBtn) {
            const item = removeBtn.closest('.equipment-item');
            if (container.querySelectorAll('.equipment-item').length > 1) {
                item.remove();
            } else {
                showToast('Minimal harus ada satu peralatan', 'warning');
            }
        }
    });
}