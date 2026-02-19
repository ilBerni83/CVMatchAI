
import React, { useState, useCallback } from 'react';
import { 
  Briefcase, 
  FileText, 
  Target, 
  ChevronRight, 
  Copy, 
  Check, 
  Loader2, 
  AlertCircle,
  Building,
  User,
  Sparkles,
  RefreshCcw,
  Link as LinkIcon,
  Plus,
  Trash2,
  Globe,
  Languages,
  ExternalLink
} from 'lucide-react';
import { analyzeCareerData } from './services/geminiService';
import { CareerInput, AnalysisResult } from './types';

export default function App() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const [langTab, setLangTab] = useState<'it' | 'en'>('it');

  const [inputData, setInputData] = useState<CareerInput>({
    cvOriginal: '',
    jobInfo: { title: '', company: '', description: '' },
    links: ['']
  });

  const handleInputChange = (field: string, value: string) => {
    if (field.startsWith('job.')) {
      const subField = field.split('.')[1];
      setInputData(prev => ({
        ...prev,
        jobInfo: { ...prev.jobInfo, [subField as "title" | "company" | "description"]: value }
      }));
    } else {
      setInputData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleLinkChange = (index: number, value: string) => {
    const newLinks = [...inputData.links];
    newLinks[index] = value;
    setInputData(prev => ({ ...prev, links: newLinks }));
  };

  const addLinkField = () => setInputData(prev => ({ ...prev, links: [...prev.links, ''] }));

  const removeLinkField = (index: number) => {
    if (inputData.links.length <= 1) {
      handleLinkChange(0, '');
      return;
    }
    setInputData(prev => ({ ...prev, links: prev.links.filter((_, i) => i !== index) }));
  };

  const handleAnalyze = async () => {
    if (!inputData.cvOriginal || !inputData.jobInfo.description) {
      setError("Inserisci il tuo CV e la Job Description per iniziare.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await analyzeCareerData(inputData);
      setResult(data);
      setTimeout(() => {
        document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err: any) {
      console.error(err);
      setError("L'AI è attualmente molto richiesta. Per favore riprova tra qualche istante.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopyStatus(id);
    setTimeout(() => setCopyStatus(null), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 font-sans">
      <header className="bg-white/80 backdrop-blur-md border-b sticky top-0 z-50 px-4 h-16 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-2 rounded-lg text-white">
            <Briefcase size={20} />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-blue-600">
            CareerCoach Pro
          </h1>
        </div>
        {result && (
          <button onClick={() => { setResult(null); setError(null); }} className="text-sm font-semibold text-slate-500 hover:text-indigo-600 flex items-center gap-1">
            <RefreshCcw size={14} /> Nuova Analisi
          </button>
        )}
      </header>

      <main className="max-w-7xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* INPUT */}
        <section className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
            <h2 className="text-lg font-bold flex items-center gap-2 text-slate-800">
              <Target size={20} className="text-indigo-600" /> Analisi Candidatura
            </h2>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <User size={12}/> CV Originale
                </label>
                <textarea 
                  value={inputData.cvOriginal}
                  onChange={(e) => handleInputChange('cvOriginal', e.target.value)}
                  placeholder="Incolla il testo del tuo CV..."
                  className="w-full h-40 p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 outline-none text-sm transition-all resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <Building size={12}/> Azienda
                  </label>
                  <input 
                    type="text"
                    value={inputData.jobInfo.company}
                    onChange={(e) => handleInputChange('job.company', e.target.value)}
                    placeholder="Nome Azienda"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <Briefcase size={12}/> Posizione
                  </label>
                  <input 
                    type="text"
                    value={inputData.jobInfo.title}
                    onChange={(e) => handleInputChange('job.title', e.target.value)}
                    placeholder="Ruolo"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <FileText size={12}/> Job Description
                </label>
                <textarea 
                  value={inputData.jobInfo.description}
                  onChange={(e) => handleInputChange('job.description', e.target.value)}
                  placeholder="Incolla la descrizione della posizione..."
                  className="w-full h-40 p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 outline-none text-sm transition-all resize-none"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Link e Fonti</label>
                  <button onClick={addLinkField} className="text-indigo-600 hover:bg-indigo-50 p-1 rounded-full"><Plus size={16}/></button>
                </div>
                {inputData.links.map((link, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input 
                      type="url"
                      value={link}
                      onChange={(e) => handleLinkChange(idx, e.target.value)}
                      placeholder="https://..."
                      className="flex-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    />
                    {inputData.links.length > 1 && (
                      <button onClick={() => removeLinkField(idx)} className="text-slate-400 hover:text-red-500"><Trash2 size={16}/></button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-xl flex gap-2 text-red-600 text-xs font-medium">
                <AlertCircle size={14} className="shrink-0" /> {error}
              </div>
            )}

            <button 
              onClick={handleAnalyze}
              disabled={loading}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 transition-all active:scale-[0.98]"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={18} />}
              {loading ? "Analisi in corso..." : "Ottimizza Candidatura"}
            </button>
          </div>
        </section>

        {/* OUTPUT */}
        <section id="results-section" className="lg:col-span-7 space-y-6">
          {!result && !loading && (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-3xl text-slate-400">
              <Sparkles size={48} className="mb-4 opacity-20" />
              <p className="font-medium">Inserisci i dati per vedere l'analisi</p>
            </div>
          )}

          {loading && (
            <div className="space-y-6 animate-pulse">
              <div className="h-40 bg-white border border-slate-200 rounded-3xl" />
              <div className="h-96 bg-white border border-slate-200 rounded-3xl" />
            </div>
          )}

          {result && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-indigo-600">
                  <Target size={20} /> Analisi Strategica
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Punti di Forza</p>
                    <ul className="space-y-2 text-sm text-slate-600">
                      {result.matching.pros.map((p, i) => <li key={i} className="flex gap-2"><Check size={14} className="text-emerald-500 mt-1 shrink-0"/> {p}</li>)}
                    </ul>
                  </div>
                  <div className="space-y-3">
                    <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Da Migliorare</p>
                    <ul className="space-y-2 text-sm text-slate-600">
                      {result.matching.cons.map((c, i) => <li key={i} className="flex gap-2"><AlertCircle size={14} className="text-amber-500 mt-1 shrink-0"/> {c}</li>)}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="flex border-b">
                  {(['it', 'en'] as const).map(l => (
                    <button key={l} onClick={() => setLangTab(l)} className={`flex-1 py-4 text-sm font-bold transition-all ${langTab === l ? 'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400 hover:bg-slate-50'}`}>
                      {l === 'it' ? 'ITALIANO' : 'ENGLISH'}
                    </button>
                  ))}
                </div>
                <div className="p-6 space-y-8">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h4 className="font-bold flex items-center gap-2"><User size={18} className="text-indigo-600"/> CV Ottimizzato</h4>
                      <button onClick={() => handleCopy(result.optimizedCV[langTab], 'cv')} className="p-2 bg-slate-100 hover:bg-indigo-100 rounded-lg">
                        {copyStatus === 'cv' ? <Check size={16} className="text-emerald-600"/> : <Copy size={16}/>}
                      </button>
                    </div>
                    <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-mono whitespace-pre-wrap max-h-96 overflow-y-auto leading-relaxed">
                      {result.optimizedCV[langTab]}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h4 className="font-bold flex items-center gap-2"><FileText size={18} className="text-indigo-600"/> Cover Letter</h4>
                      <button onClick={() => handleCopy(result.coverLetter[langTab], 'cl')} className="p-2 bg-slate-100 hover:bg-indigo-100 rounded-lg">
                        {copyStatus === 'cl' ? <Check size={16} className="text-emerald-600"/> : <Copy size={16}/>}
                      </button>
                    </div>
                    <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl text-sm italic leading-relaxed whitespace-pre-wrap">
                      {result.coverLetter[langTab]}
                    </div>
                  </div>
                </div>
              </div>

              {result.groundingLinks && result.groundingLinks.length > 0 && (
                <div className="bg-slate-900 text-white rounded-3xl p-6">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Fonti & Insight Aziendali</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {result.groundingLinks.map((link, i) => (
                      <a key={i} href={link.uri} target="_blank" rel="noopener" className="p-3 bg-white/5 border border-white/10 rounded-xl flex justify-between items-center hover:bg-white/10 transition-all">
                        <span className="text-xs truncate max-w-[80%]">{link.title}</span>
                        <ExternalLink size={12} className="text-indigo-400" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
