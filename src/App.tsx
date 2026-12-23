import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard, FolderKanban, UserCheck, School, BarChart3,
  Briefcase, CalendarCheck, Paperclip, SearchCheck, TrendingUp,
  ListChecks, Sparkles, FileText, ShieldCheck, Download,
  Plus, Trash2, Copy, Upload, Save, CheckCircle2, AlertTriangle,
  XCircle, HelpCircle, Mic, MicOff, ChevronRight, RefreshCw,
  Wand2, Eye, FileSpreadsheet, FileJson, Printer, Lock,
  Info, ArrowRight, Layers, BookOpen, Scale, Database, Menu, X
} from 'lucide-react';

// =============================================================================
// INITIAL DEFAULT PROJECT STATE (LOCAL-FIRST, 3-LAYER DATA PHILOSOPHY)
// =============================================================================
const STORAGE_KEY = 'MAGIC_MASTER_PROJECTS';
const AUTH_SESSION_KEY = 'MAGIC_MASTER_AUTH';
const AUTH_API_URL =
  'https://script.google.com/macros/s/AKfycbwZwlA5nI_MDQ2jSZiyxW9ko-rpHgFl0dLhKJEtH6S4gvMXrqyd-UhNU9qRkYOZ7sQn/exec';

async function authRequest(payload) {
  const response = await fetch(AUTH_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error('Authentication server error');
  }

  return response.json();
}

const VERIFIED_REGULATIONS = [
  'Permendikdasmen Nomor 28 Tahun 2026 (Acuan Utama Kepengawasan Sekolah — verifikasi nomor pasal pada dokumen resmi)'
];

const NAV_ITEMS = [
  { id: 'dashboard', label: '1. Dashboard', icon: LayoutDashboard, group: 'Utama' },
  { id: 'project', label: '2. Project', icon: FolderKanban, group: 'Utama' },
  { id: 'profil', label: '3. Profil Pengawas', icon: UserCheck, group: 'Data RAW' },
  { id: 'sekolah', label: '4. Sekolah Binaan', icon: School, group: 'Data RAW' },
  { id: 'datamutu', label: '5. Data Mutu', icon: BarChart3, group: 'Data RAW' },
  { id: 'program', label: '6. Program Kepengawasan', icon: Briefcase, group: 'Data RAW' },
  { id: 'kegiatan', label: '7. Kegiatan', icon: CalendarCheck, group: 'Data RAW' },
  { id: 'evidence', label: '8. Evidence Center', icon: Paperclip, group: 'Data RAW' },
  { id: 'temuan', label: '9. Temuan & Analisis', icon: SearchCheck, group: 'Analisis AI' },
  { id: 'evaluasi', label: '10. Evaluasi', icon: TrendingUp, group: 'Analisis AI' },
  { id: 'rtl', label: '11. RTL', icon: ListChecks, group: 'Analisis AI' },
  { id: 'magic', label: '12. Magic Report', icon: Sparkles, group: 'Laporan' },
  { id: 'editor', label: '13. Report Editor', icon: FileText, group: 'Laporan' },
  { id: 'qc', label: '14. Quality Control', icon: ShieldCheck, group: 'Laporan' },
  { id: 'export', label: '15. Export', icon: Download, group: 'Laporan' },
  { id: 'strategic', label: '17. Strategic Engine', icon: TrendingUp, group: 'Analisis AI' },
  { id: 'pengaturan', label: '16. Pengaturan', icon: Lock, group: 'Sistem' }
];

const UX_GUIDES = {
  dashboard: {
    enter: 'Pantau ringkasan sekolah binaan, kegiatan, evidence, dan Quality Score.',
    why: 'Memberikan gambaran cepat kesiapan laporan kepengawasan 2026.',
    ai: 'Menjalankan pipeline 6 AI Agent saat tombol MAGIC REPORT ditekan.'
  },
  project: {
    enter: 'Buat project baru, duplikasi, atau import/export file .JSON.',
    why: 'Seluruh data bersifat Local-First tanpa database server.',
    ai: 'Membaca dan menulis ke satu pusat PROJECT STATE.'
  },
  profil: {
    enter: 'Identitas lengkap pengawas, NIP, pangkat, instansi, dan periode laporan.',
    why: 'Digunakan pada BAB I dan BAB II laporan resmi.',
    ai: 'Memasukkan data identitas tanpa mengubahnya (RAW DATA).'
  },
  sekolah: {
    enter: 'Daftar sekolah binaan beserta NPSN, jenjang, kepala sekolah, guru, dan siswa.',
    why: 'Dasar pemetaan satuan pendidikan binaan.',
    ai: 'Menghitung total guru/siswa dan memetakan prioritas pengawasan.'
  },
  datamutu: {
    enter: 'Data indikator mutu (Rapor Pendidikan / supervisi), target, realisasi, dan masalah.',
    why: 'Menjadi dasar analisis gap dan prioritas program.',
    ai: 'Menautkan indikator mutu ke temuan dan Evidence ID.'
  },
  program: {
    enter: 'Program kepengawasan manajerial, akademik, pembinaan, dan pendampingan.',
    why: 'Menjadi kerangka kerja pada BAB III.',
    ai: 'Memetakan capaian target terhadap realisasi.'
  },
  kegiatan: {
    enter: 'Catatan kegiatan lapangan atau gunakan tombol dikte Voice to Data.',
    why: 'Bukti pelaksanaan pengawasan pada BAB IV.',
    ai: 'Mengubah suara menjadi teks catatan terstruktur.'
  },
  evidence: {
    enter: 'Daftar dokumen/foto/notulen pendukung lengkap dengan Evidence ID.',
    why: 'Menjamin prinsip Claim Traceability (klaim berbasis bukti).',
    ai: 'Menandai klaim tanpa evidence sebagai CLAIM WITHOUT EVIDENCE.'
  },
  temuan: {
    enter: 'Validasi temuan, akar masalah, dampak, dan prioritas.',
    why: 'Memastikan akurasi analisis sebelum masuk ke laporan.',
    ai: 'Memberi label status VERIFIED, INFERRED, atau MISSING.'
  },
  evaluasi: {
    enter: 'Target vs realisasi, faktor pendukung, kendala, dan rekomendasi.',
    why: 'Menghitung gap 2026 sebagai dasar Program 2027.',
    ai: 'Menjalankan Auto-Gap Engine secara otomatis.'
  },
  rtl: {
    enter: 'Rencana tindak lanjut, penanggung jawab, waktu, indikator, dan status.',
    why: 'Menutup gap dan temuan yang belum selesai.',
    ai: 'Memasukkan RTL ke dalam BAB VII.'
  },
  magic: {
    enter: 'Tekan tombol GENERATE LAPORAN (BAB I–IX).',
    why: 'Menyusun seluruh dokumen secara sistematis dan teraudit.',
    ai: 'Menjalankan 6 AI Agent berurutan dengan aturan Anti-Halusinasi.'
  },
  editor: {
    enter: 'Periksa dan sunting narasi BAB I hingga BAB IX serta Lampiran.',
    why: 'Layer laporan selalu dapat diedit oleh Pengawas Sekolah.',
    ai: 'Menyediakan bantuan AI Cek Data, Evidence, dan Regulasi.'
  },
  qc: {
    enter: 'Tinjau skor 100 poin dan tekan Setujui & Finalisasi Laporan.',
    why: 'Keputusan final tetap berada di tangan Pengawas (Human-in-the-Loop).',
    ai: 'Menilai kelengkapan evidence, data, konsistensi, dan analisis.'
  },
  export: {
    enter: 'Pilih format export: Word (.doc), Print/PDF, Excel (.csv), atau .JSON.',
    why: 'Menghasilkan dokumen siap cetak dan backup lokal.',
    ai: 'Menyusun ulang struktur laporan ke format pilihan Anda.'
  },
  pengaturan: {
    enter: 'Tinjau versi skema, status Local-First, dan Audit Log lokal.',
    why: 'Menjamin transparansi penyimpanan dan riwayat perubahan.',
    ai: 'Mencatat setiap aksi penting ke dalam Audit Log.'
  },
  strategic: {
    enter: 'Jalankan Strategic Orchestrator untuk menghitung Gap, Root Cause, Prioritas, RTL, dan Program 2027.',
    why: 'Memastikan Program 2027 diturunkan secara sah dari temuan dan kesenjangan tahun 2026.',
    ai: 'Menghitung AI Analytical Priority Score & memvalidasi orphan program.'
  }
};

const createDefaultProject = (name = 'Project Kepengawasan Baru') => ({
  id: `PRJ-${Date.now()}`,
  name,
  status: 'DRAFT', // DRAFT | ANALYZING | REVIEW | READY | FINAL
  updatedAt: new Date().toISOString(),
  // LAYER 1 — RAW DATA (Tidak boleh diubah oleh AI)
  profil: {
    nama: '',
    nip: '',
    pangkat: '',
    jabatan: '',
    instansi: '',
    kabupaten: '',
    provinsi: '',
    tahunLaporan: '2026',
    periode: ''
  },
  sekolah: [],
  dataMutu: [],
  program: [],
  kegiatan: [],
  evidence: [],
  // LAYER 2 — AI ANALYSIS
  temuan: [],
  evaluasi: [],
  rtl: [],
  // LAYER 3 — GENERATED REPORT (BAB I–IX + Lampiran)
  report: {},
  structuredReport: {
    version: 1,
    status: 'empty',
    chapters: {},
    versions: []
  },
  program2027: [],
  agentLogs: [],
  auditLog: [],
  lastGeneratedAt: null
});

const BAB_LIST_V13 = [
  'BAB I', 'BAB II', 'BAB III', 'BAB IV', 'BAB V',
  'BAB VI', 'BAB VII', 'BAB VIII', 'BAB IX', 'Lampiran'
];

const LocalAIProvider = {
  id: 'local-structured-provider',
  async generateStructured(taskName, payload) {
    return {
      success: true,
      task: taskName,
      timestamp: new Date().toISOString(),
      data: payload
    };
  }
};

const calculateQualityScore = (project) => {
  const profil = project?.profil || {};
  const sekolah = Array.isArray(project?.sekolah) ? project.sekolah : [];
  const dataMutu = Array.isArray(project?.dataMutu) ? project.dataMutu : [];
  const kegiatan = Array.isArray(project?.kegiatan) ? project.kegiatan : [];
  const evidence = Array.isArray(project?.evidence) ? project.evidence : [];
  const temuan = Array.isArray(project?.temuan) ? project.temuan : [];
  const evaluasi = Array.isArray(project?.evaluasi) ? project.evaluasi : [];
  const rtl = Array.isArray(project?.rtl) ? project.rtl : [];
  const reportKeys = Object.keys(project?.report || {});

  const hasProfil = profil.nama && profil.nip && profil.instansi;
  const struktur = Math.min(15, Math.round((reportKeys.length / 10) * 15));
  const kelengkapanData = Math.min(15, (hasProfil ? 3 : 0) + Math.min(4, sekolah.length * 2) + Math.min(4, dataMutu.length * 2) + Math.min(4, kegiatan.length * 2));
  const verifiedEvidence = evidence.filter(e => e.statusValidasi === 'VERIFIED').length;
  const evidenceScore = Math.min(20, verifiedEvidence * 5 + (evidence.length - verifiedEvidence) * 2);
  const linkedMutu = dataMutu.filter(m => m.evidenceIds && m.evidenceIds.length > 0).length;
  const konsistensi = dataMutu.length > 0 ? Math.min(15, Math.round((linkedMutu / dataMutu.length) * 15)) : 0;
  const analisisMutu = Math.min(15, temuan.length * 5 + Math.min(5, evaluasi.length * 2));
  const regulasi = reportKeys.includes('BAB I') ? 8 : (hasProfil ? 4 : 0);
  const rtlScore = Math.min(5, rtl.length * 2);
  const prog2027 = project?.program2027?.length > 0 ? 5 : (evaluasi.length > 0 ? 3 : 0);

  const total = struktur + kelengkapanData + evidenceScore + konsistensi + analisisMutu + regulasi + rtlScore + prog2027;
  let kategori = 'INCOMPLETE';
  let badgeColor = 'bg-red-100 text-red-700 border-red-200';
  let emoji = '🔴';
  if (total >= 90) {
    kategori = 'READY FOR FINAL REVIEW';
    badgeColor = 'bg-emerald-100 text-emerald-700 border-emerald-200';
    emoji = '🟢';
  } else if (total >= 80) {
    kategori = 'GOOD — MINOR REVISION';
    badgeColor = 'bg-amber-100 text-amber-700 border-amber-200';
    emoji = '🟡';
  } else if (total >= 70) {
    kategori = 'NEEDS REVISION';
    badgeColor = 'bg-orange-100 text-orange-700 border-orange-200';
    emoji = '🟠';
  }

  return {
    total,
    kategori,
    badgeColor,
    emoji,
    breakdown: [
      { label: 'Struktur Laporan (BAB I–IX)', score: struktur, max: 15 },
      { label: 'Kelengkapan Data RAW', score: kelengkapanData, max: 15 },
      { label: 'Evidence & Validasi', score: evidenceScore, max: 20 },
      { label: 'Konsistensi & Traceability', score: konsistensi, max: 15 },
      { label: 'Analisis Mutu & Temuan', score: analisisMutu, max: 15 },
      { label: 'Regulasi Terverifikasi', score: regulasi, max: 10 },
      { label: 'Rencana Tindak Lanjut (RTL)', score: rtlScore, max: 5 },
      { label: 'Program 2027 (Derived)', score: prog2027, max: 5 }
    ]
  };
};

