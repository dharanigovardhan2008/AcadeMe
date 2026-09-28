import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { db } from '../firebase';
import { doc, getDoc, setDoc, collection, getDocs } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import DashboardLayout from '../components/DashboardLayout';
import { ClipboardCheck, ChevronDown, ChevronRight, Check, Circle, BookOpen, Save, AlertCircle } from 'lucide-react';

const COChecklist = () => {
    const { user } = useAuth();
    const { attendanceSubjects } = useData();
    const [mounted, setMounted] = useState(false);
    const [selectedSubjectId, setSelectedSubjectId] = useState(null);
    const [checklistData, setChecklistData] = useState({});
    const [loading, setLoading] = useState(false);
    const [expandedCO, setExpandedCO] = useState('CO-1');
    const [isSaving, setIsSaving] = useState(false);
    const debounceTimer = useRef(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    const subjects = useMemo(() => {
        return Array.isArray(attendanceSubjects) ? attendanceSubjects : [];
    }, [attendanceSubjects]);

    useEffect(() => {
        if (subjects.length > 0 && !selectedSubjectId) {
            setSelectedSubjectId(subjects[0].id || subjects[0].subjectName);
        }
    }, [subjects, selectedSubjectId]);

    const selectedSubject = useMemo(() => {
        return subjects.find(s => (s.id || s.subjectName) === selectedSubjectId);
    }, [subjects, selectedSubjectId]);

    const defaultCOData = useMemo(() => {
        const data = {};
        for (let i = 1; i <= 5; i++) {
            data[`CO-${i}`] = {
                'AT-1': { done: false, marks: '', notes: '' },
                'AT-2': { done: false, marks: '', notes: '' },
                'AT-3': { done: false, marks: '', notes: '' }
            };
        }
        return data;
    }, []);

    const fetchChecklistData = useCallback(async () => {
        if (!user?.uid || !selectedSubjectId || !selectedSubject) return;
        
        setLoading(true);
        try {
            const docRef = doc(db, `users/${user.uid}/coChecklist/${selectedSubjectId}`);
            const docSnap = await getDoc(docRef);
            
            if (docSnap.exists()) {
                setChecklistData(docSnap.data().cos || defaultCOData);
            } else {
                setChecklistData(defaultCOData);
            }
        } catch (error) {
            console.error("Error fetching CO checklist:", error);
        } finally {
            setLoading(false);
        }
    }, [user?.uid, selectedSubjectId, selectedSubject, defaultCOData]);

    useEffect(() => {
        fetchChecklistData();
    }, [fetchChecklistData]);

    const saveChecklistData = useCallback(async (dataToSave) => {
        if (!user?.uid || !selectedSubjectId || !selectedSubject) return;
        
        setIsSaving(true);
        try {
            const docRef = doc(db, `users/${user.uid}/coChecklist/${selectedSubjectId}`);
            await setDoc(docRef, {
                subjectName: selectedSubject.name || selectedSubject.subjectName || 'Unknown',
                courseCode: selectedSubject.courseCode || '',
                cos: dataToSave,
                updatedAt: new Date().toISOString()
            }, { merge: true });
        } catch (error) {
            console.error("Error saving CO checklist:", error);
        } finally {
            setIsSaving(false);
        }
    }, [user?.uid, selectedSubjectId, selectedSubject]);

    const handleUpdate = (co, at, field, value) => {
        setChecklistData(prev => {
            const newData = {
                ...prev,
                [co]: {
                    ...prev[co],
                    [at]: {
                        ...prev[co][at],
                        [field]: value
                    }
                }
            };
            
            if (debounceTimer.current) {
                clearTimeout(debounceTimer.current);
            }
            
            debounceTimer.current = setTimeout(() => {
                saveChecklistData(newData);
            }, 500);
            
            return newData;
        });
    };

    const toggleCO = (co) => {
        setExpandedCO(prev => prev === co ? null : co);
    };

    const progressStats = useMemo(() => {
        if (!checklistData || Object.keys(checklistData).length === 0) return { completed: 0, total: 15, percentage: 0 };
        
        let completed = 0;
        let total = 0;
        
        Object.values(checklistData).forEach(coData => {
            Object.values(coData).forEach(atData => {
                total++;
                if (atData.done) completed++;
            });
        });
        
        return {
            completed,
            total,
            percentage: total > 0 ? Math.round((completed / total) * 100) : 0
        };
    }, [checklistData]);

    return (
        <DashboardLayout>
            <style>{`
                .premium-wrap {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #FFDCE8 0%, #F5E6FF 40%, #E6F0FF 100%);
                    padding: 2rem;
                    font-family: 'DM Sans', system-ui, -apple-system, sans-serif;
                    color: #111827;
                }
                .premium-container {
                    max-width: 1000px;
                    margin: 0 auto;
                    opacity: 0;
                    transform: translateY(20px);
                    transition: opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
                }
                .premium-container.mounted {
                    opacity: 1;
                    transform: translateY(0);
                }
                .premium-card {
                    background: #FFFFFF;
                    border-radius: 32px;
                    padding: 2.5rem;
                    box-shadow: 0 20px 60px rgba(0,0,0,0.04);
                    margin-bottom: 2rem;
                }
                .page-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    margin-bottom: 2rem;
                }
                .header-title-wrap {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                }
                .icon-box {
                    width: 48px;
                    height: 48px;
                    background: linear-gradient(135deg, #E0E7FF 0%, #EDE9FE 100%);
                    border-radius: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #6366F1;
                }
                .page-title {
                    font-size: 2.5rem;
                    font-weight: 800;
                    letter-spacing: -0.03em;
                    margin: 0;
                    background: linear-gradient(90deg, #111827 0%, #374151 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }
                .page-subtitle {
                    color: #6B7280;
                    font-size: 1.1rem;
                    margin: 0.5rem 0 0 0;
                }
                .subject-selector {
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                    margin-bottom: 1.5rem;
                }
                .subject-btn {
                    padding: 1rem 1.5rem;
                    border-radius: 12px;
                    background: #F3F4F6;
                    border: none;
                    font-weight: 600;
                    color: #4B5563;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    text-align: left;
                    width: 100%;
                }
                .subject-btn:hover {
                    background: #E5E7EB;
                }
                .subject-btn.active {
                    background: #111827;
                    color: white;
                }
                .progress-section {
                    margin-bottom: 2rem;
                    background: #F9FAFB;
                    padding: 1.5rem;
                    border-radius: 16px;
                }
                .progress-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 0.75rem;
                    font-weight: 600;
                }
                .progress-bar-bg {
                    height: 10px;
                    background: #E5E7EB;
                    border-radius: 5px;
                    overflow: hidden;
                }
                .progress-bar-fill {
                    height: 100%;
                    background: linear-gradient(90deg, #A78BFA, #3B82F6);
                    border-radius: 5px;
                    transition: width 0.5s ease;
                }
                .co-accordion {
                    border: 1px solid #E5E7EB;
                    border-radius: 16px;
                    margin-bottom: 1rem;
                    overflow: hidden;
                    background: white;
                    transition: all 0.3s ease;
                }
                .co-accordion:hover {
                    border-color: #D1D5DB;
                }
                .co-accordion-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 1.25rem 1.5rem;
                    cursor: pointer;
                    background: #F9FAFB;
                    user-select: none;
                }
                .co-accordion-title {
                    font-weight: 700;
                    font-size: 1.1rem;
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                }
                .co-accordion-content {
                    padding: 1.5rem;
                    border-top: 1px solid #E5E7EB;
                    display: flex;
                    flex-direction: column;
                    gap: 1.5rem;
                }
                .at-card {
                    display: flex;
                    gap: 1.25rem;
                    padding: 1.25rem;
                    border: 1px solid #E5E7EB;
                    border-radius: 16px;
                    background: #FAFAFA;
                    transition: all 0.2s;
                }
                .at-card:hover {
                    background: #F3F4F6;
                    border-color: #D1D5DB;
                }
                .at-status {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 28px;
                    height: 28px;
                    border-radius: 50%;
                    cursor: pointer;
                    flex-shrink: 0;
                    margin-top: 0.1rem;
                }
                .at-status.done {
                    background: #10B981;
                    color: white;
                }
                .at-status.pending {
                    background: #E5E7EB;
                    color: #9CA3AF;
                }
                .at-details {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }
                .at-title {
                    font-weight: 600;
                    font-size: 1.05rem;
                    color: #1F2937;
                }
                .at-inputs {
                    display: flex;
                    gap: 1rem;
                    flex-wrap: wrap;
                }
                .input-group {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }
                .input-label {
                    font-size: 0.85rem;
                    font-weight: 600;
                    color: #6B7280;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                }
                .calc-inp {
                    background: white;
                    border: 1px solid #E5E7EB;
                    border-radius: 12px;
                    padding: 0.75rem 1rem;
                    font-family: inherit;
                    font-size: 0.95rem;
                    color: #1F2937;
                    transition: border-color 0.2s, box-shadow 0.2s;
                }
                .calc-inp:focus {
                    outline: none;
                    border-color: #A78BFA;
                    box-shadow: 0 0 0 3px rgba(167, 139, 250, 0.1);
                }
                .marks-inp {
                    width: 100px;
                }
                .notes-inp {
                    flex: 1;
                    min-width: 200px;
                }
                .save-status {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    font-size: 0.875rem;
                    color: #6B7280;
                }
                .empty-state {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 4rem 2rem;
                    text-align: center;
                    color: #6B7280;
                }
                .empty-icon {
                    width: 64px;
                    height: 64px;
                    color: #D1D5DB;
                    margin-bottom: 1.5rem;
                }
                
                @media (max-width: 768px) {
                    .premium-wrap { padding: 1rem; }
                    .premium-card { padding: 1.5rem; border-radius: 24px; }
                    .page-title { font-size: 2rem; }
                    .page-header { flex-direction: column; gap: 1rem; }
                    .at-card { flex-direction: column; gap: 1rem; }
                    .at-inputs { flex-direction: column; }
                    .marks-inp, .notes-inp { width: 100%; min-width: auto; }
                }
            `}</style>

            <div className="premium-wrap">
                <div className={`premium-container ${mounted ? 'mounted' : ''}`}>
                    <div className="premium-card">
                        <div className="page-header">
                            <div className="header-title-wrap">
                                <div className="icon-box">
                                    <ClipboardCheck size={28} strokeWidth={2.5} />
                                </div>
                                <div>
                                    <h1 className="page-title">CO's Checklist</h1>
                                    <p className="page-subtitle">Track your Course Outcomes and Assessment Tasks</p>
                                </div>
                            </div>
                            
                            <div className="save-status">
                                {isSaving ? (
                                    <>
                                        <Save size={16} className="animate-pulse" />
                                        <span>Saving...</span>
                                    </>
                                ) : (
                                    <>
                                        <Check size={16} className="text-green-500" />
                                        <span>Saved</span>
                                    </>
                                )}
                            </div>
                        </div>

                        {subjects.length === 0 ? (
                            <div className="empty-state">
                                <AlertCircle className="empty-icon" />
                                <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#374151', marginBottom: '0.5rem' }}>No Subjects Found</h3>
                                <p>Add subjects in the Attendance Tracker first to start tracking COs.</p>
                            </div>
                        ) : (
                            <>
                                <div className="subject-selector">
                                    {subjects.map((sub) => {
                                        const subId = sub.id || sub.subjectName;
                                        return (
                                            <button
                                                key={subId}
                                                className={`subject-btn ${selectedSubjectId === subId ? 'active' : ''}`}
                                                onClick={() => setSelectedSubjectId(subId)}
                                            >
                                                <BookOpen size={18} />
                                                {sub.name || sub.courseCode || 'Unknown Subject'}
                                            </button>
                                        );
                                    })}
                                </div>

                                {loading ? (
                                    <div className="empty-state">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mb-4"></div>
                                        <p>Loading checklist data...</p>
                                    </div>
                                ) : (
                                    <>
                                        <div className="progress-section">
                                            <div className="progress-header">
                                                <span>Overall Progress</span>
                                                <span>{progressStats.completed} / {progressStats.total} Tasks</span>
                                            </div>
                                            <div className="progress-bar-bg">
                                                <div 
                                                    className="progress-bar-fill" 
                                                    style={{ width: `${progressStats.percentage}%` }}
                                                ></div>
                                            </div>
                                        </div>

                                        <div className="co-list">
                                            {Object.keys(defaultCOData).map(co => (
                                                <div key={co} className="co-accordion">
                                                    <div 
                                                        className="co-accordion-header"
                                                        onClick={() => toggleCO(co)}
                                                    >
                                                        <div className="co-accordion-title">
                                                            {co}
                                                        </div>
                                                        {expandedCO === co ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                                                    </div>
                                                    
                                                    {expandedCO === co && (
                                                        <div className="co-accordion-content">
                                                            {['AT-1', 'AT-2', 'AT-3'].map(at => {
                                                                const atData = checklistData[co]?.[at] || { done: false, marks: '', notes: '' };
                                                                return (
                                                                    <div key={at} className="at-card">
                                                                        <div 
                                                                            className={`at-status ${atData.done ? 'done' : 'pending'}`}
                                                                            onClick={() => handleUpdate(co, at, 'done', !atData.done)}
                                                                        >
                                                                            {atData.done ? <Check size={16} strokeWidth={3} /> : <Circle size={16} />}
                                                                        </div>
                                                                        
                                                                        <div className="at-details">
                                                                            <div className="at-title">{at}</div>
                                                                            
                                                                            <div className="at-inputs">
                                                                                <div className="input-group marks-inp">
                                                                                    <span className="input-label">Marks</span>
                                                                                    <input 
                                                                                        type="number"
                                                                                        className="calc-inp"
                                                                                        placeholder="0/10"
                                                                                        value={atData.marks}
                                                                                        onChange={(e) => handleUpdate(co, at, 'marks', e.target.value)}
                                                                                    />
                                                                                </div>
                                                                                
                                                                                <div className="input-group notes-inp">
                                                                                    <span className="input-label">Notes</span>
                                                                                    <input 
                                                                                        type="text"
                                                                                        className="calc-inp"
                                                                                        placeholder="Add notes (e.g. submitted via portal)"
                                                                                        value={atData.notes}
                                                                                        onChange={(e) => handleUpdate(co, at, 'notes', e.target.value)}
                                                                                    />
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default COChecklist;
