import React, { useState, useRef } from 'react';
import { ToggleLeft as Toggle, User, Briefcase, QrCode, CreditCard as CardIcon, Printer, Download } from 'lucide-react';
import { motion } from 'motion/react';
// @ts-ignore
import html2pdf from 'html2pdf.js';
import html2canvas from 'html2canvas';

export function IDCardModule({ store }: { store: any }) {
  const { data } = store;
  const [type, setType] = useState<'student' | 'teacher'>('student');
  const [selectedId, setSelectedId] = useState<string>(data.students[0]?.id || '');
  
  // States for manual header and footer modification
  const [headerRep, setHeaderRep] = useState('REPRESENTATION DE LA LIGUE MONDIALE ISLAMIQUE AU NIGER');
  const [headerName, setHeaderName] = useState(data.schoolName || 'CENTRE ROI FAYÇAL');
  const [headerPhone, setHeaderPhone] = useState(data.schoolPhone || '20 31 53 42');
  const [footerText, setFooterText] = useState('Niger - Tél: 94 61 03 42 / 20 31 53 42');
  const [logoUrl, setLogoUrl] = useState('https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Muslim_World_League_logo.png/600px-Muslim_World_League_logo.png');

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const items = type === 'student' ? data.students : data.teachers;
  const activeItem = items.find((i: any) => i.id === selectedId);
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    if (!activeItem) return;
    const element = document.getElementById('id-card-render');
    if (!element) return;

    // Remove modern color functions to prevent PDF generation errors
    const sanitizedHtml = element.outerHTML
      .replace(/oklch\([^)]+\)/g, '#555')
      .replace(/oklab\([^)]+\)/g, '#555');

    const opt = {
      margin: 10,
      filename: `Carte_ID_${activeItem.lastName}_${activeItem.firstName}.pdf`,
      image: { type: 'jpeg' as const, quality: 0.98 },
      html2canvas: { 
        scale: 3, 
        useCORS: true,
        logging: false
      },
      jsPDF: { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const }
    };

    html2pdf().set(opt).from(sanitizedHtml).save();
  };

  const handleDownloadJPEG = async () => {
    if (!activeItem) return;
    const element = document.getElementById('id-card-render');
    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        scale: 4, // Higher scale for better quality
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false
      });

      const image = canvas.toDataURL('image/jpeg', 0.95);
      const link = document.createElement('a');
      link.href = image;
      link.download = `Carte_ID_${activeItem.lastName}_${activeItem.firstName}.jpg`;
      link.click();
    } catch (error) {
      console.error('Error generating JPEG:', error);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
      <div className="space-y-8">
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
          <h3 className="font-bold text-xl">Générateur de Cartes ID</h3>
          
          <div className="flex p-1 bg-gray-100 rounded-2xl w-fit">
            <button 
              onClick={() => { setType('student'); setSelectedId(data.students[0]?.id || ''); }}
              className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${type === 'student' ? 'bg-white shadow-sm' : 'text-gray-400'}`}
            >
              Élèves
            </button>
            <button 
              onClick={() => { setType('teacher'); setSelectedId(data.teachers[0]?.id || ''); }}
              className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${type === 'teacher' ? 'bg-white shadow-sm' : 'text-gray-400'}`}
            >
              Professeurs
            </button>
          </div>

          <div className="space-y-4">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block">Sélectionner une personne</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {items.map((item: any) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  className={`p-3 rounded-2xl text-left border transition-all ${
                    selectedId === item.id 
                    ? 'border-[#2D5BFF] bg-blue-50/50 ring-1 ring-[#2D5BFF]' 
                    : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <p className="text-xs font-bold truncate leading-tight text-black">{item.firstName} {item.lastName}</p>
                  <p className="text-[9px] text-gray-400 mt-1 uppercase font-mono">{item.id.slice(0, 8)}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100 space-y-4">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block">Modifier l'entête & Footer</label>
            <div className="grid grid-cols-1 gap-4 bg-gray-50 p-4 rounded-2xl">
              <div className="space-y-1">
                <span className="text-[10px] text-gray-400 font-bold uppercase">Représentation (Entête ligne 1)</span>
                <input 
                  type="text" 
                  value={headerRep} 
                  onChange={(e) => setHeaderRep(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-gray-400 font-bold uppercase">Nom de l'école (Entête ligne 2)</span>
                <input 
                  type="text" 
                  value={headerName} 
                  onChange={(e) => setHeaderName(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs font-bold"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-gray-400 font-bold uppercase">Téléphone (Entête ligne 3)</span>
                <input 
                  type="text" 
                  value={headerPhone} 
                  onChange={(e) => setHeaderPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-gray-400 font-bold uppercase">Texte du footer (Bas de carte)</span>
                <input 
                  type="text" 
                  value={footerText} 
                  onChange={(e) => setFooterText(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs"
                />
              </div>
              <div className="space-y-1 pt-2">
                <span className="text-[10px] text-gray-400 font-bold uppercase block mb-1">Logo de l'école</span>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 border border-gray-200 rounded-lg flex items-center justify-center overflow-hidden bg-white shrink-0">
                    <img src={logoUrl} alt="Logo preview" className="w-full h-full object-contain" />
                  </div>
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleLogoUpload}
                    className="hidden" 
                    id="logo-upload"
                  />
                  <label 
                    htmlFor="logo-upload"
                    className="cursor-pointer px-4 py-2 bg-white border border-gray-200 rounded-xl text-[10px] font-bold hover:bg-gray-50 transition-all uppercase shadow-sm flex-1 text-center"
                  >
                    Changer le logo
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button 
              onClick={handlePrint}
              className="py-3 bg-gray-100 text-black rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
            >
              <Printer size={16} /> Imprimer
            </button>
            <button 
              onClick={handleDownloadPDF}
              className="py-3 bg-blue-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors shadow-sm"
            >
              <Download size={16} /> PDF
            </button>
            <button 
              onClick={handleDownloadJPEG}
              className="py-3 bg-black text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-sm"
            >
              <Download size={16} /> JPEG
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center py-12">
        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-4">Aperçu de la carte</label>
        
        {activeItem ? (
          <div className="relative group">
            <motion.div 
              id="id-card-render"
              key={selectedId}
              initial={{ rotateY: 90, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              transition={{ type: 'spring', damping: 15 }}
              className="w-[85mm] h-[55mm] bg-white relative overflow-hidden border-[3px] print-card"
              style={{ 
                backgroundColor: '#ffffff',
                borderColor: '#006633',
                color: '#000000'
              }}
            >
              {/* Background Watermark */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ opacity: 0.06 }}>
                <img 
                  src={logoUrl} 
                  alt="Watermark" 
                  className="w-32 h-32 grayscale"
                  referrerPolicy="no-referrer"
                  style={{ filter: 'grayscale(100%)' }}
                />
              </div>

              {/* Header */}
              <div className="px-2 pt-1 pb-1 bg-white flex items-center gap-2 relative z-10 border-b" style={{ backgroundColor: '#ffffff', borderBottomColor: '#f3f4f6' }}>
                <img 
                  src={logoUrl} 
                  alt="Logo" 
                  className="w-7 h-7 object-contain"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 text-center py-0.5">
                  <h4 className="text-[5.5px] font-bold text-black uppercase leading-tight mb-0.5" style={{ color: '#000000' }}>{headerRep}</h4>
                  <h3 className="text-[7.5px] font-black text-blue-800 uppercase leading-tight tracking-tight mb-0.5" style={{ color: '#1e40af' }}>{headerName}</h3>
                  <p className="text-[5px] font-bold text-black leading-tight" style={{ color: '#000000' }}>Tél : {headerPhone}</p>
                </div>
              </div>

              {/* Title Banner */}
              <div className="relative z-10 py-0.5 border-y" style={{ backgroundColor: '#008822', borderTopColor: 'rgba(0,0,0,0.1)', borderBottomColor: 'rgba(0,0,0,0.1)' }}>
                <h2 className="text-center text-white font-black text-[9px] tracking-widest italic" style={{ color: '#ffffff' }}>
                  {type === 'student' ? 'CARTE SCOLAIRE' : 'CARTE PROFESSIONNELLE'}
                </h2>
              </div>

              {/* Body */}
              <div className="px-3 py-2 flex gap-3 relative z-10">
                <div className="flex-1 space-y-0.5 list-none">
                  <div className="flex items-baseline gap-1">
                    <span className="w-12 text-[8px] font-black text-black" style={{ color: '#000000' }}>Nom:</span>
                    <span className="text-[8px] font-black text-black uppercase tracking-wider" style={{ color: '#000000' }}>{activeItem.lastName}</span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="w-12 text-[8px] font-black text-black" style={{ color: '#000000' }}>Prénom:</span>
                    <span className="text-[8px] font-black text-black uppercase tracking-wider" style={{ color: '#000000' }}>{activeItem.firstName}</span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="w-12 text-[8px] font-black text-black" style={{ color: '#000000' }}>Né (e):</span>
                    <span className="text-[8px] font-black text-black uppercase tracking-wider" style={{ color: '#000000' }}>
                      {activeItem.birthDate ? activeItem.birthDate.split('-').reverse().join('/') : '-'}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="w-12 text-[8px] font-black text-black" style={{ color: '#000000' }}>À:</span>
                    <span className="text-[8px] font-black text-black uppercase tracking-wider" style={{ color: '#000000' }}>{activeItem.birthPlace}</span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="w-12 text-[8px] font-black text-black" style={{ color: '#000000' }}>
                      {type === 'student' ? 'Classe:' : 'Poste:'}
                    </span>
                    <span className="text-[8px] font-black text-black uppercase tracking-wider" style={{ color: '#000000' }}>
                      {type === 'student' ? activeItem.grade : activeItem.specialty}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1 pt-0.5">
                    <span className="w-12 text-[8px] font-black text-black" style={{ color: '#000000' }}>Matricule:</span>
                    <span className="text-[8px] font-black text-blue-700 uppercase font-mono" style={{ color: '#1d4ed8' }}>
                      {activeItem.matricule || activeItem.id.slice(0, 6).toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Photo */}
                <div className="w-20 h-24 bg-gray-50 border-2 border-black flex items-center justify-center overflow-hidden shrink-0" style={{ backgroundColor: '#f9fafb', borderColor: '#000000' }}>
                  {activeItem.photoUrl ? (
                    <img src={activeItem.photoUrl} alt="Photo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <User size={32} className="text-gray-200" style={{ color: '#e5e7eb' }} />
                  )}
                </div>
              </div>

              {/* Footer Banner */}
              <div className="absolute bottom-0 inset-x-0 py-0.5 border-t" style={{ backgroundColor: '#008822', borderTopColor: 'rgba(0,0,0,0.1)' }}>
                <p className="text-center text-white font-black text-[7px] tracking-wide" style={{ color: '#ffffff' }}>
                  {footerText}
                </p>
              </div>
            </motion.div>
          </div>
        ) : (
          <div className="w-[380px] h-[240px] border-2 border-dashed border-gray-200 rounded-[24px] flex items-center justify-center text-gray-300">
            Selectionnez pour l'aperçu
          </div>
        )}
      </div>
    </div>
  );
}
