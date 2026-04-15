import { 
    fetchLoans, 
    fetchLoanDetail, 
    deleteLoan 
} from './api.js';
import { 
    showLoading, 
    hideLoading, 
    showToast, 
    closeEditModal,
    escapeHtml,
    formatDateTime,
    formatEquipmentList,
    debounce
} from './utils.js';
import {
    handleLoanFormSubmit,
    handleEditFormSubmit,
    addEquipmentField,
    initEquipmentFields
} from './form-handler.js';

// ==================== GLOBAL STATE ====================
let currentState = {
    loans: [],
    isLoading: false
};

// ==================== DOM ELEMENTS ====================
const elements = {
    loanForm: document.getElementById('loanForm'),
    editForm: document.getElementById('editLoanForm'),
    equipmentContainer: document.getElementById('equipmentContainer'),
    editEquipmentContainer: document.getElementById('editEquipmentContainer'),
    loanTableBody: document.getElementById('loanTableBody'),
    searchInput: document.getElementById('searchInput'),
    toggleFormBtn: document.getElementById('toggleFormBtn'),
    addEquipmentBtn: document.getElementById('addEquipment'),
    addEditEquipmentBtn: document.getElementById('addEditEquipment'),
    currentDate: document.getElementById('currentDate')
};

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', initializeApp);

function initializeApp() {
    setupEventListeners();
    updateCurrentDate();
    loadLoanData();
    
    // Initialize equipment fields
    if (elements.equipmentContainer) {
        initEquipmentFields(elements.equipmentContainer);
        if (elements.equipmentContainer.children.length === 0) {
            addEquipmentField(elements.equipmentContainer);
        }
    }
}

// ==================== CORE FUNCTIONS ====================
async function loadLoanData(searchTerm = '') {
    if (currentState.isLoading) return;
    
    currentState.isLoading = true;
    showLoading();
    
    try {
        const data = await fetchLoans(searchTerm);
        currentState.loans = data;
        renderLoanTable(data);
    } catch (error) {
        console.error('Failed to load loans:', error);
        showToast('Gagal memuat data peminjaman', 'error');
    } finally {
        currentState.isLoading = false;
        hideLoading();
    }
}

function renderLoanTable(loans) {
    if (!elements.loanTableBody) return;
    
    if (!loans || loans.length === 0) {
        elements.loanTableBody.innerHTML = `
            <tr>
                <td colspan="8" class="px-6 py-4 text-center text-gray-500">
                    Tidak ada data peminjaman
                </td>
            </tr>
        `;
        return;
    }

    elements.loanTableBody.innerHTML = loans.map((loan, index) => `
        <tr class="hover:bg-gray-50 border-b transition-colors">
            <td class="px-6 py-4">${index + 1}</td>
            <td class="px-6 py-4">${escapeHtml(loan.borrower_name || '-')}</td>
            <td class="px-6 py-4">${escapeHtml(loan.committee || '-')}</td>
            <td class="px-6 py-4">${escapeHtml(loan.event_name || '-')}</td>
            <td class="px-6 py-4">${formatEquipmentList(loan.peralatan)}</td>
            <td class="px-6 py-4">${escapeHtml(loan.location || '-')}</td>
            <td class="px-6 py-4 whitespace-nowrap">${formatDateTime(loan.tanggal_peminjaman)}</td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex space-x-2">
                    <button data-loan-id="${loan.id_peminjaman}" 
                        class="view-btn px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors">
                        Lihat
                    </button>
                    <button data-loan-id="${loan.id_peminjaman}" 
                        class="delete-btn px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors">
                        Hapus
                    </button>
                </div>
            </td>
        </tr>
    `).join('');

    setupTableActionListeners();
}

// ==================== EVENT HANDLERS ====================
function setupEventListeners() {
    // Loan form submission
    if (elements.loanForm) {
        elements.loanForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                const result = await handleLoanFormSubmit(e.target);
                if (result.success) {
                    showToast('Peminjaman berhasil disimpan', 'success');
                    resetForm();
                    loadLoanData();
                }
            } catch (error) {
                showToast(error.message, 'error');
            }
        });
    }

    // Edit form submission
    if (elements.editForm) {
        elements.editForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                const result = await handleEditFormSubmit(e.target);
                if (result.success) {
                    showToast('Peminjaman berhasil diperbarui', 'success');
                    closeEditModal();
                    loadLoanData();
                }
            } catch (error) {
                showToast(error.message, 'error');
            }
        });
    }

    // Search functionality
    if (elements.searchInput) {
        elements.searchInput.addEventListener('input', 
            debounce((e) => loadLoanData(e.target.value.trim()), 300)
        );
    }

    // Add equipment button
    if (elements.addEquipmentBtn && elements.equipmentContainer) {
        elements.addEquipmentBtn.addEventListener('click', () => 
            addEquipmentField(elements.equipmentContainer)
        );
    }

    // Toggle form visibility
    if (elements.toggleFormBtn) {
        elements.toggleFormBtn.addEventListener('click', toggleFormVisibility);
    }
}