// =============================================================================
// MAIN COMPONENT: APP
// =============================================================================
export default function App() {
  // Authentication State (sessionStorage — terpisah dari MAGIC_MASTER_PROJECTS)
  const [auth, setAuth] = useState(() => {
    try {
      const saved = sessionStorage.getItem(AUTH_SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.authenticated && (parsed.role === 'admin' || parsed.role === 'user')) {
          return {
            authenticated: true,
            role: parsed.role,
            username: parsed.username || null
          };
        }
      }
    } catch (e) {
      console.error('Failed to read auth session:', e);
    }
    return { authenticated: false, role: null, username: null };
  });
  const [authMode, setAuthMode] = useState('user'); // 'admin' | 'user'
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [showAdminPanel, setShowAdminPanel] = useState(() => {
    try {
      const saved = sessionStorage.getItem(AUTH_SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return Boolean(parsed?.authenticated && parsed?.role === 'admin');
      }
    } catch (e) {
      return false;
    }
    return false;
  });
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminUsersLoading, setAdminUsersLoading] = useState(false);
  const [adminUsersError, setAdminUsersError] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [createUserLoading, setCreateUserLoading] = useState(false);
  const [createUserMsg, setCreateUserMsg] = useState({ type: '', text: '' });
  const [showResetModal, setShowResetModal] = useState(false);

  // Local-First Projects State (Tanpa Sample Data)
  const [projects, setProjects] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to read localStorage:', e);
    }
    return [createDefaultProject('Project Kepengawasan Baru')];
  });

  const [activeProjectId, setActiveProjectId] = useState(() => projects[0]?.id);
  const [activePage, setActivePage] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [showAssistant, setShowAssistant] = useState(false);
  const [activeBab, setActiveBab] = useState('BAB I');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState('Semua perubahan tersimpan');
  const [showFinalizeModal, setShowFinalizeModal] = useState(false);
  const [selectedParagraphId, setSelectedParagraphId] = useState(null);
  const [inspectorTab, setInspectorTab] = useState('trace');
  const [a4Preview, setA4Preview] = useState(false);
  const fileInputRef = useRef(null);

  const project = useMemo(
    () => projects.find(p => p.id === activeProjectId) || projects[0] || createDefaultProject('Project Kepengawasan Baru'),
    [projects, activeProjectId]
  );

  useEffect(() => {
    setAutosaveStatus('Menyimpan...');
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
        setAutosaveStatus('Semua perubahan tersimpan');
      } catch (e) {
        console.error('Autosave error:', e);
        setAutosaveStatus('Gagal menyimpan lokal');
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [projects]);

  const qualityScore = useMemo(() => calculateQualityScore(project), [project]);

  const handleExportJSON = () => {
    const dataStr = JSON.stringify(project, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SUPERVISOR_AI_${project?.profil?.tahunLaporan || '2026'}_PROJECT.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Project berhasil diexport ke .JSON', 'success');
  };

  const notify = (message, type = 'info') => {
    setToast({ message: typeof message === 'string' ? message : String(message), type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchAdminUsers = async () => {
    setAdminUsersLoading(true);
    setAdminUsersError('');
    try {
      const res = await authRequest({ action: 'list-users' });
      if (res && res.success && Array.isArray(res.users)) {
        setAdminUsers(res.users);
      } else {
        setAdminUsersError(res?.message || 'Gagal memuat daftar user.');
      }
    } catch (err) {
      setAdminUsersError('Tidak dapat terhubung ke server autentikasi. Periksa koneksi internet atau konfigurasi Apps Script.');
    } finally {
      setAdminUsersLoading(false);
    }
  };

  useEffect(() => {
    if (auth.authenticated && auth.role === 'admin' && showAdminPanel) {
      fetchAdminUsers();
    }
  }, [auth.authenticated, auth.role, showAdminPanel]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    if (authMode === 'admin') {
      if (!loginPassword.trim()) {
        setLoginError('Password wajib diisi.');
        return;
      }
      setLoginLoading(true);
      try {
        const res = await authRequest({ action: 'admin-login', password: loginPassword });
        if (res && res.success && res.authenticated) {
          const nextAuth = { authenticated: true, role: 'admin', username: 'admin' };
          setAuth(nextAuth);
          sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(nextAuth));
          setShowAdminPanel(true);
          setLoginPassword('');
          setLoginUsername('');
        } else {
          setLoginError(res?.message || 'Password admin salah.');
        }
      } catch (err) {
        setLoginError('Tidak dapat terhubung ke server autentikasi. Periksa koneksi internet atau konfigurasi Apps Script.');
      } finally {
        setLoginLoading(false);
      }
    } else {
      if (!loginUsername.trim() || !loginPassword.trim()) {
        setLoginError('Username dan password wajib diisi.');
        return;
      }
      setLoginLoading(true);
      try {
        const res = await authRequest({
          action: 'login',
          username: loginUsername.trim(),
          password: loginPassword
        });
        if (res && res.success && res.authenticated) {
          const nextAuth = {
            authenticated: true,
            role: 'user',
            username: res.username || loginUsername.trim()
          };
          setAuth(nextAuth);
          sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(nextAuth));
          setShowAdminPanel(false);
          setActivePage('dashboard');
          setLoginPassword('');
          setLoginUsername('');
        } else {
          setLoginError(res?.message || 'Username atau password salah.');
        }
      } catch (err) {
        setLoginError('Tidak dapat terhubung ke server autentikasi. Periksa koneksi internet atau konfigurasi Apps Script.');
      } finally {
        setLoginLoading(false);
      }
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreateUserMsg({ type: '', text: '' });
    if (!newUsername.trim() || !newPassword.trim()) {
      setCreateUserMsg({ type: 'error', text: 'Username wajib diisi dan Password wajib diisi.' });
      return;
    }
    setCreateUserLoading(true);
    try {
      const res = await authRequest({
        action: 'create-user',
        username: newUsername.trim(),
        password: newPassword
      });
      if (res && res.success) {
        setCreateUserMsg({ type: 'success', text: res.message || 'User berhasil ditambahkan.' });
        setNewUsername('');
        setNewPassword('');
        fetchAdminUsers();
      } else {
        setCreateUserMsg({ type: 'error', text: res?.message || 'Gagal menambahkan user.' });
      }
    } catch (err) {
      setCreateUserMsg({
        type: 'error',
        text: 'Tidak dapat terhubung ke server autentikasi. Periksa koneksi internet atau konfigurasi Apps Script.'
      });
    } finally {
      setCreateUserLoading(false);
    }
  };

  const handleLogout = async () => {
    const uname = auth.username;
    try {
      if (uname) {
        await authRequest({ action: 'logout', username: uname });
      }
    } catch (err) {
      console.error('Logout tracking failed:', err);
    } finally {
      sessionStorage.removeItem(AUTH_SESSION_KEY);
      setAuth({ authenticated: false, role: null, username: null });
      setShowAdminPanel(false);
      setLoginError('');
      setLoginUsername('');
      setLoginPassword('');
    }
  };

  const handleConfirmResetData = () => {
    const emptyProj = createDefaultProject(project?.name || 'Project Kepengawasan Baru');
    setProjects([emptyProj]);
    setActiveProjectId(emptyProj.id);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([emptyProj]));
    } catch (e) {
      console.error('Reset storage error:', e);
    }
    setShowResetModal(false);
    notify('Seluruh data project berhasil dikosongkan.', 'success');
  };

  const updateProject = (updater) => {
    setProjects(prev =>
      prev.map(p => {
        if (p.id !== project.id) return p;
        const updated = typeof updater === 'function' ? updater(p) : updater;
        return { ...updated, updatedAt: new Date().toISOString() };
      })
    );
  };

  const appendAudit = (action, entityType, description) => {
    const entry = {
      id: `AUD-${Date.now()}`,
      timestamp: new Date().toISOString(),
      action,
      entityType,
      description
    };
    updateProject(p => ({ ...p, auditLog: [entry, ...(p.auditLog || [])].slice(0, 50) }));
  };

  const runMagicReport = () => {
    setActivePage('magic');
    setIsGenerating(true);
    setGenerationStep(1);
    updateProject(p => ({ ...p, status: 'ANALYZING' }));

    const steps = [
      'STEP 01 — Data Analyst: Membaca RAW DATA & memetakan baseline sekolah...',
      'STEP 02 — Regulation Agent: Memeriksa dasar hukum & istilah terverifikasi...',
      'STEP 03 — Supervision Analyst: Menganalisis Mutu, Masalah, Akar Masalah & GAP...',
      'STEP 04 — Evidence Agent: Menautkan klaim dengan Evidence ID (Traceability)...',
      'STEP 05 — Report Writer: Menyusun narasi formal BAB I–IX & Lampiran...',
      'STEP 06 — Quality Control: Melakukan audit 100 poin & menurunkan Program 2027...'
    ];

    const logs = [];
    let current = 0;

    const timer = setInterval(async () => {
      if (current < steps.length) {
        logs.push({ time: new Date().toLocaleTimeString(), text: steps[current] });
        setGenerationStep(current + 1);
        current++;
      } else {
        clearInterval(timer);
        await LocalAIProvider.generateStructured('magic_report', { projectId: project.id });
        const { report, derivedProgram2027 } = generateStructuredReport(project);
        const structuredReport = buildStructuredReportV13({ ...project, program2027: derivedProgram2027 }, report);
        const newScore = calculateQualityScore({ ...project, report, program2027: derivedProgram2027 });
        updateProject(p => ({
          ...p,
          report,
          structuredReport,
          program2027: derivedProgram2027,
          agentLogs: logs,
          lastGeneratedAt: new Date().toISOString(),
          status: newScore.total >= 90 ? 'READY' : 'REVIEW'
        }));
        appendAudit('MAGIC_REPORT_RUN', 'report', `Magic Report v1.3 selesai (Versi ${structuredReport.version}) — Quality Score ${newScore.total}/100`);
        setIsGenerating(false);
        notify(`Magic Report selesai! Quality Score: ${newScore.total}/100 (${newScore.kategori})`, 'success');
      }
    }, 450);
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(ev.target.result);
        if (!imported.profil || !imported.sekolah) {
          throw new Error('Struktur JSON tidak valid');
        }
        const newId = `PRJ-${Date.now()}`;
        const newProj = { ...imported, id: newId, name: `${imported.name || 'Imported Project'} (Imported)` };
        setProjects(prev => [newProj, ...prev]);
        setActiveProjectId(newId);
        notify('Project JSON berhasil diimport!', 'success');
      } catch (err) {
        notify('Gagal membaca file JSON: ' + err.message, 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleExportWord = () => {
    const html = buildPrintableReportHTML(project);
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan_Kepengawasan_${project.profil.tahunLaporan}.doc`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Dokumen Word (.doc) berhasil diunduh', 'success');
  };

  const handlePrintPDF = () => {
    const html = buildPrintableReportHTML(project);
    const printWin = window.open('', '_blank', 'width=900,height=700');
    if (!printWin) {
      notify('Izinkan pop-up browser untuk membuka pratinjau Print / PDF.', 'error');
      return;
    }
    printWin.document.open();
    printWin.document.write(html);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
      printWin.print();
    }, 300);
  };

  const handleExportCSV = () => {
    const rows = [
      ['Nama Sekolah', 'NPSN', 'Jenjang', 'Kepala Sekolah', 'Guru', 'Siswa', 'Prioritas'],
      ...(project.sekolah || []).map(s => [s.nama, s.npsn, s.jenjang, s.kepalaSekolah, s.jumlahGuru, s.jumlahSiswa, s.statusPrioritas])
    ];
    const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rekap_Sekolah_Binaan_${project.profil.tahunLaporan}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Excel Rekap (.csv) berhasil diunduh', 'success');
  };

  const startVoiceToData = (onResult) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      notify('Browser Anda tidak mendukung fitur Voice Recognition (gunakan Chrome/Edge).', 'error');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onResult(transcript);
      setIsListening(false);
      notify('Suara berhasil diubah menjadi teks!', 'success');
    };
    recognition.onerror = () => {
      setIsListening(false);
      notify('Terjadi kendala saat merekam suara.', 'error');
    };
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const guide = UX_GUIDES[activePage] || UX_GUIDES.dashboard;

  const renderPageContent = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-indigo-900 via-blue-900 to-slate-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-indigo-200 text-xs font-medium mb-3">
                    <Lock className="w-3 h-3" /> Local-First • Multi-Agent Architecture
                  </span>
                  <h2 className="text-2xl md:text-3xl font-bold tracking-tight">AGEN SUPERVISOR AI</h2>
                  <p className="text-blue-200 text-sm md:text-base mt-1">Asisten Cerdas Penyusunan Laporan Kepengawasan • {project.name}</p>
                  <p className="text-xs text-slate-300 mt-2">Status Proyek: <span className="font-semibold text-white px-2 py-0.5 bg-white/15 rounded">{project.status}</span> • {autosaveStatus}</p>
                </div>
                <button
                  onClick={runMagicReport}
                  className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-bold px-6 py-3.5 rounded-xl shadow-lg transition transform active:scale-95 shrink-0"
                >
                  <Wand2 className="w-5 h-5" />
                  MAGIC REPORT
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <div className="text-xs font-medium text-slate-500 uppercase">Sekolah Binaan</div>
                <div className="text-2xl font-bold text-slate-800 mt-1">{(project.sekolah || []).length}</div>
                <div className="text-xs text-emerald-600 mt-1">{(project.sekolah || []).reduce((a, b) => a + Number(b.jumlahGuru || 0), 0)} Guru</div>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <div className="text-xs font-medium text-slate-500 uppercase">Kegiatan &amp; Temuan</div>
                <div className="text-2xl font-bold text-slate-800 mt-1">{(project.kegiatan || []).length} / {(project.temuan || []).length}</div>
                <div className="text-xs text-blue-600 mt-1">Tahun {project.profil?.tahunLaporan || '2026'}</div>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <div className="text-xs font-medium text-slate-500 uppercase">Evidence Center</div>
                <div className="text-2xl font-bold text-slate-800 mt-1">{(project.evidence || []).length}</div>
                <div className="text-xs text-emerald-600 mt-1">{(project.evidence || []).filter(e => e.statusValidasi === 'VERIFIED').length} Verified</div>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <div className="text-xs font-medium text-slate-500 uppercase">Quality Score</div>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl font-bold text-slate-800">{qualityScore.total}</span>
                  <span className="text-sm text-slate-400">/ 100</span>
                </div>
                <span className={`inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${qualityScore.badgeColor}`}>
                  {qualityScore.emoji} {qualityScore.kategori}
                </span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600" />
                Arsitektur Alur Kerja 3 Lapisan
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 mb-1">LAYER 1 — RAW DATA</div>
                  <p className="text-sm text-slate-700 font-medium">Data asli pengguna (tidak diubah AI)</p>
                  <button onClick={() => setActivePage('sekolah')} className="mt-3 text-xs text-indigo-600 font-semibold flex items-center gap-1 hover:underline">
                    Kelola Data Mentah <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
                <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-100">
                  <div className="text-xs font-bold text-indigo-600 mb-1">LAYER 2 — AI ANALYSIS</div>
                  <p className="text-sm text-slate-700 font-medium">Temuan, Evidence, Gap &amp; RTL</p>
                  <button onClick={() => setActivePage('evaluasi')} className="mt-3 text-xs text-indigo-600 font-semibold flex items-center gap-1 hover:underline">
                    Lihat Evaluasi &amp; Gap <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
                <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-100">
                  <div className="text-xs font-bold text-emerald-700 mb-1">LAYER 3 — GENERATED REPORT</div>
                  <p className="text-sm text-slate-700 font-medium">BAB I–IX &amp; Program 2027</p>
                  <button onClick={() => setActivePage('editor')} className="mt-3 text-xs text-emerald-700 font-semibold flex items-center gap-1 hover:underline">
                    Buka Report Editor <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'project':
        return (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => {
                  const p = createDefaultProject(`Project Kepengawasan ${new Date().getFullYear()} #${projects.length + 1}`);
                  setProjects(prev => [p, ...prev]);
                  setActiveProjectId(p.id);
                  notify('Project baru dibuat!', 'success');
                }}
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium"
              >
                <Plus className="w-4 h-4" /> Project Baru
              </button>
              <button
                onClick={handleExportJSON}
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium"
              >
                <FileJson className="w-4 h-4" /> Export .JSON
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-lg text-sm font-medium"
              >
                <Upload className="w-4 h-4" /> Import .JSON
              </button>
              <input type="file" ref={fileInputRef} accept=".json" onChange={handleImportJSON} className="hidden" />
            </div>

            <div className="grid gap-4">
              {projects.map(p => (
                <div key={p.id} className={`p-5 rounded-xl border transition ${p.id === activeProjectId ? 'bg-indigo-50/40 border-indigo-400 shadow-sm' : 'bg-white border-slate-200'}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-800">{p.name}</h3>
                        {p.id === activeProjectId && (
                          <span className="text-[10px] bg-indigo-600 text-white px-2 py-0.5 rounded-full font-semibold">AKTIF</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        ID: {p.id} • {(p.sekolah || []).length} Sekolah • {(p.evidence || []).length} Evidence • Update: {new Date(p.updatedAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {p.id !== activeProjectId && (
                        <button onClick={() => setActiveProjectId(p.id)} className="px-3 py-1.5 text-xs font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                          Buka
                        </button>
                      )}
                      <button
                        onClick={() => {
                          const dup = { ...p, id: `PRJ-${Date.now()}`, name: `${p.name} (Salinan)` };
                          setProjects(prev => [dup, ...prev]);
                          notify('Project diduplikasi', 'info');
                        }}
                        className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg" title="Duplikasi"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      {projects.length > 1 && (
                        <button
                          onClick={() => {
                            const filtered = projects.filter(item => item.id !== p.id);
                            setProjects(filtered);
                            if (activeProjectId === p.id) setActiveProjectId(filtered[0].id);
                            notify('Project dihapus', 'info');
                          }}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'profil':
        return (
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm max-w-3xl space-y-4">
            <h3 className="font-bold text-slate-800">Identitas Pengawas Sekolah (RAW DATA)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { key: 'nama', label: 'Nama Lengkap' },
                { key: 'nip', label: 'NIP' },
                { key: 'pangkat', label: 'Pangkat / Golongan' },
                { key: 'jabatan', label: 'Jabatan' },
                { key: 'instansi', label: 'Instansi' },
                { key: 'kabupaten', label: 'Kabupaten / Kota' },
                { key: 'provinsi', label: 'Provinsi' },
                { key: 'tahunLaporan', label: 'Tahun Laporan' },
                { key: 'periode', label: 'Periode Kepengawasan' }
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{field.label}</label>
                  <input
                    type="text"
                    value={project.profil?.[field.key] || ''}
                    onChange={(e) =>
                      updateProject((p) => ({
                        ...p,
                        profil: { ...p.profil, [field.key]: e.target.value }
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        );

      case 'sekolah':
        return <SekolahPage project={project} updateProject={updateProject} notify={notify} />;

      case 'datamutu':
        return <DataMutuPage project={project} updateProject={updateProject} notify={notify} />;

      case 'program':
        return <ProgramPage project={project} updateProject={updateProject} notify={notify} />;

      case 'kegiatan':
        return (
          <KegiatanPage
            project={project}
            updateProject={updateProject}
            notify={notify}
            startVoiceToData={startVoiceToData}
            isListening={isListening}
          />
        );

      case 'evidence':
        return <EvidencePage project={project} updateProject={updateProject} notify={notify} />;

      case 'temuan':
        return <TemuanAnalisisPage project={project} updateProject={updateProject} notify={notify} />;

      case 'evaluasi':
        return <EvaluasiPage project={project} updateProject={updateProject} notify={notify} />;

      case 'rtl':
        return <RTLPage project={project} updateProject={updateProject} notify={notify} />;

      case 'magic':
        return (
          <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm text-center space-y-6">
            <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mx-auto">
              <Sparkles className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Magic Report Engine</h2>
              <p className="text-sm text-slate-500 mt-1">
                Menjalankan 6 AI Agent berurutan untuk menyusun BAB I–IX, Lampiran, dan Program Kerja 2027.
              </p>
            </div>
            <button
              onClick={runMagicReport}
              disabled={isGenerating}
              className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 disabled:opacity-60 text-white font-bold px-8 py-3.5 rounded-xl shadow-lg transition"
            >
              {isGenerating ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Wand2 className="w-5 h-5" />}
              {isGenerating ? `Menjalankan Agent ${generationStep} / 6...` : 'GENERATE LAPORAN (BAB I–IX)'}
            </button>
            {(project.agentLogs || []).length > 0 && (
              <div className="text-left bg-slate-950 text-emerald-400 font-mono text-xs p-4 rounded-xl space-y-1.5 max-h-60 overflow-y-auto">
                {project.agentLogs.map((l, i) => (
                  <div key={i}><span className="text-slate-500">[{l.time}]</span> {l.text}</div>
                ))}
              </div>
            )}
            {Object.keys(project.report || {}).length > 0 && (
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <button onClick={() => setActivePage('editor')} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700">
                  Buka Report Editor
                </button>
                <button onClick={() => setActivePage('qc')} className="px-4 py-2 bg-slate-100 text-slate-800 rounded-lg text-xs font-semibold hover:bg-slate-200">
                  Lihat Quality Control
                </button>
              </div>
            )}
          </div>
        );

      case 'editor':
        return (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-3 bg-white rounded-xl border border-slate-200 p-3 space-y-1 h-fit">
              <div className="text-[11px] font-bold text-slate-500 uppercase px-2 py-1">Struktur Laporan</div>
              {BAB_LIST_V13.map((bab) => (
                <button
                  key={bab}
                  onClick={() => setActiveBab(bab)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between ${activeBab === bab ? 'bg-indigo-600 text-white' : 'hover:bg-slate-100 text-slate-700'}`}
                >
                  <span>{bab}</span>
                  {project.report?.[bab] ? <CheckCircle2 className="w-3.5 h-3.5 opacity-80" /> : <XCircle className="w-3.5 h-3.5 opacity-40" />}
                </button>
              ))}
            </div>
            <div className="xl:col-span-9 bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-slate-800">{activeBab}</h3>
                <div className="flex gap-2">
                  <button onClick={runMagicReport} className="text-xs bg-slate-100 hover:bg-indigo-50 text-slate-700 px-3 py-1.5 rounded-lg font-medium">
                    Regenerate
                  </button>
                  <button onClick={() => setA4Preview(!a4Preview)} className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-lg font-semibold">
                    {a4Preview ? 'Mode Edit' : 'A4 Preview'}
                  </button>
                </div>
              </div>
              <textarea
                value={project.report?.[activeBab] || ''}
                onChange={(e) => updateProject((p) => ({ ...p, report: { ...p.report, [activeBab]: e.target.value } }))}
                placeholder={`Konten ${activeBab} belum digenerate. Jalankan Magic Report atau tulis manual di sini.`}
                rows={16}
                className="w-full p-4 border border-slate-200 rounded-lg text-sm font-serif leading-relaxed focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        );

      case 'qc':
        return (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="text-sm font-bold text-slate-500 uppercase">Report Quality Score</h3>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-5xl font-extrabold text-slate-900">{qualityScore.total}</span>
                  <span className="text-xl text-slate-400">/ 100</span>
                </div>
                <span className={`inline-block mt-3 text-xs font-bold px-3 py-1 rounded-full border ${qualityScore.badgeColor}`}>
                  {qualityScore.emoji} {qualityScore.kategori}
                </span>
              </div>
              <div className="text-sm text-slate-600 max-w-md space-y-3">
                <p>Prioritas penilaian adalah <strong>Evidence &gt; Data &gt; Konsistensi &gt; Analisis &gt; Narasi</strong>.</p>
                <button
                  onClick={() => setShowFinalizeModal(true)}
                  className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-lg transition"
                >
                  <CheckCircle2 className="w-4 h-4" /> Setujui &amp; Finalisasi Laporan
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {qualityScore.breakdown.map(item => {
                const pct = Math.round((item.score / item.max) * 100);
                return (
                  <div key={item.label} className="bg-white p-4 rounded-xl border border-slate-200">
                    <div className="flex justify-between text-sm font-medium text-slate-700 mb-2">
                      <span>{item.label}</span>
                      <span className="font-bold">{item.score} / {item.max}</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${pct >= 80 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'export':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button onClick={handleExportWord} className="bg-white p-6 rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-md transition text-left">
              <FileText className="w-8 h-8 text-blue-600 mb-3" />
              <div className="font-bold text-slate-800">Word (.doc)</div>
              <p className="text-xs text-slate-500 mt-1">Export laporan BAB I–IX siap edit di Microsoft Word.</p>
            </button>
            <button onClick={handlePrintPDF} className="bg-white p-6 rounded-xl border border-slate-200 hover:border-red-400 hover:shadow-md transition text-left">
              <Printer className="w-8 h-8 text-red-600 mb-3" />
              <div className="font-bold text-slate-800">Print / PDF</div>
              <p className="text-xs text-slate-500 mt-1">Cetak halaman atau simpan sebagai dokumen PDF.</p>
            </button>
            <button onClick={handleExportCSV} className="bg-white p-6 rounded-xl border border-slate-200 hover:border-emerald-400 hover:shadow-md transition text-left">
              <FileSpreadsheet className="w-8 h-8 text-emerald-600 mb-3" />
              <div className="font-bold text-slate-800">Excel Rekap (.csv)</div>
              <p className="text-xs text-slate-500 mt-1">Export rekap data sekolah binaan ke spreadsheet.</p>
            </button>
            <button onClick={handleExportJSON} className="bg-white p-6 rounded-xl border border-slate-200 hover:border-indigo-400 hover:shadow-md transition text-left">
              <FileJson className="w-8 h-8 text-indigo-600 mb-3" />
              <div className="font-bold text-slate-800">JSON Project</div>
              <p className="text-xs text-slate-500 mt-1">Backup penuh PROJECT STATE untuk dibuka kembali nanti.</p>
            </button>
          </div>
        );

      case 'strategic':
        return (
          <StrategicEnginePage
            project={project}
            updateProject={updateProject}
            notify={notify}
            runStrategicAnalysisV14={runStrategicAnalysisV14}
          />
        );

      case 'pengaturan':
        return (
          <div className="space-y-6 max-w-3xl">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-800">Pengaturan Sistem &amp; Arsitektur</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 uppercase">Schema Version</div>
                  <div className="font-mono font-bold text-slate-800 mt-1">1.0.0</div>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 uppercase">Storage Engine</div>
                  <div className="font-bold text-emerald-700 mt-1">Local-First (localStorage + .JSON)</div>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 uppercase">Regulasi Utama</div>
                  <div className="font-semibold text-slate-800 mt-1">Permendikdasmen No. 28 Tahun 2026</div>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 uppercase">Anti-Halusinasi Engine</div>
                  <div className="font-bold text-indigo-700 mt-1">Aktif (Human-in-the-Loop)</div>
                </div>
              </div>
              <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-3">
                <button
                  onClick={handleExportJSON}
                  className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-xs font-semibold"
                >
                  <FileJson className="w-4 h-4" /> Backup Proyek Sekarang (.JSON)
                </button>
                <button
                  type="button"
                  onClick={() => setShowResetModal(true)}
                  className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-xs font-semibold"
                >
                  <Trash2 className="w-4 h-4" /> RESET DATA
                </button>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-800 mb-3 text-sm">Audit Log Lokal ({(project.auditLog || []).length})</h3>
              {(project.auditLog || []).length === 0 ? (
                <p className="text-xs text-slate-500">Belum ada aktivitas audit tercatat.</p>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto text-xs">
                  {project.auditLog.map(log => (
                    <div key={log.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <span className="font-medium text-slate-700">[{log.action}] {log.description}</span>
                      <span className="text-slate-400 font-mono">{new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // ===========================================================================
  // AUTHENTICATION GATE (TANPA SIDEBAR / MENU APLIKASI)
  // ===========================================================================
  if (!auth.authenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
          <div className="bg-gradient-to-r from-indigo-900 via-blue-900 to-slate-900 p-6 text-white text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center mx-auto">
              <Sparkles className="w-6 h-6 text-amber-400" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">LOGIN MAGIC MASTER</h1>
            <p className="text-xs text-blue-200">AGEN SUPERVISOR AI • Sistem Autentikasi</p>
          </div>

          <div className="p-6 space-y-5">
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => { setAuthMode('admin'); setLoginError(''); }}
                className={`py-2 text-xs font-bold rounded-lg transition ${authMode === 'admin' ? 'bg-indigo-600 text-white shadow' : 'text-slate-600 hover:text-slate-900'}`}
              >
                ADMIN
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode('user'); setLoginError(''); }}
                className={`py-2 text-xs font-bold rounded-lg transition ${authMode === 'user' ? 'bg-indigo-600 text-white shadow' : 'text-slate-600 hover:text-slate-900'}`}
              >
                USER
              </button>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {authMode === 'admin' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Username Admin</label>
                  <input
                    type="text"
                    value="admin"
                    readOnly
                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-slate-50 text-slate-500 font-mono"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Username</label>
                  <input
                    type="text"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    placeholder="Masukkan username"
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Password</label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              {loginError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-bold transition"
              >
                {loginLoading ? 'MEMPROSES LOGIN...' : authMode === 'admin' ? 'LOGIN ADMIN' : 'LOGIN USER'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // ADMIN PANEL (ROLE GUARD: HANYA UNTUK auth.role === 'admin')
  // ===========================================================================
  if (showAdminPanel && auth.role === 'admin') {
    return (
      <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
        <header className="bg-slate-900 text-white px-4 md:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-amber-400" />
            <div>
              <h1 className="font-bold text-base">ADMIN PANEL</h1>
              <p className="text-[11px] text-slate-300">MAGIC MASTER — AGEN SUPERVISOR AI</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAdminPanel(false)}
              className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-lg"
            >
              MASUK KE MAGIC MASTER
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-lg"
            >
              Logout
            </button>
          </div>
        </header>

        <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-6">
          {/* A. Tambah User */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-800 text-base">Tambah User</h2>
            <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Username</label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="Username baru"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Password user"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={createUserLoading}
                  className="w-full py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-bold"
                >
                  {createUserLoading ? 'MENYIMPAN USER...' : 'TAMBAH USER'}
                </button>
              </div>
            </form>
            {createUserMsg.text && (
              <div className={`p-3 rounded-lg text-xs font-medium border ${createUserMsg.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
                {createUserMsg.text}
              </div>
            )}
          </div>

          {/* B. Daftar User */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold text-slate-800 text-base">DAFTAR USER</h2>
              <button
                type="button"
                onClick={fetchAdminUsers}
                disabled={adminUsersLoading}
                className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-lg disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${adminUsersLoading ? 'animate-spin' : ''}`} />
                REFRESH
              </button>
            </div>
            {adminUsersError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {adminUsersError}
              </div>
            )}
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 uppercase text-slate-600 border-b">
                  <tr>
                    <th className="px-4 py-3">No</th>
                    <th className="px-4 py-3">Username</th>
                    <th className="px-4 py-3">Login Terakhir</th>
                    <th className="px-4 py-3">Logout Terakhir</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {adminUsersLoading ? (
                    <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-400">Memuat daftar user...</td></tr>
                  ) : adminUsers.length === 0 ? (
                    <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-400">Belum ada user terdaftar.</td></tr>
                  ) : (
                    adminUsers.map((u, idx) => (
                      <tr key={`${u.username}-${idx}`}>
                        <td className="px-4 py-3 font-mono">{u.no ?? idx + 1}</td>
                        <td className="px-4 py-3 font-semibold text-slate-800">{u.username}</td>
                        <td className="px-4 py-3 font-mono text-slate-600">{u.login || '-'}</td>
                        <td className="px-4 py-3 font-mono text-slate-600">{u.logout || '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row text-slate-800 font-sans">
      {/* Mobile Header */}
      <div className="md:hidden bg-slate-900 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <span className="font-bold text-sm tracking-wide">AGEN SUPERVISOR AI</span>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-1.5 rounded-lg hover:bg-white/10">
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`${mobileMenuOpen ? 'fixed inset-0 z-40 flex' : 'hidden'} md:flex md:w-64 bg-slate-900 text-slate-300 flex-col shrink-0 md:sticky md:top-0 md:h-screen`}>
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-white font-bold text-base">
              <Sparkles className="w-5 h-5 text-amber-400" />
              AGEN SUPERVISOR AI
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Create by Andri Ganda Saputra, S.St</p>
          </div>
          <button onClick={() => setMobileMenuOpen(false)} className="md:hidden text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {NAV_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            const prevGroup = idx > 0 ? NAV_ITEMS[idx - 1].group : null;
            return (
              <div key={item.id}>
                {item.group !== prevGroup && (
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-3 pt-3 pb-1">
                    {item.group}
                  </div>
                )}
                <button
                  onClick={() => { setActivePage(item.id); setMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition ${activePage === item.id ? 'bg-indigo-600 text-white shadow' : 'hover:bg-slate-800 hover:text-white'}`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              </div>
            );
          })}
        </nav>
        <div className="p-3 border-t border-slate-800 text-[10px] text-slate-500 text-center">
          #Sahabatguru #sahabatpendidikan
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 md:px-8 py-4 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
          <div>
            <h1 className="text-lg font-bold text-slate-800">
              {NAV_ITEMS.find(n => n.id === activePage)?.label}
            </h1>
            <p className="text-xs text-slate-500 truncate max-w-md">{project?.name} • <span className="text-emerald-600 font-medium">{autosaveStatus}</span></p>
          </div>
          <div className="flex items-center gap-2">
            {auth.role === 'admin' && (
              <button
                type="button"
                onClick={() => setShowAdminPanel(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-3 py-1.5 rounded-lg transition"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Admin Panel
              </button>
            )}
            <button
              onClick={() => setShowAssistant(!showAssistant)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 px-3 py-1.5 rounded-lg transition"
            >
              <Wand2 className="w-3.5 h-3.5" /> Bantu Saya
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-3 py-1.5 rounded-lg transition"
            >
              Logout
            </button>
          </div>
        </header>

        <div className="flex-1 p-4 md:p-8 space-y-6">
          {showAssistant && guide && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p><strong>Apa yang perlu dimasukkan:</strong> {guide.enter}</p>
                <p><strong>Mengapa diperlukan:</strong> {guide.why}</p>
                <p><strong>Apa yang dilakukan AI:</strong> {guide.ai}</p>
              </div>
              <button onClick={() => setShowAssistant(false)} className="text-amber-700 hover:text-amber-900">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          {renderPageContent()}
        </div>
      </main>

      {/* Modal Konfirmasi Finalisasi (Human-in-the-Loop) */}
      {showFinalizeModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-lg">
              <ShieldCheck className="w-6 h-6" /> Konfirmasi Finalisasi Laporan
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Apakah Anda yakin laporan telah diperiksa dan siap difinalkan? Setelah disetujui, status proyek akan berubah menjadi <strong>FINAL</strong> atas keputusan Pengawas Sekolah.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowFinalizeModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  updateProject(p => ({ ...p, status: 'FINAL' }));
                  appendAudit('FINALIZE_REPORT', 'project', 'Laporan disetujui & difinalisasi oleh Pengawas Sekolah.');
                  setShowFinalizeModal(false);
                  notify('Laporan telah disetujui dan difinalisasi oleh Pengawas Sekolah!', 'success');
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
              >
                Ya, Finalisasi Sekarang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Reset Data */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-2 text-red-700 font-bold text-lg">
              <AlertTriangle className="w-6 h-6" /> RESET DATA
            </div>
            <div className="text-sm text-slate-600 space-y-2 leading-relaxed">
              <p>Apakah Anda yakin ingin menghapus seluruh data project ini?</p>
              <p className="text-xs font-semibold text-slate-700">Semua data:</p>
              <ul className="list-disc list-inside text-xs text-slate-600 space-y-0.5">
                <li>Sekolah</li>
                <li>Data Mutu</li>
                <li>Program</li>
                <li>Kegiatan</li>
                <li>Evidence</li>
                <li>Temuan</li>
                <li>Evaluasi</li>
                <li>RTL</li>
                <li>Report</li>
              </ul>
              <p>akan dikosongkan.</p>
              <p className="text-xs font-semibold text-red-600">Tindakan ini tidak dapat dibatalkan.</p>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                BATAL
              </button>
              <button
                type="button"
                onClick={handleConfirmResetData}
                className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg"
              >
                RESET DATA
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white flex items-center gap-2 ${toast.type === 'success' ? 'bg-emerald-600' : toast.type === 'error' ? 'bg-red-600' : 'bg-slate-800'}`}>
          <Info className="w-4 h-4" />
          {String(toast.message || '')}
        </div>
      )}
    </div>
  );
}

// =============================================================================
// REPORT ENGINE v1.3: STRUCTURED CHAPTERS, SECTIONS, PARAGRAPHS & CONSISTENCY
// =============================================================================
const buildStructuredReportV13 = (project, flatReport) => {
  const existingChapters = project.structuredReport?.chapters || {};
  const nextChapters = {};

  BAB_LIST_V13.forEach((bab) => {
    const rawText = flatReport[bab] || '';
    const prevChapter = existingChapters[bab];
    const prevParagraphs = prevChapter?.paragraphs || [];

    const chunks = rawText
      .split(/\n\n+/)
      .map((t) => t.trim())
      .filter(Boolean);

    const paragraphs = chunks.map((text, idx) => {
      const existingLocked = prevParagraphs[idx]?.locked ? prevParagraphs[idx] : null;
      if (existingLocked) return existingLocked;

      const matchedEvidence = (project.evidence || [])
        .filter((ev) => text.includes(ev.id))
        .map((ev) => ev.id);

      const hasWarning = text.includes('CLAIM WITHOUT EVIDENCE') || text.includes('[DATA BELUM TERSEDIA]') || text.includes('REGULATION REFERENCE NOT VERIFIED');

      return {
        id: `${bab.replace(/\s+/g, '-')}-P${idx + 1}`,
        order: idx + 1,
        text,
        evidenceIds: matchedEvidence,
        sourceIds: matchedEvidence.length > 0 ? ['STATE-VERIFIED'] : ['PROJECT-RAW'],
        status: hasWarning ? 'needs_review' : (matchedEvidence.length > 0 ? 'supported' : 'needs_review'),
        generatedBy: 'ai',
        locked: false,
        updatedAt: new Date().toISOString()
      };
    });

    nextChapters[bab] = {
      id: bab,
      title: bab,
      paragraphs,
      status: prevChapter?.status === 'edited' ? 'edited' : 'generated',
      completeness: paragraphs.length > 0 ? 100 : 0,
      lastGeneratedAt: new Date().toISOString()
    };
  });

  const nextVersion = (project.structuredReport?.version || 0) + 1;
  const versionEntry = {
    version: nextVersion,
    createdAt: new Date().toISOString(),
    description: `Generate / Sync v${nextVersion} (BAB I–IX)`,
    snapshot: nextChapters
  };

  return {
    version: nextVersion,
    status: 'ready_for_human_review',
    chapters: nextChapters,
    versions: [versionEntry, ...(project.structuredReport?.versions || [])].slice(0, 10)
  };
};

const validateCrossChapterConsistency = (project) => {
  const issues = [];
  const schoolCount = (project.sekolah || []).length;
  const evalGaps = (project.evaluasi || []).filter((e) => Number(e.target) > Number(e.realisasi));

  if (schoolCount === 0) {
    issues.push({ severity: 'critical', message: 'BAB II: Belum ada sekolah binaan yang terdaftar.' });
  }
  if (evalGaps.length > 0 && (!project.program2027 || project.program2027.length === 0)) {
    issues.push({ severity: 'high', message: 'BAB VIII: Terdapat gap evaluasi 2026 tetapi Program 2027 belum diturunkan.' });
  }
  const unverifiedEv = (project.evidence || []).filter((e) => e.statusValidasi !== 'VERIFIED');
  if (unverifiedEv.length > 0) {
    issues.push({ severity: 'medium', message: `Terdapat ${unverifiedEv.length} evidence yang belum berstatus VERIFIED.` });
  }
  const unlinkedMutu = (project.dataMutu || []).filter((m) => !m.evidenceIds || m.evidenceIds.length === 0);
  if (unlinkedMutu.length > 0) {
    issues.push({ severity: 'high', message: `BAB II/III: ${unlinkedMutu.length} data mutu belum memiliki tautan Evidence ID.` });
  }

  return issues;
};

// =============================================================================
// V1.4 STRATEGIC ENGINE EXTENSION LAYER (GAP, ROOT CAUSE, PRIORITY, PROGRAM 2027)
// =============================================================================
const runStrategicAnalysisV14 = (project) => {
  const gaps = (project.evaluasi || []).map((ev, idx) => {
    const hasNumbers = ev.target !== undefined && ev.target !== '' && ev.realization !== '' && ev.realisasi !== undefined && ev.realisasi !== '';
    const gapVal = hasNumbers ? Number(ev.target) - Number(ev.realisasi) : null;
    return {
      id: `GAP-${String(idx + 1).padStart(3, '0')}`,
      indicator: ev.program,
      target: hasNumbers ? Number(ev.target) : null,
      realization: hasNumbers ? Number(ev.realisasi) : null,
      unit: ev.satuan || '%',
      gap: gapVal,
      status: gapVal === null ? 'not_calculable' : gapVal > 0 ? 'verified' : 'target_met',
      priority: gapVal === null ? 'low' : gapVal >= 15 ? 'high' : gapVal > 0 ? 'medium' : 'low'
    };
  });

  const orphanPrograms = (project.program2027 || []).filter((p) => !p.isuStrategis);
  const linkedMutu = (project.dataMutu || []).filter((m) => m.evidenceIds && m.evidenceIds.length > 0).length;
  const evidenceCoverage = project.dataMutu?.length ? Math.round((linkedMutu / project.dataMutu.length) * 100) : 0;

  const score = Math.min(
    100,
    (gaps.length > 0 ? 25 : 0) +
      (project.temuan?.length > 0 ? 20 : 0) +
      (project.rtl?.length > 0 ? 20 : 0) +
      (project.program2027?.length > 0 && orphanPrograms.length === 0 ? 20 : 0) +
      Math.round((evidenceCoverage / 100) * 15)
  );

  return { gaps, evidenceCoverage, orphanCount: orphanPrograms.length, score };
};

// =============================================================================
// REPORT GENERATOR ENGINE (ANTI-HALUSINASI: HANYA MEMBACA PROJECT STATE)
// =============================================================================
const generateStructuredReport = (project) => {
  const profil = project.profil || {};
  const sekolah = Array.isArray(project.sekolah) ? project.sekolah : [];
  const dataMutu = Array.isArray(project.dataMutu) ? project.dataMutu : [];
  const program = Array.isArray(project.program) ? project.program : [];
  const kegiatan = Array.isArray(project.kegiatan) ? project.kegiatan : [];
  const evidence = Array.isArray(project.evidence) ? project.evidence : [];
  const temuan = Array.isArray(project.temuan) ? project.temuan : [];
  const evaluasi = Array.isArray(project.evaluasi) ? project.evaluasi : [];
  const rtl = Array.isArray(project.rtl) ? project.rtl : [];

  const totalGuru = sekolah.reduce((a, s) => a + Number(s.jumlahGuru || 0), 0);
  const totalSiswa = sekolah.reduce((a, s) => a + Number(s.jumlahSiswa || 0), 0);
  const verifiedEvSet = new Set(evidence.filter((e) => e.statusValidasi === 'VERIFIED').map((e) => e.id));
  const allEvSet = new Set(evidence.map((e) => e.id));

  const safeText = (val) => (val !== null && val !== undefined && String(val).trim() ? String(val).trim() : '[DATA BELUM TERSEDIA]');
  const getSchoolName = (id) => sekolah.find((s) => s.id === id)?.nama || (id ? id : '[DATA BELUM TERSEDIA]');
  const calcNumericGap = (target, realisasi) => {
    const t = Number(target);
    const r = Number(realisasi);
    if (target === null || target === undefined || target === '' || realisasi === null || realisasi === undefined || realisasi === '') return null;
    if (!Number.isFinite(t) || !Number.isFinite(r)) return null;
    return Number((t - r).toFixed(2));
  };
  const formatEvidenceRef = (ids) => {
    const validIds = (Array.isArray(ids) ? ids : []).filter((id) => allEvSet.has(id));
    if (validIds.length === 0) return 'CLAIM WITHOUT EVIDENCE';
    const hasVerified = validIds.some((id) => verifiedEvSet.has(id));
    return `${validIds.join(', ')} (${hasVerified ? 'VERIFIED' : 'PENDING/NEEDS REVIEW'})`;
  };

  const derivedProgram2027 = evaluasi
    .map((ev, idx) => {
      const gap = calcNumericGap(ev.target, ev.realisasi);
      if (gap === null || gap <= 0) return null;
      const relatedRtl = rtl.find(
        (r) =>
          (r.evaluasiId && r.evaluasiId === ev.id) ||
          (ev.program && String(r.masalah || '').toLowerCase().includes(String(ev.program).toLowerCase().slice(0, 14)))
      );
      return {
        id: `P27-${String(idx + 1).padStart(3, '0')}`,
        isuStrategis: ev.program,
        gap: `${gap}${ev.satuan || '%'}`,
        prioritas: gap >= 15 ? 'Sangat Tinggi' : 'Tinggi',
        kegiatan: relatedRtl
          ? `Penguatan berkelanjutan atas RTL (${relatedRtl.id}): ${relatedRtl.tindakLanjut}`
          : `Penguatan berkelanjutan & monitoring berkala untuk menutup gap ${gap}${ev.satuan || '%'} berdasarkan evaluasi 2026`,
        target: `${ev.target}${ev.satuan || '%'} (PROPOSED TARGET)`,
        timeline: relatedRtl?.waktu ? `${relatedRtl.waktu} (DERIVED)` : 'Januari – Desember 2027 (PROPOSED)'
      };
    })
    .filter(Boolean);

  const babI = `1. LATAR BELAKANG\nLaporan Kepengawasan Tahun ${safeText(profil.tahunLaporan)} disusun sebagai dokumentasi berbasis data atas pelaksanaan tugas kepengawasan pada ${sekolah.length} satuan pendidikan binaan di wilayah ${safeText(profil.kabupaten)}, Provinsi ${safeText(profil.provinsi)}. Dokumen ini merekonstruksi keterkaitan antara kondisi mutu awal, program dan kegiatan lapangan, bukti dukung (evidence), temuan analisis, evaluasi capaian, rencana tindak lanjut (RTL), serta rancangan prioritas tahun berikutnya.\n\n2. DASAR HUKUM\nAcuan regulasi yang terverifikasi pada sistem:\n${VERIFIED_REGULATIONS.map((r) => `- ${r}`).join('\n')}\nCatatan Agent Regulasi: REGULATION REFERENCE NOT VERIFIED untuk nomor pasal spesifik yang belum diinput oleh pengguna.\n\n3. TUJUAN\nMenyajikan potret objektif capaian kepengawasan manajerial dan akademik pada setiap satuan pendidikan binaan berdasarkan data dan evidence yang dapat ditelusuri.\n\n4. SASARAN\n${sekolah.length} satuan pendidikan binaan dengan cakupan ${totalGuru} guru dan ${totalSiswa} peserta didik (VERIFIED dari PROJECT-RAW).\n\n5. RUANG LINGKUP\nMencakup pengelolaan ${dataMutu.length} indikator data mutu, ${program.length} program kepengawasan, ${kegiatan.length} kegiatan lapangan, ${evidence.length} evidence, ${temuan.length} temuan, ${evaluasi.length} evaluasi, dan ${rtl.length} RTL pada periode ${safeText(profil.periode)}.`;

  const profilPengawasText = `1. PROFIL PENGAWAS\nNama: ${safeText(profil.nama)}\nNIP: ${safeText(profil.nip)}\nPangkat/Golongan: ${safeText(profil.pangkat)}\nJabatan: ${safeText(profil.jabatan)}\nInstansi: ${safeText(profil.instansi)}\nWilayah Kerja: ${safeText(profil.kabupaten)}, ${safeText(profil.provinsi)}`;

  const sekolahMappingText = sekolah.length > 0
    ? sekolah.map((s, idx) => {
        const mutuSch = dataMutu.filter((m) => m.sekolahId === s.id);
        const mutuLines = mutuSch.length > 0
          ? mutuSch.map((m) => {
              const gap = calcNumericGap(m.target, m.nilai);
              const gapInfo = gap !== null ? (gap > 0 ? `gap ${gap} poin di bawah target (DERIVED)` : 'mencapai target (DERIVED)') : 'gap [DATA BELUM TERSEDIA]';
              return `   - ${m.indikator}: Nilai ${safeText(m.nilai)} vs Target ${safeText(m.target)} (${gapInfo}) | Prioritas: ${safeText(m.prioritas)}.\n     Masalah: ${safeText(m.masalah)}\n     Akar Masalah: ${safeText(m.akarMasalah)}\n     Evidence: ${formatEvidenceRef(m.evidenceIds)}`;
            }).join('\n')
          : '   - [DATA BELUM TERSEDIA] untuk indikator data mutu sekolah ini.';
        return `${idx + 1}. ${s.nama} (NPSN: ${safeText(s.npsn)}) — Jenjang: ${safeText(s.jenjang)} | Kepala Sekolah: ${safeText(s.kepalaSekolah)} | Guru: ${s.jumlahGuru ?? 0} | Siswa: ${s.jumlahSiswa ?? 0} | Prioritas Sekolah: ${safeText(s.statusPrioritas)}\n   Pemetaan Data Mutu:\n${mutuLines}`;
      }).join('\n\n')
    : '[DATA BELUM TERSEDIA]';

  const babII = `${profilPengawasText}\n\n2. PEMETAAN SEKOLAH BINAAN & DATA MUTU PER SEKOLAH\n${sekolahMappingText}`;

  const prioritasMutu = dataMutu.filter((m) => m.prioritas === 'Tinggi');
  const babIII = `1. DASAR KEBUTUHAN & PRIORITAS\nBerdasarkan pemetaan data mutu, terdapat ${prioritasMutu.length} indikator berprioritas Tinggi yang menjadi fokus utama intervensi:\n${prioritasMutu.length > 0 ? prioritasMutu.map((m) => `- ${getSchoolName(m.sekolahId)} — ${m.indikator}: ${safeText(m.masalah)}`).join('\n') : '- [DATA BELUM TERSEDIA]'}\n\n2. PROGRAM KEPENGAWASAN TAHUN ${safeText(profil.tahunLaporan)}\n${program.length > 0 ? program.map((p, i) => {
    const linkedMutu = p.dataMutuId ? dataMutu.find((m) => m.id === p.dataMutuId) : null;
    const dasar = linkedMutu ? `Dasar Data Mutu: ${linkedMutu.indikator} (${getSchoolName(linkedMutu.sekolahId)})` : 'Dasar Data Mutu: [DATA BELUM TERSEDIA]';
    return `${i + 1}. [${safeText(p.kategori)}] ${safeText(p.nama)}\n   ${dasar}\n   Sasaran: ${safeText(p.sasaran)} | Target: ${safeText(p.target)} | Realisasi: ${safeText(p.realisasi)} | Status: ${safeText(p.status)}`;
  }).join('\n\n') : '[DATA BELUM TERSEDIA]'}`;

  const babIV = `1. REKAPITULASI PELAKSANAAN KEGIATAN\nTotal kegiatan kepengawasan yang tercatat secara faktual adalah ${kegiatan.length} aktivitas lapangan (VERIFIED dari PROJECT-RAW).\n\n2. RINCIAN KEGIATAN PER PELAKSANAAN\n${kegiatan.length > 0 ? kegiatan.map((k, i) => {
    const schName = k.sekolah || getSchoolName(k.sekolahId);
    const progName = k.programNama || program.find((p) => p.id === k.programId)?.nama || '[DATA BELUM TERSEDIA]';
    return `${i + 1}. [${safeText(k.tanggal)}] ${safeText(k.kegiatan)} — ${schName}\n   Program Terkait: ${progName}\n   Sasaran: ${safeText(k.sasaran)} | Fokus: ${safeText(k.fokus)}\n   Hasil Tercatat: ${safeText(k.hasil)}\n   Evidence: ${formatEvidenceRef(k.evidenceIds)}`;
  }).join('\n\n') : '[DATA BELUM TERSEDIA]'}`;

  const babV = `1. TEMUAN DAN ANALISIS MUTU\nTotal temuan yang tercatat adalah ${temuan.length} temuan.\n${temuan.length > 0 ? temuan.map((t, i) => {
    const schName = t.sekolahId ? getSchoolName(t.sekolahId) : (t.evidenceIds?.[0] ? getSchoolName(evidence.find((e) => e.id === t.evidenceIds[0])?.sekolahId) : '[DATA BELUM TERSEDIA]');
    const confLabel = t.confidence === 'VERIFIED' ? 'VERIFIED' : t.confidence === 'INFERRED' ? 'INFERRED' : 'MISSING';
    return `${i + 1}. [${t.id}] Sekolah: ${schName} | Prioritas: ${safeText(t.prioritas)} | Status Data: ${confLabel}\n   Temuan: ${safeText(t.temuan)}\n   Akar Masalah: ${safeText(t.akarMasalah)}\n   Dampak: ${safeText(t.dampak)}\n   Evidence: ${formatEvidenceRef(t.evidenceIds)}`;
  }).join('\n\n') : '[DATA BELUM TERSEDIA]'}`;

  const babVI = `1. EVALUASI CAPAIAN & ANALISIS GAP (SUMBER: DATA EVALUASI)\n${evaluasi.length > 0 ? evaluasi.map((e, i) => {
    const gap = calcNumericGap(e.target, e.realisasi);
    const satuan = e.satuan || '%';
    const statusGap = gap === null ? 'GAP [DATA BELUM TERSEDIA]' : gap > 0 ? `GAP -${gap}${satuan} (Belum Tercapai — DERIVED)` : 'Tercapai (DERIVED)';
    return `${i + 1}. [${e.id}] ${safeText(e.program)}\n   Target: ${safeText(e.target)}${satuan} | Realisasi: ${safeText(e.realisasi)}${satuan} | ${statusGap}\n   Faktor Pendukung: ${safeText(e.faktorPendukung)}\n   Kendala: ${safeText(e.kendala)}\n   Rekomendasi: ${safeText(e.rekomendasi)}`;
  }).join('\n\n') : '[DATA BELUM TERSEDIA]'}`;

  const babVII = `1. RENCANA TINDAK LANJUT (SUMBER: DATA RTL)\n${rtl.length > 0 ? rtl.map((r, i) => {
    const linkInfo = [r.temuanId ? `Temuan: ${r.temuanId}` : null, r.evaluasiId ? `Evaluasi: ${r.evaluasiId}` : null, r.dataMutuId ? `Data Mutu: ${r.dataMutuId}` : null].filter(Boolean).join(' | ');
    return `${i + 1}. [${r.id}] Status: ${safeText(r.status)}${linkInfo ? ` | Terkait: ${linkInfo}` : ''}\n   Masalah: ${safeText(r.masalah)}\n   Tindak Lanjut: ${safeText(r.tindakLanjut)}\n   Penanggung Jawab: ${safeText(r.penanggungJawab)} | Waktu: ${safeText(r.waktu)}\n   Indikator Keberhasilan: ${safeText(r.indikator)}`;
  }).join('\n\n') : '[DATA BELUM TERSEDIA]'}`;

  const babVIII = `1. RENCANA PROGRAM KERJA TAHUN 2027 (DERIVED / PROPOSED)\nSeluruh usulan berikut diturunkan secara langsung dari kesenjangan (gap), temuan, evaluasi, dan RTL tahun ${safeText(profil.tahunLaporan)}. Data ini bersifat PROPOSED dan bukan data RAW.\n\n${derivedProgram2027.length > 0 ? derivedProgram2027.map((p, i) => `${i + 1}. [${p.id}] Isu Strategis: ${p.isuStrategis}\n   Dasar Gap 2026: -${p.gap} (DERIVED) | Prioritas: ${p.prioritas}\n   Rencana Kegiatan 2027: ${p.kegiatan}\n   Target 2027: ${p.target} | Timeline: ${p.timeline}`).join('\n\n') : '[DATA BELUM TERSEDIA UNTUK MENURUNKAN PROGRAM 2027]'}`;

  const totalGapCount = evaluasi.filter((e) => {
    const g = calcNumericGap(e.target, e.realisasi);
    return g !== null && g > 0;
  }).length;
  const totalRtlDone = rtl.filter((r) => r.status === 'Selesai').length;
  const babIX = `1. KESIMPULAN\nBerdasarkan data proyek tahun ${safeText(profil.tahunLaporan)}, kepengawasan mencakup ${sekolah.length} sekolah binaan (${totalGuru} guru, ${totalSiswa} siswa) dengan ${kegiatan.length} kegiatan terlaksana dan ${evidence.length} evidence (${verifiedEvSet.size} berstatus VERIFIED). Dari ${evaluasi.length} program yang dievaluasi, sebanyak ${totalGapCount} program masih menunjukkan gap di bawah target, sementara ${totalRtlDone} dari ${rtl.length} RTL berstatus Selesai.\n\n2. REKOMENDASI\n${derivedProgram2027.length > 0 ? derivedProgram2027.map((p) => `- Prioritaskan penutupan gap pada "${p.isuStrategis}" (gap -${p.gap}) melalui: ${p.kegiatan}.`).join('\n') : '- Lengkapi data evaluasi dan evidence agar rekomendasi tindak lanjut dapat diturunkan secara terukur.'}\n\n3. STATUS REVIEW\nDokumen ini berstatus READY FOR HUMAN REVIEW dan memerlukan pemeriksaan serta pengesahan akhir oleh Pengawas Sekolah (${safeText(profil.nama)}).`;

  const lampiran = `LAMPIRAN — EVIDENCE TRACEABILITY MATRIX (${evidence.length} DOKUMEN)\n${evidence.length > 0 ? evidence.map((ev) => `- [${ev.id}] ${safeText(ev.nama)} | Jenis: ${safeText(ev.jenis)} | Tanggal: ${safeText(ev.tanggal)} | Sekolah: ${getSchoolName(ev.sekolahId)} | Sumber: ${safeText(ev.sumber)} | Status: ${safeText(ev.statusValidasi)}\n  Deskripsi: ${safeText(ev.deskripsi)}`).join('\n\n') : '[DATA BELUM TERSEDIA]'}`;

  return {
    report: {
      'BAB I': babI,
      'BAB II': babII,
      'BAB III': babIII,
      'BAB IV': babIV,
      'BAB V': babV,
      'BAB VI': babVI,
      'BAB VII': babVII,
      'BAB VIII': babVIII,
      'BAB IX': babIX,
      'Lampiran': lampiran
    },
    derivedProgram2027
  };
};

const buildPrintableReportHTML = (proj) => {
  const p = proj || {};
  const profil = p.profil || {};
  const tahun = profil.tahunLaporan || '2026';

  const escapeHtml = (str) =>
    String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const formatBlock = (rawText) => {
    const cleaned = String(rawText || '')
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    if (!cleaned) return '<p class="report-p">[DATA BELUM TERSEDIA]</p>';

    return cleaned
      .split('\n')
      .map((line) => {
        const trimmed = line.trim();
        if (!trimmed) return '';
        if (
          /^\d+\.\s+[A-Z0-9\s,&()/-]+$/.test(trimmed) ||
          /^\d+\.\d+\s+/.test(trimmed) ||
          /^LAMPIRAN/i.test(trimmed)
        ) {
          return `<h3 class="report-sub">${escapeHtml(trimmed)}</h3>`;
        }
        if (/^([-•*]|\d+\.)\s+/.test(trimmed)) {
          return `<p class="report-list">${escapeHtml(trimmed)}</p>`;
        }
        return `<p class="report-p">${escapeHtml(trimmed)}</p>`;
      })
      .filter(Boolean)
      .join('\n');
  };

  const chaptersHtml = BAB_LIST_V13.map((bab, idx) => {
    const structuredParas = p.structuredReport?.chapters?.[bab]?.paragraphs;
    const rawContent =
      Array.isArray(structuredParas) && structuredParas.length > 0
        ? structuredParas.map((item) => item.text).join('\n\n')
        : p.report?.[bab] || '';

    return `
      <section class="report-chapter ${idx === 0 ? 'first-chapter' : ''}">
        <h2 class="chapter-title">${escapeHtml(bab)}</h2>
        ${rawContent ? formatBlock(rawContent) : '<p class="report-p">[DATA BELUM TERSEDIA]</p>'}
      </section>
    `;
  }).join('\n');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(p.name || 'Laporan Kepengawasan')}</title>
  <style>
    @page { size: A4 portrait; margin: 2.5cm 2.5cm 2.5cm 3cm; }
    body { font-family: "Times New Roman", Times, serif; font-size: 12pt; line-height: 1.5; color: #000000; margin: 0; padding: 0; background: #ffffff; }
    .cover { text-align: center; padding-top: 6cm; padding-bottom: 4cm; page-break-after: always; break-after: page; }
    .cover-title { font-size: 16pt; font-weight: bold; text-transform: uppercase; margin: 20pt 0 10pt; }
    .cover-sub { font-size: 13pt; font-weight: bold; margin: 0 0 8pt; }
    .cover-meta { font-size: 12pt; margin-top: 6cm; line-height: 1.6; }
    .report-chapter { page-break-before: always; break-before: page; }
    .chapter-title { text-align: center; font-size: 14pt; font-weight: bold; text-transform: uppercase; margin: 0 0 16pt 0; page-break-after: avoid; break-after: avoid; }
    .report-sub { font-size: 12pt; font-weight: bold; margin: 12pt 0 4pt 0; page-break-after: avoid; break-after: avoid; }
    .report-p { text-align: justify; text-indent: 1.25cm; margin: 0 0 8pt 0; line-height: 1.5; }
    .report-list { text-align: justify; margin: 0 0 4pt 0.75cm; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="cover">
    <div class="cover-sub">${escapeHtml(profil.instansi || '')}</div>
    <div>${escapeHtml([profil.kabupaten, profil.provinsi].filter(Boolean).join(', '))}</div>
    <h1 class="cover-title">LAPORAN PROGRAM KEPENGAWASAN SEKOLAH</h1>
    <div class="cover-sub">TAHUN ${escapeHtml(tahun)}</div>
    <div>Periode: ${escapeHtml(profil.periode || '[DATA BELUM TERSEDIA]')}</div>
    <div class="cover-meta">
      <div><strong>Disusun Oleh:</strong></div>
      <div>${escapeHtml(profil.nama || '[DATA BELUM TERSEDIA]')}</div>
      <div>NIP. ${escapeHtml(profil.nip || '[DATA BELUM TERSEDIA]')}</div>
      <div>${escapeHtml(profil.jabatan || '')}</div>
    </div>
  </div>
  ${chaptersHtml}
</body>
</html>`;
};

// =============================================================================
// SUB-COMPONENTS: CRUD PAGES (LAYER 1 — RAW DATA)
// =============================================================================
function SekolahPage({ project, updateProject, notify }) {
  const [form, setForm] = useState({ nama: '', npsn: '', jenjang: 'SD', kepalaSekolah: '', jumlahGuru: 10, jumlahSiswa: 150, statusPrioritas: 'Tinggi' });
  const add = (e) => {
    e.preventDefault();
    if (!form.nama) return;
    updateProject(p => ({ ...p, sekolah: [...(p.sekolah || []), { ...form, id: `SCH-${Date.now()}` }] }));
    setForm({ nama: '', npsn: '', jenjang: 'SD', kepalaSekolah: '', jumlahGuru: 10, jumlahSiswa: 150, statusPrioritas: 'Tinggi' });
    notify('Sekolah binaan ditambahkan!', 'success');
  };
  return (
    <div className="space-y-6">
      <form onSubmit={add} className="bg-white p-5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <input placeholder="Nama Sekolah *" value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
        <input placeholder="NPSN" value={form.npsn} onChange={e => setForm({ ...form, npsn: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
        <select value={form.jenjang} onChange={e => setForm({ ...form, jenjang: e.target.value })} className="px-3 py-2 text-sm border rounded-lg">
          <option>TK</option><option>SD</option><option>SMP</option><option>SMA</option><option>SMK</option>
        </select>
        <input placeholder="Kepala Sekolah" value={form.kepalaSekolah} onChange={e => setForm({ ...form, kepalaSekolah: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
        <input type="number" placeholder="Jumlah Guru" value={form.jumlahGuru} onChange={e => setForm({ ...form, jumlahGuru: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
        <input type="number" placeholder="Jumlah Siswa" value={form.jumlahSiswa} onChange={e => setForm({ ...form, jumlahSiswa: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
        <select value={form.statusPrioritas} onChange={e => setForm({ ...form, statusPrioritas: e.target.value })} className="px-3 py-2 text-sm border rounded-lg">
          <option>Tinggi</option><option>Sedang</option><option>Rendah</option>
        </select>
        <button type="submit" className="bg-indigo-600 text-white rounded-lg text-sm font-semibold px-4 py-2 hover:bg-indigo-700">+ Tambah Sekolah</button>
      </form>
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-600 border-b">
            <tr><th className="px-4 py-3">Nama Sekolah</th><th className="px-4 py-3">NPSN</th><th className="px-4 py-3">Jenjang</th><th className="px-4 py-3">Kepsek</th><th className="px-4 py-3">Guru/Siswa</th><th className="px-4 py-3">Prioritas</th><th className="px-4 py-3"></th></tr>
          </thead>
          <tbody className="divide-y">
            {(project.sekolah || []).length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-xs text-slate-400">Belum ada sekolah binaan.</td></tr>
            ) : (project.sekolah || []).map(s => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-medium">{s.nama}</td>
                <td className="px-4 py-3 font-mono text-xs">{s.npsn}</td>
                <td className="px-4 py-3">{s.jenjang}</td>
                <td className="px-4 py-3">{s.kepalaSekolah}</td>
                <td className="px-4 py-3">{s.jumlahGuru} / {s.jumlahSiswa}</td>
                <td className="px-4 py-3"><span className="text-xs px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-semibold">{s.statusPrioritas}</span></td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => updateProject(p => ({ ...p, sekolah: (p.sekolah || []).filter(x => x.id !== s.id) }))} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DataMutuPage({ project, updateProject, notify }) {
  const [activeSchoolId, setActiveSchoolId] = useState(() => project.sekolah?.[0]?.id || '');
  const [mode, setMode] = useState('import'); // 'import' | 'manual'
  const [form, setForm] = useState({ indikator: '', nilai: 70, target: 85, masalah: '', akarMasalah: '' });
  const [filterMode, setFilterMode] = useState('all'); // all | rapor | manual | tinggi | sedang | rendah
  const [importBusy, setImportBusy] = useState(false);
  const [importError, setImportError] = useState(null);
  const [importSteps, setImportSteps] = useState([]);
  const [previewData, setPreviewData] = useState(null);
  const [previewFilter, setPreviewFilter] = useState('all'); // all | tinggi | sedang | rendah | rekom
  const [selectedCodes, setSelectedCodes] = useState({});
  const [selectedSchoolId, setSelectedSchoolId] = useState('');
  const [duplicateStrategy, setDuplicateStrategy] = useState('skip'); // 'skip' | 'update' | 'new_version'
  const [editingRecord, setEditingRecord] = useState(null); // { scope: 'existing' | 'preview', idx?, data }
  const [detailRecord, setDetailRecord] = useState(null);
  const [lastImportSummary, setLastImportSummary] = useState(null);
  const [aiEditLoading, setAiEditLoading] = useState(false);
  const [aiEditResult, setAiEditResult] = useState(null);
  const [showAiEditPanel, setShowAiEditPanel] = useState(false);
  const raporFileRef = useRef(null);

  const parseRaporNumber = (raw) => {
    if (raw === null || raw === undefined || raw === '') return null;
    if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
    const cleaned = String(raw).replace(/%/g, '').replace(/\s+/g, '').replace(',', '.');
    const num = Number(cleaned);
    return Number.isFinite(num) ? num : null;
  };

  const activeSchool = (project.sekolah || []).find((s) => s.id === activeSchoolId) || null;
  const schoolMutu = activeSchoolId
    ? (project.dataMutu || []).filter((m) => m.sekolahId === activeSchoolId)
    : (project.dataMutu || []);

  const runDataMutuEditAI = async () => {
    if (!editingRecord?.data) return;
    setShowAiEditPanel(true);
    setAiEditLoading(true);
    setAiEditResult(null);

    try {
      const item = editingRecord.data;
      const school = (project.sekolah || []).find((s) => s.id === item.sekolahId) || null;
      const hasTarget = item.target !== null && item.target !== undefined && String(item.target).trim() !== '';
      const targetNum = hasTarget ? parseRaporNumber(item.target) : null;
      const nilaiNum = item.nilai !== null && item.nilai !== undefined ? parseRaporNumber(item.nilai) : null;
      const gap = targetNum !== null && nilaiNum !== null ? Number((targetNum - nilaiNum).toFixed(2)) : null;

      // Sumber 4 — Program Kepengawasan terkait sekolah / Data Mutu (read-only)
      const relatedPrograms = (project.program || [])
        .filter((p) => {
          const sameSchool = p.sekolahId === item.sekolahId || (school?.nama && p.sekolah === school.nama);
          const sameMutu = p.dataMutuId && p.dataMutuId === item.id;
          const sameIndicator = p.indikatorMutu && item.indikator && p.indikatorMutu.toLowerCase() === item.indikator.toLowerCase();
          return sameMutu || (sameSchool && sameIndicator) || sameSchool;
        })
        .map((p) => ({
          id: p.id,
          nama: p.nama,
          kategori: p.kategori || null,
          sasaran: p.sasaran || null,
          targetProgram: p.target || null,
          targetMutu: p.targetMutu ?? null,
          prioritas: p.prioritas || null,
          status: p.status || null
        }));

      // Sumber 5 — Kegiatan terkait sekolah / Data Mutu (read-only)
      const relatedActivities = (project.kegiatan || [])
        .filter((k) => {
          const sameSchool = k.sekolahId === item.sekolahId || (school?.nama && k.sekolah === school.nama);
          const sameMutu = k.dataMutuId && k.dataMutuId === item.id;
          return sameMutu || sameSchool;
        })
        .map((k) => ({
          id: k.id,
          tanggal: k.tanggal || null,
          kegiatan: k.kegiatan || null,
          sasaran: k.sasaran || null,
          fokus: k.fokus || null,
          masalah: k.masalah || null,
          hasil: k.hasil || null,
          programId: k.programId || null,
          dataMutuId: k.dataMutuId || null
        }));

      // Sumber 6 — Evidence terkait Data Mutu / sekolah (read-only)
      const evIds = Array.isArray(item.evidenceIds) ? item.evidenceIds : [];
      const relatedEvidence = (project.evidence || [])
        .filter((ev) => evIds.includes(ev.id) || (item.sekolahId && ev.sekolahId === item.sekolahId))
        .map((ev) => ({
          id: ev.id,
          nama: ev.nama || null,
          jenis: ev.jenis || null,
          tanggal: ev.tanggal || null,
          deskripsi: ev.deskripsi || null,
          statusValidasi: ev.statusValidasi || null
        }));

      // Sumber 3 — Data Mutu lain milik sekolah yang sama (read-only)
      const dataMutuSekolah = (project.dataMutu || [])
        .filter((m) => m.sekolahId === item.sekolahId && m.id !== item.id)
        .map((m) => ({
          id: m.id,
          indicatorCode: m.indicatorCode || null,
          indikator: m.indikator || null,
          nilai: m.nilai ?? null,
          rawCapaian: m.rawCapaian || null,
          target: m.target ?? null,
          prioritas: m.prioritas || null,
          masalah: m.masalah || null
        }));

      // Sumber 7 — Temuan, Evaluasi, dan RTL yang tersedia (read-only)
      const temuanSekolah = (project.temuan || []).map((t) => ({
        id: t.id,
        temuan: t.temuan || null,
        akarMasalah: t.akarMasalah || null,
        dampak: t.dampak || null,
        prioritas: t.prioritas || null,
        confidence: t.confidence || null,
        evidenceIds: Array.isArray(t.evidenceIds) ? t.evidenceIds : []
      }));

      const evaluasiSekolah = (project.evaluasi || []).map((e) => ({
        id: e.id,
        program: e.program || null,
        target: e.target ?? null,
        realisasi: e.realisasi ?? null,
        satuan: e.satuan || null,
        kendala: e.kendala || null,
        rekomendasi: e.rekomendasi || null
      }));

      const rtlSekolah = (project.rtl || []).map((r) => ({
        id: r.id,
        masalah: r.masalah || null,
        tindakLanjut: r.tindakLanjut || null,
        status: r.status || null
      }));

      const systemPrompt = `Anda adalah Agen Analisis Data Mutu untuk Pengawas Sekolah.
Prinsip utama: DATA RESMI -> ANALISIS -> REKOMENDASI DATA BARU.
Pahami makna hubungan antara INDIKATOR + NILAI RESMI + CAPAIAN RESMI + PERUBAHAN NILAI + DEFINISI INDIKATOR untuk membentuk data analisis baru walaupun field target/prioritas/masalah/akarMasalah/catatanPengawas masih kosong.
Jangan hanya mengulang angka nilai resmi.
Aturan ketat:
1. Jangan mengubah data resmi.
2. Jangan mengarang fakta lapangan baru (mis. jangan menyebut guru kurang kompeten/siswa malas/fasilitas rusak jika tidak ada data).
3. Bedakan status:
   VERIFIED = didukung langsung oleh data yang tersedia.
   INFERRED = rumusan analitis/dugaan berbasis pola data yang masih perlu verifikasi.
   MISSING = informasi belum tersedia atau dasar belum cukup.
4. Untuk Target: jika target resmi/tersimpan sudah ada gunakan status VERIFIED. Jika belum tersedia tetapi ada dasar analitis yang relevan, Anda boleh merekomendasikan angka target sebagai status INFERRED (jelaskan bahwa itu rekomendasi analitis, bukan Target Resmi Rapor Pendidikan). Jika dasar belum cukup, kosongkan dan beri status MISSING.
5. Untuk Masalah: boleh merumuskan masalah analitis baru dari indikator, nilai resmi, capaian, dan perubahan nilai dengan status INFERRED bila belum tertulis di data.
6. Untuk Akar Masalah: hanya VERIFIED jika ada bukti langsung. Jika hanya pola dari data lain gunakan INFERRED. Jika tidak ada data pendukung, nyatakan belum cukup data dan gunakan MISSING.
7. Untuk notesPengawas: susun draft catatan profesional, objektif, singkat, dan berbasis data.
Kembalikan HANYA JSON valid tanpa markdown dengan struktur:
{"target":{"value":"","status":"VERIFIED|INFERRED|MISSING","reason":""},"prioritas":{"value":"","status":"VERIFIED|INFERRED|MISSING","reason":""},"masalah":{"value":"","status":"VERIFIED|INFERRED|MISSING","reason":""},"akarMasalah":{"value":"","status":"VERIFIED|INFERRED|MISSING","reason":""},"notesPengawas":{"value":"","status":"VERIFIED|INFERRED|MISSING","reason":""}}`;

      const contextPayload = {
        dataRapor: {
          indicatorCode: item.indicatorCode || null,
          indikator: item.indikator || null,
          nilai: item.nilai ?? null,
          rawValue: item.rawValue ?? null,
          rawCapaian: item.rawCapaian ?? null,
          previousValue: item.previousValue ?? null,
          changeValue: item.changeValue ?? null,
          definition: item.definition || null,
          rankKabKota: item.rankKabKota || null,
          rankNational: item.rankNational || null,
          sumber: item.sumber || null,
          sourceYear: item.sourceYear || null,
          kegiatanBenahi: item.kegiatanBenahi || null,
          inspirasiBenahi: item.inspirasiBenahi || null,
          akarMasalahLevel1: item.akarMasalahLevel1 || null
        },
        dataMutu: {
          id: item.id || null,
          indikator: item.indikator || null,
          nilai: item.nilai ?? null,
          target: hasTarget ? item.target : null,
          gap,
          prioritas: item.prioritas || null,
          masalah: item.masalah || null,
          akarMasalah: item.akarMasalah || null,
          notesPengawas: item.notesPengawas || '',
          evidenceIds: evIds
        },
        sekolah: school
          ? {
              id: school.id,
              nama: school.nama || null,
              npsn: school.npsn || null,
              jenjang: school.jenjang || null,
              alamat: school.alamat || null,
              statusPrioritas: school.statusPrioritas || null,
              karakteristik: school.karakteristik || null
            }
          : null,
        dataMutuSekolah,
        programTerkait: relatedPrograms,
        kegiatanTerkait: relatedActivities,
        evidenceTerkait: relatedEvidence,
        temuanSekolah,
        evaluasiSekolah,
        rtlSekolah
      };

      const apiKey = '';
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: JSON.stringify(contextPayload) }] }],
          systemInstruction: { parts: [{ text: systemPrompt }] },
          generationConfig: { responseMimeType: 'application/json' }
        })
      });

      if (!res.ok) throw new Error('API request failed');
      const result = await res.json();
      const rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error('Empty AI response');

      const parsed = JSON.parse(rawText);
      const safe = (entry, fallbackStatus = 'MISSING') => ({
        value: entry?.value ?? '',
        status: ['VERIFIED', 'INFERRED', 'MISSING'].includes(entry?.status) ? entry.status : fallbackStatus,
        reason: entry?.reason || ''
      });

      const targetOut = safe(parsed.target, hasTarget ? 'VERIFIED' : 'MISSING');
      if (!hasTarget && String(targetOut.value ?? '').trim() === '') {
        targetOut.value = '';
        targetOut.status = 'MISSING';
        targetOut.reason = targetOut.reason || 'Belum tersedia dasar yang cukup untuk menetapkan target numerik.';
      } else if (!hasTarget) {
        targetOut.status = targetOut.status === 'VERIFIED' ? 'INFERRED' : targetOut.status;
      }

      const rawNotes = parsed.notesPengawas || parsed.catatanPengawas;

      setAiEditResult({
        target: targetOut,
        prioritas: safe(parsed.prioritas, 'INFERRED'),
        masalah: safe(parsed.masalah, 'INFERRED'),
        akarMasalah: safe(parsed.akarMasalah, 'MISSING'),
        notesPengawas: safe(rawNotes, 'INFERRED')
      });
    } catch (err) {
      console.error(err);
      notify('Agen AI tidak dapat digunakan saat ini.', 'error');
    } finally {
      setAiEditLoading(false);
    }
  };

  const applyAiEditField = (field) => {
    if (!aiEditResult || !aiEditResult[field]) return;
    const entry = aiEditResult[field];
    if (field === 'target' && entry.status === 'MISSING') return;
    if (String(entry.value ?? '').trim() === '') return;
    setEditingRecord((prev) => ({
      ...prev,
      data: {
        ...prev.data,
        [field]: entry.value
      }
    }));
    notify(`Rekomendasi ${field} diterapkan ke draft form.`, 'info');
  };

  const applyAllAiEditFields = () => {
    if (!aiEditResult) return;
    const updates = {};
    ['target', 'prioritas', 'masalah', 'akarMasalah', 'notesPengawas'].forEach((field) => {
      const entry = aiEditResult[field];
      if (!entry) return;
      if (field === 'target' && entry.status === 'MISSING') return;
      if (String(entry.value ?? '').trim() !== '') {
        updates[field] = entry.value;
      }
    });
    if (Object.keys(updates).length === 0) return;
    setEditingRecord((prev) => ({
      ...prev,
      data: {
        ...prev.data,
        ...updates
      }
    }));
    notify(`${Object.keys(updates).length} rekomendasi AI diterapkan ke draft form.`, 'info');
  };

  const getSystemClassification = (item) => {
    if (item.target !== null && item.target !== undefined && item.nilai !== null && item.nilai !== undefined) {
      const gap = Number(item.target) - Number(item.nilai);
      if (gap <= 0) return 'Baik';
      if (gap <= 10) return 'Perlu Perhatian';
      return 'Prioritas';
    }
    if (item.isPriorityRecommendation) return 'Prioritas';
    const cap = String(item.rawCapaian || '').toLowerCase();
    if (cap.includes('baik')) return 'Baik';
    if (cap.includes('sedang')) return 'Perlu Perhatian';
    if (cap.includes('kurang')) return 'Prioritas';
    return 'Belum Diklasifikasikan';
  };

  const klasifikasiCounts = {
    baik: schoolMutu.filter((m) => getSystemClassification(m) === 'Baik').length,
    perhatian: schoolMutu.filter((m) => getSystemClassification(m) === 'Perlu Perhatian').length,
    prioritas: schoolMutu.filter((m) => getSystemClassification(m) === 'Prioritas').length,
    belum: schoolMutu.filter((m) => getSystemClassification(m) === 'Belum Diklasifikasikan').length,
    tinggi: schoolMutu.filter((m) => m.prioritas === 'Tinggi').length,
    sedang: schoolMutu.filter((m) => m.prioritas === 'Sedang').length,
    rendah: schoolMutu.filter((m) => m.prioritas === 'Rendah').length
  };

  const loadSheetJS = () =>
    new Promise((resolve, reject) => {
      if (window.XLSX) return resolve(window.XLSX);
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
      script.onload = () => (window.XLSX ? resolve(window.XLSX) : reject(new Error('Library Excel gagal diinisialisasi.')));
      script.onerror = () => reject(new Error('Tidak dapat memuat library pembaca Excel (.xlsx). Pastikan koneksi internet aktif.'));
      document.head.appendChild(script);
    });

  const findSheetByKeywords = (sheetNames, keywords) =>
    sheetNames.find((name) => {
      const upper = name.toUpperCase();
      return keywords.every((kw) => upper.includes(kw));
    }) || null;

  const findHeaderRowIndex = (rows, requiredKeywords) => {
    for (let i = 0; i < Math.min(rows.length, 40); i++) {
      const rowText = (rows[i] || []).map((c) => String(c || '').toUpperCase()).join(' | ');
      if (requiredKeywords.every((kw) => rowText.includes(kw))) return i;
    }
    return -1;
  };

  const handleRaporFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImportError(null);
    setPreviewData(null);
    setSelectedCodes({});
    setPreviewFilter('all');
    setImportSteps([]);
    setLastImportSummary(null);

    if (!file.name.toLowerCase().endsWith('.xlsx') && !file.name.toLowerCase().endsWith('.xls')) {
      setImportError('File tidak didukung. Silakan upload file Excel (.xlsx).');
      return;
    }

    setImportBusy(true);
    try {
      const steps = [];
      const pushStep = (text) => {
        steps.push(text);
        setImportSteps([...steps]);
      };

      const XLSX = await loadSheetJS();
      pushStep('✓ File berhasil dibaca');

      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const sheetNames = workbook.SheetNames || [];
      if (sheetNames.length === 0) throw new Error('File tidak berisi data yang dapat diproses.');

      const raporSheetName = findSheetByKeywords(sheetNames, ['LAPORAN', 'RAPOR']);
      if (!raporSheetName) {
        throw new Error('Format Rapor Pendidikan tidak dikenali. Sheet "2. LAPORAN RAPOR" tidak ditemukan.');
      }
      pushStep(`✓ ${raporSheetName}`);

      const rekomAllName = findSheetByKeywords(sheetNames, ['REKOM', 'KESELURUHAN']);
      if (rekomAllName) pushStep(`✓ ${rekomAllName}`);
      const rekomPrioName = findSheetByKeywords(sheetNames, ['REKOM', 'PRIORITAS']);
      if (rekomPrioName) pushStep(`✓ ${rekomPrioName}`);

      const raporRows = XLSX.utils.sheet_to_json(workbook.Sheets[raporSheetName], { header: 1, defval: '' });
      const headerIdx = findHeaderRowIndex(raporRows, ['INDIKATOR', 'CAPAIAN']);
      if (headerIdx === -1) {
        throw new Error('Struktur tabel Rapor Pendidikan tidak berhasil dikenali (baris header tidak ditemukan).');
      }

      const topText = raporRows.slice(0, headerIdx).flat().join(' ') + ' ' + file.name;
      const npsnMatch = topText.match(/\b(\d{8})\b/);
      const detectedNpsn = npsnMatch ? npsnMatch[1] : '';
      const yearMatch = file.name.match(/\b(202\d)\b/) || topText.match(/\b(202\d)\b/);
      const sourceYear = yearMatch ? Number(yearMatch[1]) : Number(project.profil?.tahunLaporan || 2026);

      // Level 1: NPSN -> Level 2/3: School Name
      let matchedSchool = null;
      if (detectedNpsn) {
        matchedSchool = project.sekolah.find((s) => String(s.npsn || '').trim() === detectedNpsn) || null;
      }
      if (!matchedSchool) {
        const lowerFile = file.name.toLowerCase();
        matchedSchool = project.sekolah.find((s) => s.nama && lowerFile.includes(s.nama.toLowerCase().replace(/\s+/g, '-'))) ||
          project.sekolah.find((s) => s.nama && topText.toLowerCase().includes(s.nama.toLowerCase())) || null;
      }
      setSelectedSchoolId(matchedSchool ? matchedSchool.id : (activeSchoolId || ''));
      pushStep(matchedSchool ? `✓ Sekolah cocok: ${matchedSchool.nama}` : `⚠ Sekolah / NPSN ${detectedNpsn || '(tidak terdeteksi)'} belum cocok — silakan pilih manual`);

      const headers = (raporRows[headerIdx] || []).map((h) => String(h || '').trim().toUpperCase());
      const col = (kws) => headers.findIndex((h) => kws.every((k) => h.includes(k)));
      const idxNo = col(['NO']);
      const idxIndikator = col(['INDIKATOR']);
      const idxCapaian = col(['CAPAIAN']);
      const idxSkor = headers.findIndex((h) => h.includes('SKOR') && h.includes(String(sourceYear))) !== -1
        ? headers.findIndex((h) => h.includes('SKOR') && h.includes(String(sourceYear)))
        : headers.findIndex((h) => h.includes('SKOR'));
      const idxDefinisi = col(['DEFINISI']);
      const idxPerubahan = col(['PERUBAHAN']);
      const idxSkorPrev = headers.findIndex((h) => h.includes('SKOR') && h.includes(String(sourceYear - 1)));
      const idxRankKab = col(['PERINGKAT', 'KAB']);
      const idxRankNas = col(['PERINGKAT', 'NASIONAL']);
      const idxSumber = col(['SUMBER']);

      const readRekomMap = (sheetName, isPriority) => {
        const map = {};
        if (!sheetName) return map;
        const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1, defval: '' });
        const hIdx = findHeaderRowIndex(rows, ['IDENTIFIKASI']);
        if (hIdx === -1) return map;
        const hs = (rows[hIdx] || []).map((h) => String(h || '').trim().toUpperCase());
        const c = (kws) => hs.findIndex((h) => kws.every((k) => h.includes(k)));
        const iId = c(['IDENTIFIKASI']);
        const iL1 = c(['LEVEL 1']);
        const iL2 = c(['LEVEL 2']);
        const iBenahi = c(['KEGIATAN BENAHI']);
        const iInspirasi = c(['INSPIRASI']);
        const iRef = c(['REFERENSI']);
        const iArkas = c(['ARKAS']);
        for (let r = hIdx + 1; r < rows.length; r++) {
          const row = rows[r] || [];
          const key = String(row[iId] || '').trim().toUpperCase();
          if (!key) continue;
          map[key] = {
            akarMasalahLevel1: iL1 !== -1 ? String(row[iL1] || '').trim() || null : null,
            akarMasalah: iL2 !== -1 ? String(row[iL2] || '').trim() || null : null,
            kegiatanBenahi: iBenahi !== -1 ? String(row[iBenahi] || '').trim() || null : null,
            inspirasiBenahi: iInspirasi !== -1 ? String(row[iInspirasi] || '').trim() || null : null,
            referensiBenahi: iRef !== -1 ? String(row[iRef] || '').trim() || null : null,
            kegiatanARKAS: iArkas !== -1 ? String(row[iArkas] || '').trim() || null : null,
            isPriorityRecommendation: isPriority
          };
        }
        return map;
      };

      const rekomAll = readRekomMap(rekomAllName, false);
      const rekomPrio = readRekomMap(rekomPrioName, true);

      const records = [];
      for (let r = headerIdx + 1; r < raporRows.length; r++) {
        const row = raporRows[r] || [];
        const rawCode = idxNo !== -1 ? String(row[idxNo] || '').trim() : '';
        const indikatorName = idxIndikator !== -1 ? String(row[idxIndikator] || '').trim() : '';
        if (!indikatorName) continue;

        const rawValue = idxSkor !== -1 ? String(row[idxSkor] ?? '').trim() : '';
        const nilai = parseRaporNumber(rawValue);
        const rawCapaian = idxCapaian !== -1 ? String(row[idxCapaian] || '').trim() : '';
        const prevRaw = idxSkorPrev !== -1 ? String(row[idxSkorPrev] ?? '').trim() : '';
        const previousValue = parseRaporNumber(prevRaw);
        const changeRaw = idxPerubahan !== -1 ? String(row[idxPerubahan] ?? '').trim() : '';

        const upperInd = indikatorName.toUpperCase();
        const rekom =
          Object.entries(rekomPrio).find(([k]) => upperInd.includes(k) || k.includes(upperInd))?.[1] ||
          Object.entries(rekomAll).find(([k]) => upperInd.includes(k) || k.includes(upperInd))?.[1] ||
          null;

        const lowerCap = rawCapaian.toLowerCase();
        const autoPriority = rekom?.isPriorityRecommendation
          ? 'Tinggi'
          : lowerCap.includes('kurang')
            ? 'Tinggi'
            : lowerCap.includes('sedang')
              ? 'Sedang'
              : lowerCap.includes('baik')
                ? 'Rendah'
                : 'Sedang';

        records.push({
          indicatorCode: rawCode || `IND-${r}`,
          indikator: indikatorName,
          rawCapaian,
          nilai,
          rawValue,
          previousValue,
          changeValue: changeRaw || null,
          definition: idxDefinisi !== -1 ? String(row[idxDefinisi] || '').trim() || null : null,
          rankKabKota: idxRankKab !== -1 ? String(row[idxRankKab] || '').trim() || null : null,
          rankNational: idxRankNas !== -1 ? String(row[idxRankNas] || '').trim() || null : null,
          sumber: (idxSumber !== -1 && String(row[idxSumber] || '').trim())
            ? String(row[idxSumber]).trim()
            : `Rapor Pendidikan ${sourceYear}`,
          sourceFile: file.name,
          sourceSheet: raporSheetName,
          sourceYear,
          target: null,
          gap: null,
          masalah: null,
          akarMasalah: rekom?.akarMasalah || null,
          akarMasalahLevel1: rekom?.akarMasalahLevel1 || null,
          kegiatanBenahi: rekom?.kegiatanBenahi || null,
          inspirasiBenahi: rekom?.inspirasiBenahi || null,
          referensiBenahi: rekom?.referensiBenahi || null,
          kegiatanARKAS: rekom?.kegiatanARKAS || null,
          isPriorityRecommendation: Boolean(rekom?.isPriorityRecommendation),
          autoPriority,
          prioritas: autoPriority,
          notesPengawas: '',
          evidenceIds: []
        });
      }

      if (records.length === 0) throw new Error('File tidak berisi baris indikator yang dapat diproses.');

      pushStep(`✓ ${records.length} indikator ditemukan (silakan pilih yang dibutuhkan)`);
      setPreviewData({
        fileName: file.name,
        sourceYear,
        detectedNpsn,
        rekomCount: Object.keys(rekomAll).length + Object.keys(rekomPrio).length,
        records
      });
    } catch (err) {
      setImportError(err.message || 'Terjadi kesalahan saat membaca file Excel.');
    } finally {
      setImportBusy(false);
    }
  };

  const filteredPreviewRecords = previewData
    ? previewData.records
        .map((rec, idx) => ({ rec, idx }))
        .filter(({ rec }) => {
          if (previewFilter === 'tinggi') return rec.prioritas === 'Tinggi';
          if (previewFilter === 'sedang') return rec.prioritas === 'Sedang';
          if (previewFilter === 'rendah') return rec.prioritas === 'Rendah';
          if (previewFilter === 'rekom') return Boolean(rec.isPriorityRecommendation);
          return true;
        })
    : [];

  const selectedIndices = Object.entries(selectedCodes)
    .filter(([, checked]) => checked)
    .map(([idx]) => Number(idx));

  const handleConfirmImport = () => {
    if (!previewData) return;
    if (!selectedSchoolId) {
      notify('Pilih Sekolah Binaan tujuan terlebih dahulu.', 'error');
      return;
    }
    if (selectedIndices.length === 0) {
      notify('Centang minimal 1 indikator yang ingin dimasukkan ke Data Mutu.', 'error');
      return;
    }

    let added = 0;
    let updated = 0;
    let skipped = 0;

    updateProject((p) => {
      const next = [...(p.dataMutu || [])];
      selectedIndices.forEach((idx) => {
        const rec = previewData.records[idx];
        if (!rec) return;
        const dupIdx = next.findIndex(
          (m) =>
            m.sekolahId === selectedSchoolId &&
            (m.indicatorCode || '').toUpperCase() === (rec.indicatorCode || '').toUpperCase() &&
            Number(m.sourceYear || 0) === Number(rec.sourceYear || 0) &&
            (m.sumber || '').toLowerCase() === (rec.sumber || '').toLowerCase()
        );

        const gap = rec.target !== null && rec.target !== undefined && rec.nilai !== null && rec.nilai !== undefined
          ? Math.max(0, Number(rec.target) - Number(rec.nilai))
          : null;

        const newItem = {
          ...rec,
          gap,
          id: `MUT-RAPOR-${rec.sourceYear}-${rec.indicatorCode.replace(/\W+/g, '')}-${selectedSchoolId}`,
          sekolahId: selectedSchoolId,
          systemClassification: getSystemClassification({ ...rec, gap }),
          importedAt: new Date().toISOString()
        };

        if (dupIdx !== -1) {
          if (duplicateStrategy === 'skip') {
            skipped++;
          } else if (duplicateStrategy === 'update') {
            const existingTarget = rec.target !== null ? rec.target : (next[dupIdx].target ?? null);
            const mergedGap = existingTarget !== null && rec.nilai !== null ? Math.max(0, Number(existingTarget) - Number(rec.nilai)) : null;
            next[dupIdx] = { ...next[dupIdx], ...newItem, id: next[dupIdx].id, target: existingTarget, gap: mergedGap };
            updated++;
          } else {
            next.push({ ...newItem, id: `${newItem.id}-${Date.now()}-${idx}` });
            added++;
          }
        } else {
          next.push(newItem);
          added++;
        }
      });
      return { ...p, dataMutu: next };
    });

    const targetSch = project.sekolah.find((s) => s.id === selectedSchoolId);
    setActiveSchoolId(selectedSchoolId);
    setLastImportSummary({
      schoolName: targetSch?.nama || selectedSchoolId,
      selected: selectedIndices.length,
      added,
      updated,
      skipped
    });
    setPreviewData(null);
    setSelectedCodes({});
    setImportSteps([]);
    notify(`✓ ${added} baru, ${updated} diperbarui, ${skipped} duplikat dilewati.`, 'success');
  };

  const handleSaveEditModal = () => {
    if (!editingRecord) return;
    const targetNum = parseRaporNumber(editingRecord.data.target);
    const nilaiNum = editingRecord.data.nilai;
    const gap = targetNum !== null && nilaiNum !== null ? Math.max(0, targetNum - nilaiNum) : null;
    const updatedFields = {
      target: targetNum,
      gap,
      prioritas: editingRecord.data.prioritas || 'Sedang',
      manualPriority: editingRecord.data.prioritas || 'Sedang',
      masalah: editingRecord.data.masalah || '',
      akarMasalah: editingRecord.data.akarMasalah || '',
      notesPengawas: editingRecord.data.notesPengawas || ''
    };

    if (editingRecord.scope === 'preview') {
      setPreviewData((prev) => {
        if (!prev) return prev;
        const recs = [...prev.records];
        recs[editingRecord.idx] = { ...recs[editingRecord.idx], ...updatedFields };
        return { ...prev, records: recs };
      });
      notify('Analisis indikator preview diperbarui.', 'success');
    } else {
      updateProject((p) => ({
        ...p,
        dataMutu: p.dataMutu.map((m) =>
          m.id === editingRecord.data.id
            ? {
                ...m,
                ...updatedFields,
                systemClassification: getSystemClassification({ ...m, ...updatedFields })
              }
            : m
        )
      }));
      notify('Analisis Data Mutu berhasil disimpan.', 'success');
    }
    setEditingRecord(null);
  };

  const addManual = (e) => {
    e.preventDefault();
    if (!form.indikator) return;
    const targetSchId = activeSchoolId || project.sekolah[0]?.id || '';
    const nilaiNum = parseRaporNumber(form.nilai);
    const targetNum = parseRaporNumber(form.target);
    const gap = targetNum !== null && nilaiNum !== null ? Math.max(0, targetNum - nilaiNum) : null;
    updateProject((p) => ({
      ...p,
      dataMutu: [
        ...p.dataMutu,
        {
          ...form,
          nilai: nilaiNum,
          target: targetNum,
          gap,
          id: `MUT-${Date.now()}`,
          sekolahId: targetSchId,
          sumber: 'Input Manual',
          prioritas: gap !== null && gap >= 15 ? 'Tinggi' : gap !== null && gap > 0 ? 'Sedang' : 'Rendah',
          evidenceIds: []
        }
      ]
    }));
    setForm({ indikator: '', nilai: 70, target: 85, masalah: '', akarMasalah: '' });
    notify('Data Mutu manual ditambahkan!', 'success');
  };

  const filteredMutu = schoolMutu.filter((m) => {
    if (filterMode === 'rapor') return Boolean(m.sourceSheet || String(m.sumber || '').toLowerCase().includes('rapor'));
    if (filterMode === 'manual') return String(m.sumber || '').toLowerCase().includes('manual');
    if (filterMode === 'tinggi') return m.prioritas === 'Tinggi';
    if (filterMode === 'sedang') return m.prioritas === 'Sedang';
    if (filterMode === 'rendah') return m.prioritas === 'Rendah';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* 1. PILIH SEKOLAH BINAAN */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">Data Mutu Per Sekolah</div>
          <h3 className="font-bold text-slate-900 text-lg">
            {activeSchool ? activeSchool.nama : 'Pilih Sekolah Binaan'}
          </h3>
          {activeSchool && (
            <p className="text-xs text-slate-500">
              NPSN: <strong className="font-mono">{activeSchool.npsn || '-'}</strong> • Jenjang: <strong>{activeSchool.jenjang}</strong> • Tahun Data: <strong>{project.profil?.tahunLaporan || 2026}</strong>
            </p>
          )}
        </div>
        <div className="w-full md:w-72">
          <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Pilih Sekolah</label>
          <select
            value={activeSchoolId}
            onChange={(e) => setActiveSchoolId(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-slate-50 font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          >
            {project.sekolah.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nama} {s.npsn ? `(${s.npsn})` : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 2. RINGKASAN & KLASIFIKASI MUTU SEKOLAH */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <div className="text-[10px] font-bold text-slate-500 uppercase">Total Indikator</div>
          <div className="text-2xl font-bold text-slate-800 mt-1">{schoolMutu.length}</div>
        </div>
        <div className="bg-emerald-50/70 p-4 rounded-xl border border-emerald-200">
          <div className="text-[10px] font-bold text-emerald-700 uppercase">Baik</div>
          <div className="text-2xl font-bold text-emerald-800 mt-1">{klasifikasiCounts.baik}</div>
        </div>
        <div className="bg-amber-50/70 p-4 rounded-xl border border-amber-200">
          <div className="text-[10px] font-bold text-amber-700 uppercase">Perlu Perhatian</div>
          <div className="text-2xl font-bold text-amber-800 mt-1">{klasifikasiCounts.perhatian}</div>
        </div>
        <div className="bg-red-50/70 p-4 rounded-xl border border-red-200">
          <div className="text-[10px] font-bold text-red-700 uppercase">Prioritas</div>
          <div className="text-2xl font-bold text-red-800 mt-1">{klasifikasiCounts.prioritas}</div>
        </div>
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="text-[10px] font-bold text-slate-500 uppercase">Belum Diklasifikasi</div>
          <div className="text-2xl font-bold text-slate-700 mt-1">{klasifikasiCounts.belum}</div>
        </div>
      </div>

      {/* 3. MODE SWITCHER */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setMode('import')}
          className={`px-4 py-2 rounded-lg text-xs font-bold border transition ${mode === 'import' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`}
        >
          IMPORT RAPOR PENDIDIKAN
        </button>
        <button
          type="button"
          onClick={() => setMode('manual')}
          className={`px-4 py-2 rounded-lg text-xs font-bold border transition ${mode === 'manual' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`}
        >
          INPUT MANUAL
        </button>
      </div>

      {lastImportSummary && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-xs text-emerald-900 flex flex-wrap items-center justify-between gap-2">
          <div>
            <strong>✓ DATA MUTU BERHASIL DISIMPAN</strong> — {lastImportSummary.schoolName} | Dipilih: <strong>{lastImportSummary.selected}</strong> | Baru: <strong>{lastImportSummary.added}</strong> | Diperbarui: <strong>{lastImportSummary.updated}</strong> | Duplikat dilewati: <strong>{lastImportSummary.skipped}</strong>
          </div>
          <button onClick={() => setLastImportSummary(null)} className="text-emerald-700 font-bold hover:underline">Tutup</button>
        </div>
      )}

      {/* MODE 1: IMPORT EXCEL RAPOR PENDIDIKAN */}
      {mode === 'import' && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">IMPORT RAPOR PENDIDIKAN (.XLSX)</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Baca file otomatis → Preview → Pilih indikator yang dibutuhkan → Edit analisis (opsional) → Simpan.
              </p>
            </div>
            <div>
              <input ref={raporFileRef} type="file" accept=".xlsx,.xls" onChange={handleRaporFileChange} className="hidden" />
              <button
                type="button"
                disabled={importBusy}
                onClick={() => raporFileRef.current?.click()}
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white px-4 py-2.5 rounded-lg text-xs font-bold"
              >
                <FileSpreadsheet className="w-4 h-4" />
                {importBusy ? 'Membaca Excel...' : 'Pilih File Excel'}
              </button>
            </div>
          </div>

          {importSteps.length > 0 && (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs space-y-1 font-mono text-slate-700">
              {importSteps.map((st, i) => <div key={i}>{st}</div>)}
            </div>
          )}

          {importError && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-xs font-medium">
              ⚠ {importError}
            </div>
          )}

          {previewData && (
            <div className="border border-indigo-200 bg-indigo-50/30 rounded-xl p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">HASIL PEMBACAAN RAPOR PENDIDIKAN</h4>
                  <p className="text-xs text-slate-600">
                    File: <strong>{previewData.fileName}</strong> • Tahun: <strong>{previewData.sourceYear}</strong> • Indikator: <strong>{previewData.records.length}</strong> • Rekomendasi: <strong>{previewData.rekomCount}</strong>
                  </p>
                </div>
                <select
                  value={duplicateStrategy}
                  onChange={(e) => setDuplicateStrategy(e.target.value)}
                  className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value="skip">Jika Duplikat: Lewati (Default)</option>
                  <option value="update">Jika Duplikat: Update</option>
                  <option value="new_version">Jika Duplikat: Simpan Versi Baru</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="text-xs font-semibold text-slate-700">Sekolah Tujuan:</label>
                <select
                  value={selectedSchoolId}
                  onChange={(e) => setSelectedSchoolId(e.target.value)}
                  className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value="">-- Pilih Sekolah Manual --</option>
                  {project.sekolah.map((s) => (
                    <option key={s.id} value={s.id}>{s.nama} {s.npsn ? `(NPSN: ${s.npsn})` : ''}</option>
                  ))}
                </select>
              </div>

              {/* Preview Filter & Bulk Select */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <select
                    value={previewFilter}
                    onChange={(e) => setPreviewFilter(e.target.value)}
                    className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="all">Filter: Semua</option>
                    <option value="tinggi">Prioritas Tinggi</option>
                    <option value="sedang">Prioritas Sedang</option>
                    <option value="rendah">Prioritas Rendah</option>
                    <option value="rekom">Rekomendasi Prioritas</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      const next = { ...selectedCodes };
                      filteredPreviewRecords.forEach(({ idx }) => { next[idx] = true; });
                      setSelectedCodes(next);
                    }}
                    className="px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                  >
                    ✓ Pilih Hasil Filter
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedCodes({})}
                    className="px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                  >
                    Hapus Semua Pilihan
                  </button>
                </div>
                <span className="text-xs font-bold text-indigo-700">{selectedIndices.length} DATA DIPILIH</span>
              </div>

              <div className="overflow-x-auto bg-white rounded-lg border border-slate-200 max-h-80 overflow-y-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 uppercase text-slate-600 sticky top-0 border-b">
                    <tr>
                      <th className="px-3 py-2 w-8">Pilih</th>
                      <th className="px-3 py-2">Kode</th>
                      <th className="px-3 py-2">Indikator</th>
                      <th className="px-3 py-2">Nilai</th>
                      <th className="px-3 py-2">Capaian</th>
                      <th className="px-3 py-2">Prioritas</th>
                      <th className="px-3 py-2 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredPreviewRecords.map(({ rec, idx }) => (
                      <tr key={idx} className={selectedCodes[idx] ? 'bg-indigo-50/40' : ''}>
                        <td className="px-3 py-2">
                          <input
                            type="checkbox"
                            checked={Boolean(selectedCodes[idx])}
                            onChange={(e) => setSelectedCodes((prev) => ({ ...prev, [idx]: e.target.checked }))}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                        </td>
                        <td className="px-3 py-2 font-mono">{rec.indicatorCode}</td>
                        <td className="px-3 py-2 font-medium text-slate-800">{rec.indikator}</td>
                        <td className="px-3 py-2 font-mono">{rec.nilai !== null ? rec.nilai : (rec.rawValue || '-')}</td>
                        <td className="px-3 py-2">{rec.rawCapaian || '-'}</td>
                        <td className="px-3 py-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${rec.prioritas === 'Tinggi' ? 'bg-red-100 text-red-700' : rec.prioritas === 'Sedang' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                            {rec.prioritas}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-right">
                          <button
                            type="button"
                            onClick={() => setEditingRecord({ scope: 'preview', idx, data: { ...rec } })}
                            className="text-indigo-600 hover:underline font-semibold"
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => { setPreviewData(null); setSelectedCodes({}); setImportSteps([]); }}
                  className="px-4 py-2 text-xs font-semibold bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                >
                  BATAL
                </button>
                <button
                  type="button"
                  onClick={handleConfirmImport}
                  className="px-4 py-2 text-xs font-bold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  MASUKKAN {selectedIndices.length} DATA KE DATA MUTU
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: INPUT MANUAL EXISTING */}
      {mode === 'manual' && (
        <form onSubmit={addManual} className="bg-white p-5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input placeholder="Indikator Mutu *" value={form.indikator} onChange={(e) => setForm({ ...form, indikator: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
          <input type="number" placeholder="Nilai (%)" value={form.nilai} onChange={(e) => setForm({ ...form, nilai: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
          <input type="number" placeholder="Target (%)" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
          <input placeholder="Masalah Utama" value={form.masalah} onChange={(e) => setForm({ ...form, masalah: e.target.value })} className="px-3 py-2 text-sm border rounded-lg lg:col-span-2" />
          <button type="submit" className="bg-indigo-600 text-white rounded-lg text-sm font-semibold px-4 py-2">+ Tambah Data Mutu</button>
        </form>
      )}

      {/* FILTER DATA MUTU SEKOLAH */}
      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { id: 'all', label: 'Semua' },
          { id: 'rapor', label: 'Rapor Pendidikan' },
          { id: 'manual', label: 'Input Manual' },
          { id: 'tinggi', label: 'Prioritas Tinggi' },
          { id: 'sedang', label: 'Prioritas Sedang' },
          { id: 'rendah', label: 'Prioritas Rendah' }
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilterMode(f.id)}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition ${filterMode === f.id ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* TABEL DATA MUTU SEKOLAH */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 uppercase text-slate-600 border-b">
            <tr>
              <th className="px-4 py-3">Kode</th>
              <th className="px-4 py-3">Indikator</th>
              <th className="px-4 py-3">Nilai</th>
              <th className="px-4 py-3">Target / Gap</th>
              <th className="px-4 py-3">Klasifikasi</th>
              <th className="px-4 py-3">Prioritas</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredMutu.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                  Belum ada data mutu untuk sekolah ini. Silakan Import Rapor Pendidikan atau gunakan Input Manual.
                </td>
              </tr>
            ) : (
              filteredMutu.map((m) => {
                const sysClass = getSystemClassification(m);
                const gapVal = m.target !== null && m.target !== undefined && m.nilai !== null && m.nilai !== undefined
                  ? Math.max(0, Number(m.target) - Number(m.nilai))
                  : null;
                return (
                  <tr key={m.id}>
                    <td className="px-4 py-3 font-mono font-semibold text-slate-600">{m.indicatorCode || m.id.slice(0, 8)}</td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-800">{m.indikator}</div>
                      <div className="text-[10px] text-slate-500">{m.sumber || 'Input Manual'}</div>
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-indigo-700">{m.nilai !== null && m.nilai !== undefined ? m.nilai : (m.rawValue || '-')}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {m.target !== null && m.target !== undefined ? `${m.target} (Gap: ${gapVal ?? '-'})` : 'Target belum diisi'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${sysClass === 'Baik' ? 'bg-emerald-100 text-emerald-700' : sysClass === 'Perlu Perhatian' ? 'bg-amber-100 text-amber-700' : sysClass === 'Prioritas' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}>
                        {sysClass}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${m.prioritas === 'Tinggi' ? 'bg-red-100 text-red-700' : m.prioritas === 'Sedang' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                        {m.prioritas}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      <button onClick={() => setDetailRecord(m)} className="text-slate-600 hover:text-indigo-700 font-semibold">Lihat</button>
                      <button onClick={() => setEditingRecord({ scope: 'existing', data: { ...m } })} className="text-indigo-600 hover:underline font-semibold">Edit</button>
                      <button onClick={() => updateProject((p) => ({ ...p, dataMutu: p.dataMutu.filter((x) => x.id !== m.id) }))} className="text-red-500 hover:text-red-700 font-semibold">Hapus</button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL EDIT DATA MUTU (RAW READ-ONLY vs ANALISIS EDITABLE) */}
      {editingRecord && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">EDIT DATA MUTU</h3>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="text-[10px] font-bold text-slate-500 uppercase">Data Resmi Rapor (Read Only)</div>
              <div><strong>Indikator:</strong> {editingRecord.data.indikator}</div>
              <div><strong>Nilai Resmi:</strong> {editingRecord.data.nilai !== null && editingRecord.data.nilai !== undefined ? editingRecord.data.nilai : (editingRecord.data.rawValue || '-')} • <strong>Capaian:</strong> {editingRecord.data.rawCapaian || '-'}</div>
              <div><strong>Sumber:</strong> {editingRecord.data.sumber || 'Input Manual'}</div>
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={runDataMutuEditAI}
                disabled={aiEditLoading}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold disabled:opacity-60 transition"
              >
                <Sparkles className="w-4 h-4" />
                {aiEditLoading ? 'Agen AI sedang menganalisis...' : '✨ BANTUAN AGEN AI'}
              </button>
              {showAiEditPanel && (
                <div className="p-3 rounded-xl border border-indigo-200 bg-indigo-50/40 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-indigo-900">Analisis Agen AI (Draft Rekomendasi)</span>
                    <button type="button" onClick={() => setShowAiEditPanel(false)} className="text-[11px] text-slate-500 hover:text-slate-800 font-semibold">Tutup</button>
                  </div>
                  {aiEditLoading ? (
                    <div className="text-indigo-700 py-2">Menganalisis berdasarkan data yang tersedia...</div>
                  ) : aiEditResult ? (
                    <>
                      {[
                        { key: 'target', label: 'TARGET' },
                        { key: 'prioritas', label: 'PRIORITAS' },
                        { key: 'masalah', label: 'MASALAH' },
                        { key: 'akarMasalah', label: 'AKAR MASALAH' },
                        { key: 'notesPengawas', label: 'CATATAN PENGAWAS' }
                      ].map(({ key, label }) => {
                        const entry = aiEditResult[key];
                        const canUse = entry && !(key === 'target' && entry.status === 'MISSING') && String(entry.value ?? '').trim() !== '';
                        return (
                          <div key={key} className="bg-white border border-slate-200 rounded-lg p-2.5 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-bold text-slate-700">{label}</span>
                              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${entry?.status === 'VERIFIED' ? 'bg-emerald-100 text-emerald-700' : entry?.status === 'INFERRED' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-700'}`}>
                                {entry?.status === 'VERIFIED' ? '🟢 VERIFIED' : entry?.status === 'INFERRED' ? '🟡 INFERRED' : '🔴 MISSING'}
                              </span>
                            </div>
                            <div className="text-slate-800 whitespace-pre-wrap">{entry?.value || '-'}</div>
                            {entry?.reason && <div className="text-[11px] text-slate-500">Alasan: {entry.reason}</div>}
                            <div className="flex justify-end pt-0.5">
                              <button
                                type="button"
                                disabled={!canUse}
                                onClick={() => applyAiEditField(key)}
                                className="px-2.5 py-1 text-[10px] font-bold rounded border border-indigo-300 text-indigo-700 hover:bg-indigo-50 disabled:opacity-40"
                              >
                                GUNAKAN
                              </button>
                            </div>
                          </div>
                        );
                      })}
                      <button
                        type="button"
                        onClick={applyAllAiEditFields}
                        className="w-full py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold"
                      >
                        GUNAKAN SEMUA YANG TERSEDIA
                      </button>
                    </>
                  ) : (
                    <div className="text-slate-500 py-1">Agen AI tidak dapat digunakan saat ini.</div>
                  )}
                </div>
              )}
            </div>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target</label>
                  <input
                    type="number"
                    value={editingRecord.data.target ?? ''}
                    onChange={(e) => setEditingRecord((prev) => ({ ...prev, data: { ...prev.data, target: e.target.value } }))}
                    placeholder="Kosongkan jika belum ada"
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Prioritas</label>
                  <select
                    value={editingRecord.data.prioritas || 'Sedang'}
                    onChange={(e) => setEditingRecord((prev) => ({ ...prev, data: { ...prev.data, prioritas: e.target.value } }))}
                    className="w-full px-3 py-2 border rounded-lg bg-white"
                  >
                    <option value="Tinggi">Tinggi</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Rendah">Rendah</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Masalah</label>
                <input
                  value={editingRecord.data.masalah || ''}
                  onChange={(e) => setEditingRecord((prev) => ({ ...prev, data: { ...prev.data, masalah: e.target.value } }))}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Akar Masalah</label>
                <input
                  value={editingRecord.data.akarMasalah || ''}
                  onChange={(e) => setEditingRecord((prev) => ({ ...prev, data: { ...prev.data, akarMasalah: e.target.value } }))}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Catatan Pengawas</label>
                <textarea
                  rows={2}
                  value={editingRecord.data.notesPengawas || ''}
                  onChange={(e) => setEditingRecord((prev) => ({ ...prev, data: { ...prev.data, notesPengawas: e.target.value } }))}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setEditingRecord(null)} className="px-4 py-2 text-xs font-semibold bg-slate-100 text-slate-700 rounded-lg">BATAL</button>
              <button onClick={handleSaveEditModal} className="px-4 py-2 text-xs font-bold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">SIMPAN PERUBAHAN</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DETAIL DATA MUTU */}
      {detailRecord && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">DETAIL DATA MUTU</h3>
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-200 space-y-1">
                <div className="text-[10px] font-bold text-blue-700 uppercase">Data Rapor Pendidikan</div>
                <div><strong>Indikator:</strong> {detailRecord.indicatorCode ? `[${detailRecord.indicatorCode}] ` : ''}{detailRecord.indikator}</div>
                <div><strong>Nilai Resmi:</strong> {detailRecord.nilai ?? detailRecord.rawValue ?? '-'} | <strong>Capaian Resmi:</strong> {detailRecord.rawCapaian || '-'}</div>
                {detailRecord.previousValue !== null && detailRecord.previousValue !== undefined && (
                  <div><strong>Nilai Tahun Sebelumnya:</strong> {detailRecord.previousValue} | <strong>Perubahan:</strong> {detailRecord.changeValue || '-'}</div>
                )}
                <div><strong>Sumber:</strong> {detailRecord.sumber || '-'}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="text-[10px] font-bold text-slate-500 uppercase">Analisis Pengawas</div>
                <div><strong>Target:</strong> {detailRecord.target ?? 'Belum diisi'} | <strong>Prioritas:</strong> {detailRecord.prioritas || '-'}</div>
                <div><strong>Masalah:</strong> {detailRecord.masalah || '-'}</div>
                <div><strong>Akar Masalah:</strong> {detailRecord.akarMasalah || '-'}</div>
                {detailRecord.kegiatanBenahi && <div><strong>Kegiatan Benahi:</strong> {detailRecord.kegiatanBenahi}</div>}
                {detailRecord.notesPengawas && <div><strong>Catatan Pengawas:</strong> {detailRecord.notesPengawas}</div>}
              </div>
            </div>
            <div className="flex justify-end">
              <button onClick={() => setDetailRecord(null)} className="px-4 py-2 text-xs font-bold bg-slate-800 text-white rounded-lg">Tutup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProgramPage({ project, updateProject, notify }) {
  const [form, setForm] = useState({ sekolahId: '', dataMutuId: '', kategori: 'Pengawasan Akademik', nama: '', sasaran: '', target: '', satuan: 'kegiatan', kegiatan: '', realisasi: '0%', status: 'Berjalan' });
  const [manualAiSuggestion, setManualAiSuggestion] = useState(null);
  const getSchoolById = (id) => (project.sekolah || []).find((s) => s.id === id) || null;
  const manualSchoolMutu = form.sekolahId ? (project.dataMutu || []).filter((m) => m.sekolahId === form.sekolahId) : [];
  const selectedManualMutu = form.dataMutuId ? manualSchoolMutu.find((m) => m.id === form.dataMutuId) || null : null;

  const generateManualAiDraft = () => {
    if (!form.sekolahId || !selectedManualMutu) return notify('Pilih sekolah dan Data Mutu terlebih dahulu.', 'error');
    setManualAiSuggestion({
      nama: `Pendampingan Peningkatan ${selectedManualMutu.indikator}`,
      kategori: 'Pengawasan Akademik',
      sasaran: 'Guru & Kepala Sekolah',
      target: '4',
      satuan: 'kegiatan',
      kegiatan: `1. Telaah capaian ${selectedManualMutu.indikator}.\n2. Pendampingan strategi perbaikan.`
    });
  };

  const add = (e) => {
    e.preventDefault();
    if (!form.nama.trim()) return notify('Nama Program wajib diisi.', 'error');
    const sch = getSchoolById(form.sekolahId);
    updateProject(p => ({
      ...p,
      program: [...(p.program || []), { ...form, id: `PRG-${Date.now()}`, sekolah: sch?.nama || '', indikatorMutu: selectedManualMutu?.indikator || null, target: `${form.target} ${form.satuan}`.trim() }]
    }));
    setForm({ sekolahId: '', dataMutuId: '', kategori: 'Pengawasan Akademik', nama: '', sasaran: '', target: '', satuan: 'kegiatan', kegiatan: '', realisasi: '0%', status: 'Berjalan' });
    notify('Program Kepengawasan berhasil ditambahkan!', 'success');
  };

  return (
    <div className="space-y-6">
      <form onSubmit={add} className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <select value={form.sekolahId} onChange={(e) => setForm({ ...form, sekolahId: e.target.value, dataMutuId: '' })} className="px-3 py-2 text-sm border rounded-lg bg-white">
            <option value="">Pilih Sekolah</option>
            {(project.sekolah || []).map((s) => <option key={s.id} value={s.id}>{s.nama}</option>)}
          </select>
          <select value={form.kategori} onChange={e => setForm({ ...form, kategori: e.target.value })} className="px-3 py-2 text-sm border rounded-lg bg-white">
            <option>Pengawasan Manajerial</option><option>Pengawasan Akademik</option><option>Pembinaan</option><option>Pendampingan Guru</option><option>Monitoring</option><option>Evaluasi</option>
          </select>
        </div>
        {manualSchoolMutu.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {manualSchoolMutu.map(m => (
              <label key={m.id} className="inline-flex items-center gap-2 text-xs bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-200 cursor-pointer">
                <input type="checkbox" checked={form.dataMutuId === m.id} onChange={e => setForm({ ...form, dataMutuId: e.target.checked ? m.id : '' })} />
                {m.indikator}
              </label>
            ))}
            <button type="button" onClick={generateManualAiDraft} className="text-xs font-bold bg-amber-500 text-slate-950 px-3 py-1.5 rounded-lg">Bantu Isi dengan AI</button>
          </div>
        )}
        {manualAiSuggestion && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs flex justify-between items-center">
            <span>Draft AI: <strong>{manualAiSuggestion.nama}</strong></span>
            <button type="button" onClick={() => { setForm(prev => ({ ...prev, ...manualAiSuggestion })); setManualAiSuggestion(null); }} className="bg-indigo-600 text-white px-3 py-1 rounded font-bold">Gunakan</button>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input placeholder="Nama Program *" value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })} className="px-3 py-2 text-sm border rounded-lg md:col-span-2" />
          <input placeholder="Sasaran" value={form.sasaran} onChange={e => setForm({ ...form, sasaran: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
          <input placeholder="Target" value={form.target} onChange={e => setForm({ ...form, target: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
        </div>
        <div className="flex justify-end"><button type="submit" className="bg-slate-800 text-white rounded-lg text-sm font-semibold px-5 py-2">Simpan Program Kepengawasan</button></div>
      </form>
      <div className="grid gap-3">
        {(project.program || []).map(p => (
          <div key={p.id} className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-start gap-3">
            <div><span className="text-[10px] font-bold uppercase text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">{p.kategori}</span><h4 className="font-bold text-slate-800 mt-1">{p.nama}</h4><p className="text-xs text-slate-500">Target: {p.target} • Status: {p.status}</p></div>
            <button onClick={() => updateProject(prev => ({ ...prev, program: prev.program.filter(x => x.id !== p.id) }))} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function KegiatanPage({ project, updateProject, notify, startVoiceToData, isListening }) {
  const [form, setForm] = useState({
    tanggal: new Date().toISOString().slice(0, 10),
    sekolahId: '',
    programId: '',
    kegiatan: '',
    sasaran: '',
    fokus: '',
    bentukKegiatan: '',
    tujuan: '',
    hasil: ''
  });
  const [aiRecs, setAiRecs] = useState([]);
  const [filterSchool, setFilterSchool] = useState('all');
  const [filterProgram, setFilterProgram] = useState('all');

  const schools = project.sekolah || [];
  const programs = project.program || [];
  const dataMutuList = project.dataMutu || [];
  const activities = project.kegiatan || [];

  const getSchoolById = (id) => schools.find((s) => s.id === id) || null;
  const selectedSchool = form.sekolahId ? getSchoolById(form.sekolahId) : null;

  const schoolPrograms = form.sekolahId
    ? programs.filter((p) => {
        if (p.sekolahId) return p.sekolahId === form.sekolahId;
        if (selectedSchool && p.sekolah) {
          return String(p.sekolah).toLowerCase() === String(selectedSchool.nama).toLowerCase();
        }
        return false;
      })
    : [];

  const selectedProgram = form.programId
    ? programs.find((p) => p.id === form.programId) || null
    : null;

  const linkedMutu = selectedProgram
    ? dataMutuList.find((m) => m.id === selectedProgram.dataMutuId) ||
      dataMutuList.find(
        (m) =>
          m.sekolahId === form.sekolahId &&
          selectedProgram.indikatorMutu &&
          String(m.indikator || '').toLowerCase() === String(selectedProgram.indikatorMutu).toLowerCase()
      ) ||
      null
    : null;

  const gapVal =
    linkedMutu &&
    linkedMutu.target !== null &&
    linkedMutu.target !== undefined &&
    linkedMutu.nilai !== null &&
    linkedMutu.nilai !== undefined
      ? Math.max(0, Number(linkedMutu.target) - Number(linkedMutu.nilai))
      : null;

  const generateAiRecommendations = () => {
    if (!form.sekolahId) {
      notify('Pilih Sekolah Binaan terlebih dahulu.', 'error');
      return;
    }
    if (!selectedProgram) {
      notify('Pilih Program Kepengawasan terlebih dahulu.', 'error');
      return;
    }

    const indikatorLabel = linkedMutu?.indikator || selectedProgram.indikatorMutu || selectedProgram.nama;
    const targetSasaran = selectedProgram.sasaran || 'Guru & Kepala Sekolah';
    const existingNames = activities
      .filter((a) => a.sekolahId === form.sekolahId || (selectedProgram.id && a.programId === selectedProgram.id))
      .map((a) => String(a.kegiatan || '').toLowerCase());

    const isManajerial = String(selectedProgram.kategori || '').toLowerCase().includes('manajerial');
    const candidates = isManajerial
      ? [
          {
            kegiatan: `Pendampingan Penyusunan & Telaah Dokumen ${indikatorLabel}`,
            sasaran: targetSasaran,
            fokus: `Penyelarasan dokumen perencanaan sekolah terkait ${indikatorLabel}.`,
            bentukKegiatan: 'Telaah Dokumen & Pendampingan',
            tujuan: `Memastikan dokumen manajerial selaras dengan data mutu ${indikatorLabel}.`,
            hasilDiharapkan: 'Tersedia dokumen yang telah ditelaah dan catatan perbaikan.'
          },
          {
            kegiatan: `Monitoring Pelaksanaan Program ${selectedProgram.nama}`,
            sasaran: targetSasaran,
            fokus: 'Ketercapaian target program dan identifikasi kendala pelaksanaan.',
            bentukKegiatan: 'Monitoring',
            tujuan: 'Memantau progres pelaksanaan program sesuai rencana kerja.',
            hasilDiharapkan: 'Tercatat progres realisasi dan kendala lapangan.'
          },
          {
            kegiatan: `Coaching Kepala Sekolah terkait ${indikatorLabel}`,
            sasaran: 'Kepala Sekolah',
            fokus: 'Strategi kepemimpinan pembelajaran dan tindak lanjut hasil evaluasi.',
            bentukKegiatan: 'Coaching',
            tujuan: 'Memperkuat kapasitas kepala sekolah dalam menyelesaikan akar masalah.',
            hasilDiharapkan: 'Tersusun komitmen langkah tindak lanjut sekolah.'
          },
          {
            kegiatan: `Evaluasi & Refleksi Tindak Lanjut ${indikatorLabel}`,
            sasaran: targetSasaran,
            fokus: 'Evaluasi efektivitas langkah perbaikan yang sudah dijalankan.',
            bentukKegiatan: 'Evaluasi & Refleksi',
            tujuan: 'Menilai dampak awal pendampingan terhadap capaian mutu.',
            hasilDiharapkan: 'Rekomendasi tindak lanjut siklus berikutnya.'
          }
        ]
      : [
          {
            kegiatan: `Supervisi Akademik Pembelajaran ${indikatorLabel}`,
            sasaran: targetSasaran,
            fokus: `Observasi penerapan strategi pembelajaran untuk penguatan ${indikatorLabel}.`,
            bentukKegiatan: 'Supervisi Akademik',
            tujuan: `Mengidentifikasi kekuatan dan area perbaikan pembelajaran terkait ${indikatorLabel}.`,
            hasilDiharapkan: 'Tersedia hasil observasi kelas dan umpan balik akademik.'
          },
          {
            kegiatan: `Coaching Guru dalam Perencanaan & LKPD ${indikatorLabel}`,
            sasaran: targetSasaran,
            fokus: 'Pendampingan penyusunan perangkat ajar dan LKPD kontekstual.',
            bentukKegiatan: 'Coaching & Pendampingan',
            tujuan: 'Meningkatkan kesiapan guru menerapkan pembelajaran berbasis masalah.',
            hasilDiharapkan: 'Guru mampu menyusun perangkat ajar yang relevan.'
          },
          {
            kegiatan: `Observasi & Refleksi Praktik Pembelajaran ${indikatorLabel}`,
            sasaran: targetSasaran,
            fokus: 'Mengidentifikasi hambatan penerapan strategi di kelas.',
            bentukKegiatan: 'Observasi & Refleksi',
            tujuan: 'Menemukan kendala nyata dan menyepakati perbaikan praktis.',
            hasilDiharapkan: 'Catatan refleksi bersama dan rencana perbaikan kelas.'
          },
          {
            kegiatan: `Monitoring Tindak Lanjut Asesmen ${indikatorLabel}`,
            sasaran: targetSasaran,
            fokus: 'Pemanfaatan hasil asesmen untuk perbaikan pembelajaran berkelanjutan.',
            bentukKegiatan: 'Monitoring Tindak Lanjut',
            tujuan: 'Memastikan rekomendasi supervisi sebelumnya ditindaklanjuti.',
            hasilDiharapkan: 'Laporan progres penerapan rekomendasi di kelas.'
          }
        ];

    const annotated = candidates.map((c) => {
      const duplicate = existingNames.some((n) => n.includes(c.kegiatan.toLowerCase().slice(0, 18)));
      return { ...c, duplicate };
    });

    setAiRecs(annotated);
    notify('Rekomendasi kegiatan AI siap dipilih (belum tersimpan).', 'info');
  };

  const applyRecommendation = (rec) => {
    setForm((prev) => ({
      ...prev,
      kegiatan: rec.kegiatan,
      sasaran: rec.sasaran,
      fokus: rec.fokus,
      bentukKegiatan: rec.bentukKegiatan,
      tujuan: rec.tujuan,
      hasil: prev.hasil || ''
    }));
    notify('Rekomendasi AI dimasukkan ke form. Silakan sesuaikan lalu klik Simpan Kegiatan.', 'info');
  };

  const add = (e) => {
    e.preventDefault();
    if (!form.tanggal) { notify('Tanggal wajib diisi.', 'error'); return; }
    if (!form.sekolahId) { notify('Sekolah Binaan wajib dipilih.', 'error'); return; }
    if (!form.programId) { notify('Program Kepengawasan wajib dipilih.', 'error'); return; }
    if (!form.kegiatan.trim()) { notify('Nama Kegiatan wajib diisi.', 'error'); return; }

    const newAct = {
      id: `ACT-${Date.now()}`,
      tanggal: form.tanggal,
      sekolahId: form.sekolahId,
      sekolah: selectedSchool?.nama || '',
      programId: form.programId,
      programNama: selectedProgram?.nama || '',
      dataMutuId: linkedMutu?.id || selectedProgram?.dataMutuId || null,
      indikatorMutu: linkedMutu?.indikator || selectedProgram?.indikatorMutu || null,
      kegiatan: form.kegiatan.trim(),
      sasaran: form.sasaran.trim() || selectedProgram?.sasaran || 'Guru & Kepala Sekolah',
      fokus: form.fokus.trim() || 'Peningkatan Mutu',
      bentukKegiatan: form.bentukKegiatan.trim(),
      tujuan: form.tujuan.trim(),
      hasil: form.hasil.trim(),
      evidenceIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    updateProject((p) => ({ ...p, kegiatan: [...(p.kegiatan || []), newAct] }));
    setForm((prev) => ({ ...prev, kegiatan: '', sasaran: '', fokus: '', bentukKegiatan: '', tujuan: '', hasil: '' }));
    setAiRecs([]);
    notify('Kegiatan berhasil dicatat!', 'success');
  };

  const filteredActivities = activities.filter((k) => {
    if (filterSchool !== 'all' && k.sekolahId !== filterSchool) return false;
    if (filterProgram !== 'all' && k.programId !== filterProgram) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <form onSubmit={add} className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-800 text-sm">Catat Kegiatan Pengawasan</h3>
            <p className="text-[11px] text-slate-500">Alur: Data Mutu (Menu 5) → Program (Menu 6) → Kegiatan (Menu 7) → Evidence (Menu 8)</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal *</label>
            <input type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Sekolah Binaan *</label>
            <select value={form.sekolahId} onChange={(e) => { setForm({ ...form, sekolahId: e.target.value, programId: '' }); setAiRecs([]); }} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
              <option value="">Pilih Sekolah</option>
              {schools.map((s) => <option key={s.id} value={s.id}>{s.nama}{s.npsn ? ` — ${s.npsn}` : ''}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Program Kepengawasan *</label>
            <select value={form.programId} disabled={!form.sekolahId} onChange={(e) => { setForm({ ...form, programId: e.target.value }); setAiRecs([]); }} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white disabled:bg-slate-100">
              <option value="">{form.sekolahId ? 'Pilih Program Kepengawasan' : 'Pilih sekolah terlebih dahulu'}</option>
              {schoolPrograms.map((p) => <option key={p.id} value={p.id}>{p.nama}</option>)}
            </select>
          </div>
        </div>
        {selectedSchool && (
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-0.5">
            <div className="text-[10px] font-bold uppercase text-indigo-700">Sekolah Binaan</div>
            <div className="font-bold text-slate-800">{selectedSchool.nama}</div>
            <div className="text-slate-600">NPSN: <strong>{selectedSchool.npsn || '-'}</strong> • Jenjang: <strong>{selectedSchool.jenjang || '-'}</strong> • Kepala Sekolah: <strong>{selectedSchool.kepalaSekolah || '-'}</strong></div>
          </div>
        )}
        {selectedProgram && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-lg bg-indigo-50/50 border border-indigo-200 text-xs space-y-1">
              <div className="text-[10px] font-bold uppercase text-indigo-700">Konteks Program</div>
              <div className="font-bold text-slate-800">{selectedProgram.nama}</div>
              <div className="text-slate-600"><strong>Kategori:</strong> {selectedProgram.kategori || '-'}</div>
              <div className="text-slate-600"><strong>Sasaran:</strong> {selectedProgram.sasaran || '-'}</div>
              <div className="text-slate-600"><strong>Target:</strong> {selectedProgram.target || '-'}</div>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="text-[10px] font-bold uppercase text-slate-500">Referensi Data Mutu (Read Only)</div>
              {linkedMutu ? (
                <>
                  <div className="font-bold text-slate-800">{linkedMutu.indikator}</div>
                  <div className="text-slate-600">Capaian: <strong>{linkedMutu.nilai ?? '-'}</strong> • Target: <strong>{linkedMutu.target ?? '-'}</strong> • Gap: <strong>{gapVal !== null ? gapVal : '-'}</strong> • Prioritas: <strong>{linkedMutu.prioritas || '-'}</strong></div>
                  <div className="text-slate-600"><strong>Masalah:</strong> {linkedMutu.masalah || 'DATA BELUM TERSEDIA'}</div>
                  <div className="text-slate-600"><strong>Akar Masalah:</strong> {linkedMutu.akarMasalah || 'DATA BELUM TERSEDIA'}</div>
                </>
              ) : (
                <p className="text-slate-500">Program ini belum tertaut ke Data Mutu spesifik.</p>
              )}
            </div>
          </div>
        )}
        <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5"><Sparkles className="w-4 h-4 text-amber-600" /> AGEN AI KEGIATAN — REKOMENDASI KEGIATAN</div>
              <p className="text-[11px] text-amber-800/80 mt-0.5">Pilih rekomendasi kegiatan berdasarkan Data Mutu &amp; Program yang dipilih (AI tidak menyimpan otomatis).</p>
            </div>
            <button type="button" onClick={generateAiRecommendations} className="inline-flex items-center justify-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs px-3.5 py-2 rounded-lg shrink-0 transition">
              <Wand2 className="w-3.5 h-3.5" /> Rekomendasi Kegiatan AI
            </button>
          </div>
          {aiRecs.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {aiRecs.map((rec, idx) => (
                <div key={idx} className="bg-white border border-amber-200 rounded-lg p-3 text-xs space-y-1.5 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-bold text-slate-800">{idx + 1}. {rec.kegiatan}</div>
                      {rec.duplicate && <span className="text-[9px] font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded shrink-0">Serupa tercatat</span>}
                    </div>
                    <p className="text-slate-600"><strong>Fokus:</strong> {rec.fokus}</p>
                    <p className="text-slate-500"><strong>Bentuk:</strong> {rec.bentukKegiatan}</p>
                  </div>
                  <div className="pt-1 flex justify-end">
                    <button type="button" onClick={() => applyRecommendation(rec)} className="text-[11px] font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded-md">GUNAKAN</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input placeholder="Nama Kegiatan *" value={form.kegiatan} onChange={(e) => setForm({ ...form, kegiatan: e.target.value })} className="px-3 py-2 text-sm border rounded-lg md:col-span-2" />
          <input placeholder="Sasaran" value={form.sasaran} onChange={(e) => setForm({ ...form, sasaran: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
          <input placeholder="Bentuk Kegiatan (Supervisi / Coaching / Monitoring)" value={form.bentukKegiatan} onChange={(e) => setForm({ ...form, bentukKegiatan: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
          <input placeholder="Fokus Kegiatan" value={form.fokus} onChange={(e) => setForm({ ...form, fokus: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
          <input placeholder="Tujuan Kegiatan" value={form.tujuan} onChange={(e) => setForm({ ...form, tujuan: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input placeholder="Hasil / Catatan Lapangan (atau tekan tombol dikte suara)" value={form.hasil} onChange={(e) => setForm({ ...form, hasil: e.target.value })} className="flex-1 px-3 py-2 text-sm border rounded-lg" />
          <button type="button" onClick={() => startVoiceToData((txt) => setForm((f) => ({ ...f, hasil: (f.hasil ? f.hasil + ' ' : '') + txt })))} className={`px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 ${isListening ? 'bg-red-600 text-white animate-pulse' : 'bg-amber-100 text-amber-800 hover:bg-amber-200'}`}>
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />} Voice to Data
          </button>
        </div>
        <div className="flex justify-end"><button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold px-5 py-2">+ Simpan Kegiatan</button></div>
      </form>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-slate-800 text-sm">Riwayat Kegiatan ({filteredActivities.length})</h3>
          <div className="flex flex-wrap gap-2">
            <select value={filterSchool} onChange={(e) => setFilterSchool(e.target.value)} className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">
              <option value="all">Semua Sekolah</option>
              {schools.map((s) => <option key={s.id} value={s.id}>{s.nama}</option>)}
            </select>
            <select value={filterProgram} onChange={(e) => setFilterProgram(e.target.value)} className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">
              <option value="all">Semua Program</option>
              {programs.map((p) => <option key={p.id} value={p.id}>{p.nama}</option>)}
            </select>
          </div>
        </div>
        {filteredActivities.length === 0 ? (
          <div className="bg-white p-6 rounded-xl border border-slate-200 text-center text-xs text-slate-500">Belum ada kegiatan yang sesuai dengan filter.</div>
        ) : (
          filteredActivities.map((k) => {
            const schName = k.sekolah || getSchoolById(k.sekolahId)?.nama || '-';
            const evCount = (k.evidenceIds || []).length;
            return (
              <div key={k.id} className="bg-white p-4 rounded-xl border border-slate-200 space-y-1.5">
                <div className="flex flex-wrap justify-between gap-2"><div className="font-bold text-slate-800 text-sm">{k.kegiatan}</div><span className="text-xs font-mono text-slate-500">{k.tanggal}</span></div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-600">
                  <span><strong>Sekolah:</strong> {schName}</span>
                  {k.programNama && <span><strong>Program:</strong> {k.programNama}</span>}
                  {k.indikatorMutu && <span><strong>Indikator:</strong> {k.indikatorMutu}</span>}
                </div>
                <div className="text-[11px] text-slate-500"><strong>Sasaran:</strong> {k.sasaran || '-'} • <strong>Fokus:</strong> {k.fokus || '-'}</div>
                {k.hasil && <p className="text-xs text-slate-700 bg-slate-50 p-2 rounded border border-slate-100">{k.hasil}</p>}
                <div className="flex items-center justify-between pt-1 text-[10px]">
                  <span className={`font-bold px-2 py-0.5 rounded-full ${evCount > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{evCount > 0 ? `Evidence: ${k.evidenceIds.join(', ')}` : 'BELUM ADA EVIDENCE'}</span>
                  <span className="font-mono text-slate-400">{k.id}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function EvidencePage({ project, updateProject, notify }) {
  const schools = project.sekolah || [];
  const activities = project.kegiatan || [];
  const evidenceList = project.evidence || [];
  const programs = project.program || [];
  const dataMutuList = project.dataMutu || [];

  const [selectedSchoolId, setSelectedSchoolId] = useState(() => schools[0]?.id || '');
  const [filterMode, setFilterMode] = useState('all');
  const [cekLampiranMode, setCekLampiranMode] = useState(false);
  const [expandedActivityId, setExpandedActivityId] = useState(null);
  const [targetActivity, setTargetActivity] = useState(null);
  const [form, setForm] = useState({ nama: '', jenis: 'PDF', tanggal: new Date().toISOString().slice(0, 10), deskripsi: '', statusValidasi: 'VERIFIED' });

  useEffect(() => {
    if (!selectedSchoolId && schools.length > 0) setSelectedSchoolId(schools[0].id);
  }, [schools, selectedSchoolId]);

  const selectedSchool = schools.find((s) => s.id === selectedSchoolId) || null;
  const schoolActivities = activities.filter((k) => {
    if (!selectedSchoolId) return true;
    if (k.sekolahId) return k.sekolahId === selectedSchoolId;
    if (selectedSchool && k.sekolah) return String(k.sekolah).toLowerCase() === String(selectedSchool.nama).toLowerCase();
    return false;
  });

  const getEvidenceForActivity = (act) => (act.evidenceIds || []).map((id) => evidenceList.find((e) => e.id === id)).filter(Boolean);
  const withEvidenceCount = schoolActivities.filter((a) => (a.evidenceIds || []).length > 0).length;
  const withoutEvidenceCount = schoolActivities.length - withEvidenceCount;
  const completenessPct = schoolActivities.length > 0 ? Math.round((withEvidenceCount / schoolActivities.length) * 100) : 0;
  const verifiedEvidenceCount = evidenceList.filter((e) => (!selectedSchoolId || e.sekolahId === selectedSchoolId) && e.statusValidasi === 'VERIFIED').length;

  const filteredActivities = schoolActivities.filter((act) => {
    const evs = getEvidenceForActivity(act);
    const hasEv = evs.length > 0 || (act.evidenceIds || []).length > 0;
    const hasUnverified = evs.some((e) => e.statusValidasi !== 'VERIFIED');
    if (cekLampiranMode) return !hasEv || hasUnverified;
    if (filterMode === 'has_ev') return hasEv;
    if (filterMode === 'no_ev') return !hasEv;
    if (filterMode === 'unverified') return hasEv && hasUnverified;
    return true;
  });

  const handleAddEvidence = (e) => {
    e.preventDefault();
    if (!form.nama.trim()) { notify('Nama/Judul Evidence wajib diisi.', 'error'); return; }
    const nextNum = String(evidenceList.length + 1).padStart(3, '0');
    const year = project.profil?.tahunLaporan || '2026';
    const newId = `EV-${year}-${nextNum}`;
    const newEv = { id: newId, nama: form.nama.trim(), jenis: form.jenis, tanggal: form.tanggal || new Date().toISOString().slice(0, 10), sekolahId: targetActivity?.sekolahId || selectedSchoolId || '', sumber: 'Upload Lokal / Evidence Center', deskripsi: form.deskripsi.trim(), statusValidasi: form.statusValidasi };
    updateProject((p) => {
      const nextEvidence = [...(p.evidence || []), newEv];
      const nextKegiatan = targetActivity ? (p.kegiatan || []).map((k) => k.id === targetActivity.id ? { ...k, evidenceIds: Array.from(new Set([...(k.evidenceIds || []), newId])) } : k) : p.kegiatan || [];
      return { ...p, evidence: nextEvidence, kegiatan: nextKegiatan };
    });
    setForm({ nama: '', jenis: 'PDF', tanggal: new Date().toISOString().slice(0, 10), deskripsi: '', statusValidasi: 'VERIFIED' });
    setTargetActivity(null);
    notify(`Evidence ${newId} berhasil ditambahkan${targetActivity ? ' & ditautkan ke kegiatan' : ''}!`, 'success');
  };

  const toggleEvidenceStatus = (evId, nextStatus) => {
    updateProject((p) => ({ ...p, evidence: (p.evidence || []).map((e) => (e.id === evId ? { ...e, statusValidasi: nextStatus } : e)) }));
    notify(`Status ${evId} diubah menjadi ${nextStatus}.`, 'info');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">Evidence Center — Sekolah → Kegiatan → Lampiran</div>
          <h3 className="font-bold text-slate-900 text-lg">{selectedSchool ? selectedSchool.nama : 'Pilih Sekolah Binaan'}</h3>
          {selectedSchool && <p className="text-xs text-slate-500">NPSN: <strong className="font-mono">{selectedSchool.npsn || '-'}</strong> • Jenjang: <strong>{selectedSchool.jenjang || '-'}</strong></p>}
        </div>
        <div className="w-full md:w-72">
          <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Pilih Sekolah Binaan</label>
          <select value={selectedSchoolId} onChange={(e) => { setSelectedSchoolId(e.target.value); setExpandedActivityId(null); setTargetActivity(null); }} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-slate-50 font-medium">
            <option value="">Semua Sekolah</option>
            {schools.map((s) => <option key={s.id} value={s.id}>{s.nama}{s.npsn ? ` — ${s.npsn}` : ''}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200"><div className="text-[10px] font-bold text-slate-500 uppercase">Total Kegiatan</div><div className="text-2xl font-bold text-slate-800 mt-1">{schoolActivities.length}</div></div>
        <div className="bg-emerald-50/70 p-4 rounded-xl border border-emerald-200"><div className="text-[10px] font-bold text-emerald-700 uppercase">Ada Evidence</div><div className="text-2xl font-bold text-emerald-800 mt-1">{withEvidenceCount}</div></div>
        <div className="bg-amber-50/70 p-4 rounded-xl border border-amber-200"><div className="text-[10px] font-bold text-amber-700 uppercase">Belum Ada Evidence</div><div className="text-2xl font-bold text-amber-800 mt-1">{withoutEvidenceCount}</div></div>
        <div className="bg-blue-50/70 p-4 rounded-xl border border-blue-200"><div className="text-[10px] font-bold text-blue-700 uppercase">Evidence Verified</div><div className="text-2xl font-bold text-blue-800 mt-1">{verifiedEvidenceCount}</div></div>
        <div className="bg-indigo-50/70 p-4 rounded-xl border border-indigo-200"><div className="text-[10px] font-bold text-indigo-700 uppercase">Kelengkapan</div><div className="text-2xl font-bold text-indigo-800 mt-1">{completenessPct}%</div></div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[{ id: 'all', label: 'Semua' }, { id: 'has_ev', label: 'Ada Evidence' }, { id: 'no_ev', label: 'Belum Ada Evidence' }, { id: 'unverified', label: 'Belum Verified' }].map((f) => (
            <button key={f.id} type="button" onClick={() => { setCekLampiranMode(false); setFilterMode(f.id); }} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${!cekLampiranMode && filterMode === f.id ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}>{f.label}</button>
          ))}
        </div>
        <button type="button" onClick={() => setCekLampiranMode((v) => !v)} className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition ${cekLampiranMode ? 'bg-amber-500 text-slate-950 border-amber-500' : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'}`}>🔎 {cekLampiranMode ? 'Tampilkan Semua Kegiatan' : 'Cek Lampiran Kegiatan'}</button>
      </div>

      <form onSubmit={handleAddEvidence} className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-700">{targetActivity ? `Tambah Evidence untuk: ${targetActivity.kegiatan}` : 'Tambah Evidence Baru'}</div>
          {targetActivity && <button type="button" onClick={() => setTargetActivity(null)} className="text-xs font-semibold text-slate-500 hover:text-slate-800">Batalkan Tautan Kegiatan</button>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input placeholder="Nama / Judul Evidence *" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} className="px-3 py-2 text-sm border rounded-lg md:col-span-2" />
          <select value={form.jenis} onChange={(e) => setForm({ ...form, jenis: e.target.value })} className="px-3 py-2 text-sm border rounded-lg bg-white">
            <option>PDF</option><option>Foto</option><option>Dokumen</option><option>Notulen</option><option>Daftar Hadir</option><option>Surat</option><option>Instrumen Supervisi</option><option>Hasil Observasi</option><option>Video</option><option>Excel</option><option>Lainnya</option>
          </select>
          <input type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
          <input placeholder="Deskripsi singkat (opsional)" value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} className="px-3 py-2 text-sm border rounded-lg md:col-span-2" />
          <select value={form.statusValidasi} onChange={(e) => setForm({ ...form, statusValidasi: e.target.value })} className="px-3 py-2 text-sm border rounded-lg bg-white">
            <option value="VERIFIED">VERIFIED</option><option value="PENDING">PENDING</option><option value="MISSING">MISSING</option>
          </select>
          <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold px-4 py-2">+ Register Evidence</button>
        </div>
      </form>

      <div className="space-y-3">
        <h3 className="font-bold text-slate-800 text-sm">{cekLampiranMode ? `Checklist Kegiatan Belum Lengkap (${filteredActivities.length})` : `Kegiatan Sekolah (${filteredActivities.length})`}</h3>
        {filteredActivities.length === 0 ? (
          <div className="bg-white p-6 rounded-xl border border-slate-200 text-center text-xs text-slate-500">{schoolActivities.length === 0 ? 'Belum ada kegiatan untuk sekolah ini.' : 'Tidak ada kegiatan yang sesuai dengan filter.'}</div>
        ) : (
          filteredActivities.map((act) => {
            const evs = getEvidenceForActivity(act);
            const hasEv = (act.evidenceIds || []).length > 0;
            const progName = act.programNama || programs.find((p) => p.id === act.programId)?.nama || null;
            const mutuName = act.indikatorMutu || dataMutuList.find((m) => m.id === act.dataMutuId)?.indikator || null;
            const isExpanded = expandedActivityId === act.id;
            return (
              <div key={act.id} className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="text-[11px] font-mono text-slate-500">{act.tanggal} • {act.id}</div>
                    <h4 className="font-bold text-slate-800 text-sm">{act.kegiatan}</h4>
                    <div className="text-[11px] text-slate-600 flex flex-wrap gap-x-3 gap-y-0.5">
                      {progName && <span><strong>Program:</strong> {progName}</span>}
                      {mutuName && <span><strong>Dasar Mutu:</strong> {mutuName}</span>}
                      {act.sasaran && <span><strong>Sasaran:</strong> {act.sasaran}</span>}
                    </div>
                  </div>
                  <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${hasEv ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>{hasEv ? `✓ ${act.evidenceIds.length} Evidence` : '⚠ BELUM ADA EVIDENCE'}</span>
                    <div className="flex gap-1.5">
                      {hasEv && <button type="button" onClick={() => setExpandedActivityId(isExpanded ? null : act.id)} className="text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-lg">{isExpanded ? 'Tutup Evidence' : 'Lihat Evidence'}</button>}
                      <button type="button" onClick={() => { setTargetActivity(act); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="text-[11px] font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1 rounded-lg">+ Tambah Evidence</button>
                    </div>
                  </div>
                </div>
                {isExpanded && (
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    {evs.map((ev) => (
                      <div key={ev.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div><span className="font-mono font-bold text-blue-700 mr-2">{ev.id}</span><span className="font-semibold text-slate-800">{ev.nama}</span><span className="text-slate-500 ml-2">({ev.jenis} • {ev.tanggal})</span></div>
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${ev.statusValidasi === 'VERIFIED' ? 'bg-emerald-100 text-emerald-700' : ev.statusValidasi === 'PENDING' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-700'}`}>{ev.statusValidasi}</span>
                          {ev.statusValidasi !== 'VERIFIED' && <button type="button" onClick={() => toggleEvidenceStatus(ev.id, 'VERIFIED')} className="text-[10px] font-bold text-emerald-700 hover:underline">Verifikasi</button>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="space-y-3 pt-2 border-t border-slate-200">
        <h3 className="font-bold text-slate-800 text-sm">Semua Evidence Terdaftar ({evidenceList.length})</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {evidenceList.map((ev) => (
            <div key={ev.id} className="bg-white p-4 rounded-xl border border-slate-200 flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-mono font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded">{ev.id}</span>
                <h4 className="font-bold text-slate-800 mt-1 text-sm">{ev.nama}</h4>
                <p className="text-xs text-slate-500 mt-1">{ev.jenis} • {ev.tanggal} • <span className={`font-semibold ${ev.statusValidasi === 'VERIFIED' ? 'text-emerald-600' : ev.statusValidasi === 'PENDING' ? 'text-amber-600' : 'text-red-600'}`}>{ev.statusValidasi}</span></p>
              </div>
              <button type="button" onClick={() => updateProject((p) => ({ ...p, evidence: (p.evidence || []).filter((x) => x.id !== ev.id) }))} className="text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TemuanAnalisisPage({ project, updateProject, notify }) {
  const schools = project.sekolah || [];
  const dataMutuAll = project.dataMutu || [];
  const programsAll = project.program || [];
  const activitiesAll = project.kegiatan || [];
  const evidenceAll = project.evidence || [];
  const temuanAll = project.temuan || [];
  const evaluasiAll = project.evaluasi || [];
  const rtlAll = project.rtl || [];

  const [selectedSchoolId, setSelectedSchoolId] = useState(() => schools[0]?.id || '');
  const [filterMode, setFilterMode] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiDraft, setAiDraft] = useState(null);
  const [schoolSummaryAI, setSchoolSummaryAI] = useState(null);
  const [scanResults, setScanResults] = useState([]);

  const emptyForm = {
    sumber: 'Data Mutu',
    dataMutuId: '',
    indikator: '',
    temuan: '',
    kondisi: '',
    akarMasalah: '',
    dampak: '',
    prioritas: 'Tinggi',
    rekomendasi: '',
    evidenceIds: [],
    confidence: 'INFERRED',
    validated: false,
    catatanPengawas: ''
  };
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (!selectedSchoolId && schools.length > 0) {
      setSelectedSchoolId(schools[0].id);
    }
  }, [schools, selectedSchoolId]);

  const resolveTemuanSchoolId = (t) => {
    if (t.sekolahId) return t.sekolahId;
    if (Array.isArray(t.evidenceIds) && t.evidenceIds.length > 0) {
      const ev = evidenceAll.find((e) => t.evidenceIds.includes(e.id) && e.sekolahId);
      if (ev) return ev.sekolahId;
    }
    if (t.dataMutuId) {
      const dm = dataMutuAll.find((m) => m.id === t.dataMutuId && m.sekolahId);
      if (dm) return dm.sekolahId;
    }
    return null;
  };

  const selectedSchool = schools.find((s) => s.id === selectedSchoolId) || null;
  const schoolMutu = dataMutuAll.filter((m) => !selectedSchoolId || m.sekolahId === selectedSchoolId);
  const schoolPrograms = programsAll.filter((p) => {
    if (!selectedSchoolId) return true;
    if (p.sekolahId) return p.sekolahId === selectedSchoolId;
    return selectedSchool && p.sekolah && String(p.sekolah).toLowerCase() === String(selectedSchool.nama).toLowerCase();
  });
  const schoolActivities = activitiesAll.filter((k) => {
    if (!selectedSchoolId) return true;
    if (k.sekolahId) return k.sekolahId === selectedSchoolId;
    return selectedSchool && k.sekolah && String(k.sekolah).toLowerCase() === String(selectedSchool.nama).toLowerCase();
  });
  const schoolEvidence = evidenceAll.filter((e) => !selectedSchoolId || e.sekolahId === selectedSchoolId);
  const schoolTemuan = temuanAll.filter((t) => {
    if (!selectedSchoolId) return true;
    return resolveTemuanSchoolId(t) === selectedSchoolId;
  });

  const stats = {
    total: schoolTemuan.length,
    tinggi: schoolTemuan.filter((t) => t.prioritas === 'Tinggi').length,
    sedang: schoolTemuan.filter((t) => t.prioritas === 'Sedang').length,
    rendah: schoolTemuan.filter((t) => t.prioritas === 'Rendah').length,
    verified: schoolTemuan.filter((t) => t.confidence === 'VERIFIED').length,
    inferred: schoolTemuan.filter((t) => t.confidence === 'INFERRED').length,
    missing: schoolTemuan.filter((t) => t.confidence === 'MISSING').length,
    withEvidence: schoolTemuan.filter((t) => Array.isArray(t.evidenceIds) && t.evidenceIds.length > 0).length
  };
  const evidencePct = stats.total > 0 ? Math.round((stats.withEvidence / stats.total) * 100) : 0;

  const filteredTemuan = schoolTemuan.filter((t) => {
    if (filterMode === 'tinggi' && t.prioritas !== 'Tinggi') return false;
    if (filterMode === 'sedang' && t.prioritas !== 'Sedang') return false;
    if (filterMode === 'rendah' && t.prioritas !== 'Rendah') return false;
    if (filterMode === 'verified' && t.confidence !== 'VERIFIED') return false;
    if (filterMode === 'inferred' && t.confidence !== 'INFERRED') return false;
    if (filterMode === 'missing' && t.confidence !== 'MISSING') return false;
    if (filterMode === 'with_ev' && (!t.evidenceIds || t.evidenceIds.length === 0)) return false;
    if (filterMode === 'no_ev' && t.evidenceIds && t.evidenceIds.length > 0) return false;
    if (filterMode === 'unvalidated' && t.validated) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = [t.temuan, t.indikator, t.akarMasalah, t.dampak, t.rekomendasi, t.id].filter(Boolean).join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const selectedFormMutu = form.dataMutuId ? schoolMutu.find((m) => m.id === form.dataMutuId) || null : null;
  const highMutuWithoutTemuan = schoolMutu.filter(
    (m) => m.prioritas === 'Tinggi' && !schoolTemuan.some((t) => t.dataMutuId === m.id || (t.indikator && t.indikator.toLowerCase() === String(m.indikator || '').toLowerCase()))
  );
  const temuanWithoutEv = schoolTemuan.filter((t) => !t.evidenceIds || t.evidenceIds.length === 0);
  const temuanWithoutRoot = schoolTemuan.filter((t) => !String(t.akarMasalah || '').trim());
  const temuanUnvalidated = schoolTemuan.filter((t) => t.confidence === 'INFERRED' && !t.validated);

  const gapRows = schoolMutu
    .map((m) => {
      const nilai = m.nilai !== null && m.nilai !== undefined && m.nilai !== '' ? Number(m.nilai) : null;
      const target = m.target !== null && m.target !== undefined && m.target !== '' ? Number(m.target) : null;
      const gap = nilai !== null && target !== null ? Math.max(0, Number((target - nilai).toFixed(2))) : null;
      return { id: m.id, indikator: m.indikator, nilai, target, gap };
    })
    .filter((r) => r.nilai !== null && r.target !== null);

  const buildTemuanAIContext = () => ({
    sekolah: selectedSchool
      ? { id: selectedSchool.id, nama: selectedSchool.nama, npsn: selectedSchool.npsn, jenjang: selectedSchool.jenjang, statusPrioritas: selectedSchool.statusPrioritas }
      : null,
    fokusAnalisis: selectedFormMutu
      ? `HANYA indikator "${selectedFormMutu.indikator}"`
      : form.indikator
        ? `HANYA indikator "${form.indikator}"`
        : 'HANYA berdasarkan rumusan temuan yang sedang diisi',
    selectedDataMutu: selectedFormMutu
      ? {
          id: selectedFormMutu.id,
          indikator: selectedFormMutu.indikator,
          nilai: selectedFormMutu.nilai,
          target: selectedFormMutu.target,
          rawCapaian: selectedFormMutu.rawCapaian || null,
          masalah: selectedFormMutu.masalah || null,
          akarMasalah: selectedFormMutu.akarMasalah || null,
          prioritas: selectedFormMutu.prioritas || null,
          evidenceIds: selectedFormMutu.evidenceIds || []
        }
      : null,
    indikatorDipilih: form.indikator || selectedFormMutu?.indikator || null,
    draftTemuanPengguna: form.temuan || null,
    evidenceTerkait: schoolEvidence
      .filter((e) =>
        (selectedFormMutu?.evidenceIds || []).includes(e.id) ||
        (form.evidenceIds || []).includes(e.id)
      )
      .map((e) => ({ id: e.id, nama: e.nama, jenis: e.jenis, statusValidasi: e.statusValidasi }))
  });

  const runTemuanAI = async () => {
    if (!selectedSchoolId) {
      notify('Pilih Sekolah Binaan terlebih dahulu.', 'error');
      return;
    }
    if (!selectedFormMutu && !form.indikator.trim() && !form.temuan.trim()) {
      notify('Pilih Indikator Data Mutu atau isi Temuan terlebih dahulu agar analisis AI spesifik.', 'error');
      return;
    }
    setAiLoading(true);
    setAiDraft(null);
    try {
      const ctx = buildTemuanAIContext();
      const systemPrompt = `Anda adalah Agen Analisis Temuan & Diagnosis Mutu untuk Pengawas Sekolah.
FOKUS KETAT: Analisis HANYA untuk indikator/data yang dipilih (selectedDataMutu / indikatorDipilih / draftTemuanPengguna). JANGAN membuat analisis universal atau membahas indikator lain.
Gunakan HANYA data konteks yang diberikan. Jangan mengarang fakta atau evidence.
Bedakan VERIFIED (didukung langsung data/evidence), INFERRED (kesimpulan analitis yang perlu verifikasi), MISSING (data belum cukup).
Kembalikan HANYA JSON valid tanpa markdown dengan format:
{"temuan":{"value":"","status":"VERIFIED|INFERRED|MISSING","reason":""},"kondisi":{"value":"","status":"VERIFIED|INFERRED|MISSING","reason":""},"akarMasalah":{"value":"","status":"VERIFIED|INFERRED|MISSING","reason":""},"dampak":{"value":"","status":"VERIFIED|INFERRED|MISSING","reason":""},"prioritas":{"value":"","status":"VERIFIED|INFERRED|MISSING","reason":""},"rekomendasi":{"value":"","status":"VERIFIED|INFERRED|MISSING","reason":""}}`;

      const apiKey = '';
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: JSON.stringify(ctx) }] }],
            systemInstruction: { parts: [{ text: systemPrompt }] },
            generationConfig: { responseMimeType: 'application/json' }
          })
        }
      );
      if (!res.ok) throw new Error('API request failed');
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error('Empty response');
      setAiDraft(JSON.parse(rawText));
      notify('Draft analisis temuan AI siap ditinjau.', 'success');
    } catch (err) {
      console.error(err);
      notify('Agen AI belum dapat digunakan saat ini. Silakan isi temuan secara manual.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const applyAiDraftToForm = () => {
    if (!aiDraft) return;
    setForm((prev) => ({
      ...prev,
      temuan: aiDraft.temuan?.value || prev.temuan,
      kondisi: aiDraft.kondisi?.value || prev.kondisi,
      akarMasalah: aiDraft.akarMasalah?.value || prev.akarMasalah,
      dampak: aiDraft.dampak?.value || prev.dampak,
      prioritas: ['Tinggi', 'Sedang', 'Rendah'].includes(aiDraft.prioritas?.value) ? aiDraft.prioritas.value : prev.prioritas,
      rekomendasi: aiDraft.rekomendasi?.value || prev.rekomendasi,
      confidence: aiDraft.temuan?.status || prev.confidence
    }));
    notify('Draft AI dimasukkan ke form. Periksa lalu tekan Simpan Temuan.', 'info');
  };

  const handleScanSchool = () => {
    if (!selectedSchoolId) {
      notify('Pilih Sekolah Binaan terlebih dahulu.', 'error');
      return;
    }
    const candidates = schoolMutu
      .filter((m) => {
        const hasGap = m.target !== null && m.target !== undefined && m.nilai !== null && m.nilai !== undefined && Number(m.target) > Number(m.nilai);
        const already = schoolTemuan.some((t) => t.dataMutuId === m.id);
        return (hasGap || m.prioritas === 'Tinggi') && !already;
      })
      .map((m) => {
        const hasNum = m.nilai !== null && m.target !== null && m.nilai !== undefined && m.target !== undefined;
        const gap = hasNum ? Number((Number(m.target) - Number(m.nilai)).toFixed(2)) : null;
        return {
          dataMutuId: m.id,
          indikator: m.indikator,
          nilai: m.nilai ?? null,
          target: m.target ?? null,
          gap,
          temuan: gap !== null
            ? `Capaian ${m.indikator} (${m.nilai}) masih berada ${gap} poin di bawah target (${m.target}).`
            : `Indikator ${m.indikator} berprioritas ${m.prioritas || 'Tinggi'} dan belum memiliki catatan temuan.`,
          akarMasalah: m.akarMasalah || '',
          prioritas: m.prioritas || (gap !== null && gap >= 15 ? 'Tinggi' : 'Sedang'),
          evidenceIds: Array.isArray(m.evidenceIds) ? m.evidenceIds : [],
          confidence: Array.isArray(m.evidenceIds) && m.evidenceIds.length > 0 ? 'INFERRED' : 'MISSING'
        };
      });
    setScanResults(candidates);
    notify(candidates.length > 0 ? `Ditemukan ${candidates.length} potensi temuan dari Data Mutu sekolah.` : 'Tidak ada potensi temuan baru yang belum tercatat.', 'info');
  };

  const handleAnalyzeSchool = () => {
    if (!selectedSchool) {
      notify('Pilih Sekolah Binaan terlebih dahulu.', 'error');
      return;
    }
    setSchoolSummaryAI({
      sekolah: selectedSchool.nama,
      kondisi: `${schoolMutu.length} indikator Data Mutu tercatat (${gapRows.filter((g) => g.gap > 0).length} memiliki gap di bawah target).`,
      temuanUtama: stats.total > 0 ? `${stats.total} temuan (${stats.tinggi} Tinggi, ${stats.sedang} Sedang, ${stats.rendah} Rendah).` : 'Belum ada temuan tercatat untuk sekolah ini.',
      kekuranganEvidence: `${temuanWithoutEv.length} temuan belum memiliki Evidence ID.`,
      prioritas: highMutuWithoutTemuan.length > 0
        ? `${highMutuWithoutTemuan.length} indikator prioritas tinggi belum diturunkan menjadi temuan.`
        : 'Seluruh indikator prioritas tinggi sudah terpetakan ke temuan.',
      rekomendasi: temuanWithoutEv.length > 0
        ? 'Lengkapi tautan Evidence ID pada Menu 8 sebelum masuk ke Evaluasi & Magic Report.'
        : 'Lanjutkan validasi temuan dan sinkronisasi ke Menu 10 (Evaluasi) & Menu 11 (RTL).'
    });
  };

  const handleSaveTemuan = (e) => {
    e.preventDefault();
    if (!selectedSchoolId) {
      notify('Pilih Sekolah Binaan terlebih dahulu.', 'error');
      return;
    }
    if (!form.temuan.trim()) {
      notify('Isi Temuan wajib diisi.', 'error');
      return;
    }
    const now = new Date().toISOString();
    const record = {
      id: editingId || `TMN-${Date.now()}`,
      sekolahId: selectedSchoolId,
      sumber: form.sumber,
      dataMutuId: form.dataMutuId || null,
      indikator: form.indikator || selectedFormMutu?.indikator || '',
      temuan: form.temuan.trim(),
      kondisi: form.kondisi.trim(),
      akarMasalah: form.akarMasalah.trim(),
      dampak: form.dampak.trim(),
      prioritas: form.prioritas,
      rekomendasi: form.rekomendasi.trim(),
      evidenceIds: Array.isArray(form.evidenceIds) ? form.evidenceIds : [],
      confidence: form.confidence,
      validated: Boolean(form.validated),
      catatanPengawas: form.catatanPengawas.trim(),
      updatedAt: now
    };

    updateProject((p) => {
      const list = p.temuan || [];
      if (editingId) {
        return { ...p, temuan: list.map((t) => (t.id === editingId ? { ...t, ...record } : t)) };
      }
      return { ...p, temuan: [{ ...record, createdAt: now }, ...list] };
    });

    setForm(emptyForm);
    setEditingId(null);
    setAiDraft(null);
    setShowForm(false);
    notify(editingId ? 'Temuan berhasil diperbarui!' : 'Temuan baru berhasil disimpan!', 'success');
  };

  const startEditTemuan = (t) => {
    setEditingId(t.id);
    setForm({
      sumber: t.sumber || 'Data Mutu',
      dataMutuId: t.dataMutuId || '',
      indikator: t.indikator || '',
      temuan: t.temuan || '',
      kondisi: t.kondisi || '',
      akarMasalah: t.akarMasalah || '',
      dampak: t.dampak || '',
      prioritas: t.prioritas || 'Tinggi',
      rekomendasi: t.rekomendasi || '',
      evidenceIds: Array.isArray(t.evidenceIds) ? t.evidenceIds : [],
      confidence: t.confidence || 'INFERRED',
      validated: Boolean(t.validated),
      catatanPengawas: t.catatanPengawas || ''
    });
    setAiDraft(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleEvidenceId = (evId) => {
    setForm((prev) => {
      const exists = prev.evidenceIds.includes(evId);
      return {
        ...prev,
        evidenceIds: exists ? prev.evidenceIds.filter((id) => id !== evId) : [...prev.evidenceIds, evId]
      };
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
            Temuan &amp; Analisis V2 — Diagnosis Mutu Per Sekolah
          </div>
          <h3 className="font-bold text-slate-900 text-lg">
            {selectedSchool ? selectedSchool.nama : 'Pilih Sekolah Binaan'}
          </h3>
          {selectedSchool && (
            <p className="text-xs text-slate-500">
              NPSN: <strong className="font-mono">{selectedSchool.npsn || '-'}</strong> • Jenjang: <strong>{selectedSchool.jenjang || '-'}</strong> • Prioritas: <strong>{selectedSchool.statusPrioritas || '-'}</strong>
            </p>
          )}
        </div>
        <div className="w-full md:w-72">
          <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Pilih Sekolah Binaan</label>
          <select
            value={selectedSchoolId}
            onChange={(e) => {
              setSelectedSchoolId(e.target.value);
              setScanResults([]);
              setSchoolSummaryAI(null);
            }}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-slate-50 font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          >
            <option value="">Semua Sekolah</option>
            {schools.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nama}{s.npsn ? ` — ${s.npsn}` : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        {[
          { label: 'Total Temuan', value: stats.total, cls: 'bg-white border-slate-200 text-slate-800' },
          { label: 'Tinggi', value: stats.tinggi, cls: 'bg-red-50/70 border-red-200 text-red-700' },
          { label: 'Sedang', value: stats.sedang, cls: 'bg-amber-50/70 border-amber-200 text-amber-800' },
          { label: 'Rendah', value: stats.rendah, cls: 'bg-emerald-50/70 border-emerald-200 text-emerald-700' },
          { label: 'Verified', value: stats.verified, cls: 'bg-emerald-50 border-emerald-200 text-emerald-800' },
          { label: 'Inferred', value: stats.inferred, cls: 'bg-amber-50 border-amber-200 text-amber-800' },
          { label: 'Missing', value: stats.missing, cls: 'bg-slate-50 border-slate-200 text-slate-700' },
          { label: 'Evidence', value: `${evidencePct}%`, cls: 'bg-indigo-50 border-indigo-200 text-indigo-800' }
        ].map((card) => (
          <div key={card.label} className={`p-3 rounded-xl border ${card.cls}`}>
            <div className="text-[10px] font-bold uppercase opacity-75">{card.label}</div>
            <div className="text-xl font-bold mt-0.5">{card.value}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setForm(emptyForm);
            setAiDraft(null);
            setShowForm((v) => !v);
          }}
          className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2.5 rounded-lg"
        >
          <Plus className="w-4 h-4" /> + Tambah Temuan
        </button>
        <button
          type="button"
          onClick={handleAnalyzeSchool}
          className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold px-4 py-2.5 rounded-lg"
        >
          <Sparkles className="w-4 h-4" /> Analisis Sekolah Ini
        </button>
        <button
          type="button"
          onClick={handleScanSchool}
          className="inline-flex items-center gap-1.5 bg-white border border-indigo-300 text-indigo-700 hover:bg-indigo-50 text-xs font-bold px-4 py-2.5 rounded-lg"
        >
          <SearchCheck className="w-4 h-4" /> Scan Data Sekolah
        </button>
      </div>

      {schoolSummaryAI && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 text-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-bold text-amber-900">Ringkasan Analisis — {schoolSummaryAI.sekolah}</span>
            <button type="button" onClick={() => setSchoolSummaryAI(null)} className="text-slate-500 hover:text-slate-800 font-semibold">Tutup</button>
          </div>
          <p><strong>Kondisi Mutu:</strong> {schoolSummaryAI.kondisi}</p>
          <p><strong>Temuan Utama:</strong> {schoolSummaryAI.temuanUtama}</p>
          <p><strong>Kekurangan Evidence:</strong> {schoolSummaryAI.kekuranganEvidence}</p>
          <p><strong>Prioritas:</strong> {schoolSummaryAI.prioritas}</p>
          <p><strong>Rekomendasi:</strong> {schoolSummaryAI.rekomendasi}</p>
        </div>
      )}

      {scanResults.length > 0 && (
        <div className="bg-indigo-50/50 border border-indigo-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-900">TEMUAN POTENSIAL DARI DATA MUTU ({scanResults.length})</span>
            <button type="button" onClick={() => setScanResults([])} className="text-xs text-slate-500 hover:text-slate-800 font-semibold">Tutup</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {scanResults.map((cand) => (
              <div key={cand.dataMutuId} className="bg-white border border-indigo-100 rounded-lg p-3 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">{cand.indikator}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">{cand.confidence}</span>
                </div>
                <p className="text-slate-600">{cand.temuan}</p>
                {cand.gap !== null && <p className="text-[11px] text-slate-500">Nilai: {cand.nilai} • Target: {cand.target} • Gap: {cand.gap}</p>}
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setForm({
                        ...emptyForm,
                        sumber: 'Data Mutu',
                        dataMutuId: cand.dataMutuId,
                        indikator: cand.indikator,
                        temuan: cand.temuan,
                        akarMasalah: cand.akarMasalah,
                        prioritas: cand.prioritas,
                        evidenceIds: cand.evidenceIds,
                        confidence: cand.confidence
                      });
                      setShowForm(true);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-3 py-1 bg-indigo-600 text-white rounded text-[11px] font-bold hover:bg-indigo-700"
                  >
                    GUNAKAN
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSaveTemuan} className="bg-white p-5 rounded-xl border border-indigo-200 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <h4 className="font-bold text-slate-800 text-sm">{editingId ? `Edit Temuan (${editingId})` : 'Tambah Temuan Baru'}</h4>
            <button
              type="button"
              onClick={runTemuanAI}
              disabled={aiLoading}
              className="inline-flex items-center gap-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-bold px-3 py-1.5 rounded-lg disabled:opacity-60"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {aiLoading ? 'Menganalisis...' : '✨ Analisis Temuan dengan AI'}
            </button>
          </div>

          {aiDraft && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-900">DRAFT TEMUAN AI (Belum Tersimpan)</span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setAiDraft(null)} className="text-slate-600 hover:underline">Batal</button>
                  <button type="button" onClick={applyAiDraftToForm} className="bg-indigo-600 text-white px-3 py-1 rounded font-bold">GUNAKAN HASIL AI</button>
                </div>
              </div>
              {['temuan', 'kondisi', 'akarMasalah', 'dampak', 'prioritas', 'rekomendasi'].map((k) => (
                <div key={k} className="bg-white p-2 rounded border border-amber-100">
                  <div className="flex justify-between font-bold text-[10px] uppercase text-slate-600">
                    <span>{k}</span>
                    <span>{aiDraft[k]?.status || 'INFERRED'}</span>
                  </div>
                  <div className="text-slate-800 mt-0.5">{aiDraft[k]?.value || '-'}</div>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Sumber Data</label>
              <select value={form.sumber} onChange={(e) => setForm({ ...form, sumber: e.target.value })} className="w-full px-3 py-2 border rounded-lg bg-white">
                <option>Data Mutu</option><option>Program Kepengawasan</option><option>Kegiatan</option><option>Evidence</option><option>Temuan Lapangan</option><option>Lainnya</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Indikator / Referensi Data Mutu</label>
              <select
                value={form.dataMutuId}
                onChange={(e) => {
                  const id = e.target.value;
                  const m = schoolMutu.find((x) => x.id === id);
                  setForm({
                    ...form,
                    dataMutuId: id,
                    indikator: m ? m.indikator : form.indikator,
                    evidenceIds: m && Array.isArray(m.evidenceIds) ? Array.from(new Set([...form.evidenceIds, ...m.evidenceIds])) : form.evidenceIds
                  });
                }}
                className="w-full px-3 py-2 border rounded-lg bg-white"
              >
                <option value="">-- Pilih Data Mutu Sekolah (Opsional) --</option>
                {schoolMutu.map((m) => (
                  <option key={m.id} value={m.id}>{m.indikator} (Nilai: {m.nilai ?? '-'} / Target: {m.target ?? '-'})</option>
                ))}
              </select>
            </div>
          </div>

          {selectedFormMutu && (
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-0.5">
              <div className="text-[10px] font-bold uppercase text-slate-500">Konteks Data Mutu (Read Only)</div>
              <div><strong>{selectedFormMutu.indikator}</strong> • Nilai: {selectedFormMutu.nilai ?? '-'} • Target: {selectedFormMutu.target ?? '-'} • Prioritas: {selectedFormMutu.prioritas || '-'}</div>
              {selectedFormMutu.masalah && <div className="text-slate-600">Masalah: {selectedFormMutu.masalah}</div>}
              {selectedFormMutu.akarMasalah && <div className="text-slate-600">Akar Masalah: {selectedFormMutu.akarMasalah}</div>}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="md:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Temuan *</label>
              <input value={form.temuan} onChange={(e) => setForm({ ...form, temuan: e.target.value })} placeholder="Rumusan temuan berbasis data..." className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Kondisi Aktual</label>
              <input value={form.kondisi} onChange={(e) => setForm({ ...form, kondisi: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Akar Masalah</label>
              <input value={form.akarMasalah} onChange={(e) => setForm({ ...form, akarMasalah: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Dampak</label>
              <input value={form.dampak} onChange={(e) => setForm({ ...form, dampak: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Rekomendasi</label>
              <input value={form.rekomendasi} onChange={(e) => setForm({ ...form, rekomendasi: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Prioritas</label>
              <select value={form.prioritas} onChange={(e) => setForm({ ...form, prioritas: e.target.value })} className="w-full px-3 py-2 border rounded-lg bg-white">
                <option>Tinggi</option><option>Sedang</option><option>Rendah</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Confidence</label>
              <select value={form.confidence} onChange={(e) => setForm({ ...form, confidence: e.target.value })} className="w-full px-3 py-2 border rounded-lg bg-white">
                <option value="VERIFIED">VERIFIED</option>
                <option value="INFERRED">INFERRED</option>
                <option value="MISSING">MISSING</option>
              </select>
            </div>
          </div>

          <div className="text-xs space-y-1.5">
            <div className="font-semibold text-slate-700">Evidence Pendukung Sekolah</div>
            {schoolEvidence.length === 0 ? (
              <div className="text-amber-700 bg-amber-50 border border-amber-200 p-2 rounded">⚠ CLAIM WITHOUT EVIDENCE — Belum ada evidence terdaftar untuk sekolah ini.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {schoolEvidence.map((ev) => (
                  <label key={ev.id} className="flex items-center gap-2 p-2 rounded border border-slate-200 bg-slate-50 cursor-pointer">
                    <input type="checkbox" checked={form.evidenceIds.includes(ev.id)} onChange={() => toggleEvidenceId(ev.id)} className="rounded" />
                    <span className="truncate"><strong className="font-mono">{ev.id}</strong> — {ev.nama}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <label className="inline-flex items-center gap-2 font-medium text-slate-700">
              <input type="checkbox" checked={form.validated} onChange={(e) => setForm({ ...form, validated: e.target.checked })} className="rounded" />
              Temuan sudah diverifikasi
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => { setShowForm(false); setEditingId(null); setAiDraft(null); }} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold">Batal</button>
              <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700">Simpan Temuan</button>
            </div>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2.5">
          <h4 className="font-bold text-slate-800 text-xs uppercase">Distribusi Prioritas</h4>
          {stats.total === 0 ? (
            <p className="text-xs text-slate-400">Belum cukup data untuk menampilkan grafik.</p>
          ) : (
            [
              { label: 'Tinggi', val: stats.tinggi, color: 'bg-red-500' },
              { label: 'Sedang', val: stats.sedang, color: 'bg-amber-500' },
              { label: 'Rendah', val: stats.rendah, color: 'bg-emerald-500' }
            ].map((b) => (
              <div key={b.label} className="space-y-1 text-xs">
                <div className="flex justify-between"><span>{b.label}</span><span className="font-bold">{b.val}</span></div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full ${b.color}`} style={{ width: `${Math.round((b.val / stats.total) * 100)}%` }} />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2.5">
          <h4 className="font-bold text-slate-800 text-xs uppercase">Distribusi Confidence</h4>
          {stats.total === 0 ? (
            <p className="text-xs text-slate-400">Belum cukup data untuk menampilkan grafik.</p>
          ) : (
            [
              { label: 'VERIFIED', val: stats.verified, color: 'bg-emerald-500' },
              { label: 'INFERRED', val: stats.inferred, color: 'bg-amber-500' },
              { label: 'MISSING', val: stats.missing, color: 'bg-slate-500' }
            ].map((b) => (
              <div key={b.label} className="space-y-1 text-xs">
                <div className="flex justify-between"><span>{b.label}</span><span className="font-bold">{b.val}</span></div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full ${b.color}`} style={{ width: `${Math.round((b.val / stats.total) * 100)}%` }} />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2.5">
          <h4 className="font-bold text-slate-800 text-xs uppercase">Evidence Coverage &amp; Warning</h4>
          <div className="text-xs">
            <div className="flex justify-between mb-1"><span>Temuan dengan Evidence</span><span className="font-bold">{evidencePct}%</span></div>
            <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-600" style={{ width: `${evidencePct}%` }} />
            </div>
            <p className="text-[11px] text-slate-500 mt-1">{stats.withEvidence} dari {stats.total} temuan memiliki evidence.</p>
          </div>
          <div className="pt-2 border-t border-slate-100 space-y-1 text-[11px] text-amber-800">
            {highMutuWithoutTemuan.length > 0 && <div>⚠ {highMutuWithoutTemuan.length} Data Mutu Prioritas Tinggi belum memiliki Temuan.</div>}
            {temuanWithoutEv.length > 0 && <div>⚠ {temuanWithoutEv.length} temuan tanpa Evidence ID.</div>}
            {temuanWithoutRoot.length > 0 && <div>⚠ {temuanWithoutRoot.length} temuan tanpa akar masalah.</div>}
            {temuanUnvalidated.length > 0 && <div>⚠ {temuanUnvalidated.length} temuan INFERRED belum divalidasi.</div>}
            {highMutuWithoutTemuan.length === 0 && temuanWithoutEv.length === 0 && temuanWithoutRoot.length === 0 && temuanUnvalidated.length === 0 && (
              <div className="text-emerald-700">✓ Analisis sekolah sudah terpetakan rapi.</div>
            )}
          </div>
        </div>
      </div>

      {gapRows.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
          <h4 className="font-bold text-slate-800 text-xs uppercase">Analisis GAP Data Mutu → Temuan</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 uppercase text-slate-500 border-b">
                <tr><th className="px-3 py-2">Indikator</th><th className="px-3 py-2">Nilai</th><th className="px-3 py-2">Target</th><th className="px-3 py-2">GAP</th></tr>
              </thead>
              <tbody className="divide-y">
                {gapRows.map((g) => (
                  <tr key={g.id}>
                    <td className="px-3 py-2 font-medium text-slate-800">{g.indikator}</td>
                    <td className="px-3 py-2 font-mono">{g.nilai}</td>
                    <td className="px-3 py-2 font-mono">{g.target}</td>
                    <td className={`px-3 py-2 font-bold ${g.gap > 0 ? 'text-red-600' : 'text-emerald-600'}`}>{g.gap}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <input
          placeholder="Cari temuan, indikator, akar masalah..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white md:w-72"
        />
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'tinggi', label: 'Tinggi' },
            { id: 'sedang', label: 'Sedang' },
            { id: 'rendah', label: 'Rendah' },
            { id: 'verified', label: 'VERIFIED' },
            { id: 'inferred', label: 'INFERRED' },
            { id: 'no_ev', label: 'Tanpa Evidence' },
            { id: 'unvalidated', label: 'Belum Validasi' }
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterMode(f.id)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium border ${filterMode === f.id ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 uppercase text-slate-600 border-b">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Indikator</th>
              <th className="px-4 py-3">Temuan</th>
              <th className="px-4 py-3">Prioritas</th>
              <th className="px-4 py-3">Confidence</th>
              <th className="px-4 py-3">Evidence</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredTemuan.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                  Belum ada temuan yang sesuai dengan filter.
                </td>
              </tr>
            ) : (
              filteredTemuan.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-3 font-mono font-bold text-indigo-700">{t.id}</td>
                  <td className="px-4 py-3 font-medium text-slate-700">{t.indikator || '-'}</td>
                  <td className="px-4 py-3 text-slate-800 max-w-xs">{t.temuan}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${t.prioritas === 'Tinggi' ? 'bg-red-100 text-red-700' : t.prioritas === 'Sedang' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'}`}>
                      {t.prioritas}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold">{t.confidence}</td>
                  <td className="px-4 py-3 font-mono text-[11px]">
                    {t.evidenceIds?.length ? t.evidenceIds.join(', ') : <span className="text-amber-700 font-sans font-semibold">⚠ TANPA EVIDENCE</span>}
                  </td>
                  <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                    <button type="button" onClick={() => setDetailItem(t)} className="text-slate-600 hover:text-indigo-700 font-semibold">Lihat</button>
                    <button type="button" onClick={() => startEditTemuan(t)} className="text-indigo-600 hover:underline font-semibold">Edit</button>
                    <button
                      type="button"
                      onClick={() => updateProject((p) => ({ ...p, temuan: (p.temuan || []).filter((x) => x.id !== t.id) }))}
                      className="text-red-500 hover:text-red-700 font-semibold"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {detailItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-3 text-xs">
            <h3 className="font-bold text-slate-900 text-base">Detail Temuan — {detailItem.id}</h3>
            <div><strong>Indikator:</strong> {detailItem.indikator || 'Belum tersedia'}</div>
            <div><strong>Temuan:</strong> {detailItem.temuan}</div>
            <div><strong>Kondisi:</strong> {detailItem.kondisi || 'Belum tersedia'}</div>
            <div><strong>Akar Masalah:</strong> {detailItem.akarMasalah || 'Belum tersedia'}</div>
            <div><strong>Dampak:</strong> {detailItem.dampak || 'Belum tersedia'}</div>
            <div><strong>Prioritas:</strong> {detailItem.prioritas} • <strong>Confidence:</strong> {detailItem.confidence} • <strong>Validasi:</strong> {detailItem.validated ? 'Terverifikasi' : 'Belum divalidasi'}</div>
            <div><strong>Evidence:</strong> {detailItem.evidenceIds?.length ? detailItem.evidenceIds.join(', ') : 'CLAIM WITHOUT EVIDENCE'}</div>
            <div><strong>Rekomendasi:</strong> {detailItem.rekomendasi || 'Belum tersedia'}</div>
            <div><strong>Catatan Pengawas:</strong> {detailItem.catatanPengawas || 'Belum tersedia'}</div>
            <div className="flex justify-end pt-2">
              <button type="button" onClick={() => setDetailItem(null)} className="px-4 py-2 bg-slate-800 text-white rounded-lg font-bold">Tutup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RTLPage({ project, updateProject, notify }) {
  const schools = project.sekolah || [];
  const dataMutuAll = project.dataMutu || [];
  const programsAll = project.program || [];
  const activitiesAll = project.kegiatan || [];
  const evidenceAll = project.evidence || [];
  const temuanAll = project.temuan || [];
  const evaluasiAll = project.evaluasi || [];
  const rtlAll = project.rtl || [];

  const [selectedSchoolId, setSelectedSchoolId] = useState(() => schools[0]?.id || '');
  const [filterMode, setFilterMode] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiDraft, setAiDraft] = useState(null);
  const [aiCandidates, setAiCandidates] = useState([]);
  const [schoolSummaryAI, setSchoolSummaryAI] = useState(null);
  const [scanGapItems, setScanGapItems] = useState([]);

  const emptyForm = {
    sumberMasalah: 'Temuan',
    temuanId: '',
    evaluasiId: '',
    dataMutuId: '',
    programId: '',
    kegiatanId: '',
    masalah: '',
    tindakLanjut: '',
    penanggungJawab: '',
    waktu: '',
    indikator: '',
    prioritas: 'Tinggi',
    evidenceIds: [],
    evidenceTarget: '',
    status: 'Belum Dilaksanakan',
    progress: '',
    catatanPengawas: ''
  };
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (!selectedSchoolId && schools.length > 0) {
      setSelectedSchoolId(schools[0].id);
    }
  }, [schools, selectedSchoolId]);

  const resolveRTLSchoolId = (r) => {
    if (r.sekolahId) return r.sekolahId;
    if (r.temuanId) {
      const tm = temuanAll.find((t) => t.id === r.temuanId);
      if (tm?.sekolahId) return tm.sekolahId;
    }
    if (r.evaluasiId) {
      const ev = evaluasiAll.find((e) => e.id === r.evaluasiId);
      if (ev?.sekolahId) return ev.sekolahId;
      if (ev?.programId) {
        const pr = programsAll.find((p) => p.id === ev.programId);
        if (pr?.sekolahId) return pr.sekolahId;
      }
    }
    if (r.programId) {
      const pr = programsAll.find((p) => p.id === r.programId);
      if (pr?.sekolahId) return pr.sekolahId;
    }
    if (r.dataMutuId) {
      const dm = dataMutuAll.find((m) => m.id === r.dataMutuId);
      if (dm?.sekolahId) return dm.sekolahId;
    }
    return null;
  };

  const selectedSchool = schools.find((s) => s.id === selectedSchoolId) || null;
  const schoolMutu = dataMutuAll.filter((m) => !selectedSchoolId || m.sekolahId === selectedSchoolId);
  const schoolPrograms = programsAll.filter((p) => {
    if (!selectedSchoolId) return true;
    if (p.sekolahId) return p.sekolahId === selectedSchoolId;
    return selectedSchool && p.sekolah && String(p.sekolah).toLowerCase() === String(selectedSchool.nama).toLowerCase();
  });
  const schoolActivities = activitiesAll.filter((k) => {
    if (!selectedSchoolId) return true;
    if (k.sekolahId) return k.sekolahId === selectedSchoolId;
    return selectedSchool && k.sekolah && String(k.sekolah).toLowerCase() === String(selectedSchool.nama).toLowerCase();
  });
  const schoolEvidence = evidenceAll.filter((e) => !selectedSchoolId || e.sekolahId === selectedSchoolId);
  const schoolTemuan = temuanAll.filter((t) => !selectedSchoolId || t.sekolahId === selectedSchoolId);
  const schoolEvaluasi = evaluasiAll.filter((ev) => {
    if (!selectedSchoolId) return true;
    if (ev.sekolahId) return ev.sekolahId === selectedSchoolId;
    if (ev.programId) {
      const pr = programsAll.find((p) => p.id === ev.programId);
      return pr?.sekolahId === selectedSchoolId;
    }
    return false;
  });
  const schoolRTL = rtlAll.filter((r) => {
    if (!selectedSchoolId) return true;
    return resolveRTLSchoolId(r) === selectedSchoolId;
  });

  const stats = {
    total: schoolRTL.length,
    belum: schoolRTL.filter((r) => r.status === 'Belum Dilaksanakan').length,
    berjalan: schoolRTL.filter((r) => r.status === 'Berjalan').length,
    selesai: schoolRTL.filter((r) => r.status === 'Selesai').length,
    terlambat: schoolRTL.filter((r) => r.status === 'Terlambat').length,
    tinggi: schoolRTL.filter((r) => r.prioritas === 'Tinggi').length,
    sedang: schoolRTL.filter((r) => r.prioritas === 'Sedang').length,
    rendah: schoolRTL.filter((r) => r.prioritas === 'Rendah').length,
    noEvidence: schoolRTL.filter((r) => !Array.isArray(r.evidenceIds) || r.evidenceIds.length === 0).length
  };
  const completionPct = stats.total > 0 ? Math.round((stats.selesai / stats.total) * 100) : 0;

  const missingRTLItems = [];
  schoolTemuan
    .filter((t) => t.prioritas === 'Tinggi' && !schoolRTL.some((r) => r.temuanId === t.id))
    .forEach((t) => {
      missingRTLItems.push({
        key: `TMN-${t.id}`,
        sumber: 'Temuan',
        id: t.id,
        label: t.temuan,
        prioritas: t.prioritas,
        payload: { sumberMasalah: 'Temuan', temuanId: t.id, dataMutuId: t.dataMutuId || '', masalah: t.temuan, prioritas: t.prioritas || 'Tinggi', evidenceIds: t.evidenceIds || [] }
      });
    });
  schoolEvaluasi
    .filter((ev) => {
      const gap = ev.target !== undefined && ev.realisasi !== undefined && Number(ev.realisasi) < Number(ev.target);
      return gap && !schoolRTL.some((r) => r.evaluasiId === ev.id);
    })
    .forEach((ev) => {
      missingRTLItems.push({
        key: `EVA-${ev.id}`,
        sumber: 'Evaluasi',
        id: ev.id,
        label: `${ev.program} (Realisasi ${ev.realisasi}${ev.satuan || '%'} / Target ${ev.target}${ev.satuan || '%'})`,
        prioritas: ev.prioritas || 'Tinggi',
        payload: { sumberMasalah: 'Evaluasi', evaluasiId: ev.id, programId: ev.programId || '', dataMutuId: ev.dataMutuId || '', masalah: `${ev.program} belum mencapai target (${ev.realisasi}${ev.satuan || '%'} / ${ev.target}${ev.satuan || '%'})`, prioritas: ev.prioritas || 'Tinggi', evidenceIds: ev.evidenceIds || [] }
      });
    });
  schoolMutu
    .filter((m) => m.prioritas === 'Tinggi' && !schoolRTL.some((r) => r.dataMutuId === m.id))
    .forEach((m) => {
      missingRTLItems.push({
        key: `MUT-${m.id}`,
        sumber: 'Data Mutu',
        id: m.id,
        label: `${m.indikator}${m.masalah ? ` — ${m.masalah}` : ''}`,
        prioritas: m.prioritas,
        payload: { sumberMasalah: 'Data Mutu', dataMutuId: m.id, masalah: m.masalah || `Penguatan indikator ${m.indikator}`, prioritas: m.prioritas || 'Tinggi', evidenceIds: m.evidenceIds || [] }
      });
    });

  const warnings = [];
  const noPIC = schoolRTL.filter((r) => !String(r.penanggungJawab || '').trim()).length;
  const noTime = schoolRTL.filter((r) => !String(r.waktu || '').trim()).length;
  const noInd = schoolRTL.filter((r) => !String(r.indikator || '').trim()).length;
  const doneNoEv = schoolRTL.filter((r) => r.status === 'Selesai' && (!r.evidenceIds || r.evidenceIds.length === 0)).length;
  const highNotStarted = schoolRTL.filter((r) => r.prioritas === 'Tinggi' && r.status === 'Belum Dilaksanakan').length;
  if (noPIC > 0) warnings.push(`${noPIC} RTL tanpa penanggung jawab.`);
  if (noTime > 0) warnings.push(`${noTime} RTL tanpa waktu pelaksanaan.`);
  if (noInd > 0) warnings.push(`${noInd} RTL tanpa indikator keberhasilan.`);
  if (stats.noEvidence > 0) warnings.push(`${stats.noEvidence} RTL tanpa evidence.`);
  if (doneNoEv > 0) warnings.push(`${doneNoEv} RTL selesai tanpa evidence.`);
  if (highNotStarted > 0) warnings.push(`${highNotStarted} RTL prioritas tinggi belum dilaksanakan.`);
  if (stats.terlambat > 0) warnings.push(`${stats.terlambat} RTL berstatus terlambat.`);

  const filteredRTL = schoolRTL.filter((r) => {
    if (filterMode === 'belum' && r.status !== 'Belum Dilaksanakan') return false;
    if (filterMode === 'berjalan' && r.status !== 'Berjalan') return false;
    if (filterMode === 'selesai' && r.status !== 'Selesai') return false;
    if (filterMode === 'terlambat' && r.status !== 'Terlambat') return false;
    if (filterMode === 'tinggi' && r.prioritas !== 'Tinggi') return false;
    if (filterMode === 'sedang' && r.prioritas !== 'Sedang') return false;
    if (filterMode === 'rendah' && r.prioritas !== 'Rendah') return false;
    if (filterMode === 'with_ev' && (!r.evidenceIds || r.evidenceIds.length === 0)) return false;
    if (filterMode === 'no_ev' && r.evidenceIds && r.evidenceIds.length > 0) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = [r.id, r.masalah, r.tindakLanjut, r.penanggungJawab, r.waktu, r.indikator, r.catatanPengawas].filter(Boolean).join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const handleSaveRTL = (e) => {
    e.preventDefault();
    if (!form.masalah.trim() || !form.tindakLanjut.trim()) {
      notify('Masalah dan Tindak Lanjut wajib diisi.', 'error');
      return;
    }
    const now = new Date().toISOString();
    const record = {
      id: editingId || `RTL-${Date.now()}`,
      sekolahId: selectedSchoolId || null,
      sumberMasalah: form.sumberMasalah,
      temuanId: form.temuanId || null,
      evaluasiId: form.evaluasiId || null,
      dataMutuId: form.dataMutuId || null,
      programId: form.programId || null,
      kegiatanId: form.kegiatanId || null,
      masalah: form.masalah.trim(),
      tindakLanjut: form.tindakLanjut.trim(),
      penanggungJawab: form.penanggungJawab.trim(),
      waktu: form.waktu.trim(),
      indikator: form.indikator.trim(),
      prioritas: form.prioritas,
      evidenceIds: Array.isArray(form.evidenceIds) ? form.evidenceIds : [],
      evidenceTarget: form.evidenceTarget.trim(),
      status: form.status,
      progress: form.progress !== '' ? Number(form.progress) : (form.status === 'Selesai' ? 100 : form.status === 'Belum Dilaksanakan' ? 0 : null),
      catatanPengawas: form.catatanPengawas.trim(),
      updatedAt: now
    };
    updateProject((p) => {
      const list = p.rtl || [];
      if (editingId) {
        return { ...p, rtl: list.map((x) => (x.id === editingId ? { ...x, ...record } : x)) };
      }
      return { ...p, rtl: [{ ...record, createdAt: now }, ...list] };
    });
    setForm(emptyForm);
    setEditingId(null);
    setAiDraft(null);
    setShowForm(false);
    notify(editingId ? 'RTL berhasil diperbarui!' : 'RTL baru berhasil disimpan!', 'success');
  };

  const startEditRTL = (r) => {
    setEditingId(r.id);
    setForm({
      sumberMasalah: r.sumberMasalah || (r.temuanId ? 'Temuan' : r.evaluasiId ? 'Evaluasi' : r.dataMutuId ? 'Data Mutu' : 'Manual'),
      temuanId: r.temuanId || '',
      evaluasiId: r.evaluasiId || '',
      dataMutuId: r.dataMutuId || '',
      programId: r.programId || '',
      kegiatanId: r.kegiatanId || '',
      masalah: r.masalah || '',
      tindakLanjut: r.tindakLanjut || '',
      penanggungJawab: r.penanggungJawab || '',
      waktu: r.waktu || '',
      indikator: r.indikator || '',
      prioritas: r.prioritas || 'Sedang',
      evidenceIds: Array.isArray(r.evidenceIds) ? r.evidenceIds : [],
      evidenceTarget: r.evidenceTarget || '',
      status: r.status || 'Belum Dilaksanakan',
      progress: r.progress ?? '',
      catatanPengawas: r.catatanPengawas || ''
    });
    setAiDraft(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleEvidenceId = (evId) => {
    setForm((prev) => {
      const exists = prev.evidenceIds.includes(evId);
      return { ...prev, evidenceIds: exists ? prev.evidenceIds.filter((id) => id !== evId) : [...prev.evidenceIds, evId] };
    });
  };

  const runRTLAI = async () => {
    if (!form.temuanId && !form.evaluasiId && !form.dataMutuId && !form.programId && !form.masalah.trim()) {
      notify('Pilih Sumber Masalah atau isi Masalah terlebih dahulu agar analisis RTL AI spesifik.', 'error');
      return;
    }
    setAiLoading(true);
    setAiDraft(null);
    try {
      const selectedTemuan = form.temuanId ? schoolTemuan.find((x) => x.id === form.temuanId) || null : null;
      const selectedEvaluasi = form.evaluasiId ? schoolEvaluasi.find((x) => x.id === form.evaluasiId) || null : null;
      const selectedMutu = form.dataMutuId ? schoolMutu.find((x) => x.id === form.dataMutuId) || null : null;
      const selectedProgram = form.programId ? schoolPrograms.find((x) => x.id === form.programId) || null : null;
      const ctx = {
        sekolah: selectedSchool ? { id: selectedSchool.id, nama: selectedSchool.nama, npsn: selectedSchool.npsn } : null,
        sumberMasalahDipilih: form.sumberMasalah,
        masalahSaatIni: form.masalah,
        referensiSpesifik: {
          temuan: selectedTemuan,
          evaluasi: selectedEvaluasi,
          dataMutu: selectedMutu,
          program: selectedProgram
        },
        evidenceTerkait: schoolEvidence
          .filter((e) => (form.evidenceIds || []).includes(e.id) || (selectedTemuan?.evidenceIds || []).includes(e.id))
          .map((e) => ({ id: e.id, nama: e.nama, statusValidasi: e.statusValidasi }))
      };
      const systemPrompt = `Anda adalah Agen Penyusun Rencana Tindak Lanjut (RTL) Kepengawasan Sekolah.
FOKUS KETAT: Susun RTL HANYA untuk sumber masalah/indikator spesifik yang dipilih (referensiSpesifik & masalahSaatIni). JANGAN membuat analisis universal untuk seluruh sekolah.
Jangan mengarang angka, Evidence ID, atau fakta baru.
Bedakan status: VERIFIED (ada di data), INFERRED (kesimpulan dari data), PROPOSED (usulan AI yang harus disetujui pengawas), MISSING (belum tersedia).
Kembalikan HANYA JSON valid tanpa markdown dengan struktur:
{"masalah":{"value":"","status":"VERIFIED|INFERRED|PROPOSED|MISSING","reason":""},"tindakLanjut":{"value":"","status":"PROPOSED","reason":""},"penanggungJawab":{"value":"","status":"PROPOSED","reason":""},"waktu":{"value":"","status":"PROPOSED","reason":""},"indikator":{"value":"","status":"PROPOSED","reason":""},"evidenceTarget":{"value":"","status":"PROPOSED","reason":""},"prioritas":{"value":"Tinggi|Sedang|Rendah","status":"INFERRED|PROPOSED","reason":""}}`;

      const apiKey = '';
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: JSON.stringify(ctx) }] }],
            systemInstruction: { parts: [{ text: systemPrompt }] },
            generationConfig: { responseMimeType: 'application/json' }
          })
        }
      );
      if (!res.ok) throw new Error('API request failed');
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error('Empty response');
      setAiDraft(JSON.parse(rawText));
      notify('Draft rekomendasi RTL AI siap ditinjau.', 'success');
    } catch (err) {
      console.error(err);
      notify('Agen AI RTL belum dapat digunakan saat ini.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const applyAiDraft = () => {
    if (!aiDraft) return;
    setForm((prev) => ({
      ...prev,
      masalah: aiDraft.masalah?.value || prev.masalah,
      tindakLanjut: aiDraft.tindakLanjut?.value || prev.tindakLanjut,
      penanggungJawab: aiDraft.penanggungJawab?.value || prev.penanggungJawab,
      waktu: aiDraft.waktu?.value || prev.waktu,
      indikator: aiDraft.indikator?.value || prev.indikator,
      evidenceTarget: aiDraft.evidenceTarget?.value || prev.evidenceTarget,
      prioritas: ['Tinggi', 'Sedang', 'Rendah'].includes(aiDraft.prioritas?.value) ? aiDraft.prioritas.value : prev.prioritas
    }));
    notify('Draft AI diterapkan ke form. Silakan periksa lalu klik Simpan RTL.', 'info');
  };

  const handleGenerateCandidates = () => {
    const candidates = missingRTLItems.map((item) => ({
      ...item,
      tindakLanjut: `Pendampingan dan monitoring tindak lanjut terkait ${item.label}.`,
      status: 'PROPOSED'
    }));
    setAiCandidates(candidates);
    notify(candidates.length > 0 ? `${candidates.length} kandidat RTL ditemukan (belum tersimpan).` : 'Seluruh masalah prioritas sudah memiliki RTL.', 'info');
  };

  const handleAnalyzeSchoolRTL = () => {
    if (!selectedSchool) {
      notify('Pilih Sekolah Binaan terlebih dahulu.', 'error');
      return;
    }
    setSchoolSummaryAI({
      sekolah: selectedSchool.nama,
      ringkasan: `${stats.total} RTL (${stats.selesai} Selesai, ${stats.berjalan} Berjalan, ${stats.belum} Belum Dilaksanakan, ${stats.terlambat} Terlambat).`,
      prioritasTinggi: `${stats.tinggi} RTL berprioritas Tinggi.`,
      belumDitindaklanjuti: `${missingRTLItems.length} masalah prioritas belum memiliki RTL.`,
      evidence: `${stats.noEvidence} RTL belum memiliki Evidence ID.`,
      rekomendasi: missingRTLItems.length > 0
        ? 'Segera susun RTL untuk temuan/evaluasi prioritas tinggi yang belum tertangani.'
        : 'Pantau pelaksanaan RTL yang sedang berjalan dan lengkapi evidence dukung.'
    });
  };

  const completedRTL = schoolRTL.filter((r) => r.status === 'Selesai');

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
            Rencana Tindak Lanjut (RTL) V2 — Per Sekolah
          </div>
          <h3 className="font-bold text-slate-900 text-lg">
            {selectedSchool ? selectedSchool.nama : 'Pilih Sekolah Binaan'}
          </h3>
          {selectedSchool && (
            <p className="text-xs text-slate-500">
              NPSN: <strong className="font-mono">{selectedSchool.npsn || '-'}</strong> • Jenjang: <strong>{selectedSchool.jenjang || '-'}</strong>
            </p>
          )}
        </div>
        <div className="w-full md:w-72">
          <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Pilih Sekolah Binaan</label>
          <select
            value={selectedSchoolId}
            onChange={(e) => {
              setSelectedSchoolId(e.target.value);
              setAiCandidates([]);
              setSchoolSummaryAI(null);
              setScanGapItems([]);
            }}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-slate-50 font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          >
            <option value="">Semua Sekolah</option>
            {schools.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nama}{s.npsn ? ` — ${s.npsn}` : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {[
          { label: 'Total RTL', value: stats.total, cls: 'bg-white border-slate-200 text-slate-800' },
          { label: 'Belum', value: stats.belum, cls: 'bg-red-50/70 border-red-200 text-red-700' },
          { label: 'Berjalan', value: stats.berjalan, cls: 'bg-amber-50/70 border-amber-200 text-amber-800' },
          { label: 'Selesai', value: stats.selesai, cls: 'bg-emerald-50/70 border-emerald-200 text-emerald-700' },
          { label: 'Terlambat', value: stats.terlambat, cls: 'bg-rose-50/70 border-rose-200 text-rose-700' },
          { label: 'Prioritas Tinggi', value: stats.tinggi, cls: 'bg-orange-50/70 border-orange-200 text-orange-800' },
          { label: 'Tanpa Evidence', value: stats.noEvidence, cls: 'bg-slate-50 border-slate-200 text-slate-700' }
        ].map((c) => (
          <div key={c.label} className={`p-3 rounded-xl border ${c.cls}`}>
            <div className="text-[10px] font-bold uppercase opacity-75">{c.label}</div>
            <div className="text-xl font-bold mt-0.5">{c.value}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setForm(emptyForm);
            setAiDraft(null);
            setShowForm((v) => !v);
          }}
          className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2.5 rounded-lg"
        >
          <Plus className="w-4 h-4" /> + Tambah RTL
        </button>
        <button
          type="button"
          onClick={handleGenerateCandidates}
          className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold px-4 py-2.5 rounded-lg"
        >
          <Sparkles className="w-4 h-4" /> Generate RTL dari Analisis
        </button>
        <button
          type="button"
          onClick={() => setScanGapItems(missingRTLItems)}
          className="inline-flex items-center gap-1.5 bg-white border border-indigo-300 text-indigo-700 hover:bg-indigo-50 text-xs font-bold px-4 py-2.5 rounded-lg"
        >
          <SearchCheck className="w-4 h-4" /> Scan RTL Gap ({missingRTLItems.length})
        </button>
        <button
          type="button"
          onClick={handleAnalyzeSchoolRTL}
          className="inline-flex items-center gap-1.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold px-4 py-2.5 rounded-lg"
        >
          <TrendingUp className="w-4 h-4" /> Analisis RTL Sekolah
        </button>
      </div>

      {schoolSummaryAI && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 text-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-bold text-amber-900">Ringkasan RTL — {schoolSummaryAI.sekolah}</span>
            <button type="button" onClick={() => setSchoolSummaryAI(null)} className="text-slate-500 hover:text-slate-800 font-semibold">Tutup</button>
          </div>
          <p><strong>Status:</strong> {schoolSummaryAI.ringkasan}</p>
          <p><strong>Prioritas:</strong> {schoolSummaryAI.prioritasTinggi}</p>
          <p><strong>Belum Ditindaklanjuti:</strong> {schoolSummaryAI.belumDitindaklanjuti}</p>
          <p><strong>Evidence:</strong> {schoolSummaryAI.evidence}</p>
          <p><strong>Rekomendasi:</strong> {schoolSummaryAI.rekomendasi}</p>
        </div>
      )}

      {(aiCandidates.length > 0 || scanGapItems.length > 0) && (
        <div className="bg-indigo-50/50 border border-indigo-200 rounded-xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-900">
              MASALAH BELUM MEMILIKI RTL ({(aiCandidates.length > 0 ? aiCandidates : scanGapItems).length})
            </span>
            <button type="button" onClick={() => { setAiCandidates([]); setScanGapItems([]); }} className="text-xs text-slate-500 hover:text-slate-800 font-semibold">Tutup</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {(aiCandidates.length > 0 ? aiCandidates : scanGapItems).map((item) => (
              <div key={item.key} className="bg-white border border-indigo-100 rounded-lg p-3 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">{item.sumber} • {item.id}</span>
                  <span className="text-[10px] font-bold text-red-600">{item.prioritas}</span>
                </div>
                <div className="font-semibold text-slate-800">{item.label}</div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setForm({ ...emptyForm, ...item.payload, tindakLanjut: item.tindakLanjut || '' });
                      setShowForm(true);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-3 py-1 bg-indigo-600 text-white rounded text-[11px] font-bold hover:bg-indigo-700"
                  >
                    BUAT RTL
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSaveRTL} className="bg-white p-5 rounded-xl border border-indigo-200 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <h4 className="font-bold text-slate-800 text-sm">{editingId ? `Edit RTL (${editingId})` : 'Tambah Rencana Tindak Lanjut Baru'}</h4>
            <button
              type="button"
              onClick={runRTLAI}
              disabled={aiLoading}
              className="inline-flex items-center gap-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-bold px-3 py-1.5 rounded-lg disabled:opacity-60"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {aiLoading ? 'Menyusun...' : '✨ Bantuan Agen AI'}
            </button>
          </div>

          {aiDraft && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-900">DRAFT RTL AI (PROPOSED — Belum Tersimpan)</span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setAiDraft(null)} className="text-slate-600 hover:underline">Batal</button>
                  <button type="button" onClick={applyAiDraft} className="bg-indigo-600 text-white px-3 py-1 rounded font-bold">GUNAKAN HASIL AI</button>
                </div>
              </div>
              {['masalah', 'tindakLanjut', 'penanggungJawab', 'waktu', 'indikator', 'evidenceTarget', 'prioritas'].map((k) => (
                <div key={k} className="bg-white p-2 rounded border border-amber-100">
                  <div className="flex justify-between font-bold text-[10px] uppercase text-slate-600">
                    <span>{k}</span>
                    <span>{aiDraft[k]?.status || 'PROPOSED'}</span>
                  </div>
                  <div className="text-slate-800 mt-0.5">{aiDraft[k]?.value || '-'}</div>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Sumber Masalah</label>
              <select value={form.sumberMasalah} onChange={(e) => setForm({ ...form, sumberMasalah: e.target.value })} className="w-full px-3 py-2 border rounded-lg bg-white">
                <option>Temuan</option><option>Evaluasi</option><option>Data Mutu</option><option>Program</option><option>Manual</option>
              </select>
            </div>
            {form.sumberMasalah === 'Temuan' && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Pilih Temuan Sekolah</label>
                <select
                  value={form.temuanId}
                  onChange={(e) => {
                    const id = e.target.value;
                    const tm = schoolTemuan.find((x) => x.id === id);
                    setForm({ ...form, temuanId: id, masalah: tm?.temuan || form.masalah, dataMutuId: tm?.dataMutuId || form.dataMutuId, prioritas: tm?.prioritas || form.prioritas });
                  }}
                  className="w-full px-3 py-2 border rounded-lg bg-white"
                >
                  <option value="">-- Pilih Temuan --</option>
                  {schoolTemuan.map((t) => <option key={t.id} value={t.id}>{t.id} — {t.temuan}</option>)}
                </select>
              </div>
            )}
            {form.sumberMasalah === 'Evaluasi' && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Pilih Evaluasi Sekolah</label>
                <select
                  value={form.evaluasiId}
                  onChange={(e) => {
                    const id = e.target.value;
                    const ev = schoolEvaluasi.find((x) => x.id === id);
                    setForm({ ...form, evaluasiId: id, programId: ev?.programId || form.programId, masalah: ev ? `${ev.program} (${ev.realisasi}${ev.satuan || '%'} / ${ev.target}${ev.satuan || '%'})` : form.masalah });
                  }}
                  className="w-full px-3 py-2 border rounded-lg bg-white"
                >
                  <option value="">-- Pilih Evaluasi --</option>
                  {schoolEvaluasi.map((ev) => <option key={ev.id} value={ev.id}>{ev.id} — {ev.program}</option>)}
                </select>
              </div>
            )}
            {form.sumberMasalah === 'Data Mutu' && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Pilih Data Mutu Sekolah</label>
                <select
                  value={form.dataMutuId}
                  onChange={(e) => {
                    const id = e.target.value;
                    const m = schoolMutu.find((x) => x.id === id);
                    setForm({ ...form, dataMutuId: id, masalah: m?.masalah || (m ? `Penguatan ${m.indikator}` : form.masalah), prioritas: m?.prioritas || form.prioritas });
                  }}
                  className="w-full px-3 py-2 border rounded-lg bg-white"
                >
                  <option value="">-- Pilih Data Mutu --</option>
                  {schoolMutu.map((m) => <option key={m.id} value={m.id}>{m.id} — {m.indikator}</option>)}
                </select>
              </div>
            )}
            {form.sumberMasalah === 'Program' && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Pilih Program Sekolah</label>
                <select
                  value={form.programId}
                  onChange={(e) => {
                    const id = e.target.value;
                    const p = schoolPrograms.find((x) => x.id === id);
                    setForm({ ...form, programId: id, masalah: p ? `Penguatan program: ${p.nama}` : form.masalah });
                  }}
                  className="w-full px-3 py-2 border rounded-lg bg-white"
                >
                  <option value="">-- Pilih Program --</option>
                  {schoolPrograms.map((p) => <option key={p.id} value={p.id}>{p.id} — {p.nama}</option>)}
                </select>
              </div>
            )}
            <div className="md:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Masalah *</label>
              <input value={form.masalah} onChange={(e) => setForm({ ...form, masalah: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div className="md:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Tindak Lanjut *</label>
              <input value={form.tindakLanjut} onChange={(e) => setForm({ ...form, tindakLanjut: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Penanggung Jawab</label>
              <input value={form.penanggungJawab} onChange={(e) => setForm({ ...form, penanggungJawab: e.target.value })} placeholder="Belum ditentukan / Pengawas & Kepsek" className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Waktu</label>
              <input value={form.waktu} onChange={(e) => setForm({ ...form, waktu: e.target.value })} placeholder="Misal: Triwulan I 2027" className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Indikator Keberhasilan</label>
              <input value={form.indikator} onChange={(e) => setForm({ ...form, indikator: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Prioritas</label>
                <select value={form.prioritas} onChange={(e) => setForm({ ...form, prioritas: e.target.value })} className="w-full px-2 py-2 border rounded-lg bg-white">
                  <option>Tinggi</option><option>Sedang</option><option>Rendah</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-2 py-2 border rounded-lg bg-white">
                  <option>Belum Dilaksanakan</option><option>Berjalan</option><option>Selesai</option><option>Terlambat</option><option>Ditunda</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Target Evidence (Opsional)</label>
              <input value={form.evidenceTarget} onChange={(e) => setForm({ ...form, evidenceTarget: e.target.value })} placeholder="Misal: Laporan pendampingan, foto, notulen" className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Catatan Pengawas</label>
              <input value={form.catatanPengawas} onChange={(e) => setForm({ ...form, catatanPengawas: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
            </div>
          </div>

          <div className="text-xs space-y-1.5">
            <div className="font-semibold text-slate-700">Evidence Pendukung</div>
            {schoolEvidence.length === 0 ? (
              <div className="text-amber-700 bg-amber-50 border border-amber-200 p-2 rounded">Belum ada Evidence terdaftar untuk sekolah ini.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {schoolEvidence.map((ev) => (
                  <label key={ev.id} className="flex items-center gap-2 p-2 rounded border border-slate-200 bg-slate-50 cursor-pointer">
                    <input type="checkbox" checked={form.evidenceIds.includes(ev.id)} onChange={() => toggleEvidenceId(ev.id)} className="rounded" />
                    <span className="truncate"><strong className="font-mono">{ev.id}</strong> — {ev.nama}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => { setShowForm(false); setEditingId(null); setAiDraft(null); }} className="px-4 py-2 text-xs bg-slate-100 text-slate-700 rounded-lg font-semibold">Batal</button>
            <button type="submit" className="px-4 py-2 text-xs bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700">Simpan RTL</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2.5">
          <h4 className="font-bold text-slate-800 text-xs uppercase">Status RTL</h4>
          {stats.total === 0 ? (
            <p className="text-xs text-slate-400">Belum ada data RTL.</p>
          ) : (
            [
              { label: 'Belum Dilaksanakan', val: stats.belum, color: 'bg-red-500' },
              { label: 'Berjalan', val: stats.berjalan, color: 'bg-amber-400' },
              { label: 'Selesai', val: stats.selesai, color: 'bg-emerald-500' },
              { label: 'Terlambat', val: stats.terlambat, color: 'bg-rose-600' }
            ].map((b) => (
              <div key={b.label} className="space-y-1 text-xs">
                <div className="flex justify-between"><span>{b.label}</span><span className="font-bold">{b.val}</span></div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full ${b.color}`} style={{ width: `${Math.round((b.val / stats.total) * 100)}%` }} />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2.5">
          <h4 className="font-bold text-slate-800 text-xs uppercase">Tingkat Penyelesaian</h4>
          <div className="text-3xl font-extrabold text-indigo-700">{completionPct}%</div>
          <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-600" style={{ width: `${completionPct}%` }} />
          </div>
          <p className="text-[11px] text-slate-500">Rumus: RTL Selesai ({stats.selesai}) / Total RTL ({stats.total}) × 100</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
          <h4 className="font-bold text-slate-800 text-xs uppercase">Warning &amp; RTL Selesai</h4>
          <div className="space-y-1 text-[11px] text-amber-800">
            {warnings.length === 0 ? (
              <div className="text-emerald-700">✓ Tidak ada warning RTL untuk sekolah ini.</div>
            ) : (
              warnings.map((w, i) => <div key={i}>⚠ {w}</div>)
            )}
          </div>
          {completedRTL.length > 0 && (
            <div className="pt-2 border-t border-slate-100 text-[11px] text-emerald-700">
              <strong>{completedRTL.length} RTL Selesai</strong> ({completedRTL.map((x) => x.id).join(', ')})
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <input
          placeholder="Cari masalah, tindak lanjut, indikator..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white md:w-72"
        />
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'belum', label: 'Belum' },
            { id: 'berjalan', label: 'Berjalan' },
            { id: 'selesai', label: 'Selesai' },
            { id: 'terlambat', label: 'Terlambat' },
            { id: 'tinggi', label: 'Prioritas Tinggi' },
            { id: 'no_ev', label: 'Tanpa Evidence' }
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterMode(f.id)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium border ${filterMode === f.id ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 uppercase text-slate-600 border-b">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Masalah</th>
              <th className="px-4 py-3">Tindak Lanjut</th>
              <th className="px-4 py-3">Penanggung Jawab</th>
              <th className="px-4 py-3">Waktu</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Evidence</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredRTL.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                  Belum ada Rencana Tindak Lanjut untuk sekolah/filter ini.
                </td>
              </tr>
            ) : (
              filteredRTL.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-mono font-bold text-indigo-700">{r.id}</td>
                  <td className="px-4 py-3 font-medium text-slate-800 max-w-xs">{r.masalah}</td>
                  <td className="px-4 py-3 text-slate-600 max-w-xs">{r.tindakLanjut}</td>
                  <td className="px-4 py-3 text-slate-600">{r.penanggungJawab || '-'}</td>
                  <td className="px-4 py-3 text-slate-600">{r.waktu || '-'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${r.status === 'Selesai' ? 'bg-emerald-100 text-emerald-700' : r.status === 'Berjalan' ? 'bg-amber-100 text-amber-800' : r.status === 'Terlambat' ? 'bg-rose-100 text-rose-700' : 'bg-red-100 text-red-700'}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px]">
                    {r.evidenceIds?.length ? r.evidenceIds.join(', ') : <span className="text-amber-700 font-sans font-semibold">-</span>}
                  </td>
                  <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                    <button type="button" onClick={() => setDetailItem(r)} className="text-slate-600 hover:text-indigo-700 font-semibold">Lihat</button>
                    <button type="button" onClick={() => startEditRTL(r)} className="text-indigo-600 hover:underline font-semibold">Edit</button>
                    <button
                      type="button"
                      onClick={() => updateProject((p) => ({ ...p, rtl: (p.rtl || []).filter((x) => x.id !== r.id) }))}
                      className="text-red-500 hover:text-red-700 font-semibold"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {detailItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-2.5 text-xs">
            <h3 className="font-bold text-slate-900 text-base">Detail RTL — {detailItem.id}</h3>
            <div><strong>Masalah:</strong> {detailItem.masalah}</div>
            <div><strong>Tindak Lanjut:</strong> {detailItem.tindakLanjut}</div>
            <div><strong>Penanggung Jawab:</strong> {detailItem.penanggungJawab || 'Belum ditentukan'}</div>
            <div><strong>Waktu:</strong> {detailItem.waktu || 'Belum ditentukan'}</div>
            <div><strong>Indikator Keberhasilan:</strong> {detailItem.indikator || 'Belum tersedia'}</div>
            <div><strong>Prioritas:</strong> {detailItem.prioritas || '-'} • <strong>Status:</strong> {detailItem.status}</div>
            <div><strong>Traceability ID:</strong> Data Mutu: {detailItem.dataMutuId || '-'} | Temuan: {detailItem.temuanId || '-'} | Evaluasi: {detailItem.evaluasiId || '-'} | Program: {detailItem.programId || '-'}</div>
            <div><strong>Evidence:</strong> {detailItem.evidenceIds?.length ? detailItem.evidenceIds.join(', ') : (detailItem.evidenceTarget ? `Target: ${detailItem.evidenceTarget}` : 'Belum tersedia')}</div>
            <div><strong>Catatan Pengawas:</strong> {detailItem.catatanPengawas || 'Belum tersedia'}</div>
            <div className="flex justify-end pt-2">
              <button type="button" onClick={() => setDetailItem(null)} className="px-4 py-2 bg-slate-800 text-white rounded-lg font-bold">Tutup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function EvaluasiPage({ project, updateProject, notify }) {
  const schools = Array.isArray(project.sekolah) ? project.sekolah : [];
  const evaluasiAll = Array.isArray(project.evaluasi) ? project.evaluasi : [];
  const programsAll = Array.isArray(project.program) ? project.program : [];
  const dataMutuAll = Array.isArray(project.dataMutu) ? project.dataMutu : [];
  const temuanAll = Array.isArray(project.temuan) ? project.temuan : [];
  const [selectedSchoolId, setSelectedSchoolId] = useState(() => schools[0]?.id || '');
  const [editingId, setEditingId] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiDraft, setAiDraft] = useState(null);
  const [sourceType, setSourceType] = useState('manual'); // 'manual' | 'program' | 'datamutu' | 'temuan'
  const [selectedSourceId, setSelectedSourceId] = useState('');
  const [form, setForm] = useState({
    program: '',
    target: '',
    realisasi: '',
    satuan: '%',
    faktorPendukung: '',
    kendala: '',
    rekomendasi: ''
  });

  const filtered = evaluasiAll.filter((ev) => {
    if (!selectedSchoolId) return true;
    if (!ev.sekolahId) return true;
    return ev.sekolahId === selectedSchoolId;
  });

  const schoolPrograms = programsAll.filter((p) => {
    if (!selectedSchoolId) return true;
    if (p.sekolahId) return p.sekolahId === selectedSchoolId;
    const sch = schools.find((s) => s.id === selectedSchoolId);
    return sch && p.sekolah && String(p.sekolah).toLowerCase() === String(sch.nama).toLowerCase();
  });

  const schoolMutu = dataMutuAll.filter((m) => !selectedSchoolId || m.sekolahId === selectedSchoolId);

  const schoolTemuan = temuanAll.filter((t) => {
    if (!selectedSchoolId) return true;
    return t.sekolahId === selectedSchoolId;
  });

  const selectedSourceData = useMemo(() => {
    if (!selectedSourceId) return null;
    if (sourceType === 'program') return schoolPrograms.find((p) => p.id === selectedSourceId) || null;
    if (sourceType === 'datamutu') return schoolMutu.find((m) => m.id === selectedSourceId) || null;
    if (sourceType === 'temuan') return schoolTemuan.find((t) => t.id === selectedSourceId) || null;
    return null;
  }, [sourceType, selectedSourceId, schoolPrograms, schoolMutu, schoolTemuan]);

  const handleSelectSource = (type, id) => {
    setSourceType(type);
    setSelectedSourceId(id);
    setAiDraft(null);
    if (!id) return;
    if (type === 'program') {
      const p = schoolPrograms.find((x) => x.id === id);
      if (p) {
        const realNum = parseFloat(String(p.realisasi || '').replace(/[^\d.,-]/g, '').replace(',', '.'));
        const targetNum = parseFloat(String(p.targetMutu ?? p.target ?? '').replace(/[^\d.,-]/g, '').replace(',', '.'));
        setForm((prev) => ({
          ...prev,
          program: p.nama || prev.program,
          target: Number.isFinite(targetNum) ? String(targetNum) : prev.target,
          realisasi: Number.isFinite(realNum) ? String(realNum) : prev.realisasi
        }));
      }
    } else if (type === 'datamutu') {
      const m = schoolMutu.find((x) => x.id === id);
      if (m) {
        setForm((prev) => ({
          ...prev,
          program: m.indikator || prev.program,
          target: m.target !== null && m.target !== undefined ? String(m.target) : prev.target,
          realisasi: m.nilai !== null && m.nilai !== undefined ? String(m.nilai) : prev.realisasi
        }));
      }
    } else if (type === 'temuan') {
      const t = schoolTemuan.find((x) => x.id === id);
      if (t) {
        setForm((prev) => ({
          ...prev,
          program: t.indikator || t.temuan || prev.program,
          kendala: t.akarMasalah || prev.kendala,
          rekomendasi: t.rekomendasi || prev.rekomendasi
        }));
      }
    }
  };

  const runEvaluasiAI = async () => {
    if (!form.program.trim() && !selectedSourceData) {
      notify('Pilih sumber data sebelumnya atau isi Nama Program / Indikator terlebih dahulu.', 'error');
      return;
    }
    setAiLoading(true);
    setAiDraft(null);
    try {
      const selectedSchool = schools.find((s) => s.id === selectedSchoolId) || null;
      const targetNum = form.target !== '' ? Number(form.target) : null;
      const realNum = form.realisasi !== '' ? Number(form.realisasi) : null;
      const gap = targetNum !== null && realNum !== null && Number.isFinite(targetNum) && Number.isFinite(realNum)
        ? Number((targetNum - realNum).toFixed(2))
        : null;
      const ctx = {
        sekolah: selectedSchool ? { id: selectedSchool.id, nama: selectedSchool.nama, npsn: selectedSchool.npsn } : null,
        sumberDataSebelumnya: selectedSourceData
          ? { tipe: sourceType, data: selectedSourceData }
          : null,
        evaluasiDipilih: {
          program: form.program.trim(),
          target: targetNum,
          realisasi: realNum,
          satuan: form.satuan || '%',
          gap,
          faktorPendukungSaatIni: form.faktorPendukung || null,
          kendalaSaatIni: form.kendala || null,
          rekomendasiSaatIni: form.rekomendasi || null
        }
      };
      const systemPrompt = `Anda adalah Agen AI Evaluasi Capaian Program Kepengawasan Sekolah.
FOKUS KETAT: Analisis HANYA berdasarkan sumberDataSebelumnya dan evaluasiDipilih. JANGAN membahas program lain atau membuat evaluasi universal.
Jangan mengarang angka baru.
Kembalikan HANYA JSON valid tanpa markdown dengan struktur:
{"faktorPendukung":{"value":"","status":"VERIFIED|INFERRED|PROPOSED","reason":""},"kendala":{"value":"","status":"VERIFIED|INFERRED|PROPOSED","reason":""},"rekomendasi":{"value":"","status":"PROPOSED","reason":""}}`;

      const apiKey = '';
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: JSON.stringify(ctx) }] }],
            systemInstruction: { parts: [{ text: systemPrompt }] },
            generationConfig: { responseMimeType: 'application/json' }
          })
        }
      );
      if (!res.ok) throw new Error('API request failed');
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error('Empty response');
      setAiDraft(JSON.parse(rawText));
      notify('Draft analisis Agen AI Evaluasi siap ditinjau.', 'success');
    } catch (err) {
      console.error(err);
      notify('Agen AI Evaluasi belum dapat digunakan saat ini.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const applyAiDraft = () => {
    if (!aiDraft) return;
    setForm((prev) => ({
      ...prev,
      faktorPendukung: aiDraft.faktorPendukung?.value || prev.faktorPendukung,
      kendala: aiDraft.kendala?.value || prev.kendala,
      rekomendasi: aiDraft.rekomendasi?.value || prev.rekomendasi
    }));
    notify('Draft AI Evaluasi diterapkan ke form. Silakan periksa lalu simpan.', 'info');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.program.trim()) {
      notify('Nama Program wajib diisi.', 'error');
      return;
    }
    const targetNum = form.target !== '' ? Number(form.target) : 0;
    const realNum = form.realisasi !== '' ? Number(form.realisasi) : 0;
    const record = {
      id: editingId || `EVA-${Date.now()}`,
      sekolahId: selectedSchoolId || null,
      programId: sourceType === 'program' ? selectedSourceId || null : null,
      dataMutuId: sourceType === 'datamutu' ? selectedSourceId || null : null,
      temuanId: sourceType === 'temuan' ? selectedSourceId || null : null,
      program: form.program.trim(),
      target: Number.isFinite(targetNum) ? targetNum : 0,
      realisasi: Number.isFinite(realNum) ? realNum : 0,
      satuan: form.satuan || '%',
      faktorPendukung: form.faktorPendukung.trim(),
      kendala: form.kendala.trim(),
      rekomendasi: form.rekomendasi.trim()
    };

    updateProject((p) => {
      const list = Array.isArray(p.evaluasi) ? p.evaluasi : [];
      if (editingId) {
        return { ...p, evaluasi: list.map((x) => (x.id === editingId ? { ...x, ...record } : x)) };
      }
      return { ...p, evaluasi: [...list, record] };
    });

    setForm({ program: '', target: '', realisasi: '', satuan: '%', faktorPendukung: '', kendala: '', rekomendasi: '' });
    setEditingId(null);
    setAiDraft(null);
    setSourceType('manual');
    setSelectedSourceId('');
    notify(editingId ? 'Evaluasi berhasil diperbarui!' : 'Evaluasi baru berhasil disimpan!', 'success');
  };

  const startEdit = (ev) => {
    setEditingId(ev.id);
    setAiDraft(null);
    setForm({
      program: ev.program || '',
      target: ev.target ?? '',
      realisasi: ev.realisasi ?? '',
      satuan: ev.satuan || '%',
      faktorPendukung: ev.faktorPendukung || '',
      kendala: ev.kendala || '',
      rekomendasi: ev.rekomendasi || ''
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-slate-900 text-lg">Evaluasi Capaian Program</h3>
          <p className="text-xs text-slate-500">Perbandingan target dan realisasi beserta analisis gap.</p>
        </div>
        <select
          value={selectedSchoolId}
          onChange={(e) => {
            setSelectedSchoolId(e.target.value);
            setSelectedSourceId('');
            setAiDraft(null);
          }}
          className="w-full md:w-72 px-3 py-2 text-sm border border-slate-300 rounded-lg bg-slate-50"
        >
          <option value="">Semua Sekolah</option>
          {schools.map((s) => (
            <option key={s.id} value={s.id}>{s.nama}</option>
          ))}
        </select>
      </div>

      <form onSubmit={handleSave} className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="text-xs font-bold uppercase text-slate-600">{editingId ? `Edit Evaluasi (${editingId})` : 'Tambah Evaluasi'}</div>
          <button
            type="button"
            onClick={runEvaluasiAI}
            disabled={aiLoading}
            className="inline-flex items-center gap-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-bold px-3 py-1.5 rounded-lg disabled:opacity-60"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {aiLoading ? 'Menganalisis...' : '✨ Bantuan Agen AI'}
          </button>
        </div>

        {/* Pilih Sumber Data Sebelumnya (Bahan Analisis Evaluasi & AI) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Ambil dari Data Sebelumnya</label>
            <select
              value={sourceType}
              onChange={(e) => handleSelectSource(e.target.value, '')}
              className="w-full px-3 py-2 border rounded-lg bg-white"
            >
              <option value="manual">Tulis Manual</option>
              <option value="program">Program Kepengawasan (Menu 6)</option>
              <option value="datamutu">Data Mutu (Menu 5)</option>
              <option value="temuan">Temuan &amp; Analisis (Menu 9)</option>
            </select>
          </div>
          {sourceType !== 'manual' && (
            <div className="md:col-span-2">
              <label className="block font-semibold text-slate-600 mb-1">
                {sourceType === 'program' ? 'Pilih Program Kepengawasan' : sourceType === 'datamutu' ? 'Pilih Indikator Data Mutu' : 'Pilih Catatan Temuan'}
              </label>
              <select
                value={selectedSourceId}
                onChange={(e) => handleSelectSource(sourceType, e.target.value)}
                className="w-full px-3 py-2 border rounded-lg bg-white"
              >
                <option value="">-- Pilih data sebagai bahan evaluasi --</option>
                {sourceType === 'program' && schoolPrograms.map((p) => (
                  <option key={p.id} value={p.id}>{p.nama} ({p.status || 'Berjalan'})</option>
                ))}
                {sourceType === 'datamutu' && schoolMutu.map((m) => (
                  <option key={m.id} value={m.id}>{m.indikator} (Nilai: {m.nilai ?? '-'} / Target: {m.target ?? '-'})</option>
                ))}
                {sourceType === 'temuan' && schoolTemuan.map((t) => (
                  <option key={t.id} value={t.id}>[{t.id}] {t.indikator || t.temuan}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {selectedSourceData && (
          <div className="p-3 rounded-lg bg-indigo-50/50 border border-indigo-200 text-xs space-y-0.5 text-slate-700">
            <div className="text-[10px] font-bold uppercase text-indigo-700">Bahan Referensi Terpilih (Dibaca oleh Agen AI)</div>
            {sourceType === 'program' && (
              <>
                <div><strong>Program:</strong> {selectedSourceData.nama}</div>
                <div><strong>Target:</strong> {selectedSourceData.target || '-'} • <strong>Realisasi:</strong> {selectedSourceData.realisasi || '-'} • <strong>Status:</strong> {selectedSourceData.status || '-'}</div>
              </>
            )}
            {sourceType === 'datamutu' && (
              <>
                <div><strong>Indikator:</strong> {selectedSourceData.indikator} • <strong>Nilai:</strong> {selectedSourceData.nilai ?? '-'} • <strong>Target:</strong> {selectedSourceData.target ?? '-'}</div>
                {selectedSourceData.masalah && <div><strong>Masalah:</strong> {selectedSourceData.masalah}</div>}
                {selectedSourceData.akarMasalah && <div><strong>Akar Masalah:</strong> {selectedSourceData.akarMasalah}</div>}
              </>
            )}
            {sourceType === 'temuan' && (
              <>
                <div><strong>Temuan:</strong> {selectedSourceData.temuan}</div>
                {selectedSourceData.akarMasalah && <div><strong>Akar Masalah:</strong> {selectedSourceData.akarMasalah}</div>}
                {selectedSourceData.dampak && <div><strong>Dampak:</strong> {selectedSourceData.dampak}</div>}
              </>
            )}
          </div>
        )}

        {aiDraft && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-900">DRAFT EVALUASI AI (Fokus: {form.program})</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => setAiDraft(null)} className="text-slate-600 hover:underline">Batal</button>
                <button type="button" onClick={applyAiDraft} className="bg-indigo-600 text-white px-3 py-1 rounded font-bold">GUNAKAN HASIL AI</button>
              </div>
            </div>
            {['faktorPendukung', 'kendala', 'rekomendasi'].map((k) => (
              <div key={k} className="bg-white p-2 rounded border border-amber-100">
                <div className="flex justify-between font-bold text-[10px] uppercase text-slate-600">
                  <span>{k === 'faktorPendukung' ? 'Faktor Pendukung' : k}</span>
                  <span>{aiDraft[k]?.status || 'PROPOSED'}</span>
                </div>
                <div className="text-slate-800 mt-0.5">{aiDraft[k]?.value || '-'}</div>
              </div>
            ))}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-sm">
          <input placeholder="Nama Program *" value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })} className="px-3 py-2 border rounded-lg md:col-span-2" />
          <input type="number" placeholder="Target" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} className="px-3 py-2 border rounded-lg" />
          <div className="flex gap-2">
            <input type="number" placeholder="Realisasi" value={form.realisasi} onChange={(e) => setForm({ ...form, realisasi: e.target.value })} className="w-2/3 px-3 py-2 border rounded-lg" />
            <input placeholder="Satuan" value={form.satuan} onChange={(e) => setForm({ ...form, satuan: e.target.value })} className="w-1/3 px-3 py-2 border rounded-lg" />
          </div>
          <input placeholder="Faktor Pendukung" value={form.faktorPendukung} onChange={(e) => setForm({ ...form, faktorPendukung: e.target.value })} className="px-3 py-2 border rounded-lg" />
          <input placeholder="Kendala" value={form.kendala} onChange={(e) => setForm({ ...form, kendala: e.target.value })} className="px-3 py-2 border rounded-lg" />
          <input placeholder="Rekomendasi" value={form.rekomendasi} onChange={(e) => setForm({ ...form, rekomendasi: e.target.value })} className="px-3 py-2 border rounded-lg md:col-span-2" />
        </div>
        <div className="flex justify-end gap-2">
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setAiDraft(null); setForm({ program: '', target: '', realisasi: '', satuan: '%', faktorPendukung: '', kendala: '', rekomendasi: '' }); }} className="px-4 py-2 text-xs bg-slate-100 rounded-lg font-semibold">Batal</button>
          )}
          <button type="submit" className="px-4 py-2 text-xs bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700">{editingId ? 'Simpan Perubahan' : '+ Tambah Evaluasi'}</button>
        </div>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 uppercase text-slate-600 border-b">
            <tr>
              <th className="px-4 py-3">Program</th>
              <th className="px-4 py-3">Target</th>
              <th className="px-4 py-3">Realisasi</th>
              <th className="px-4 py-3">GAP</th>
              <th className="px-4 py-3">Rekomendasi</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Belum ada data evaluasi.</td></tr>
            ) : (
              filtered.map((ev) => {
                const gap = Number(ev.target) - Number(ev.realisasi);
                return (
                  <tr key={ev.id}>
                    <td className="px-4 py-3 font-bold text-slate-800">{ev.program}</td>
                    <td className="px-4 py-3 font-mono">{ev.target}{ev.satuan}</td>
                    <td className="px-4 py-3 font-mono">{ev.realisasi}{ev.satuan}</td>
                    <td className={`px-4 py-3 font-bold ${gap > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                      {gap > 0 ? `-${gap}${ev.satuan}` : 'Tercapai'}
                    </td>
                    <td className="px-4 py-3 text-slate-600 max-w-xs">{ev.rekomendasi || '-'}</td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      <button type="button" onClick={() => startEdit(ev)} className="text-indigo-600 hover:underline font-semibold">Edit</button>
                      <button type="button" onClick={() => updateProject((p) => ({ ...p, evaluasi: (p.evaluasi || []).filter((x) => x.id !== ev.id) }))} className="text-red-500 hover:text-red-700 font-semibold">Hapus</button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StrategicEnginePage({ project, updateProject, notify, runStrategicAnalysisV14 }) {
  const currentYearRaw = String(project.profil?.tahunLaporan || '2026').trim();
  const baseYearNum = Number.parseInt(currentYearRaw, 10) || 2026;
  const defaultCurrentLabel = `${baseYearNum}/${baseYearNum + 1}`;
  const defaultNextLabel = `${baseYearNum + 1}/${baseYearNum + 2}`;

  const savedPlan = project.strategicEngine || null;

  const [planningYear, setPlanningYear] = useState(savedPlan?.planningYear || defaultNextLabel);
  const [aiBusy, setAiBusy] = useState(false);
  const [expandedPriorityId, setExpandedPriorityId] = useState(null);
  const [editingActionId, setEditingActionId] = useState(null);
  const [draftPlan, setDraftPlan] = useState(savedPlan);

  useEffect(() => {
    setDraftPlan(project.strategicEngine || null);
    if (project.strategicEngine?.planningYear) setPlanningYear(project.strategicEngine.planningYear);
  }, [project.id, project.strategicEngine]);

  const schools = Array.isArray(project.sekolah) ? project.sekolah : [];
  const dataMutu = Array.isArray(project.dataMutu) ? project.dataMutu : [];
  const evidence = Array.isArray(project.evidence) ? project.evidence : [];
  const temuan = Array.isArray(project.temuan) ? project.temuan : [];
  const rtl = Array.isArray(project.rtl) ? project.rtl : [];

  const stratBase = useMemo(() => runStrategicAnalysisV14(project), [project, runStrategicAnalysisV14]);

  const schoolMatrix = useMemo(() => {
    return schools.map((s) => {
      const schMutu = dataMutu.filter((m) => m.sekolahId === s.id);
      const schTemuan = temuan.filter((t) => t.sekolahId === s.id || (t.evidenceIds || []).some((id) => evidence.find((e) => e.id === id)?.sekolahId === s.id));
      const gaps = schMutu.map((m) => (m.target !== null && m.target !== undefined && m.nilai !== null && m.nilai !== undefined ? Number(m.target) - Number(m.nilai) : null)).filter((g) => g !== null && Number.isFinite(g) && g > 0);
      const maxGap = gaps.length > 0 ? Math.max(...gaps) : 0;
      const highPriorityCount = schMutu.filter((m) => m.prioritas === 'Tinggi').length + schTemuan.filter((t) => t.prioritas === 'Tinggi').length;
      let category = 'P3'; let categoryLabel = 'Pemeliharaan';
      if (s.statusPrioritas === 'Tinggi' || maxGap >= 15 || highPriorityCount >= 2) { category = 'P1'; categoryLabel = 'Prioritas Utama'; }
      else if (s.statusPrioritas === 'Sedang' || maxGap >= 8 || highPriorityCount >= 1) { category = 'P2'; categoryLabel = 'Prioritas Menengah'; }
      const priorityScore = Math.min(100, (category === 'P1' ? 60 : category === 'P2' ? 40 : 20) + Math.min(25, maxGap) + Math.min(15, highPriorityCount * 5));
      return { id: s.id, nama: s.nama, kondisi: s.statusPrioritas || 'Data belum tersedia', mutuCount: schMutu.length, temuanCount: schTemuan.length, rtlCount: rtl.filter((r) => r.sekolahId === s.id).length, maxGap: gaps.length > 0 ? maxGap : null, urgensi: category === 'P1' ? 'Tinggi' : category === 'P2' ? 'Sedang' : 'Rendah', priorityScore, category, categoryLabel };
    }).sort((a, b) => b.priorityScore - a.priorityScore);
  }, [schools, dataMutu, temuan, evidence, rtl]);

  const qualityAreaStats = useMemo(() => {
    const counts = { Baik: 0, Sedang: 0, Perlu: 0, Kritis: 0 };
    dataMutu.forEach((m) => {
      if (m.target !== null && m.target !== undefined && m.nilai !== null && m.nilai !== undefined) {
        const gap = Number(m.target) - Number(m.nilai);
        if (gap <= 0) counts.Baik++; else if (gap <= 7) counts.Sedang++; else if (gap <= 14) counts.Perlu++; else counts.Kritis++;
      } else if (m.prioritas === 'Tinggi') counts.Kritis++; else if (m.prioritas === 'Sedang') counts.Sedang++; else counts.Baik++;
    });
    return counts;
  }, [dataMutu]);

  const findingsPattern = useMemo(() => {
    const map = {};
    temuan.forEach((t) => {
      const area = t.indikator || (String(t.temuan || '').toLowerCase().includes('numerasi') ? 'Numerasi' : String(t.temuan || '').toLowerCase().includes('diferensiasi') ? 'Pembelajaran' : 'Umum');
      map[area] = (map[area] || 0) + 1;
    });
    return Object.entries(map).map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count);
  }, [temuan]);

  const actionableGapCount = stratBase.gaps.filter((g) => g.gap !== null && g.gap > 0).length;

  const handleGenerateStrategicAI = async () => {
    setAiBusy(true);
    try {
      const gaps = stratBase.gaps.filter((g) => g.gap !== null && g.gap > 0);
      const priorities = gaps.slice(0, 5).map((g, idx) => ({
        id: `SP-${String(idx + 1).padStart(2, '0')}`,
        title: `Penguatan ${g.indicator}`,
        why: `Terdapat kesenjangan sebesar ${g.gap}${g.unit} antara realisasi (${g.realization}${g.unit}) dan target (${g.target}${g.unit}) pada tahun berjalan.`,
        objective: `Meningkatkan capaian ${g.indicator} dari ${g.realization}${g.unit} menuju ${g.target}${g.unit} pada tahun ${planningYear}.`,
        baseline: `${g.realization}${g.unit}`,
        target: `${g.target}${g.unit}`,
        gap: `-${g.gap}${g.unit}`,
        indicator: `Persentase/skor capaian ${g.indicator}`,
        strategy: `Pendampingan terarah, coaching klinis, dan monitoring berkala berbasis bukti untuk menutup gap ${g.gap}${g.unit}.`,
        score: Math.min(100, (g.gap >= 15 ? 40 : 25) + 25 + (evidence.length > 0 ? 20 : 0) + 10),
        scoreDetail: `Gap (${g.gap >= 15 ? 40 : 25}) + Urgensi (25) + Evidence (${evidence.length > 0 ? 20 : 0}) + Keberlanjutan (10)`,
        statusTag: evidence.length > 0 ? 'VERIFIED' : 'INFERRED',
        traceability: `${g.id} • Evaluasi 2026`,
        timeline: 'Q1–Q4',
        approval: 'pending'
      }));
      const diagnosis = {
        kekuatan: [`${schools.length} sekolah binaan terpetakan dalam sistem.`, `${evidence.filter((e) => e.statusValidasi === 'VERIFIED').length} dokumen evidence telah berstatus VERIFIED.`],
        kelemahan: [gaps.length > 0 ? `${gaps.length} indikator evaluasi masih berada di bawah target.` : 'Data gap belum tersedia.', rtl.filter((r) => r.status !== 'Selesai').length > 0 ? `${rtl.filter((r) => r.status !== 'Selesai').length} RTL tahun berjalan belum selesai.` : 'Tidak ada RTL tertunda.'],
        peluang: ['Penguatan komunitas belajar sekolah untuk percepatan tindak lanjut.', 'Pemanfaatan data mutu dan evidence sebagai dasar perencanaan tahun berikutnya.'],
        risiko: ['Gap mutu yang berulang berpotensi menghambat pencapaian target tahun berikutnya.', 'Klaim tanpa evidence dapat menurunkan validitas laporan.']
      };
      const roadmap = [
        { period: 'Q1', phase: 'PREPARATION', focus: 'Validasi baseline, pemetaan sekolah P1/P2/P3, dan finalisasi rencana pendampingan.' },
        { period: 'Q2', phase: 'INTERVENTION', focus: 'Pelaksanaan supervisi, coaching klinis, dan penguatan praktik baik di sekolah prioritas.' },
        { period: 'Q3', phase: 'MONITORING', focus: 'Pemantauan keterlaksanaan strategi, evaluasi tengah tahun, dan verifikasi evidence.' },
        { period: 'Q4', phase: 'EVALUATION & IMPROVEMENT', focus: 'Evaluasi akhir capaian target dan penyusunan rencana keberlanjutan.' }
      ];
      const actionPlan = priorities.map((p) => ({ id: `AP-${p.id}`, priority: p.title, strategy: p.strategy, target: p.target, timeline: p.timeline, pic: 'Belum ditentukan', evidence: 'Laporan pendampingan & dokumentasi monitoring' }));
      setDraftPlan({ planningYear, updatedAt: new Date().toISOString(), diagnosis, priorities, roadmap, actionPlan });
      notify('Analisis strategis berhasil disusun! Tinjau lalu klik Simpan Strategic Plan.', 'success');
    } finally {
      setAiBusy(false);
    }
  };

  const handleSaveStrategicPlan = () => {
    if (!draftPlan) { notify('Belum ada analisis strategis untuk disimpan.', 'error'); return; }
    updateProject((p) => ({ ...p, strategicEngine: { ...draftPlan, planningYear, updatedAt: new Date().toISOString() } }));
    notify(`Strategic Plan ${planningYear} berhasil disimpan!`, 'success');
  };

  const handleResetStrategicPlan = () => {
    setDraftPlan(null);
    updateProject((p) => ({ ...p, strategicEngine: null }));
    notify('Data analisis Strategic Engine telah direset.', 'info');
  };

  const updatePriorityApproval = (id, status) => setDraftPlan((prev) => prev ? { ...prev, priorities: (prev.priorities || []).map((sp) => (sp.id === id ? { ...sp, approval: status } : sp)) } : prev);
  const updateActionRow = (id, field, value) => setDraftPlan((prev) => prev ? { ...prev, actionPlan: (prev.actionPlan || []).map((row) => (row.id === id ? { ...row, [field]: value } : row)) } : prev);

  const buildStrategicReportHTML = () => {
    const escapeHtml = (str) => String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const profil = project.profil || {};
    const priorities = draftPlan?.priorities || [];
    const roadmap = draftPlan?.roadmap || [];
    const actionPlan = draftPlan?.actionPlan || [];

    const schoolBars = schoolMatrix.map((s) => `
      <tr>
        <td>${escapeHtml(s.nama)}</td>
        <td style="text-align:center;">${s.category}</td>
        <td>
          <div style="background:#e2e8f0;height:12px;width:100%;">
            <div style="background:#4f46e5;height:12px;width:${s.priorityScore}%;"></div>
          </div>
        </td>
        <td style="text-align:right;">${s.priorityScore}</td>
      </tr>
    `).join('');

    const priorityRows = priorities.map((p) => `
      <tr>
        <td><strong>${escapeHtml(p.id)}</strong></td>
        <td>${escapeHtml(p.title)}<br/><small>${escapeHtml(p.why)}</small></td>
        <td>${escapeHtml(p.baseline)} → ${escapeHtml(p.target)} (Gap: ${escapeHtml(p.gap)})</td>
        <td>${escapeHtml(p.strategy)}</td>
        <td>${escapeHtml(p.timeline)}</td>
      </tr>
    `).join('');

    const roadmapRows = roadmap.map((r) => `
      <tr>
        <td><strong>${escapeHtml(r.period)}</strong></td>
        <td>${escapeHtml(r.phase)}</td>
        <td>${escapeHtml(r.focus)}</td>
      </tr>
    `).join('');

    const actionRows = actionPlan.map((a, i) => `
      <tr>
        <td style="text-align:center;">${i + 1}</td>
        <td>${escapeHtml(a.priority)}</td>
        <td>${escapeHtml(a.strategy)}</td>
        <td>${escapeHtml(a.target)}</td>
        <td>${escapeHtml(a.timeline)}</td>
        <td>${escapeHtml(a.pic)}</td>
        <td>${escapeHtml(a.evidence)}</td>
      </tr>
    `).join('');

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Strategic Plan ${escapeHtml(planningYear)}</title>
  <style>
    @page { size: A4 portrait; margin: 2.5cm 2cm 2.5cm 2.5cm; }
    body { font-family: "Times New Roman", Times, serif; font-size: 11pt; color: #000; line-height: 1.5; }
    .cover { text-align: center; padding-top: 5cm; page-break-after: always; }
    h1 { font-size: 16pt; text-transform: uppercase; margin: 12pt 0; }
    h2 { font-size: 13pt; border-bottom: 1px solid #000; padding-bottom: 3pt; margin-top: 16pt; page-break-after: avoid; }
    table { width: 100%; border-collapse: collapse; margin: 8pt 0 12pt 0; font-size: 10pt; }
    th, td { border: 1px solid #000; padding: 5pt; vertical-align: top; }
    th { background: #f1f5f9; text-align: left; }
  </style>
</head>
<body>
  <div class="cover">
    <div style="font-weight:bold;">${escapeHtml(profil.instansi || '')}</div>
    <h1>STRATEGIC PLAN<br/>KEPENGAWASAN SEKOLAH</h1>
    <div style="font-size:13pt;font-weight:bold;">TAHUN ${escapeHtml(planningYear)}</div>
    <div style="margin-top:5cm;">
      <div><strong>${escapeHtml(profil.nama || '[DATA BELUM TERSEDIA]')}</strong></div>
      <div>NIP. ${escapeHtml(profil.nip || '[DATA BELUM TERSEDIA]')}</div>
    </div>
  </div>
  <h2>I. EXECUTIVE SUMMARY</h2>
  <p>Sekolah Binaan: ${schools.length} | Area Mutu: ${dataMutu.length} | Temuan: ${temuan.length} | Gap Aktif: ${actionableGapCount} | RTL: ${rtl.length} | Prioritas Strategis: ${priorities.length}</p>
  <h2>II. SCHOOL PRIORITY &amp; GRAFIK SKOR PRIORITAS</h2>
  <table>
    <thead><tr><th>Sekolah</th><th>Kategori</th><th>Visualisasi Skor</th><th>Skor</th></tr></thead>
    <tbody>${schoolBars || '<tr><td colspan="4">Data belum tersedia</td></tr>'}</tbody>
  </table>
  <h2>III. STRATEGIC PRIORITIES &amp; TARGET</h2>
  <table>
    <thead><tr><th>ID</th><th>Prioritas &amp; Alasan</th><th>Baseline → Target</th><th>Strategi</th><th>Timeline</th></tr></thead>
    <tbody>${priorityRows || '<tr><td colspan="5">Belum ada prioritas strategis</td></tr>'}</tbody>
  </table>
  <h2>IV. STRATEGIC ROADMAP (${escapeHtml(planningYear)})</h2>
  <table>
    <thead><tr><th>Periode</th><th>Fase</th><th>Fokus Utama</th></tr></thead>
    <tbody>${roadmapRows || '<tr><td colspan="3">Belum ada roadmap</td></tr>'}</tbody>
  </table>
  <h2>V. STRATEGIC ACTION PLAN</h2>
  <table>
    <thead><tr><th>No</th><th>Prioritas</th><th>Strategi</th><th>Target</th><th>Timeline</th><th>PIC</th><th>Evidence</th></tr></thead>
    <tbody>${actionRows || '<tr><td colspan="7">Belum ada action plan</td></tr>'}</tbody>
  </table>
</body>
</html>`;
  };

  const handleExportStrategicWord = () => {
    const html = buildStrategicReportHTML();
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Strategic_Plan_${planningYear.replace(/\//g, '-')}.doc`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Strategic Plan (.doc) berhasil diunduh!', 'success');
  };

  const handleExportStrategicPDF = () => {
    const html = buildStrategicReportHTML();
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) {
      notify('Izinkan pop-up browser untuk membuka pratinjau Print / PDF.', 'error');
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  };

  const handleExportStrategicExcel = () => {
    const lines = [
      ['STRATEGIC PLAN', planningYear],
      [],
      ['SEKOLAH PRIORITAS', 'KATEGORI', 'SKOR', 'GAP MAKS', 'MUTU', 'TEMUAN', 'RTL'],
      ...schoolMatrix.map((s) => [s.nama, s.category, s.priorityScore, s.maxGap ?? '', s.mutuCount, s.temuanCount, s.rtlCount]),
      [],
      ['PRIORITAS STRATEGIS', 'BASELINE', 'TARGET', 'GAP', 'STRATEGI', 'TIMELINE', 'PIC', 'EVIDENCE'],
      ...(draftPlan?.actionPlan || []).map((a) => [a.priority, '', a.target, '', a.strategy, a.timeline, a.pic, a.evidence])
    ];
    const csv = lines.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Strategic_Plan_${planningYear.replace(/\//g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Strategic Plan Excel (.csv) berhasil diunduh!', 'success');
  };

  const handleExportStrategicJSON = () => {
    const payload = draftPlan || { planningYear, note: 'Belum ada analisis strategis tersimpan.' };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Strategic_Plan_${planningYear.replace(/\//g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Strategic Plan JSON berhasil diunduh!', 'success');
  };

  const activePriorities = draftPlan?.priorities || [];
  const activeRoadmap = draftPlan?.roadmap || [];
  const activeActionPlan = draftPlan?.actionPlan || [];

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">Strategic Engine • Read-Only Source • Next-Year Plan</span>
          <h2 className="text-2xl font-bold text-slate-900 mt-2">Strategic Engine</h2>
          <p className="text-xs text-slate-500 mt-1">Perencanaan Strategis Kepengawasan Tahun Berikutnya ({defaultCurrentLabel} → {planningYear})</p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div><label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Tahun Perencanaan</label><input type="text" value={planningYear} onChange={(e) => setPlanningYear(e.target.value)} className="px-3 py-2 text-xs font-semibold border border-slate-300 rounded-lg bg-slate-50 w-36" /></div>
          <button type="button" onClick={handleGenerateStrategicAI} disabled={aiBusy} className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-4 py-2 rounded-lg text-xs font-bold"><Sparkles className="w-4 h-4" />{aiBusy ? 'Menganalisis...' : 'Analisis Strategis dengan AI'}</button>
          <button type="button" onClick={handleSaveStrategicPlan} className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-bold"><Save className="w-4 h-4" /> Simpan Strategic Plan</button>
          <button type="button" onClick={handleResetStrategicPlan} className="inline-flex items-center gap-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-3 py-2 rounded-lg text-xs font-semibold"><RefreshCw className="w-3.5 h-3.5" /> Reset Analysis</button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        {[
          { label: 'Sekolah Binaan', value: schools.length, cls: 'text-slate-800' },
          { label: 'Area Mutu', value: dataMutu.length, cls: 'text-blue-700' },
          { label: 'Temuan Tercatat', value: temuan.length, cls: 'text-slate-800' },
          { label: 'Gap Utama', value: actionableGapCount, cls: 'text-red-600' },
          { label: 'RTL Berjalan', value: rtl.length, cls: 'text-amber-700' },
          { label: 'Prioritas Strategis', value: activePriorities.length, cls: 'text-indigo-700' },
          { label: 'Sekolah P1', value: schoolMatrix.filter((s) => s.category === 'P1').length, cls: 'text-rose-700' },
          { label: 'Strategic Score', value: `${stratBase.score}/100`, cls: 'text-emerald-700' }
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white p-3.5 rounded-xl border border-slate-200"><div className="text-[10px] font-bold uppercase text-slate-500">{kpi.label}</div><div className={`text-xl font-extrabold mt-1 ${kpi.cls}`}>{kpi.value}</div></div>
        ))}
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold text-slate-800">Export Strategic Plan ({planningYear})</div>
          <div className="text-[11px] text-slate-500">Khusus output Menu 17 (tidak mengubah Export Menu 15).</div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handleExportStrategicWord} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white">
            <FileText className="w-3.5 h-3.5" /> Word (.doc)
          </button>
          <button type="button" onClick={handleExportStrategicPDF} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-red-600 hover:bg-red-700 text-white">
            <Printer className="w-3.5 h-3.5" /> Print / PDF
          </button>
          <button type="button" onClick={handleExportStrategicExcel} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white">
            <FileSpreadsheet className="w-3.5 h-3.5" /> Excel (.csv)
          </button>
          <button type="button" onClick={handleExportStrategicJSON} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white">
            <FileJson className="w-3.5 h-3.5" /> JSON
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
          <h3 className="font-bold text-slate-800 text-xs uppercase">Grafik 1 — Prioritas Sekolah</h3>
          {schoolMatrix.length === 0 ? <p className="text-xs text-slate-400">Data sekolah belum tersedia.</p> : (
            <div className="space-y-2 text-xs">{schoolMatrix.map((s) => (
              <div key={s.id} className="space-y-1"><div className="flex justify-between font-medium"><span>{s.nama} ({s.category})</span><span className="font-mono font-bold text-indigo-700">{s.priorityScore}</span></div><div className="h-2.5 bg-slate-100 rounded-full overflow-hidden"><div className={`h-full rounded-full ${s.category === 'P1' ? 'bg-red-500' : s.category === 'P2' ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${s.priorityScore}%` }} /></div></div>
            ))}</div>
          )}
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
          <h3 className="font-bold text-slate-800 text-xs uppercase">Grafik 2 — Kondisi Area Mutu</h3>
          {dataMutu.length === 0 ? <p className="text-xs text-slate-400">Data mutu belum tersedia.</p> : (
            <div className="space-y-2 text-xs">{[{ label: 'Baik', count: qualityAreaStats.Baik, cls: 'bg-emerald-500' }, { label: 'Sedang', count: qualityAreaStats.Sedang, cls: 'bg-amber-400' }, { label: 'Perlu Perhatian', count: qualityAreaStats.Perlu, cls: 'bg-orange-500' }, { label: 'Kritis', count: qualityAreaStats.Kritis, cls: 'bg-red-500' }].map((b) => (
              <div key={b.label} className="space-y-1"><div className="flex justify-between"><span>{b.label}</span><span className="font-bold">{b.count}</span></div><div className="h-2.5 bg-slate-100 rounded-full overflow-hidden"><div className={`h-full rounded-full ${b.cls}`} style={{ width: `${Math.round((b.count / Math.max(1, dataMutu.length)) * 100)}%` }} /></div></div>
            ))}</div>
          )}
        </div>
      </div>

      {activePriorities.length > 0 && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
          <h3 className="font-bold text-slate-800 text-sm">Strategic Priorities ({activePriorities.length})</h3>
          {activePriorities.map((sp) => {
            const isOpen = expandedPriorityId === sp.id;
            return (
              <div key={sp.id} className="border border-slate-200 rounded-xl p-4 space-y-2 bg-slate-50/50">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button type="button" onClick={() => setExpandedPriorityId(isOpen ? null : sp.id)} className="text-left flex items-center gap-2 font-bold text-sm text-slate-800 hover:text-indigo-700"><ChevronRight className={`w-4 h-4 transition ${isOpen ? 'rotate-90' : ''}`} /><span>{sp.id} — {sp.title}</span></button>
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                    <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 font-bold">Skor: {sp.score}</span>
                    <button type="button" onClick={() => updatePriorityApproval(sp.id, 'accepted')} className={`px-2 py-1 rounded font-bold border ${sp.approval === 'accepted' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-300'}`}>Terima</button>
                    <button type="button" onClick={() => updatePriorityApproval(sp.id, 'rejected')} className={`px-2 py-1 rounded font-bold border ${sp.approval === 'rejected' ? 'bg-red-600 text-white border-red-600' : 'bg-white text-slate-700 border-slate-300'}`}>Tolak</button>
                  </div>
                </div>
                {isOpen && <div className="pt-2 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-700"><div><strong>WHY:</strong> {sp.why}</div><div><strong>OBJECTIVE:</strong> {sp.objective}</div><div><strong>Baseline → Target:</strong> {sp.baseline} → {sp.target} (Gap: {sp.gap})</div><div className="md:col-span-2"><strong>Strategi:</strong> {sp.strategy}</div></div>}
              </div>
            );
          })}
        </div>
      )}

      {activeRoadmap.length > 0 && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
          <h3 className="font-bold text-slate-800 text-sm">Strategic Roadmap ({planningYear})</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">{activeRoadmap.map((r) => (
            <div key={r.period} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1"><div className="font-bold text-indigo-700">{r.period}</div><div className="font-semibold text-slate-800">{r.phase}</div><p className="text-slate-600">{r.focus}</p></div>
          ))}</div>
        </div>
      )}

      {activeActionPlan.length > 0 && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
          <h3 className="font-bold text-slate-800 text-sm">Strategic Action Plan (Editable)</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 uppercase text-slate-500 border-b"><tr><th className="px-3 py-2">Priority</th><th className="px-3 py-2">Strategy</th><th className="px-3 py-2">Target</th><th className="px-3 py-2">Timeline</th><th className="px-3 py-2">PIC</th><th className="px-3 py-2 text-right">Aksi</th></tr></thead>
              <tbody className="divide-y">{activeActionPlan.map((row) => (
                <tr key={row.id}>
                  <td className="px-3 py-2 font-semibold">{row.priority}</td>
                  <td className="px-3 py-2 max-w-xs">{editingActionId === row.id ? <input value={row.strategy} onChange={(e) => updateActionRow(row.id, 'strategy', e.target.value)} className="w-full px-2 py-1 border rounded" /> : row.strategy}</td>
                  <td className="px-3 py-2 font-mono">{row.target}</td>
                  <td className="px-3 py-2">{editingActionId === row.id ? <input value={row.timeline} onChange={(e) => updateActionRow(row.id, 'timeline', e.target.value)} className="w-24 px-2 py-1 border rounded" /> : row.timeline}</td>
                  <td className="px-3 py-2">{editingActionId === row.id ? <input value={row.pic} onChange={(e) => updateActionRow(row.id, 'pic', e.target.value)} className="w-32 px-2 py-1 border rounded" /> : row.pic}</td>
                  <td className="px-3 py-2 text-right"><button type="button" onClick={() => setEditingActionId(editingActionId === row.id ? null : row.id)} className="text-indigo-600 font-semibold hover:underline">{editingActionId === row.id ? 'Selesai' : 'Edit'}</button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}