// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Menampilkan atau menyembunyikan pesan error
 */
function toggleErrorMessage(elementId, show) {
  const errorElement = document.getElementById(elementId);
  if (errorElement) {
    errorElement.style.display = show ? 'block' : 'none';
  }
}

/**
 * Format angka ribuan otomatis saat user mengetik
 */
function formatRibuan(input) {
  let value = input.value.replace(/\D/g, "");
  
  if (value.length > 0) {
    const numberValue = parseInt(value, 10);
    value = isNaN(numberValue) ? "" : numberValue.toLocaleString('id-ID');
  }
  
  input.value = value;
}

/**
 * Format angka ke format Rupiah
 */
function formatRupiah(angka) {
  return 'Rp ' + Math.round(angka).toLocaleString('id-ID');
}

/**
 * Format lama investasi menjadi Tahun dan Bulan
 */
function formatLamaInvestasi(totalPeriode, periodType) {
  if (periodType === 'bulan') {
    const tahun = Math.floor(totalPeriode / 12);
    const bulan = Math.round(totalPeriode % 12);
    return `${tahun} tahun ${bulan} bulan`;
  } else {
    return `${Math.round(totalPeriode)} tahun`;
  }
}

/**
 * Mengubah string Rupiah ke angka
 */
function parseRupiah(value) {
  return parseInt(value.replace(/\D/g, ""), 10) || 0;
}

// ============================================
// SELECTION FUNCTIONS
// ============================================

/**
 * Memilih periode investasi (Bulan/Tahun)
 */
function selectPeriod(element) {
  document.querySelectorAll('.period-option').forEach(el => {
    el.classList.remove('active');
  });
  element.classList.add('active');
}

/**
 * Memilih waktu setoran (Awal/Akhir Periode)
 */
function selectTiming(element) {
  document.querySelectorAll('.timing-option').forEach(el => {
    el.classList.remove('active');
  });
  element.classList.add('active');
}

// ============================================
// VALIDATION FUNCTIONS
// ============================================

/**
 * Validasi semua input form
 */
function validateInputs() {
  let isValid = true;

  // Validasi Uang Terkumpul
  const initialInvestment = parseRupiah(document.getElementById('initialInvestment').value);
  if (isNaN(initialInvestment) || initialInvestment < 0) {
    toggleErrorMessage('initialInvestmentError', true);
    isValid = false;
  } else {
    toggleErrorMessage('initialInvestmentError', false);
  }

  // Validasi Target Dana
  const targetDana = parseRupiah(document.getElementById('targetDana').value);
  if (isNaN(targetDana) || targetDana < 0) {
    toggleErrorMessage('targetDanaError', true);
    isValid = false;
  } else {
    toggleErrorMessage('targetDanaError', false);
  }

  // Validasi Lama Investasi
  const lamaInvestasi = parseInt(document.getElementById('lamaInvestasi').value, 10);
  if (isNaN(lamaInvestasi) || lamaInvestasi <= 0) {
    toggleErrorMessage('lamaInvestasiError', true);
    isValid = false;
  } else {
    toggleErrorMessage('lamaInvestasiError', false);
  }

  // Validasi Setoran per Periode
  const setoranPerPeriode = parseRupiah(document.getElementById('setoranPerPeriode').value);
  if (isNaN(setoranPerPeriode) || setoranPerPeriode <= 0) {
    toggleErrorMessage('setoranPerPeriodeError', true);
    isValid = false;
  } else {
    toggleErrorMessage('setoranPerPeriodeError', false);
  }

  // Validasi Return per Tahun
  const returnPerTahun = parseFloat(document.getElementById('returnPerTahun').value);
  if (isNaN(returnPerTahun) || returnPerTahun < 0) {
    toggleErrorMessage('returnPerTahunError', true);
    isValid = false;
  } else {
    toggleErrorMessage('returnPerTahunError', false);
  }

  return isValid;
}

// ============================================
// CALCULATION FUNCTIONS
// ============================================

/**
 * Menghitung nilai investasi dengan bunga majemuk
 * Formula: FV = PV(1+r)^n + PMT * [((1+r)^n - 1) / r] * (1 + r*type)
 * Dimana:
 * - PV = Present Value (uang awal)
 * - r = tingkat bunga per periode
 * - n = jumlah periode
 * - PMT = pembayaran per periode
 * - type = 1 untuk awal periode, 0 untuk akhir periode
 */
