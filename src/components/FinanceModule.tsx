import React, { useState } from 'react';
import { Wallet, Users, ArrowUpRight, ArrowDownRight, Plus, Calendar, DollarSign, CreditCard, Search, Printer, Trash2, X } from 'lucide-react';
// @ts-ignore
import html2pdf from 'html2pdf.js';
import { motion, AnimatePresence } from 'motion/react';
import { FeePayment, StaffPayment, GeneralExpense } from '../types';

export function FinanceModule({ store }: { store: any }) {
  const { data, addFeePayment, addStaffPayment, addExpense, deleteFeePayment, deleteStaffPayment, deleteExpense } = store;
  const [activeTab, setActiveTab] = useState<'fees' | 'salaries' | 'expenses' | 'balances'>('fees');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMonth, setSelectedMonth] = useState<number | 'all'>(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [printingReceipt, setPrintingReceipt] = useState<any>(null);

  const filterByDate = (dateStr: string) => {
    if (selectedMonth === 'all') return true;
    const d = new Date(dateStr);
    return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
  };

  const studentsWithBalances = data.students.map((s: any) => {
    const classSetting = data.classSettings?.find((cs: any) => cs.className === s.grade) || { tuitionFee: 0, registrationFee: 0 };
    const totalExpected = (classSetting.tuitionFee || 0) + (classSetting.registrationFee || 0);
    const totalPaid = data.feePayments
      .filter((p: any) => p.studentId === s.id)
      .reduce((acc: number, p: any) => acc + (p.amount || 0), 0);
    
    return {
      ...s,
      totalExpected,
      totalPaid,
      balance: totalExpected - totalPaid
    };
  }).filter((s: any) => 
    `${s.firstName} ${s.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.matricule.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handlePrintReceipt = (payment: any) => {
    setPrintingReceipt(payment);
    setTimeout(() => {
      const element = document.getElementById('receipt-download-area');
      if (!element) return;
      
      // Sanitize modern colors to prevent html2canvas parsing errors
      const sanitizedHtml = element.outerHTML
        .replace(/oklch\([^)]+\)/g, '#777')
        .replace(/oklab\([^)]+\)/g, '#777');

      const opt = {
        margin: 10,
        filename: `Recu_${payment.id.slice(0, 8)}.pdf`,
        image: { type: 'jpeg' as const, quality: 0.98 },
        html2canvas: { 
          scale: 3, 
          useCORS: true,
          logging: false
        },
        jsPDF: { unit: 'mm' as const, format: 'a5' as const, orientation: 'landscape' as const }
      };

      html2pdf().set(opt).from(sanitizedHtml).save().then(() => {
        setPrintingReceipt(null);
      });
    }, 100);
  };

  const [feeForm, setFeeForm] = useState<Omit<FeePayment, 'id'>>({
    studentId: '',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    type: 'Scolarité',
    description: ''
  });

  const handleFeeFormChange = (updates: Partial<Omit<FeePayment, 'id'>>) => {
    const newForm = { ...feeForm, ...updates };
    
    // Auto-suggest amount logic
    if (updates.studentId || updates.type) {
      const student = data.students.find((s: any) => s.id === (updates.studentId || feeForm.studentId));
      if (student) {
        const classSetting = data.classSettings?.find((cs: any) => cs.className === student.grade);
        if (classSetting) {
          const type = updates.type || feeForm.type;
          if (type === 'Inscription') {
            newForm.amount = classSetting.registrationFee;
          } else if (type === 'Scolarité') {
            newForm.amount = classSetting.tuitionFee;
          }
        }
      }
    }
    
    setFeeForm(newForm);
  };

  const [staffForm, setStaffForm] = useState<Omit<StaffPayment, 'id'>>({
    teacherId: '',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    month: new Date().toLocaleString('fr-FR', { month: 'long', year: 'numeric' }),
    description: ''
  });

  const [expenseForm, setExpenseForm] = useState<Omit<GeneralExpense, 'id'>>({
    category: 'Fournitures',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    description: ''
  });

  const totalIncome = data.feePayments.reduce((acc: number, p: FeePayment) => acc + (p.amount || 0), 0);
  const totalSalaries = data.staffPayments.reduce((acc: number, p: StaffPayment) => acc + (p.amount || 0), 0);
  const totalOtherExpenses = data.expenses.reduce((acc: number, p: GeneralExpense) => acc + (p.amount || 0), 0);
  const totalExpense = totalSalaries + totalOtherExpenses;
  const balance = totalIncome - totalExpense;

  const handleAddFee = (e: React.FormEvent) => {
    e.preventDefault();
    addFeePayment(feeForm);
    setIsModalOpen(false);
    setFeeForm({
      studentId: '',
      amount: 0,
      date: new Date().toISOString().split('T')[0],
      type: 'Scolarité',
      description: ''
    });
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    addStaffPayment(staffForm);
    setIsModalOpen(false);
    setStaffForm({
      teacherId: '',
      amount: 0,
      date: new Date().toISOString().split('T')[0],
      month: new Date().toLocaleString('fr-FR', { month: 'long', year: 'numeric' }),
      description: ''
    });
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    addExpense(expenseForm);
    setIsModalOpen(false);
    setExpenseForm({
      category: 'Fournitures',
      amount: 0,
      date: new Date().toISOString().split('T')[0],
      description: ''
    });
  };

  const filteredFees = data.feePayments.filter((p: FeePayment) => {
    if (!filterByDate(p.date)) return false;
    const student = data.students.find((s: any) => s.id === p.studentId);
    if (!student) return false;
    const name = `${student.firstName} ${student.lastName}`.toLowerCase();
    return name.includes(searchTerm.toLowerCase()) || student.matricule.includes(searchTerm);
  });

  const filteredSalaries = data.staffPayments.filter((p: StaffPayment) => {
    if (!filterByDate(p.date)) return false;
    const teacher = data.teachers.find((t: any) => t.id === p.teacherId);
    if (!teacher) return false;
    const name = `${teacher.firstName} ${teacher.lastName}`.toLowerCase();
    return name.includes(searchTerm.toLowerCase());
  });

  const filteredExpenses = data.expenses.filter((p: GeneralExpense) => {
    if (!filterByDate(p.date)) return false;
    return p.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
           p.category.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const [showBilanModal, setShowBilanModal] = useState(false);
  const [bilanYear, setBilanYear] = useState(new Date().getFullYear());
  const [bilanMonth, setBilanMonth] = useState(new Date().getMonth());

  const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

  const handlePrintMonthlyReport = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const filteredFees = data.feePayments.filter((p: any) => {
      const d = new Date(p.date);
      return d.getMonth() === bilanMonth && d.getFullYear() === bilanYear;
    });

    const filteredSalaries = data.staffPayments.filter((p: any) => {
      const d = new Date(p.date);
      return d.getMonth() === bilanMonth && d.getFullYear() === bilanYear;
    });

    const filteredExpenses = data.expenses.filter((p: any) => {
      const d = new Date(p.date);
      return d.getMonth() === bilanMonth && d.getFullYear() === bilanYear;
    });

    const mIncome = filteredFees.reduce((acc: number, p: any) => acc + (p.amount || 0), 0);
    const mSalaries = filteredSalaries.reduce((acc: number, p: any) => acc + (p.amount || 0), 0);
    const mExpenses = filteredExpenses.reduce((acc: number, p: any) => acc + (p.amount || 0), 0);
    const mTotalExp = mSalaries + mExpenses;
    const mBalance = mIncome - mTotalExp;

    const content = `
      <html>
        <head>
          <title>Bilan Mensuel - ${months[bilanMonth]} ${bilanYear}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; color: #333; line-height: 1.6; }
            .header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #000; padding-bottom: 20px; }
            .stats-grid { display: grid; grid-template-cols: repeat(3, 1fr); gap: 20px; margin-bottom: 40px; }
            .stat-card { border: 1px solid #e5e7eb; padding: 15px; border-radius: 8px; text-align: center; }
            .stat-val { font-size: 20px; font-weight: bold; margin-top: 5px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #e5e7eb; padding: 10px; text-align: left; font-size: 11px; }
            th { background: #f9fafb; text-transform: uppercase; }
            .amount { text-align: right; font-family: monospace; }
            .section-title { background: #1a1c1e; color: white; padding: 8px 15px; font-size: 14px; margin-top: 30px; border-radius: 4px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${data.schoolName}</h1>
            <h2>BILAN FINANCIER MENSUEL</h2>
            <p style="font-size: 18px; font-weight: bold; color: #2563eb;">${months[bilanMonth].toUpperCase()} ${bilanYear}</p>
          </div>

          <div class="stats-grid">
            <div class="stat-card">
              <div style="font-size: 10px; color: #6b7280; font-weight: bold;">TOTAL ENCAISSÉ</div>
              <div class="stat-val" style="color: #16a34a;">${mIncome.toLocaleString()} F</div>
            </div>
            <div class="stat-card">
              <div style="font-size: 10px; color: #6b7280; font-weight: bold;">TOTAL DÉPENSÉ</div>
              <div class="stat-val" style="color: #dc2626;">${mTotalExp.toLocaleString()} F</div>
            </div>
            <div class="stat-card" style="background: #f8fafc;">
              <div style="font-size: 10px; color: #6b7280; font-weight: bold;">SOLDE DU MOIS</div>
              <div class="stat-val">${mBalance.toLocaleString()} F</div>
            </div>
          </div>

          <div class="section-title">DÉTAIL DES RECETTES (FRAIS SCOLAIRES)</div>
          <table>
            <thead>
              <tr>
                <th>Date</th><th>Élève</th><th>Classe</th><th>Type</th><th class="amount">Montant</th>
              </tr>
            </thead>
            <tbody>
              ${filteredFees.map((p: any) => {
                const s = data.students.find((std: any) => std.id === p.studentId);
                return `<tr>
                  <td>${new Date(p.date).toLocaleDateString()}</td>
                  <td>${s?.firstName} ${s?.lastName}</td>
                  <td>${s?.grade}</td>
                  <td>${p.type}</td>
                  <td class="amount">${p.amount.toLocaleString()}</td>
                </tr>`;
              }).join('')}
              <tr style="font-weight: bold; background: #f9fafb;"><td colspan="4">TOTAL RECETTES</td><td class="amount">${mIncome.toLocaleString()} F</td></tr>
            </tbody>
          </table>

          <div class="section-title">DÉTAIL DES DÉPENSES (SALAIRES & GÉNÉRALES)</div>
          <table>
            <thead>
              <tr>
                <th>Date</th><th>Bénéficiaire / Catégorie</th><th>Description / Mois</th><th class="amount">Montant</th>
              </tr>
            </thead>
            <tbody>
              ${filteredSalaries.map((p: any) => {
                const t = data.teachers.find((tch: any) => tch.id === p.teacherId);
                return `<tr>
                  <td>${new Date(p.date).toLocaleDateString()}</td>
                  <td>SALAIRE: ${t?.firstName} ${t?.lastName}</td>
                  <td>${p.month}</td>
                  <td class="amount">${p.amount.toLocaleString()}</td>
                </tr>`;
              }).join('')}
              ${filteredExpenses.map((p: any) => `<tr>
                <td>${new Date(p.date).toLocaleDateString()}</td>
                <td>EXP: ${p.category}</td>
                <td>${p.description}</td>
                <td class="amount">${p.amount.toLocaleString()}</td>
              </tr>`).join('')}
              <tr style="font-weight: bold; background: #f9fafb;"><td colspan="3">TOTAL DÉPENSES</td><td class="amount">${mTotalExp.toLocaleString()} F</td></tr>
            </tbody>
          </table>

          <div style="margin-top: 50px; display: flex; justify-content: space-between; font-size: 12px; font-weight: bold;">
            <div>Cachet Direction</div>
            <div>Signature Comptabilité</div>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.print();
    setShowBilanModal(false);
  };

  const handlePrintBalances = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const unpaidStudents = data.students
      .map((s: any) => {
        const classSetting = data.classSettings?.find((cs: any) => cs.className === s.grade) || { tuitionFee: 0, registrationFee: 0 };
        const totalExpected = (classSetting.tuitionFee || 0) + (classSetting.registrationFee || 0);
        const totalPaid = data.feePayments
          .filter((p: any) => p.studentId === s.id)
          .reduce((acc: number, p: any) => acc + (p.amount || 0), 0);
        return { ...s, totalExpected, totalPaid, balance: totalExpected - totalPaid };
      })
      .filter((s: any) => s.balance > 0)
      .sort((a: any, b: any) => a.grade.localeCompare(b.grade));

    const classes = Array.from(new Set(unpaidStudents.map((s: any) => s.grade)));

    const content = `
      <html>
        <head>
          <title>Liste des Impayés - ${data.schoolName}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; color: #333; }
            .header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #000; padding-bottom: 20px; }
            h1 { margin: 0; font-size: 24px; text-transform: uppercase; }
            .class-section { margin-bottom: 30px; }
            h2 { background: #f3f4f6; padding: 10px; font-size: 18px; border-radius: 8px; margin-bottom: 15px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th, td { border: 1px solid #e5e7eb; padding: 12px; text-align: left; font-size: 12px; }
            th { background: #f9fafb; font-weight: bold; text-transform: uppercase; }
            .amount { text-align: right; font-family: monospace; font-weight: bold; }
            .total-row { background: #f9fafb; font-weight: bold; }
            @media print { .no-print { display: none; } }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${data.schoolName}</h1>
            <p>${data.schoolAddress} | Tél: ${data.schoolPhone}</p>
            <h2 style="background:none; margin-top:10px;">LISTE DES ÉLÈVES IMPAYÉS</h2>
            <p>Date d'édition : ${new Date().toLocaleDateString('fr-FR')}</p>
          </div>

          ${classes.map(className => `
            <div class="class-section">
              <h2>CLASSE : ${className}</h2>
              <table>
                <thead>
                  <tr>
                    <th>Matricule</th>
                    <th>Nom & Prénom</th>
                    <th class="amount">Total Dû</th>
                    <th class="amount">Déjà Versé</th>
                    <th class="amount">Reste à Payer</th>
                  </tr>
                </thead>
                <tbody>
                  ${unpaidStudents.filter((s: any) => s.grade === className).map((s: any) => `
                    <tr>
                      <td>${s.matricule}</td>
                      <td>${s.firstName} ${s.lastName}</td>
                      <td class="amount">${s.totalExpected.toLocaleString()}</td>
                      <td class="amount">${s.totalPaid.toLocaleString()}</td>
                      <td class="amount" style="color: #ef4444">${s.balance.toLocaleString()}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `).join('')}
          <div style="margin-top: 40px; text-align: right;">
            <p>Signature de la Direction / Comptabilité</p>
            <div style="height: 100px;"></div>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.print();
  };

  const handleDeleteTransaction = (id: string, amount: number) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer cette transaction de ${amount.toLocaleString()} CFA ?`)) {
      if (activeTab === 'fees') deleteFeePayment(id);
      else if (activeTab === 'salaries') deleteStaffPayment(id);
      else deleteExpense(id);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-green-50 flex items-center justify-center text-green-600">
              <ArrowUpRight size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Recettes Totales</p>
              <h3 className="text-2xl font-black text-black">{totalIncome.toLocaleString()} <span className="text-sm font-bold opacity-30">CFA</span></h3>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center text-red-600">
              <ArrowDownRight size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Dépenses Totales</p>
              <h3 className="text-2xl font-black text-black">{totalExpense.toLocaleString()} <span className="text-sm font-bold opacity-30">CFA</span></h3>
            </div>
          </div>
        </div>

        <div className="bg-[#1A1C1E] p-6 rounded-3xl shadow-xl border border-white/5 relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Solde Actuel</p>
            <h3 className="text-2xl font-black text-white">{balance.toLocaleString()} <span className="text-sm font-bold opacity-30">CFA</span></h3>
          </div>
          <div className="absolute right-0 bottom-0 opacity-10">
            <Wallet size={80} className="rotate-12 translate-x-4 translate-y-4" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[40px] border border-gray-100 shadow-sm min-h-[600px] flex flex-col overflow-hidden">
        {/* Module Header */}
        <div className="p-8 border-b border-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex bg-gray-100 rounded-2xl p-1">
              <button 
                onClick={() => setActiveTab('fees')}
                className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'fees' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}
              >
                Frais Scolaires
              </button>
              <button 
                onClick={() => setActiveTab('salaries')}
                className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'salaries' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}
              >
                Salaires Staff
              </button>
              <button 
                onClick={() => setActiveTab('expenses')}
                className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'expenses' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}
              >
                Dépenses Générales
              </button>
              <button 
                onClick={() => setActiveTab('balances')}
                className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'balances' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}
              >
                État des Soldes
              </button>
            </div>

            <div className="flex bg-gray-100 rounded-2xl p-1 shrink-0">
               <select 
                 value={selectedMonth}
                 onChange={(e) => setSelectedMonth(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                 className="bg-transparent text-xs font-bold px-3 py-1 outline-none text-gray-500 border-r border-gray-200"
               >
                 <option value="all">Tous les mois</option>
                 {months.map((m, i) => <option key={i} value={i}>{m}</option>)}
               </select>
               <select 
                 value={selectedYear}
                 onChange={(e) => setSelectedYear(Number(e.target.value))}
                 className="bg-transparent text-xs font-bold px-3 py-1 outline-none text-gray-500"
               >
                 {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
               </select>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input 
                type="text" 
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-500/10"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            {activeTab === 'balances' && (
              <button 
                onClick={handlePrintBalances}
                className="flex items-center gap-2 px-6 py-2.5 bg-white border border-red-100 text-red-500 rounded-xl text-sm font-bold shadow-sm hover:bg-red-50 transition-all"
              >
                <Printer size={18} /> Imprimer les impayés
              </button>
            )}
            <button 
              onClick={() => setShowBilanModal(true)}
              className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-100 text-gray-600 rounded-xl text-sm font-bold shadow-sm hover:bg-gray-50 transition-all"
            >
              <Calendar size={18} /> Bilan Mensuel
            </button>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-6 py-2.5 bg-[#2D5BFF] text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-100 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <Plus size={18} /> Enregistrer un paiement
            </button>
          </div>
        </div>

        {/* Content Table */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-8">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="pb-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    {activeTab === 'fees' ? 'Étudiant' : activeTab === 'salaries' ? 'Professeur' : 'Catégorie'}
                  </th>
                  <th className="pb-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Montant</th>
                  <th className="pb-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Date</th>
                  <th className="pb-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    {activeTab === 'fees' ? 'Type' : activeTab === 'salaries' ? 'Mois' : 'Description'}
                  </th>
                  <th className="pb-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                  <th className="pb-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {activeTab === 'balances' ? (
                  studentsWithBalances.length > 0 ? studentsWithBalances.map((s: any) => (
                    <tr key={s.id} className="group hover:bg-gray-50/50 transition-colors">
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-[10px]">
                            {s.firstName[0]}{s.lastName[0]}
                          </div>
                          <div>
                            <p className="font-bold text-sm text-black">{s.firstName} {s.lastName}</p>
                            <p className="text-[10px] font-mono text-gray-400">{s.grade} | {s.matricule}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4">
                        <p className="text-xs font-bold text-gray-400">Attendu</p>
                        <p className="text-sm font-black text-black">{s.totalExpected.toLocaleString()} <span className="text-[10px] opacity-30 tracking-tight">CFA</span></p>
                      </td>
                      <td className="py-4">
                        <p className="text-xs font-bold text-gray-400">Versé</p>
                        <p className="text-sm font-black text-green-600">{s.totalPaid.toLocaleString()} <span className="text-[10px] opacity-30 tracking-tight">CFA</span></p>
                      </td>
                      <td className="py-4">
                        <p className="text-xs font-bold text-gray-400">Reste à payer</p>
                        <p className={`text-sm font-black ${s.balance > 0 ? 'text-red-500' : 'text-green-500'}`}>
                          {s.balance.toLocaleString()} <span className="text-[10px] opacity-30 tracking-tight">CFA</span>
                        </p>
                      </td>
                      <td className="py-4">
                        <span className={`px-2 py-1 rounded text-[9px] font-bold uppercase ${s.balance <= 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                          {s.balance <= 0 ? 'À JOUR' : 'IMPAYÉ'}
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        <div className="flex justify-end gap-2">
                           <button 
                            onClick={() => {
                              setSearchTerm(s.matricule);
                              setActiveTab('fees');
                            }}
                            className="px-3 py-1.5 bg-gray-50 hover:bg-blue-50 text-gray-500 hover:text-blue-600 rounded-lg text-[10px] font-black transition-all"
                          >
                            DÉTAILS
                          </button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={6} className="py-20 text-center">
                        <div className="flex flex-col items-center opacity-20">
                          <Users size={48} className="mb-4" />
                          <p className="font-bold">Aucun élève trouvé</p>
                        </div>
                      </td>
                    </tr>
                  )
                ) : activeTab === 'fees' ? (
                  filteredFees.length > 0 ? filteredFees.map((p: FeePayment) => {
                    const student = data.students.find((s: any) => s.id === p.studentId);
                    return (
                      <tr key={p.id} className="group hover:bg-gray-50/50 transition-colors">
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-[10px]">
                              {student?.firstName[0]}{student?.lastName[0]}
                            </div>
                            <div>
                              <p className="font-bold text-sm text-black">{student?.firstName} {student?.lastName}</p>
                              <p className="text-[10px] font-mono text-gray-400">MAT: {student?.matricule}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 font-black text-sm text-green-600">+{p.amount.toLocaleString()} <span className="text-[10px] opacity-40">CFA</span></td>
                        <td className="py-4 text-sm text-gray-500">{new Date(p.date).toLocaleDateString('fr-FR')}</td>
                        <td className="py-4">
                          <span className="px-2 py-1 bg-gray-100 rounded text-[9px] font-bold text-gray-500 uppercase">{p.type}</span>
                        </td>
                        <td className="py-4">
                          <span className="flex items-center gap-1.5 text-[10px] font-bold text-green-500">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                            PAYÉ
                          </span>
                        </td>
                        <td className="py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button 
                              onClick={() => handlePrintReceipt(p)}
                              className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-gray-400 hover:text-black transition-all"
                              title="Imprimer le reçu"
                            >
                              <Printer size={16} />
                            </button>
                            <button 
                              onClick={() => handleDeleteTransaction(p.id, p.amount)}
                              className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-gray-400 hover:text-red-500 transition-all"
                              title="Supprimer la transaction"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  }) : (
                    <tr>
                      <td colSpan={6} className="py-20 text-center">
                        <div className="flex flex-col items-center opacity-20">
                          <CreditCard size={48} className="mb-4" />
                          <p className="font-bold">Aucun paiement enregistré</p>
                        </div>
                      </td>
                    </tr>
                  )
                ) : activeTab === 'salaries' ? (
                  filteredSalaries.length > 0 ? filteredSalaries.map((p: StaffPayment) => {
                    const teacher = data.teachers.find((t: any) => t.id === p.teacherId);
                    return (
                      <tr key={p.id} className="group hover:bg-gray-50/50 transition-colors">
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-[10px]">
                              {teacher?.firstName[0]}{teacher?.lastName[0]}
                            </div>
                            <div>
                              <p className="font-bold text-sm text-black">{teacher?.firstName} {teacher?.lastName}</p>
                              <p className="text-[10px] text-gray-400">{teacher?.specialty}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 font-black text-sm text-red-600">-{p.amount.toLocaleString()} <span className="text-[10px] opacity-40">CFA</span></td>
                        <td className="py-4 text-sm text-gray-500">{new Date(p.date).toLocaleDateString('fr-FR')}</td>
                        <td className="py-4">
                          <span className="px-2 py-1 bg-indigo-50 rounded text-[9px] font-bold text-indigo-600 uppercase tracking-widest">{p.month}</span>
                        </td>
                        <td className="py-4">
                          <span className="flex items-center gap-1.5 text-[10px] font-bold text-green-500">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                            RECOMMANDÉ
                          </span>
                        </td>
                        <td className="py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button 
                              onClick={() => handlePrintReceipt(p)}
                              className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-gray-400 hover:text-black transition-all"
                              title="Imprimer le reçu"
                            >
                              <Printer size={16} />
                            </button>
                            <button 
                              onClick={() => handleDeleteTransaction(p.id, p.amount)}
                              className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-gray-400 hover:text-red-500 transition-all"
                              title="Supprimer la transaction"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  }) : (
                    <tr>
                      <td colSpan={6} className="py-20 text-center">
                        <div className="flex flex-col items-center opacity-20">
                          <DollarSign size={48} className="mb-4" />
                          <p className="font-bold">Aucun salaire enregistré</p>
                        </div>
                      </td>
                    </tr>
                  )
                ) : (
                  filteredExpenses.length > 0 ? filteredExpenses.map((p: GeneralExpense) => {
                    return (
                      <tr key={p.id} className="group hover:bg-gray-50/50 transition-colors">
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-[10px]">
                              {p.category[0]}
                            </div>
                            <div>
                              <p className="font-bold text-sm text-black">{p.category}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 font-black text-sm text-red-600">-{p.amount.toLocaleString()} <span className="text-[10px] opacity-40">CFA</span></td>
                        <td className="py-4 text-sm text-gray-500">{new Date(p.date).toLocaleDateString('fr-FR')}</td>
                        <td className="py-4">
                          <p className="text-xs text-gray-500 italic max-w-[200px] truncate">{p.description}</p>
                        </td>
                        <td className="py-4">
                          <span className="flex items-center gap-1.5 text-[10px] font-bold text-green-500">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                            SORTIE
                          </span>
                        </td>
                        <td className="py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button 
                              onClick={() => handlePrintReceipt(p)}
                              className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-gray-400 hover:text-black transition-all"
                              title="Imprimer le reçu"
                            >
                              <Printer size={16} />
                            </button>
                            <button 
                              onClick={() => handleDeleteTransaction(p.id, p.amount)}
                              className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-gray-400 hover:text-red-500 transition-all"
                              title="Supprimer la transaction"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  }) : (
                    <tr>
                      <td colSpan={6} className="py-20 text-center">
                        <div className="flex flex-col items-center opacity-20">
                          <DollarSign size={48} className="mb-4" />
                          <p className="font-bold">Aucune dépense enregistrée</p>
                        </div>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Payment */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white rounded-[40px] p-10 w-full max-w-lg relative z-10 shadow-2xl border border-white/20"
            >
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-2xl font-black text-black">Paiement</h3>
                  <p className="text-sm text-gray-400">Enregistrer une transaction financière</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-gray-100 transition-colors">
                  <X size={20} />
                </button>
              </div>

              {activeTab === 'fees' ? (
                <form onSubmit={handleAddFee} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Étudiant</label>
                    <select 
                      required
                      value={feeForm.studentId}
                      onChange={e => handleFeeFormChange({ studentId: e.target.value })}
                      className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/5 text-black font-bold"
                    >
                      <option value="">Sélectionner un élève</option>
                      {data.students.map((s: any) => (
                        <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.matricule})</option>
                      ))}
                    </select>
                    {feeForm.studentId && (
                      <div className="px-4 py-3 bg-blue-50 rounded-2xl flex justify-between items-center animate-in fade-in slide-in-from-top-2">
                        <div>
                          <p className="text-[8px] font-black text-blue-400 uppercase tracking-widest">Total dû (Classe)</p>
                          <p className="text-xs font-black text-blue-600">
                            {(() => {
                              const s = data.students.find((std: any) => std.id === feeForm.studentId);
                              const setting = data.classSettings?.find((cs: any) => cs.className === s?.grade);
                              return ((setting?.tuitionFee || 0) + (setting?.registrationFee || 0)).toLocaleString();
                            })()} CFA
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[8px] font-black text-red-400 uppercase tracking-widest">Reste à payer</p>
                          <p className="text-xs font-black text-red-600">
                            {(() => {
                              const s = data.students.find((std: any) => std.id === feeForm.studentId);
                              const setting = data.classSettings?.find((cs: any) => cs.className === s?.grade);
                              const totalExpected = (setting?.tuitionFee || 0) + (setting?.registrationFee || 0);
                              const totalPaid = data.feePayments
                                .filter((p: any) => p.studentId === feeForm.studentId)
                                .reduce((acc: number, p: any) => acc + (p.amount || 0), 0);
                              return (totalExpected - totalPaid).toLocaleString();
                            })()} CFA
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Montant (CFA)</label>
                      <input 
                        required
                        type="number"
                        value={feeForm.amount}
                        onChange={e => setFeeForm({...feeForm, amount: Number(e.target.value)})}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/5 text-black font-black"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Type</label>
                      <select 
                        value={feeForm.type}
                        onChange={e => handleFeeFormChange({ type: e.target.value as any })}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/5 text-black font-bold"
                      >
                        <option value="Inscription">Inscription</option>
                        <option value="Scolarité">Scolarité</option>
                        <option value="Autre">Autre</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Date</label>
                    <input 
                      required
                      type="date"
                      value={feeForm.date}
                      onChange={e => setFeeForm({...feeForm, date: e.target.value})}
                      className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/5 text-black font-bold"
                    />
                  </div>

                  <button className="w-full py-5 bg-[#2D5BFF] text-white rounded-2xl font-black shadow-xl shadow-blue-100 hover:scale-[1.01] active:scale-[0.99] transition-all">
                    Enregistrer le paiement
                  </button>
                </form>
              ) : activeTab === 'salaries' ? (
                <form onSubmit={handleAddStaff} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Professeur</label>
                    <select 
                      required
                      value={staffForm.teacherId}
                      onChange={e => setStaffForm({...staffForm, teacherId: e.target.value})}
                      className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/5 text-black font-bold"
                    >
                      <option value="">Sélectionner un professeur</option>
                      {data.teachers.map((t: any) => (
                        <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Montant (CFA)</label>
                      <input 
                        required
                        type="number"
                        value={staffForm.amount}
                        onChange={e => setStaffForm({...staffForm, amount: Number(e.target.value)})}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/5 text-black font-black"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Mois Concerné</label>
                      <input 
                        required
                        type="text"
                        placeholder="Avril 2026"
                        value={staffForm.month}
                        onChange={e => setStaffForm({...staffForm, month: e.target.value})}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/5 text-black font-bold"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Date de paiement</label>
                    <input 
                      required
                      type="date"
                      value={staffForm.date}
                      onChange={e => setStaffForm({...staffForm, date: e.target.value})}
                      className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/5 text-black font-bold"
                    />
                  </div>

                  <button className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black shadow-xl shadow-indigo-100 hover:scale-[1.01] active:scale-[0.99] transition-all">
                    Confirmer le versement
                  </button>
                </form>
              ) : (
                <form onSubmit={handleAddExpense} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Catégorie</label>
                    <select 
                      required
                      value={expenseForm.category}
                      onChange={e => setExpenseForm({...expenseForm, category: e.target.value})}
                      className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-orange-500/5 text-black font-bold"
                    >
                      <option value="Fournitures">Fournitures</option>
                      <option value="Maintenance">Maintenance</option>
                      <option value="Électricité / Eau">Électricité / Eau</option>
                      <option value="Transport">Transport</option>
                      <option value="Autre">Autre</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Montant (CFA)</label>
                      <input 
                        required
                        type="number"
                        value={expenseForm.amount}
                        onChange={e => setExpenseForm({...expenseForm, amount: Number(e.target.value)})}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-orange-500/5 text-black font-black"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Date</label>
                      <input 
                        required
                        type="date"
                        value={expenseForm.date}
                        onChange={e => setExpenseForm({...expenseForm, date: e.target.value})}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-orange-500/5 text-black font-bold"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Description</label>
                    <textarea 
                      required
                      value={expenseForm.description}
                      onChange={e => setExpenseForm({...expenseForm, description: e.target.value})}
                      className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-orange-500/5 text-black font-bold min-h-[100px]"
                      placeholder="Détails de la dépense..."
                    />
                  </div>

                  <button className="w-full py-5 bg-orange-600 text-white rounded-2xl font-black shadow-xl shadow-orange-100 hover:scale-[1.01] active:scale-[0.99] transition-all">
                    Enregistrer la dépense
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Monthly Bilan Modal */}
      <AnimatePresence>
        {showBilanModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowBilanModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-[40px] p-10 w-full max-w-sm relative z-10 shadow-2xl"
            >
              <h3 className="text-xl font-black mb-6">Éditer un Bilan Mensuel</h3>
              
              <div className="space-y-4 mb-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Sélectionner le mois</label>
                  <select 
                    value={bilanMonth}
                    onChange={e => setBilanMonth(Number(e.target.value))}
                    className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none font-bold"
                  >
                    {months.map((m, idx) => (
                      <option key={idx} value={idx}>{m}</option>
                    ))}
                  </select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Sélectionner l'année</label>
                  <select 
                    value={bilanYear}
                    onChange={e => setBilanYear(Number(e.target.value))}
                    className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none font-bold"
                  >
                    {[2024, 2025, 2026, 2027].map(y => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setShowBilanModal(false)}
                  className="flex-1 py-4 bg-gray-100 text-gray-600 rounded-2xl font-bold hover:bg-gray-200 transition-all"
                >
                  Annuler
                </button>
                <button 
                  onClick={handlePrintMonthlyReport}
                  className="flex-1 py-4 bg-[#1A1C1E] text-white rounded-2xl font-black shadow-lg hover:scale-[1.02] transition-all"
                >
                  Générer PDF
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Hidden Receipt Template for PDF Rendering */}
      <div className="fixed -left-[1000px] top-0 no-print" style={{ color: '#000000' }}>
        {printingReceipt && (
          <div 
            id="receipt-download-area" 
            className="w-[148mm] bg-white p-8 border-[8px] border-double border-gray-200"
            style={{ fontFamily: 'monospace', backgroundColor: '#ffffff', color: '#000000' }}
          >
            <div className="border-b-2 border-black pb-4 mb-4 flex justify-between items-start" style={{ borderColor: '#000000' }}>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-black text-white flex items-center justify-center rounded" style={{ backgroundColor: '#000000', color: '#ffffff' }}>
                  <CreditCard size={24} />
                </div>
                <div>
                  <h1 className="text-xl font-black uppercase leading-none tracking-tighter" style={{ color: '#000000' }}>{data.schoolName}</h1>
                  <p className="text-[8px] font-bold uppercase" style={{ color: '#000000' }}>{data.schoolAddress}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase" style={{ color: '#000000' }}>REÇU DE PAIEMENT</p>
                <p className="text-[10px]" style={{ color: '#000000' }}>N° REC-{printingReceipt.id.slice(0, 8).toUpperCase()}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 mb-6">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-gray-400 uppercase underline" style={{ color: '#9ca3af' }}>Bénéficiaire :</p>
                {activeTab === 'fees' ? (
                  <>
                    <p className="text-lg font-black uppercase text-blue-800" style={{ color: '#1e40af' }}>
                      {data.students.find((s: any) => s.id === printingReceipt.studentId)?.firstName} {data.students.find((s: any) => s.id === printingReceipt.studentId)?.lastName}
                    </p>
                    <p className="text-xs font-bold" style={{ color: '#000000' }}>MATRICULE : {data.students.find((s: any) => s.id === printingReceipt.studentId)?.matricule}</p>
                    <p className="text-xs font-bold" style={{ color: '#000000' }}>CLASSE : {data.students.find((s: any) => s.id === printingReceipt.studentId)?.grade}</p>
                  </>
                ) : activeTab === 'salaries' ? (
                  <>
                    <p className="text-lg font-black uppercase text-indigo-800" style={{ color: '#3730a3' }}>
                      {data.teachers.find((t: any) => t.id === printingReceipt.teacherId)?.firstName} {data.teachers.find((t: any) => t.id === printingReceipt.teacherId)?.lastName}
                    </p>
                    <p className="text-xs font-bold" style={{ color: '#000000' }}>SPÉCIALITÉ : {data.teachers.find((t: any) => t.id === printingReceipt.teacherId)?.specialty}</p>
                    <p className="text-xs font-bold" style={{ color: '#000000' }}>MOIS : {printingReceipt.month}</p>
                  </>
                ) : (
                  <>
                    <p className="text-lg font-black uppercase text-orange-800" style={{ color: '#9a3412' }}>
                      {printingReceipt.category}
                    </p>
                    <p className="text-xs font-bold uppercase" style={{ color: '#000000' }}>DÉPENSE GÉNÉRALE</p>
                    <p className="text-[10px] italic" style={{ color: '#000000' }}>{printingReceipt.description}</p>
                  </>
                )}
              </div>
              <div className="text-right space-y-1">
                <p className="text-[10px] font-bold text-gray-400 uppercase underline" style={{ color: '#9ca3af' }}>Date de transaction :</p>
                <p className="text-sm font-black" style={{ color: '#000000' }}>{new Date(printingReceipt.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
              </div>
            </div>

            <div className="border-y-2 border-black py-4 mb-4 grid grid-cols-12 gap-4 bg-gray-50 px-4" style={{ borderColor: '#000000', backgroundColor: '#f9fafb' }}>
              <div className="col-span-8">
                <p className="text-xs font-bold uppercase underline" style={{ color: '#000000' }}>Désignation</p>
                <p className="text-sm font-bold mt-2" style={{ color: '#000000' }}>
                  {activeTab === 'fees' ? `Paiement ${printingReceipt.type} - Année 2025/2026` : `Versement Salaire ${printingReceipt.month}`}
                </p>
              </div>
              <div className="col-span-4 text-right">
                <p className="text-xs font-bold uppercase underline" style={{ color: '#000000' }}>Montant Net</p>
                <p className="text-xl font-black mt-2 text-green-700" style={{ color: '#15803d' }}>{printingReceipt.amount.toLocaleString()} CFA</p>
              </div>
            </div>

            {activeTab === 'fees' && (
              <div className="mb-4 px-4 py-3 bg-gray-100 rounded flex justify-between border-l-4 border-black" style={{ backgroundColor: '#f3f4f6', borderColor: '#000000' }}>
                <p className="text-[10px] font-bold" style={{ color: '#000000' }}>RESTE À PAYER APRÈS CE VERSEMENT :</p>
                <p className="text-[12px] font-black" style={{ color: '#000000' }}>
                  {(() => {
                    const student = data.students.find((s: any) => s.id === printingReceipt.studentId);
                    const setting = data.classSettings?.find((cs: any) => cs.className === student?.grade);
                    const totalExpected = (setting?.tuitionFee || 0) + (setting?.registrationFee || 0);
                    const totalPaid = data.feePayments
                      .filter((p: any) => p.studentId === printingReceipt.studentId)
                      .reduce((acc: number, p: any) => acc + (p.amount || 0), 0);
                    return (totalExpected - totalPaid).toLocaleString();
                  })()} CFA
                </p>
              </div>
            )}

            <div className="flex justify-between items-end pt-4">
              <div className="text-[8px] text-gray-400 max-w-[200px]" style={{ color: '#9ca3af' }}>
                * Ce reçu est généré électroniquement et atteste du paiement définitif de la somme indiquée ci-dessus.
              </div>
              <div className="text-center">
                <div className="w-32 border-b-2 border-black mb-1" style={{ borderColor: '#000000' }}></div>
                <p className="text-[8px] font-bold uppercase" style={{ color: '#000000' }}>Le Comptable (Cachet)</p>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-dashed border-gray-200 text-center" style={{ borderTopColor: '#e5e7eb' }}>
              <p className="text-[8px] text-gray-300" style={{ color: '#d1d5db' }}>Généré par EcoManage System - www.ecomanage.ne</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
