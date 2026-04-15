// ==================== SUPABASE CLIENT ====================
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Debug supaya kita tahu apakah env variable terbaca
console.log('🔍 VITE_SUPABASE_URL:', supabaseUrl ? '✅ Ada' : '❌ Tidak ada')
console.log('🔍 VITE_SUPABASE_ANON_KEY:', supabaseAnonKey ? '✅ Ada' : '❌ Tidak ada')

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Environment variables Supabase belum diatur di Netlify!')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// ==================== FUNGSI UTAMA YANG DIPAKAI ====================

/** 
 * submitLoanForm - Dipakai oleh form-handler.js saat tambah data baru
 */
export async function submitLoanForm(jsonData) {
  try {
    const {
      borrower_name,
      committee,
      event_name,
      purpose,
      location,
      peralatan = []
    } = jsonData

    console.log('📤 Data yang akan di-insert:', {
      borrower_name,
      committee,
      event_name,
      purpose,
      location
    });

    // INSERT tanpa .single() dulu
    const { data: loanRow, error: loanErr } = await supabase
      .from('peminjaman')
      .insert({
        borrower_name,
        committee,
        event_name,
        purpose,
        location,
      })
      .select('*')           // tetap pakai '*'
      // .single()           // ← KOMENTARI dulu baris ini

    if (loanErr) {
      console.error('❌ Loan insert error FULL:', loanErr);
      console.error('Error Code :', loanErr.code);
      console.error('Message    :', loanErr.message);
      console.error('Details    :', loanErr.details);
      console.error('Hint       :', loanErr.hint);
      throw loanErr;
    }

    if (!loanRow || loanRow.length === 0) {
      throw new Error('Insert berhasil tapi tidak ada data yang dikembalikan');
    }

    // Ambil baris pertama (karena tanpa .single(), hasilnya array)
    const insertedRow = loanRow[0];
    const id_peminjaman = insertedRow.id_peminjaman || insertedRow.id;

    if (!id_peminjaman) {
      console.error('Data yang dikembalikan:', insertedRow);
      throw new Error('Tidak bisa mendapatkan ID peminjaman setelah insert');
    }

    console.log('✅ Insert berhasil, ID:', id_peminjaman);

    // Insert peralatan (sama seperti sebelumnya)
    if (peralatan.length > 0) {
      const peralatanRows = peralatan.map(p => ({
        id_peminjaman,
        nama_peralatan: p.nama_peralatan,
        jumlah: p.jumlah
      }));

      const { error: alatErr } = await supabase
        .from('peralatan_dipinjam')
        .insert(peralatanRows);

      if (alatErr) {
        console.error('❌ Error insert peralatan:', alatErr);
        throw alatErr;
      }
    }

    return { success: true, loanId: id_peminjaman };
  } catch (error) {
    console.error('❌ Error di submitLoanForm FULL:', {
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint,
      fullError: error
    });
    throw error;
  }
}

/** 
 * updateLoan - Dipakai oleh form-handler.js saat edit data
 */
export async function updateLoan(formData) {
  try {
    // formData di sini adalah FormData, kita ubah ke object dulu
    const id_peminjaman = formData.get('id_peminjaman')
    if (!id_peminjaman) throw new Error('ID peminjaman tidak ditemukan')

    const payload = {
      id_peminjaman,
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
    }

    // Update peminjaman
    const { error: updErr } = await supabase
      .from('peminjaman')
      .update({
        borrower_name: payload.borrower_name,
        committee: payload.committee,
        event_name: payload.event_name,
        purpose: payload.purpose,
        location: payload.location,
      })
      .eq('id_peminjaman', id_peminjaman)

    if (updErr) throw updErr

    // Hapus peralatan lama
    const { error: delErr } = await supabase
      .from('peralatan_dipinjam')
      .delete()
      .eq('id_peminjaman', id_peminjaman)

    if (delErr) throw delErr

    // Insert peralatan baru
    if (payload.peralatan.length > 0) {
      const peralatanRows = payload.peralatan.map(p => ({
        id_peminjaman,
        nama_peralatan: p.nama_peralatan,
        jumlah: p.jumlah
      }))

      const { error: insErr } = await supabase
        .from('peralatan_dipinjam')
        .insert(peralatanRows)

      if (insErr) throw insErr
    }

    return { success: true }
  } catch (error) {
    console.error('Error di updateLoan:', error)
    throw error
  }
}

/** 
 * fetchLoans - Dipakai di main.js
 */
export async function fetchLoans(searchTerm = '') {
  let query = supabase
    .from('peminjaman')
    .select(`
      *,
      peralatan_dipinjam (*)
    `)
    .order('tanggal_peminjaman', { ascending: false })

  if (searchTerm?.trim()) {
    const term = searchTerm.trim()
    query = query.or(`borrower_name.ilike.%${term}%,event_name.ilike.%${term}%`)
  }

  const { data, error } = await query
  if (error) throw error
  return data || []
}

/** 
 * fetchLoanDetail - Dipakai di main.js untuk modal detail & edit
 */
export async function fetchLoanDetail(loanId) {
  if (!loanId) throw new Error('loanId tidak valid')

  const { data: loan, error: loanErr } = await supabase
    .from('peminjaman')
    .select(`
      *,
      peralatan_dipinjam (*)
    `)
    .eq('id_peminjaman', loanId)
    .single()

  if (loanErr) throw loanErr

  return { 
    ...loan, 
    peralatan: loan.peralatan_dipinjam || [] 
  }
}

/** 
 * deleteLoan - Dipakai di main.js
 */
export async function deleteLoan(loanId) {
  if (!loanId) throw new Error('loanId tidak valid')

  const { error } = await supabase
    .from('peminjaman')
    .delete()
    .eq('id_peminjaman', loanId)

  if (error) throw error
  return { success: true }
}