function calculateInvestment() {
  // Ambil nilai input
  const initialInvestment = parseRupiah(document.getElementById('initialInvestment').value);
  const lamaInvestasi = parseInt(document.getElementById('lamaInvestasi').value, 10);
  const setoranPerPeriode = parseRupiah(document.getElementById('setoranPerPeriode').value);
  const returnPerTahun = parseFloat(document.getElementById('returnPerTahun').value) / 100;
  
  // Ambil periode investasi
  const periodElement = document.querySelector('.period-option.active');
  const periodType = periodElement.getAttribute('data-value');
  
  // Ambil waktu setoran
  const timingElement = document.querySelector('.timing-option.active');
  const timingType = timingElement.getAttribute('data-value');
  
  // Hitung jumlah periode
  let totalPeriode;
  let returnPerPeriode;
  
  if (periodType === 'bulan') {
    totalPeriode = lamaInvestasi * 12;
    returnPerPeriode = returnPerTahun / 12;
  } else {
    totalPeriode = lamaInvestasi;
    returnPerPeriode = returnPerTahun;
  }
  
  // Tentukan tipe setoran (1 = awal periode, 0 = akhir periode)
  const paymentType = timingType === 'awal' ? 1 : 0;
  
  // Hitung future value dari uang awal
  const fvInitial = initialInvestment * Math.pow(1 + returnPerPeriode, totalPeriode);
  
  // Hitung future value dari setoran berkala
  let fvAnnuity = 0;
  if (returnPerPeriode === 0) {
    // Jika return 0%, gunakan formula sederhana
    fvAnnuity = setoranPerPeriode * totalPeriode;
  } else {
    // Gunakan formula future value of annuity
    fvAnnuity = setoranPerPeriode * 
                (Math.pow(1 + returnPerPeriode, totalPeriode) - 1) / returnPerPeriode * 
                (1 + returnPerPeriode * paymentType);
  }
  
  // Total hasil akhir
  const totalResult = fvInitial + fvAnnuity;
  
  // Hitung total investasi (uang yang disetorkan)
  const totalInvested = initialInvestment + (setoranPerPeriode * totalPeriode);
  
  // Hitung keuntungan
  const profit = totalResult - totalInvested;
  
  // Hitung persentase keuntungan
  const profitPercentage = totalInvested > 0 ? (profit / totalInvested) * 100 : 0;
  
  return {
    totalResult: totalResult,
    totalInvested: totalInvested,
    profit: profit,
    profitPercentage: profitPercentage,
    totalPeriode: totalPeriode,
    periodType: periodType,
    timingType: timingType,
    returnPerPeriode: returnPerPeriode,
    initialInvestment: initialInvestment,
    setoranPerPeriode: setoranPerPeriode,
    returnPerTahun: returnPerTahun
  };
}

/**
 * Menghitung saran investasi jika belum mencapai target
 */
function calculateSuggestions(calculation, targetDana) {
  const {
    totalResult,
    totalPeriode,
    periodType,
    returnPerPeriode,
    initialInvestment,
    setoranPerPeriode,
    returnPerTahun
  } = calculation;
  
  const suggestions = {};
  
  // Saran 1: Tingkatkan Setoran
  if (returnPerPeriode === 0) {
    suggestions.newSetoran = (targetDana - initialInvestment) / totalPeriode;
  } else {
    const numerator = targetDana - initialInvestment * Math.pow(1 + returnPerPeriode, totalPeriode);
    const denominator = (Math.pow(1 + returnPerPeriode, totalPeriode) - 1) / returnPerPeriode * 
                        (1 + returnPerPeriode * (calculation.timingType === 'awal' ? 1 : 0));
    suggestions.newSetoran = numerator / denominator;
  }
  
  // Saran 2: Tingkatkan Return
  // Menggunakan binary search untuk menemukan return yang tepat
  suggestions.newReturn = findRequiredReturn(
    initialInvestment,
    setoranPerPeriode,
    totalPeriode,
    targetDana,
    calculation.timingType === 'awal' ? 1 : 0,
    periodType
  );
  
  // Saran 3: Perpanjang Waktu
  suggestions.newPeriode = findRequiredPeriode(
    initialInvestment,
    setoranPerPeriode,
    returnPerPeriode,
    targetDana,
    calculation.timingType === 'awal' ? 1 : 0
  );
  
  // Format hasil saran
  suggestions.newSetoranFormatted = formatRupiah(suggestions.newSetoran);
  suggestions.newReturnFormatted = suggestions.newReturn.toFixed(2) + '%';
  suggestions.newPeriodeFormatted = formatLamaInvestasi(suggestions.newPeriode, periodType);
  
  return suggestions;
}

/**
 * Mencari return yang diperlukan menggunakan binary search
 */
function findRequiredReturn(pv, pmt, n, fv, paymentType, periodType) {
  let lowRate = 0;
  let highRate = 1; // 100%
  let tolerance = 0.0001;
  let iterations = 0;
  const maxIterations = 100;
  
  while (highRate - lowRate > tolerance && iterations < maxIterations) {
    const midRate = (lowRate + highRate) / 2;
    
    let calculatedFV;
    if (midRate === 0) {
      calculatedFV = pv + pmt * n;
    } else {
      const fvInitial = pv * Math.pow(1 + midRate, n);
      const fvAnnuity = pmt * (Math.pow(1 + midRate, n) - 1) / midRate * (1 + midRate * paymentType);
      calculatedFV = fvInitial + fvAnnuity;
    }
    
    if (calculatedFV < fv) {
      lowRate = midRate;
    } else {
      highRate = midRate;
    }
    
    iterations++;
  }
  
  const requiredRatePerPeriode = (lowRate + highRate) / 2;
  
  // Konversi ke return tahunan
  if (periodType === 'bulan') {
    return requiredRatePerPeriode * 12 * 100;
  } else {
    return requiredRatePerPeriode * 100;
  }
}

