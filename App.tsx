
import React, { useState } from 'react';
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

const App: React.FC = () => {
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
        jobInfo: { ...prev.jobInfo, [subField]: value }
      }));
    } else {
      setInputData(prev => ({ ...prev, [field as keyof CareerInput]: value }));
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
      setError("Per favore inserisci almeno il tuo CV e la Job Description.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const filteredInput = {
        ...inputData,
        links: inputData.links.filter(l => l.trim() !== '')
      };
      const data = await analyzeCareerData(filteredInput);
      setResult(data);
      setTimeout(() => document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes('503') || err.message?.includes('high demand')) {
        setError("Il server AI è sovraccarico. Abbiamo tentato il ripristino ma senza successo. Riprova tra 60 secondi.");
      } else {
        setError("Errore critico durante l'elaborazione. Verifica i dati inseriti.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopyStatus(id);
    setTimeout(() => setCopyStatus(null), 2000);
  };

  const reset = () => {
    setResult(null);
    setError(null);
    setInputData({
      cvOriginal: '',
      jobInfo: { title: '', company: '', description: '' },
      links: ['']
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 font-sans selection:bg-indigo-100">
      <header className="bg-white/80 backdrop-blur-md border-b sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-200">
              <Briefcase size={22} />
            </div>
            <h1 className="text-xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-blue-600">
              CareerCoach Pro
            </h1>
          </div>
          {result && (
            <button 
              onClick={reset}
              className="text-slate-500 hover:text-indigo-600 flex items-center gap-2 text-sm font-bold transition-all px-4 py-2 hover:bg-slate-50 rounded-lg"
            >
              <RefreshCcw size={16} /> Nuova Analisi
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* INPUT DASHBOARD */}
        <section className={`lg:col-span-5 h-fit space-y-6 ${result ? 'lg:sticky lg:top-24' : ''}`}>
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 p-7 space-y-6 overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-blue-500" />
            <h2 className="text-lg font-bold flex items-center gap-2 text-slate-800">
              <Target size={20} className="text-indigo-600" /> Parametri di Analisi
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                  <User size={12}/> Il Tuo Curriculum (Testo)
                </label>
                <textarea 
                  value={inputData.cvOriginal}
                  onChange={(e) => handleInputChange('cvOriginal', e.target.value)}
                  placeholder="Incolla qui il testo del tuo CV professionale..."
                  className="w-full h-44 p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                    <Building size={12}/> Azienda
                  </label>
                  <input 
                    type="text"
                    value={inputData.jobInfo.company}
                    onChange={(e) => handleInputChange('job.company', e.target.value)}
                    placeholder="Es: Google"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                    <Briefcase size={12}/> Posizione
                  </label>
                  <input 
                    type="text"
                    value={inputData.jobInfo.title}
                    onChange={(e) => handleInputChange('job.title', e.target.value)}
                    placeholder="Es: Senior React Dev"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                  <FileText size={12}/> Job Description
                </label>
                <textarea 
                  value={inputData.jobInfo.description}
                  onChange={(e) => handleInputChange('job.description', e.target.value)}
                  placeholder="Incolla qui la descrizione del lavoro..."
                  className="w-full h-44 p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm resize-none"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                    <LinkIcon size={12}/> Link Correlati (Opzionale)
                  </label>
                  <button onClick={addLinkField} className="text-indigo-600 hover:text-indigo-700 p-1 rounded-full hover:bg-indigo-50 transition-colors">
                    <Plus size={16} />
                  </button>
                </div>
                <div className="space-y-2">
                  {inputData.links.map((link, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input 
                        type="url"
                        value={link}
                        onChange={(e) => handleLinkChange(idx, e.target.value)}
                        placeholder="Es: Portfolio o post LinkedIn"
                        className="flex-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-xs"
                      />
                      <button 
                        onClick={() => removeLinkField(idx)}
                        className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex gap-3 text-red-600">
                <AlertCircle className="shrink-0" size={20} />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}

            <button 
              onClick={handleAnalyze}
              disabled={loading}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-indigo-200 transition-all hover:-translate-y-0.5"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Ottimizzazione in corso...
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  Analizza e Ottimizza Candidatura
                </>
              )}
            </button>
          </div>
        </section>

        {/* RESULTS SECTION */}
        <section id="results-section" className="lg:col-span-7 space-y-8 min-h-[500px]">
          {!result && !loading && (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4 border-2 border-dashed border-slate-200 rounded-3xl p-20">
              <div className="bg-slate-100 p-6 rounded-full">
                <Briefcase size={40} className="text-slate-300" />
              </div>
              <p className="text-center font-medium">I risultati dell'analisi appariranno qui.<br/>Compila i dati a sinistra per iniziare.</p>
            </div>
          )}

          {loading && !result && (
            <div className="space-y-6 animate-pulse">
              <div className="h-40 bg-white rounded-3xl border border-slate-200" />
              <div className="h-96 bg-white rounded-3xl border border-slate-200" />
            </div>
          )}

          {result && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Target className="text-indigo-600" /> Analisi Strategica
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <p className="text-xs font-black text-green-600 uppercase tracking-widest">Punti di Forza</p>
                    <ul className="space-y-2">
                      {result.matching.pros.map((pro, i) => (
                        <li key={i} className="flex gap-2 text-sm text-slate-600">
                          <Check size={16} className="text-green-500 shrink-0 mt-0.5" /> {pro}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-3">
                    <p className="text-xs font-black text-amber-600 uppercase tracking-widest">Aree di Miglioramento</p>
                    <ul className="space-y-2">
                      {result.matching.cons.map((con, i) => (
                        <li key={i} className="flex gap-2 text-sm text-slate-600">
                          <AlertCircle size={16} className="text-amber-500 shrink-0 mt-0.5" /> {con}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="mt-8 p-4 bg-indigo-50 rounded-2xl border border-indigo-100">
                  <p className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-3">Focus Keyword & Argomenti Chiave</p>
                  <div className="flex flex-wrap gap-2">
                    {result.matching.focusTopics.map((topic, i) => (
                      <span key={i} className="px-3 py-1 bg-white border border-indigo-100 rounded-full text-xs font-semibold text-indigo-700">
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="flex border-b">
                  <button 
                    onClick={() => setLangTab('it')}
                    className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${langTab === 'it' ? 'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`}
                  >
                    <Globe size={16} /> Italiano
                  </button>
                  <button 
                    onClick={() => setLangTab('en')}
                    className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${langTab === 'en' ? 'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`}
                  >
                    <Languages size={16} /> Inglese
                  </button>
                </div>

                <div className="p-8 space-y-10">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="text-lg font-bold flex items-center gap-2">
                        <User className="text-indigo-600" /> Curriculum Ottimizzato
                      </h4>
                      <button 
                        onClick={() => handleCopy(result.optimizedCV[langTab], 'cv')}
                        className="p-2 bg-slate-100 hover:bg-indigo-100 text-slate-600 hover:text-indigo-600 rounded-lg transition-all flex items-center gap-2 text-xs font-bold"
                      >
                        {copyStatus === 'cv' ? <Check size={14} /> : <Copy size={14} />}
                        {copyStatus === 'cv' ? 'Copiato' : 'Copia'}
                      </button>
                    </div>
                    <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-mono whitespace-pre-wrap text-slate-700 leading-relaxed max-h-[500px] overflow-y-auto">
                      {result.optimizedCV[langTab]}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="text-lg font-bold flex items-center gap-2">
                        <FileText className="text-indigo-600" /> Lettera di Presentazione
                      </h4>
                      <button 
                        onClick={() => handleCopy(result.coverLetter[langTab], 'cl')}
                        className="p-2 bg-slate-100 hover:bg-indigo-100 text-slate-600 hover:text-indigo-600 rounded-lg transition-all flex items-center gap-2 text-xs font-bold"
                      >
                        {copyStatus === 'cl' ? <Check size={14} /> : <Copy size={14} />}
                        {copyStatus === 'cl' ? 'Copiato' : 'Copia'}
                      </button>
                    </div>
                    <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {result.coverLetter[langTab]}
                    </div>
                  </div>
                </div>
              </div>

              {result.groundingLinks && result.groundingLinks.length > 0 && (
                <div className="bg-slate-900 text-white rounded-3xl p-8 shadow-xl">
                  <h4 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                    <Sparkles size={16} /> Fonti & Dettagli Aziendali
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {result.groundingLinks.map((link, i) => (
                      <a 
                        key={i} 
                        href={link.uri} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition-all group"
                      >
                        <span className="text-sm font-medium truncate pr-4">{link.title}</span>
                        <ExternalLink size={16} className="text-indigo-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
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
};

// Fix: added the default export
export default App;
