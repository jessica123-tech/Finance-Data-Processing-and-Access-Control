import React, { useState } from 'react';
import { Download, FileText, FileSpreadsheet, Filter, X, ChevronDown, Calendar, Database } from 'lucide-react';
import api from '../utils/api';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useAuth } from '../context/AuthContext';

const ExportButton = () => {
    const { user } = useAuth();
    const [showDropdown, setShowDropdown] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [exporting, setExporting] = useState(null); // 'csv', 'pdf', or null
    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
        category: ''
    });

    const CATEGORIES = ['Food', 'Travel', 'Salary', 'Shopping', 'Healthcare', 'Entertainment', 'Utilities', 'Other'];

    const toggleDropdown = () => setShowDropdown(!showDropdown);
    const openModal = () => { setShowModal(true); setShowDropdown(false); };
    const closeModal = () => setShowModal(false);

    const fetchData = async () => {
        try {
            const params = {
                startDate: filters.startDate,
                endDate: filters.endDate,
                category: filters.category
            };
            const { data } = await api.get('/transactions/export', { params });
            return data.data;
        } catch (err) {
            console.error('Export Data Error:', err);
            alert('Failed to retrieve intelligence for export.');
            return null;
        }
    };

    const handleExportCSV = async () => {
        setExporting('csv');
        try {
            const data = await fetchData();
            if (!data) return;
            
            if (data.length === 0) {
                alert('No transactions found matching the selected spectrum/category. Refine your filters.');
                return;
            }

            const headers = ['Date', 'Category', 'Type', 'Amount', 'Status', 'Recorded By'];
            const rows = data.map(t => [
                new Date(t.date).toLocaleDateString(),
                t.category,
                t.type,
                t.amount,
                t.status,
                t.createdBy?.name || 'System'
            ]);

            let csvContent = "data:text/csv;charset=utf-8," 
                + headers.join(",") + "\n" 
                + rows.map(e => e.join(",")).join("\n");

            const encodedUri = encodeURI(csvContent);
            const link = document.createElement("a");
            link.setAttribute("href", encodedUri);
            link.setAttribute("download", `ZORVYN_Export_${new Date().toISOString().slice(0,10)}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (err) {
            console.error(err);
            alert('CSV generation failed');
        } finally {
            setExporting(null);
            closeModal();
        }
    };

    const handleExportPDF = async () => {
        setExporting('pdf');
        try {
            const data = await fetchData();
            if (!data) return;
            
            if (data.length === 0) {
                alert('No transactions found matching the selected spectrum/category. Refine your filters.');
                return;
            }

            const doc = new jsPDF();
            const pageWidth = doc.internal.pageSize.width;

            // Header
            doc.setFillColor(31, 41, 55); 
            doc.rect(0, 0, pageWidth, 40, 'F');
            
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(22);
            doc.setFont('helvetica', 'bold');
            doc.text('FINANCE REPORT', 15, 20);
            
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.text(`Generated: ${new Date().toLocaleString()}`, 15, 30);
            doc.text(`Role: ${user?.role}`, pageWidth - 15, 30, { align: 'right' });

            // Summary Statistics
            const income = data.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
            const expense = data.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
            const balance = income - expense;

            doc.setTextColor(31, 41, 55);
            doc.setFontSize(14);
            doc.text('Executive Summary', 15, 55);
            
            autoTable(doc, {
                startY: 60,
                head: [['Statistic', 'Value']],
                body: [
                    ['Total Income', `Rs. ${income.toLocaleString('en-IN')}`],
                    ['Total Expense', `Rs. ${expense.toLocaleString('en-IN')}`],
                    ['Net Balance', `Rs. ${balance.toLocaleString('en-IN')}`]
                ],
                theme: 'striped',
                headStyles: { fillColor: [79, 70, 229] },
                styles: { fontSize: 10 }
            });

            // Transactions Table
            doc.setFontSize(14);
            const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY : 70;
            doc.text('Transaction Details', 15, finalY + 15);

            const tableBody = data.map(t => [
                new Date(t.date).toLocaleDateString(),
                t.category,
                t.type.toUpperCase(),
                `Rs. ${t.amount.toLocaleString('en-IN')}`,
                t.status.toUpperCase(),
                t.createdBy?.name || 'System'
            ]);

            autoTable(doc, {
                startY: finalY + 20,
                head: [['Date', 'Category', 'Type', 'Amount', 'Status', 'User']],
                body: tableBody,
                theme: 'grid',
                headStyles: { fillColor: [31, 41, 55] },
                styles: { fontSize: 8 },
                alternateRowStyles: { fillColor: [249, 250, 251] }
            });

            doc.save(`ZORVYN_Report_${new Date().toISOString().slice(0,10)}.pdf`);
        } catch (err) {
            console.error(err);
            alert('PDF generation failed. Please check your data source.');
        } finally {
            setExporting(null);
            closeModal();
        }
    };

    return (
        <div style={{ position: 'relative' }}>
            <button 
                onClick={toggleDropdown}
                className="btn btn-primary" 
                style={{ 
                    height: '44px', 
                    padding: '0 1.25rem', 
                    gap: '0.6rem', 
                    display: 'flex', 
                    alignItems: 'center',
                    background: 'var(--gradient-aurora)',
                    border: 'none',
                    fontWeight: 700,
                    boxShadow: '0 4px 15px rgba(34, 211, 238, 0.2)'
                }}
            >
                <Download size={18} />
                Export Intelligence
                <ChevronDown size={14} opacity={0.7} style={{ transform: showDropdown ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>

            {showDropdown && (
                <>
                    <div 
                        style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 998 }} 
                        onClick={() => setShowDropdown(false)} 
                    />
                    <div className="card slide-up" style={{ 
                        position: 'absolute', 
                        top: 'calc(100% + 0.5rem)', 
                        right: 0, 
                        width: '220px', 
                        padding: '0.75rem', 
                        zIndex: 999,
                        background: 'rgba(15, 23, 42, 0.95)',
                        backdropFilter: 'blur(12px)',
                        border: '1px solid rgba(255,255,255,0.1)'
                    }}>
                        <button onClick={openModal} className="dropdown-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%', padding: '0.8rem', borderRadius: '8px', color: 'white', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left', fontSize: '0.9rem', fontWeight: 600 }}>
                            <FileSpreadsheet size={16} color="#10b981" />
                            Download CSV
                        </button>
                        <button onClick={openModal} className="dropdown-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%', padding: '0.8rem', borderRadius: '8px', color: 'white', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left', fontSize: '0.9rem', fontWeight: 600 }}>
                            <FileText size={16} color="#3b82f6" />
                            Download PDF
                        </button>
                    </div>
                </>
            )}

            {showModal && (
                <div className="modal-overlay" style={{ zIndex: 2000 }}>
                    <div className="modal slide-up" style={{ width: '400px', padding: '2rem', background: '#0a0e1a', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, letterSpacing: '-0.02em', color: 'white' }}>Configure Export Parameters</h3>
                            <button onClick={closeModal} className="btn-ghost" style={{ padding: '0.4rem', borderRadius: '8px' }}><X size={20} /></button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                            <div className="form-group">
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                                    <Calendar size={12} /> Date Spectrum (From)
                                </label>
                                <input 
                                    type="date" 
                                    value={filters.startDate}
                                    onChange={e => setFilters({...filters, startDate: e.target.value})}
                                    style={{ height: '44px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px', padding: '0 1rem' }}
                                />
                            </div>

                            <div className="form-group">
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                                    <Calendar size={12} /> Date Spectrum (To)
                                </label>
                                <input 
                                    type="date" 
                                    value={filters.endDate}
                                    onChange={e => setFilters({...filters, endDate: e.target.value})}
                                    style={{ height: '44px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px', padding: '0 1rem' }}
                                />
                            </div>

                            <div className="form-group">
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                                    <Database size={12} /> Intelligence Category
                                </label>
                                <select 
                                    value={filters.category}
                                    onChange={e => setFilters({...filters, category: e.target.value})}
                                    style={{ height: '44px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px', padding: '0 1rem' }}
                                >
                                    <option value="">All Vectors</option>
                                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>

                            <div style={{ marginTop: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <button 
                                    onClick={handleExportCSV} 
                                    className="btn btn-ghost" 
                                    disabled={exporting !== null}
                                    style={{ height: '48px', gap: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.2)' }}
                                >
                                    {exporting === 'csv' ? <div className="spinner" style={{ width: '16px', height: '16px' }} /> : <><FileSpreadsheet size={16} /> CSV</>}
                                </button>
                                <button 
                                    onClick={handleExportPDF} 
                                    className="btn btn-ghost" 
                                    disabled={exporting !== null}
                                    style={{ height: '48px', gap: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6', border: '1px solid rgba(59, 130, 246, 0.2)' }}
                                >
                                    {exporting === 'pdf' ? <div className="spinner" style={{ width: '16px', height: '16px' }} /> : <><FileText size={16} /> PDF</>}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ExportButton;