/**
 * Mencari periode yang diperlukan
 */
function findRequiredPeriode(pv, pmt, ratePerPeriode, fv, paymentType) {
  let lowPeriode = 0;
  let highPeriode = 1000;
  let tolerance = 0.01;
  let iterations = 0;
  const maxIterations = 100;
  
  while (highPeriode - lowPeriode > tolerance && iterations < maxIterations) {
    const midPeriode = (lowPeriode + highPeriode) / 2;
    
    let calculatedFV;
    if (ratePerPeriode === 0) {
      calculatedFV = pv + pmt * midPeriode;
    } else {
      const fvInitial = pv * Math.pow(1 + ratePerPeriode, midPeriode);
      const fvAnnuity = pmt * (Math.pow(1 + ratePerPeriode, midPeriode) - 1) / ratePerPeriode * 
                        (1 + ratePerPeriode * paymentType);
      calculatedFV = fvInitial + fvAnnuity;
    }
    
    if (calculatedFV < fv) {
      lowPeriode = midPeriode;
    } else {
      highPeriode = midPeriode;
    }
    
    iterations++;
  }
  
  return (lowPeriode + highPeriode) / 2;
}

// ============================================
// MAIN CALCULATION FUNCTION
// ============================================

/**
 * Fungsi utama untuk menghitung investasi
 */
function hitungInvestasi() {
  // Validasi input
  if (!validateInputs()) {
    document.getElementById('result').classList.remove('show');
    document.getElementById('saran').classList.remove('show');
    return;
  }
  
  // Hitung investasi
  const calculation = calculateInvestment();
  
  // Ambil target dana
  const targetDana = parseRupiah(document.getElementById('targetDana').value);
  
  // Tampilkan hasil
  displayResults(calculation, targetDana);
  
  // Tampilkan saran jika belum mencapai target
  if (targetDana > 0 && calculation.totalResult < targetDana) {
    const suggestions = calculateSuggestions(calculation, targetDana);
    displaySuggestions(calculation, suggestions, targetDana);
  } else {
    document.getElementById('saran').classList.remove('show');
  }
}

/**
 * Menampilkan hasil perhitungan
 */
function displayResults(calculation, targetDana) {
  const {
    totalResult,
    totalInvested,
    profit,
    profitPercentage,
    totalPeriode,
    periodType,
    timingType,
    initialInvestment
  } = calculation;
  
  // Update hasil
  document.getElementById('totalInvestasi').textContent = formatRupiah(totalInvested);
  document.getElementById('hasilAkhir').textContent = formatRupiah(totalResult);
  document.getElementById('detailInitial').textContent = formatRupiah(initialInvestment);
  document.getElementById('keuntungan').textContent = formatRupiah(profit);
  document.getElementById('persenKeuntungan').textContent = profitPercentage.toFixed(2) + '%';
  document.getElementById('detailPeriode').textContent = formatLamaInvestasi(totalPeriode, periodType);
  
  // Update waktu setoran
  const waktuSetor = timingType === 'awal' ? 'Awal Periode' : 'Akhir Periode';
  document.getElementById('detailWaktuSetor').textContent = waktuSetor;
  
  // Tampilkan hasil container
  document.getElementById('result').classList.add('show');
}

/**
 * Menampilkan saran investasi
 */
function displaySuggestions(calculation, suggestions, targetDana) {
  const {
    totalResult,
    setoranPerPeriode,
    returnPerTahun
  } = calculation;
  
  const kekurangan = targetDana - totalResult;
  
  // Update informasi kekurangan
  document.getElementById('target-display').textContent = formatRupiah(targetDana);
  document.getElementById('hasil-akhir-display').textContent = formatRupiah(totalResult);
  document.getElementById('kekurangan').textContent = formatRupiah(kekurangan);
  
  // Update Saran 1: Tingkatkan Setoran
  document.getElementById('return-sekarang').textContent = returnPerTahun.toFixed(2) + '%';
  document.getElementById('saran-setoran').textContent = suggestions.newSetoranFormatted;
  
  // Update Saran 2: Tingkatkan Return
  document.getElementById('setoran-sekarang').textContent = formatRupiah(setoranPerPeriode);
  document.getElementById('saran-return').textContent = suggestions.newReturnFormatted;
  
  // Update Saran 3: Perpanjang Waktu
  document.getElementById('setoran-sekarang-2').textContent = formatRupiah(setoranPerPeriode);
  document.getElementById('return-sekarang-2').textContent = returnPerTahun.toFixed(2) + '%';
  document.getElementById('saran-lama-investasi').textContent = suggestions.newPeriodeFormatted;
  
  // Tampilkan saran container
  document.getElementById('saran').classList.add('show');
}

// ============================================
// EVENT LISTENERS (Optional - for future enhancements)
// ============================================

// Tambahkan event listener untuk enter key pada input terakhir
document.addEventListener('DOMContentLoaded', function() {
  const returnInput = document.getElementById('returnPerTahun');
  if (returnInput) {
    returnInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        hitungInvestasi();
      }
    });
  }
});
