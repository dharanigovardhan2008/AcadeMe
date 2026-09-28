import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, MapPin, Plus, Trash2, Upload, BookOpen, CheckCircle2, AlertCircle, X, Building2 } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { db } from '../firebase';
import { collection, getDocs, getDoc, addDoc, deleteDoc, doc, query } from 'firebase/firestore';

const initialEntry = { courseCode: '', courseName: '', classroom: '', faculty: '', slot: '' };

const ClassroomFinder = () => {
  const { user, isAdmin } = useAuth();
  const { addAttendanceSubject, removeAttendanceSubject, attendanceSubjects } = useData();

  const [mounted, setMounted] = useState(false);
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search
  const [searchQuery, setSearchQuery] = useState('');

  // Admin: single entry form
  const [isAdding, setIsAdding] = useState(false);
  const [newEntry, setNewEntry] = useState(initialEntry);
  const [addError, setAddError] = useState('');
  const [savingAdd, setSavingAdd] = useState(false);

  // Admin: bulk paste
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [bulkError, setBulkError] = useState('');
  const [savingBulk, setSavingBulk] = useState(false);

  // Delete
  const [confirmingId, setConfirmingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Save & Track feedback
  const [savingCourse, setSavingCourse] = useState(null); // courseCode being saved
  const [savedCourses, setSavedCourses] = useState(new Set());
  const [saveSuccess, setSaveSuccess] = useState(null); // { courseCode, classroom }

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(t);
  }, []);

  // Build set of already-tracked course codes
  useEffect(() => {
    const codes = new Set(
      attendanceSubjects
        .map((s) => (s.courseCode || '').toUpperCase())
        .filter(Boolean)
    );
    setSavedCourses(codes);
  }, [attendanceSubjects]);

  const fetchClassrooms = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const docSnap = await getDoc(doc(db, 'appData', 'classrooms'));
      if (docSnap.exists()) {
        const data = docSnap.data().data || [];
        setClassrooms(data);
      } else {
        setClassrooms([]);
      }
    } catch (e) {
      console.error('Failed to fetch classrooms:', e);
      setError('Could not load classroom data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClassrooms();
  }, [fetchClassrooms]);

  // Filtered results
  const filteredClassrooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return classrooms;
    return classrooms.filter(
      (c) =>
        (c.courseCode || '').toLowerCase().includes(q) ||
        (c.courseName || '').toLowerCase().includes(q) ||
        (c.classroom || '').toLowerCase().includes(q) ||
        (c.faculty || '').toLowerCase().includes(q)
    );
  }, [classrooms, searchQuery]);

  // Admin: add single entry
  const handleAddEntry = useCallback(async () => {
    setAddError('');
    const courseCode = (newEntry.courseCode || '').trim();
    const courseName = (newEntry.courseName || '').trim();
    const classroom = (newEntry.classroom || '').trim();
    const faculty = (newEntry.faculty || '').trim();
    const slot = (newEntry.slot || '').trim();

    if (!courseCode) { setAddError('Please enter a course code.'); return; }
    if (!courseName) { setAddError('Please enter a course name.'); return; }
    if (!classroom) { setAddError('Please enter a classroom.'); return; }

    setSavingAdd(true);
    try {
      const payload = {
        courseCode, courseName, classroom, faculty, slot,
        uploadedAt: new Date().toISOString(),
        uploadedBy: user?.uid || 'admin',
      };
      const ref = await addDoc(collection(db, 'classrooms'), payload);
      setClassrooms((prev) => [{ id: ref.id, ...payload }, ...prev]);
      setNewEntry(initialEntry);
      setIsAdding(false);
    } catch (e) {
      console.error('Failed to add classroom entry:', e);
      setAddError('Could not save the entry. Please try again.');
    } finally {
      setSavingAdd(false);
    }
  }, [newEntry, user?.uid]);

  // Admin: bulk paste (CSV / tab-separated)
  const handleBulkAdd = useCallback(async () => {
    setBulkError('');
    const lines = bulkText.trim().split('\n').filter(Boolean);
    if (lines.length === 0) { setBulkError('Please paste some data.'); return; }

    const entries = [];
    for (let i = 0; i < lines.length; i++) {
      const parts = lines[i].split(/[,\t]+/).map((s) => s.trim());
      if (parts.length < 3) {
        setBulkError(`Line ${i + 1}: Need at least Course Code, Course Name, and Classroom (comma or tab separated).`);
        return;
      }
      entries.push({
        courseCode: parts[0],
        courseName: parts[1],
        classroom: parts[2],
        faculty: parts[3] || '',
        slot: parts[4] || '',
        uploadedAt: new Date().toISOString(),
        uploadedBy: user?.uid || 'admin',
      });
    }

    setSavingBulk(true);
    try {
      const added = [];
      for (const entry of entries) {
        const ref = await addDoc(collection(db, 'classrooms'), entry);
        added.push({ id: ref.id, ...entry });
      }
      setClassrooms((prev) => [...added, ...prev]);
      setBulkText('');
      setIsBulkOpen(false);
    } catch (e) {
      console.error('Failed to bulk add classrooms:', e);
      setBulkError('Could not save entries. Please try again.');
    } finally {
      setSavingBulk(false);
    }
  }, [bulkText, user?.uid]);

  // Admin: delete entry
  const handleConfirmDelete = useCallback(async (entry) => {
    if (!entry?.id) return;
    setConfirmingId(null);
    setDeletingId(entry.id);
    try {
      await deleteDoc(doc(db, 'classrooms', entry.id));
      setClassrooms((prev) => prev.filter((c) => c.id !== entry.id));
    } catch (e) {
      console.error('Failed to delete classroom entry:', e);
    } finally {
      setDeletingId(null);
    }
  }, []);

  // Student: save & track
  const handleSaveTrack = useCallback(async (entry) => {
    if (!entry?.courseCode) return;
    const code = entry.courseCode.toUpperCase();
    if (savedCourses.has(code)) return;

    setSavingCourse(code);
    try {
      await addAttendanceSubject({
        name: entry.courseName || entry.courseCode,
        courseCode: entry.courseCode,
        facultyName: entry.faculty || '',
        classroom: entry.classroom || '',
        slot: entry.slot || '',
        total: 0,
        attended: 0,
      });
      setSavedCourses((prev) => new Set(prev).add(code));
      setSaveSuccess({ courseCode: entry.courseCode, classroom: entry.classroom });
      setTimeout(() => setSaveSuccess(null), 4000);
    } catch (e) {
      console.error('Failed to save course to attendance:', e);
    } finally {
      setSavingCourse(null);
    }
  }, [addAttendanceSubject, savedCourses]);

  const handleUntrack = useCallback(async (id, code) => {
    try {
      await removeAttendanceSubject(id);
      setSavedCourses((prev) => {
        const next = new Set(prev);
        next.delete((code || '').toUpperCase());
        return next;
      });
    } catch (e) {
      console.error('Failed to untrack course:', e);
    }
  }, [removeAttendanceSubject]);

  const CSS = `
    * { box-sizing: border-box; }

    .premium-wrap {
      position: relative;
      min-height: 100vh;
      width: 100%;
      background: linear-gradient(135deg, #FFDCE8 0%, #F5E6FF 40%, #E6F0FF 100%);
      font-family: 'DM Sans', system-ui, -apple-system, sans-serif;
      display: flex;
      justify-content: center;
      align-items: flex-start;
      padding: 2rem 1.5rem 6rem;
      box-sizing: border-box;
      overflow-x: hidden;
    }

    .premium-container {
      width: 100%;
      max-width: 800px;
      min-width: 0;
      opacity: 0;
      transform: translateY(20px);
      transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .premium-container.mounted {
      opacity: 1;
      transform: translateY(0);
    }

    .premium-card {
      background: #FFFFFF;
      border-radius: 32px;
      padding: 2.5rem;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.04), 0 4px 12px rgba(0, 0, 0, 0.02);
      width: 100%;
      min-width: 0;
      margin-bottom: 1.5rem;
    }
    .premium-card:last-child { margin-bottom: 0; }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      gap: 1rem;
    }

    .card-title {
      font-size: clamp(1.25rem, 4vw, 1.5rem);
      font-weight: 700;
      color: #111827;
      margin: 0;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .card-title-icon {
      width: 36px;
      height: 36px;
      border-radius: 12px;
      background: linear-gradient(135deg, #EDE9FE, #E0E7FF);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #6366F1;
      flex-shrink: 0;
    }

    .add-toggle-btn {
      width: 40px;
      height: 40px;
      min-width: 40px;
      border-radius: 50%;
      background: #F3F4F6;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #4B5563;
      cursor: pointer;
      transition: all 0.2s, transform 0.15s;
      flex-shrink: 0;
    }
    .add-toggle-btn:hover { background: #E5E7EB; color: #111827; }
    .add-toggle-btn:active { transform: scale(0.94); }
    .add-toggle-btn.open { background: #111827; color: #fff; transform: rotate(45deg); }

    /* Search Bar */
    .search-box {
      position: relative;
      margin-bottom: 1.75rem;
    }
    .search-icon {
      position: absolute;
      left: 1rem;
      top: 50%;
      transform: translateY(-50%);
      color: #9CA3AF;
      pointer-events: none;
      display: flex;
    }
    .search-input {
      width: 100%;
      background: #FAFAFA;
      border: 1px solid #E5E7EB;
      border-radius: 16px;
      padding: 0.85rem 1rem 0.85rem 2.75rem;
      outline: none;
      font-weight: 600;
      color: #111827;
      transition: all 0.2s;
      font-family: inherit;
      font-size: 16px;
      min-height: 48px;
      box-sizing: border-box;
    }
    .search-input:focus {
      border-color: #6366F1;
      box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
      background: #FFFFFF;
    }
    .search-input::placeholder { color: #9CA3AF; font-weight: 500; }
    .search-clear {
      position: absolute;
      right: 0.75rem;
      top: 50%;
      transform: translateY(-50%);
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: #F3F4F6;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #6B7280;
      cursor: pointer;
    }
    .search-clear:hover { background: #E5E7EB; color: #111827; }

    /* Forms */
    .add-form {
      background: #F9FAFB;
      border: 1px dashed #D1D5DB;
      border-radius: 20px;
      padding: 1.5rem;
      margin-bottom: 1.75rem;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      animation: fadeIn 0.3s ease;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .add-form-full { grid-column: 1 / -1; }

    .calc-input-group { min-width: 0; }
    .calc-input-group label {
      display: block;
      font-size: 0.75rem;
      font-weight: 600;
      color: #9CA3AF;
      margin-bottom: 4px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .calc-inp {
      width: 100%;
      background: #FFFFFF;
      border: 1px solid #E5E7EB;
      border-radius: 12px;
      padding: 0.75rem 1rem;
      outline: none;
      font-weight: 600;
      color: #111827;
      transition: all 0.2s;
      font-family: inherit;
      font-size: 16px;
      min-height: 44px;
      box-sizing: border-box;
    }
    .calc-inp:focus {
      border-color: #6366F1;
      box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
    }

    .bulk-textarea {
      width: 100%;
      background: #FFFFFF;
      border: 1px solid #E5E7EB;
      border-radius: 12px;
      padding: 0.75rem 1rem;
      outline: none;
      font-weight: 500;
      color: #111827;
      transition: all 0.2s;
      font-family: 'DM Sans', monospace;
      font-size: 14px;
      min-height: 120px;
      resize: vertical;
      box-sizing: border-box;
      line-height: 1.6;
    }
    .bulk-textarea:focus {
      border-color: #6366F1;
      box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
    }
    .bulk-textarea::placeholder { color: #9CA3AF; font-weight: 400; }

    .add-error {
      grid-column: 1 / -1;
      display: flex;
      align-items: center;
      gap: 8px;
      background: #FEF2F2;
      color: #DC2626;
      border: 1px solid #FECACA;
      border-radius: 10px;
      padding: 0.6rem 0.85rem;
      font-size: 0.8rem;
      font-weight: 600;
    }

    .submit-btn {
      height: 44px;
      padding: 0 1.5rem;
      border-radius: 12px;
      background: #111827;
      color: white;
      border: none;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s;
      white-space: nowrap;
      grid-column: 1 / -1;
      font-family: inherit;
      font-size: 0.9rem;
    }
    .submit-btn:hover { background: #1F2937; }
    .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }

    .btn-row {
      display: flex;
      gap: 0.75rem;
      margin-bottom: 1.75rem;
    }
    .mode-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 0.5rem 1rem;
      border-radius: 12px;
      border: 1px solid #E5E7EB;
      background: #FFFFFF;
      color: #4B5563;
      font-weight: 600;
      font-size: 0.85rem;
      cursor: pointer;
      transition: all 0.15s;
      font-family: inherit;
    }
    .mode-btn:hover { background: #F3F4F6; color: #111827; }
    .mode-btn.active { background: #111827; color: #FFFFFF; border-color: #111827; }

    .bulk-hint {
      font-size: 0.75rem;
      color: #9CA3AF;
      margin-bottom: 0.75rem;
      line-height: 1.5;
    }

    /* Result cards */
    .results-header {
      display: flex;
      justify-content: space-between;
      color: #9CA3AF;
      font-size: 0.8rem;
      font-weight: 600;
      margin-bottom: 1rem;
      padding-bottom: 0.5rem;
      border-bottom: 1px solid #F3F4F6;
    }

    .result-item {
      display: grid;
      grid-template-columns: 40px 1fr auto;
      align-items: center;
      column-gap: 1.25rem;
      row-gap: 1rem;
      padding: 1.25rem;
      background: #FFFFFF;
      border: 1px solid #F3F4F6;
      border-radius: 24px;
      margin-bottom: 1rem;
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.03), 0 2px 4px -1px rgba(0, 0, 0, 0.02);
    }
    .result-item:hover {
      transform: translateY(-4px);
      box-shadow: 0 20px 40px -8px rgba(0, 0, 0, 0.06), 0 12px 16px -8px rgba(0, 0, 0, 0.04);
      border-color: #E5E7EB;
    }
    .result-item:last-child { margin-bottom: 0; }
    .result-item.is-deleting { opacity: 0.4; pointer-events: none; }

    .result-icon-wrap {
      grid-column: 1;
      grid-row: 1;
      width: 40px;
      height: 40px;
      border-radius: 12px;
      background: linear-gradient(135deg, #EDE9FE, #E0E7FF);
      color: #6366F1;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      align-self: start;
    }

    .result-info {
      grid-column: 2;
      grid-row: 1;
      min-width: 0;
    }
    .result-title {
      font-weight: 700;
      color: #1F2937;
      font-size: 1.05rem;
      margin: 0 0 3px 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .result-subtitle {
      font-size: 0.8rem;
      color: #9CA3AF;
      font-weight: 500;
    }
    .result-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 6px;
    }
    .result-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 10px;
      border-radius: 999px;
      font-weight: 700;
      font-size: 0.7rem;
      letter-spacing: 0.2px;
      white-space: nowrap;
    }
    .pill-room {
      background: #E0F2FE;
      color: #0284C7;
    }
    .pill-slot {
      background: #DCFCE7;
      color: #16A34A;
    }
    .pill-faculty {
      background: #F0FDFA;
      color: #0F766E;
    }

    .result-actions {
      grid-column: 3;
      grid-row: 1;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      justify-self: end;
      flex-shrink: 0;
    }

    .save-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 0.5rem 1rem;
      border-radius: 12px;
      border: none;
      font-weight: 700;
      font-size: 0.8rem;
      cursor: pointer;
      transition: all 0.15s;
      white-space: nowrap;
      font-family: inherit;
    }
    .save-btn.primary {
      background: #111827;
      color: #FFFFFF;
    }
    .save-btn.primary:hover { background: #1F2937; }
    .save-btn.primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .save-btn.saved {
      background: #DCFCE7;
      color: #166534;
      cursor: default;
    }

    .delete-btn {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      background: transparent;
      color: #6B7280;
      transition: background 0.12s, color 0.12s;
    }
    .delete-btn:hover { background: #FEE2E2; color: #DC2626; }

    /* Confirm row */
    .confirm-row {
      grid-column: 1 / -1;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      background: #FEF2F2;
      border: 1px solid #FECACA;
      border-radius: 12px;
      padding: 0.75rem 1rem;
      animation: fadeIn 0.2s ease;
    }
    .confirm-text { flex: 1; font-size: 0.85rem; font-weight: 600; color: #991B1B; min-width: 0; }
    .confirm-btn {
      border: none;
      border-radius: 8px;
      padding: 0.5rem 0.9rem;
      font-weight: 700;
      font-size: 0.8rem;
      cursor: pointer;
      min-height: 36px;
      white-space: nowrap;
      font-family: inherit;
    }
    .confirm-btn.yes { background: #DC2626; color: #fff; }
    .confirm-btn.yes:hover { background: #B91C1C; }
    .confirm-btn.no { background: #F3F4F6; color: #374151; }
    .confirm-btn.no:hover { background: #E5E7EB; }

    /* Success toast */
    .success-toast {
      display: flex;
      align-items: center;
      gap: 10px;
      background: #ECFDF5;
      color: #059669;
      border: 1px solid #A7F3D0;
      border-radius: 16px;
      padding: 1rem 1.25rem;
      margin-bottom: 1.5rem;
      font-weight: 600;
      font-size: 0.9rem;
      animation: fadeIn 0.3s ease;
    }
    .success-toast-icon { flex-shrink: 0; display: flex; }
    .success-toast-text { flex: 1; min-width: 0; }
    .success-toast-close {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: rgba(5, 150, 105, 0.1);
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #059669;
      cursor: pointer;
      flex-shrink: 0;
    }
    .success-toast-close:hover { background: rgba(5, 150, 105, 0.2); }

    /* Empty state */
    .empty-state {
      text-align: center;
      padding: 3rem 1rem;
      color: #9CA3AF;
      font-size: 0.9rem;
    }
    .empty-icon {
      width: 56px;
      height: 56px;
      border-radius: 16px;
      background: #F3F4F6;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #9CA3AF;
      margin-bottom: 1rem;
    }

    .admin-entries-count {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 12px;
      border-radius: 999px;
      background: #F3F4F6;
      color: #6B7280;
      font-size: 0.75rem;
      font-weight: 700;
    }

    /* ── Tablet ── */
    @media (max-width: 768px) {
      .premium-wrap { padding: 1.25rem 1rem 5rem; }
      .premium-card { padding: 1.5rem; border-radius: 24px; }
      .add-form { grid-template-columns: 1fr; }
      .btn-row { flex-wrap: wrap; }
    }

    /* ── Mobile ── */
    @media (max-width: 480px) {
      .premium-wrap { padding: 0.75rem 0.75rem 5rem; }
      .premium-card { padding: 1.25rem; border-radius: 20px; }
      .card-header { margin-bottom: 1.25rem; }

      .result-item {
        grid-template-columns: 40px 1fr;
      }
      .result-actions {
        grid-column: 2 / -1;
        grid-row: 2;
        justify-self: stretch;
        justify-content: flex-start;
      }
      .confirm-row { grid-column: 1 / -1; grid-row: 3; flex-direction: column; align-items: stretch; }
      .confirm-text { text-align: center; }
    }

    @media (prefers-reduced-motion: reduce) {
      .premium-container, .add-form, .confirm-row, .success-toast { animation: none !important; transition: none !important; }
    }
  `;

  return (
    <DashboardLayout>
      <style>{CSS}</style>
      <div className="premium-wrap">
        <div className={`premium-container ${mounted ? 'mounted' : ''}`}>

          {/* ── Admin: Manage Classrooms Card ── */}
          {false && (
            <div className="premium-card">
              <div className="card-header">
                <h1 className="card-title">
                  <span className="card-title-icon"><Upload size={18} /></span>
                  Manage Classrooms
                </h1>
                <span className="admin-entries-count">
                  {classrooms.length} {classrooms.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>

              {/* Mode buttons */}
              <div className="btn-row">
                <button
                  className={`mode-btn ${isAdding && !isBulkOpen ? 'active' : ''}`}
                  onClick={() => { setIsAdding(true); setIsBulkOpen(false); setAddError(''); }}
                >
                  <Plus size={16} /> Add Single
                </button>
                <button
                  className={`mode-btn ${isBulkOpen ? 'active' : ''}`}
                  onClick={() => { setIsBulkOpen(true); setIsAdding(false); setBulkError(''); }}
                >
                  <Upload size={16} /> Bulk Paste
                </button>
                {(isAdding || isBulkOpen) && (
                  <button
                    className="mode-btn"
                    onClick={() => { setIsAdding(false); setIsBulkOpen(false); }}
                  >
                    <X size={16} /> Cancel
                  </button>
                )}
              </div>

              {/* Single entry form */}
              {isAdding && !isBulkOpen && (
                <div className="add-form">
                  {addError && (
                    <div className="add-error">
                      <AlertCircle size={16} /> {addError}
                    </div>
                  )}
                  <div className="calc-input-group">
                    <label>Course Code</label>
                    <input
                      className="calc-inp"
                      placeholder="e.g. CSE1001"
                      value={newEntry.courseCode}
                      onChange={(e) => setNewEntry((p) => ({ ...p, courseCode: e.target.value }))}
                    />
                  </div>
                  <div className="calc-input-group">
                    <label>Course Name</label>
                    <input
                      className="calc-inp"
                      placeholder="e.g. Data Structures"
                      value={newEntry.courseName}
                      onChange={(e) => setNewEntry((p) => ({ ...p, courseName: e.target.value }))}
                    />
                  </div>
                  <div className="calc-input-group">
                    <label>Classroom</label>
                    <input
                      className="calc-inp"
                      placeholder="e.g. AB1-204"
                      value={newEntry.classroom}
                      onChange={(e) => setNewEntry((p) => ({ ...p, classroom: e.target.value }))}
                    />
                  </div>
                  <div className="calc-input-group">
                    <label>Faculty</label>
                    <input
                      className="calc-inp"
                      placeholder="e.g. Dr. Sharma"
                      value={newEntry.faculty}
                      onChange={(e) => setNewEntry((p) => ({ ...p, faculty: e.target.value }))}
                    />
                  </div>
                  <div className="calc-input-group add-form-full">
                    <label>Slot / Timing</label>
                    <input
                      className="calc-inp"
                      placeholder="e.g. A1 or Mon 9-10 AM"
                      value={newEntry.slot}
                      onChange={(e) => setNewEntry((p) => ({ ...p, slot: e.target.value }))}
                    />
                  </div>
                  <button className="submit-btn" onClick={handleAddEntry} disabled={savingAdd}>
                    {savingAdd ? 'Saving...' : 'Add Entry'}
                  </button>
                </div>
              )}

              {/* Bulk paste form */}
              {isBulkOpen && (
                <div className="add-form" style={{ gridTemplateColumns: '1fr' }}>
                  {bulkError && (
                    <div className="add-error">
                      <AlertCircle size={16} /> {bulkError}
                    </div>
                  )}
                  <div className="bulk-hint">
                    Paste tab-separated or comma-separated data. Each line:<br />
                    <strong>Course Code, Course Name, Classroom, Faculty (optional), Slot (optional)</strong>
                  </div>
                  <textarea
                    className="bulk-textarea"
                    placeholder={"CSE1001, Data Structures, AB1-204, Dr. Sharma, A1\nMAT2001, Linear Algebra, AB2-301, Prof. Kumar, B1"}
                    value={bulkText}
                    onChange={(e) => setBulkText(e.target.value)}
                    rows={6}
                  />
                  <button className="submit-btn" onClick={handleBulkAdd} disabled={savingBulk}>
                    {savingBulk ? 'Adding...' : `Add ${bulkText.trim().split('\n').filter(Boolean).length} Entries`}
                  </button>
                </div>
              )}

              {/* Admin list of existing entries */}
              {classrooms.length > 0 && (
                <>
                  <div className="results-header">
                    <span>Existing Entries</span>
                    <span>{classrooms.length} total</span>
                  </div>
                  {classrooms.map((c) => {
                    const isConfirming = confirmingId === c.id;
                    const isDeleting = deletingId === c.id;
                    return (
                      <div className={`result-item ${isDeleting ? 'is-deleting' : ''}`} key={c.id}>
                        <div className="result-icon-wrap">
                          <Building2 size={18} />
                        </div>
                        <div className="result-info">
                          <h3 className="result-title">{c.courseCode}</h3>
                          <div className="result-subtitle">{c.courseName}</div>
                          <div className="result-meta">
                            <span className="result-pill pill-room">
                              <MapPin size={11} /> {c.classroom}
                            </span>
                            {c.slot && (
                              <span className="result-pill pill-slot">{c.slot}</span>
                            )}
                            {c.faculty && (
                              <span className="result-pill pill-faculty">{c.faculty}</span>
                            )}
                          </div>
                        </div>

                        {isConfirming ? (
                          <div className="confirm-row">
                            <span className="confirm-text">Delete "{c.courseCode}"?</span>
                            <button className="confirm-btn no" onClick={() => setConfirmingId(null)}>Cancel</button>
                            <button className="confirm-btn yes" onClick={() => handleConfirmDelete(c)}>Delete</button>
                          </div>
                        ) : (
                          <div className="result-actions">
                            <button className="delete-btn" onClick={() => setConfirmingId(c.id)} title="Delete entry" disabled={isDeleting}>
                              <Trash2 size={16} />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          )}

          {/* ── My Saved Classrooms Card ── */}
          {attendanceSubjects.length > 0 && (
            <div className="premium-card" style={{ marginBottom: '1.5rem' }}>
              <div className="card-header">
                <h1 className="card-title">
                  <span className="card-title-icon"><CheckCircle2 size={18} /></span>
                  My Saved Classrooms
                </h1>
              </div>
              {attendanceSubjects.map((s) => (
                <div className="result-item" key={s.id}>
                  <div className="result-icon-wrap" style={{ background: 'linear-gradient(135deg, #DCFCE7, #D1FAE5)', color: '#059669' }}>
                    <BookOpen size={18} />
                  </div>
                  <div className="result-info">
                    <h3 className="result-title">{s.courseCode} — {s.name}</h3>
                    <div className="result-meta">
                      {s.facultyName && (
                        <span className="result-pill pill-faculty">
                          {s.facultyName}
                        </span>
                      )}
                      {s.classroom && (
                        <span className="result-pill pill-room">
                          {s.classroom}
                        </span>
                      )}
                      {s.slot && (
                        <span className="result-pill pill-slot">
                          {s.slot}
                        </span>
                      )}
                      {!s.classroom && !s.slot && !s.facultyName && <span style={{fontSize:'0.8rem', color:'#9CA3AF'}}>No classroom info</span>}
                    </div>
                  </div>
                  <div className="result-actions">
                    <button className="delete-btn" onClick={() => handleUntrack(s.id, s.courseCode)} title="Untrack from Attendance">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── Search & Results Card (visible to all) ── */}
          <div className="premium-card">
            <div className="card-header">
              <h1 className="card-title">
                <span className="card-title-icon"><BookOpen size={18} /></span>
                Classroom Finder
              </h1>
            </div>

            {/* Success toast */}
            {saveSuccess && (
              <div className="success-toast">
                <span className="success-toast-icon"><CheckCircle2 size={20} /></span>
                <span className="success-toast-text">
                  <strong>{saveSuccess.courseCode}</strong> added to your Attendance Tracker! Room: <strong>{saveSuccess.classroom}</strong>
                </span>
                <button className="success-toast-close" onClick={() => setSaveSuccess(null)}>
                  <X size={14} />
                </button>
              </div>
            )}

            {/* Search bar */}
            <div className="search-box">
              <span className="search-icon"><Search size={18} /></span>
              <input
                className="search-input"
                type="text"
                placeholder="Search by course code, name, room..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button className="search-clear" onClick={() => setSearchQuery('')} title="Clear search">
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Loading */}
            {loading && (
              <div className="empty-state">
                Loading classroom data...
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="add-error" style={{ marginBottom: '1rem' }}>
                <AlertCircle size={16} /> {error}
              </div>
            )}

            {/* Empty state */}
            {!loading && !error && classrooms.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon"><Building2 size={24} /></div>
                <div>No classroom data available yet.</div>
                {isAdmin && (
                  <div style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>
                    Use the Manage Classrooms section above to add entries.
                  </div>
                )}
              </div>
            )}

            {/* Initial search state */}
            {!loading && !error && classrooms.length > 0 && searchQuery.trim() === '' && (
              <div className="empty-state">
                <div className="empty-icon"><Search size={24} /></div>
                <div>Search for a course code or name...</div>
                <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#9CA3AF' }}>
                  {classrooms.length} courses available in the database
                </div>
              </div>
            )}

            {/* No results for search */}
            {!loading && !error && classrooms.length > 0 && searchQuery.trim() !== '' && filteredClassrooms.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon"><Search size={24} /></div>
                <div>No classrooms match "{searchQuery}"</div>
                <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#B0B7C3' }}>
                  Try searching by course code or course name
                </div>
              </div>
            )}

            {/* Results */}
            {!loading && !error && searchQuery.trim() !== '' && filteredClassrooms.length > 0 && (
              <>
                <div className="results-header">
                  <span>Results</span>
                  <span>{filteredClassrooms.length} matches</span>
                </div>

                {filteredClassrooms.map((c) => {
                  const code = (c.courseCode || '').toUpperCase();
                  const isSaved = savedCourses.has(code);
                  const isSaving = savingCourse === code;
                  return (
                    <div className="result-item" key={c.id}>
                      <div className="result-icon-wrap">
                        <MapPin size={18} />
                      </div>
                      <div className="result-info">
                        <h3 className="result-title">{c.courseCode} — {c.courseName}</h3>
                        <div className="result-meta">
                          {c.faculty && (
                            <span className="result-pill pill-faculty">
                              {c.faculty}
                            </span>
                          )}
                          {c.classroom && (
                            <span className="result-pill pill-room">
                              {c.classroom}
                            </span>
                          )}
                          {c.slot && (
                            <span className="result-pill pill-slot">
                              {c.slot}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="result-actions">
                        {isSaved ? (
                          <span className="save-btn saved">
                            <CheckCircle2 size={14} /> Tracked
                          </span>
                        ) : (
                          <button
                            className="save-btn primary"
                            onClick={() => handleSaveTrack(c)}
                            disabled={isSaving}
                          >
                            {isSaving ? 'Saving...' : (
                              <><Plus size={14} /> Save & Track</>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
};

export default ClassroomFinder;