function setupTableActionListeners() {
    document.addEventListener('click', (e) => {
        // View button
        const viewBtn = e.target.closest('.view-btn');
        if (viewBtn) {
            showLoanDetails(viewBtn.dataset.loanId);
        }
        
        // Delete button
        const deleteBtn = e.target.closest('.delete-btn');
        if (deleteBtn) {
            confirmDeleteLoan(deleteBtn.dataset.loanId);
        }
    });
}

// ==================== MODAL FUNCTIONS ====================
// ==================== MODAL FUNCTIONS ====================
async function showLoanDetails(loanId) {
    if (!loanId) return;
    
    showLoading();
    try {
        // Validasi tambahan
        if (!loanId || isNaN(loanId)) {
            throw new Error('ID peminjaman tidak valid');
        }

        const loan = await fetchLoanDetail(loanId);
        const modalContent = document.getElementById('modalContent');
        
        modalContent.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <h3 class="font-bold text-gray-700">Nama Peminjam</h3>
                    <p class="text-gray-600">${escapeHtml(loan.borrower_name || '-')}</p>
                </div>
                <div>
                    <h3 class="font-bold text-gray-700">Panitia</h3>
                    <p class="text-gray-600">${escapeHtml(loan.committee || '-')}</p>
                </div>
                <div>
                    <h3 class="font-bold text-gray-700">Nama Acara</h3>
                    <p class="text-gray-600">${escapeHtml(loan.event_name || '-')}</p>
                </div>
                <div>
                    <h3 class="font-bold text-gray-700">Lokasi</h3>
                    <p class="text-gray-600">${escapeHtml(loan.location || '-')}</p>
                </div>
                <div>
                    <h3 class="font-bold text-gray-700">Tanggal Peminjaman</h3>
                    <p class="text-gray-600">${formatDateTime(loan.tanggal_peminjaman)}</p>
                </div>
                <div>
                    <h3 class="font-bold text-gray-700">Peralatan</h3>
                    <ul class="list-disc pl-5 text-gray-600">
                        ${loan.peralatan && loan.peralatan.length > 0 
                            ? loan.peralatan.map(item => 
                                `<li>${escapeHtml(item.nama_peralatan)} (${item.jumlah})</li>`
                              ).join('') 
                            : '<li>-</li>'}
                    </ul>
                </div>
            </div>
            <div class="mt-4 flex justify-end space-x-2">
                <button id="closeDetail" class="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition">
                    Tutup
                </button>
                <button id="editLoan" class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition">
                    Edit
                </button>
            </div>
        `;
        
        // Setup event listeners
        document.getElementById('closeDetailModal').addEventListener('click', () => {
            document.getElementById('detailModal').classList.add('hidden');
        });
        
        document.getElementById('closeDetail').addEventListener('click', () => {
            document.getElementById('detailModal').classList.add('hidden');
        });
        
        document.getElementById('editLoan').addEventListener('click', () => {
            openEditModal(loanId);
        });
        
        document.getElementById('detailModal').classList.remove('hidden');
    } catch (error) {
        console.error('Error:', error);
        showToast(error.message, 'error');
    } finally {
        hideLoading();
    }
}

async function openEditModal(loanId) {
    showLoading();
    
    try {
        // Validasi loanId
        if (!loanId) throw new Error('ID peminjaman tidak valid');

        // Ambil data peminjaman
        const loanData = await fetchLoanDetail(loanId);
        
        // Isi form edit
        document.getElementById('editLoanId').value = loanId;
        document.getElementById('editBorrowerName').value = loanData.borrower_name || '';
        document.getElementById('editCommittee').value = loanData.committee || '';
        document.getElementById('editEventName').value = loanData.event_name || '';
        document.getElementById('editPurpose').value = loanData.purpose || '';
        document.getElementById('editLocation').value = loanData.location || '';
        
        // Handle peralatan
        const container = document.getElementById('editEquipmentContainer');
        container.innerHTML = '';
        
        if (loanData.peralatan?.length > 0) {
            loanData.peralatan.forEach(item => {
                addEditEquipmentField(item.nama_peralatan, item.jumlah);
            });
        } else {
            addEditEquipmentField(); // Tambahkan field kosong jika tidak ada data
        }
        
        // Tampilkan modal
        document.getElementById('editModal').classList.remove('hidden');
        
        // Setup tombol close dan cancel
        const closeBtn = document.getElementById('closeEditModal');
        const cancelBtn = document.getElementById('cancelEditForm');
        const modal = document.getElementById('editModal');
        
        if (closeBtn) {
            closeBtn.onclick = () => modal.classList.add('hidden');
        }
        
        if (cancelBtn) {
            cancelBtn.onclick = () => modal.classList.add('hidden');
        }
        
    } catch (error) {
        showToast(error.message, 'error');
    } finally {
        hideLoading();
    }
}

function addEditEquipmentField(name = '', quantity = 1) {
    const container = document.getElementById('editEquipmentContainer');
    const escapedName = escapeHtml(name);
    
    const newItem = document.createElement('div');
    newItem.className = 'equipment-item flex items-center gap-2 mb-2';
    newItem.innerHTML = `
        <div class="flex-grow">
            <input type="text" name="nama_peralatan[]" value="${escapedName}" 
                placeholder="Nama Peralatan" required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
        </div>
        <div class="w-24">
            <input type="number" name="jumlah[]" value="${quantity}" 
                placeholder="Jumlah" min="1" required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
        </div>
        <button type="button" class="remove-equipment px-3 py-2 text-red-500 hover:text-red-700" 
            title="Hapus peralatan" ${container.children.length === 0 ? 'disabled' : ''}>
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
            </svg>
        </button>
    `;
    container.appendChild(newItem);
    
    // Aktifkan tombol hapus pada item sebelumnya jika ada
    if (container.children.length > 1) {
        const prevItems = container.querySelectorAll('.remove-equipment');
        prevItems[prevItems.length - 2].disabled = false;
    }
}

// Tambahkan event listener untuk tombol tambah peralatan di form edit
document.getElementById('addEditEquipment')?.addEventListener('click', () => {
    addEditEquipmentField();
});

// Tambahkan event delegation untuk tombol hapus peralatan
document.getElementById('editEquipmentContainer')?.addEventListener('click', (e) => {
    if (e.target.closest('.remove-equipment')) {
        const item = e.target.closest('.equipment-item');
        const container = document.getElementById('editEquipmentContainer');
        
        if (container.children.length > 1) {
            item.remove();
            
            // Nonaktifkan tombol hapus jika hanya tersisa 1 item
            if (container.children.length === 1) {
                container.querySelector('.remove-equipment').disabled = true;
            }
        }
    }
});

async function confirmDeleteLoan(loanId) {
    if (!confirm('Apakah Anda yakin ingin menghapus peminjaman ini?')) return;
    
    showLoading();
    try {
        await deleteLoan(loanId);
        showToast('Peminjaman berhasil dihapus', 'success');
        loadLoanData();
    } catch (error) {
        showToast('Gagal menghapus peminjaman', 'error');
    } finally {
        hideLoading();
    }
}

// ==================== UTILITY FUNCTIONS ====================
function updateCurrentDate() {
    if (!elements.currentDate) return;
    
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        timeZone: 'Asia/Jakarta'
    };
    elements.currentDate.textContent = now.toLocaleDateString('id-ID', options);
}

function toggleFormVisibility() {
    const formSection = document.getElementById('formSection');
    if (!formSection || !elements.toggleFormBtn) return;
    
    formSection.classList.toggle('hidden');
    elements.toggleFormBtn.textContent = formSection.classList.contains('hidden') 
        ? '+ Tambah Peminjaman' 
        : '× Tutup Form';
}

function resetForm() {
    if (!elements.loanForm) return;
    
    elements.loanForm.reset();
    if (elements.equipmentContainer) {
        elements.equipmentContainer.innerHTML = '';
        addEquipmentField(elements.equipmentContainer);
    }
    
    const formSection = document.getElementById('formSection');
    if (formSection) formSection.classList.add('hidden');
    
    if (elements.toggleFormBtn) {
        elements.toggleFormBtn.textContent = '+ Tambah Peminjaman';
    }
}

// Make loadLoanData available globally if needed
window.loadLoanData = loadLoanData;