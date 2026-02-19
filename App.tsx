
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
  Languages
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
    jobInfo: {
      title: '',
      company: '',
      description: ''
    },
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

  const addLinkField = () => {
    setInputData(prev => ({ ...prev, links: [...prev.links, ''] }));
  };

  const removeLinkField = (index: number) => {
    if (inputData.links.length <= 1) {
      handleLinkChange(0, '');
      return;
    }
    const newLinks = inputData.links.filter((_, i) => i !== index);
    setInputData(prev => ({ ...prev, links: newLinks }));
  };

  const handleAnalyze = async () => {
    if (!inputData.cvOriginal || !inputData.jobInfo.description) {
      setError("Per favore inserisci almeno il CV e la descrizione del lavoro.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      // Filter out empty links before sending
      const filteredInput = {
        ...inputData,
        links: inputData.links.filter(l => l.trim() !== '')
      };
      const data = await analyzeCareerData(filteredInput);
      setResult(data);
      setTimeout(() => {
        document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err: any) {
      console.error(err);
      setError("Si è verificato un errore durante l'analisi. Riprova.");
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
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <Briefcase size={20} />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-blue-600">
              CareerCoach Pro
            </h1>
          </div>
          {result && (
            <button 
              onClick={reset}
              className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors text-sm font-medium"
            >
              <RefreshCcw size={16} />
              Inizia Nuovo
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Input Panel */}
        <section className={`lg:col-span-5 transition-all duration-500 ${result ? 'opacity-50 hover:opacity-100' : ''}`}>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b bg-slate-50">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Target size={18} className="text-indigo-600" />
                Dati della Candidatura
              </h2>
            </div>

            <div className="p-6 space-y-6">
              {/* CV Input */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2 text-slate-700">
                  <User size={14} /> Il Tuo CV (Testo)
                </label>
                <textarea 
                  value={inputData.cvOriginal}
                  onChange={(e) => handleInputChange('cvOriginal', e.target.value)}
                  placeholder="Incolla qui il testo del tuo curriculum attuale..."
                  className="w-full h-48 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm resize-none"
                />
              </div>

              {/* Job Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2 text-slate-700">
                    <Briefcase size={14} /> Posizione
                  </label>
                  <input 
                    type="text"
                    value={inputData.jobInfo.title}
                    onChange={(e) => handleInputChange('job.title', e.target.value)}
                    placeholder="E es. Senior Frontend Dev"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2 text-slate-700">
                    <Building size={14} /> Azienda
                  </label>
                  <input 
                    type="text"
                    value={inputData.jobInfo.company}
                    onChange={(e) => handleInputChange('job.company', e.target.value)}
                    placeholder="Nome Azienda"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                </div>
              </div>

              {/* Job Description */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2 text-slate-700">
                  <FileText size={14} /> Descrizione del Lavoro
                </label>
                <textarea 
                  value={inputData.jobInfo.description}
                  onChange={(e) => handleInputChange('job.description', e.target.value)}
                  placeholder="Incolla la Job Description completa..."
                  className="w-full h-48 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm resize-none"
                />
              </div>

              {/* Links Section */}
              <div className="space-y-3">
                <label className="text-sm font-medium flex items-center gap-2 text-slate-700">
                  <Globe size={14} /> Fonti e Link Aziendali
                </label>
                <div className="space-y-2">
                  {inputData.links.map((link, index) => (
                    <div key={index} className="flex gap-2">
                      <div className="relative flex-1">
                        <LinkIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input 
                          type="url"
                          value={link}
                          onChange={(e) => handleLinkChange(index, e.target.value)}
                          placeholder="https://azienda.it/about"
                          className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                        />
                      </div>
                      <button 
                        onClick={() => removeLinkField(index)}
                        className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                        title="Rimuovi link"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
                <button 
                  onClick={addLinkField}
                  className="flex items-center gap-2 text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors py-1"
                >
                  <Plus size={14} />
                  AGGIUNGI ALTRO LINK
                </button>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 rounded-lg text-xs font-medium border border-red-100">
                  <AlertCircle size={14} />
                  {error}
                </div>
              )}

              <button 
                onClick={handleAnalyze}
                disabled={loading}
                className={`w-full py-4 rounded-xl flex items-center justify-center gap-2 font-bold text-white shadow-lg transition-all ${
                  loading 
                    ? 'bg-indigo-400 cursor-not-allowed' 
                    : 'bg-indigo-600 hover:bg-indigo-700 hover:-translate-y-0.5 active:translate-y-0 shadow-indigo-200'
                }`}
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Analisi in corso...
                  </>
                ) : (
                  <>
                    Ottimizza Candidatura
                    <ChevronRight size={18} />
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Right: Results Panel */}
        <section id="results-section" className="lg:col-span-7 space-y-8">
          {!result && !loading && (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-white rounded-2xl border border-dashed border-slate-300">
              <div className="p-4 bg-indigo-50 text-indigo-500 rounded-full mb-4">
                <Sparkles size={40} />
              </div>
              <h3 className="text-xl font-semibold text-slate-800">Pronto per il successo?</h3>
              <p className="text-slate-500 max-w-sm mt-2">
                Inserisci i tuoi dati a sinistra. Il nostro Coach analizzerà il match e genererà documenti pronti all'uso.
              </p>
            </div>
          )}

          {loading && (
            <div className="animate-pulse space-y-8">
              <div className="h-64 bg-white rounded-2xl border border-slate-200" />
              <div className="h-96 bg-white rounded-2xl border border-slate-200" />
            </div>
          )}

          {result && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
              
              {/* Phase 1 & 2: Strategy Report */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                <div className="flex items-center gap-2 mb-6">
                  <Target className="text-indigo-600" size={24} />
                  <h2 className="text-2xl font-bold text-slate-800">Strategia di Candidatura</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-600 flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500" /> PRO (Punti di Forza)
                    </h3>
                    <ul className="space-y-2">
                      {result.matching.pros.map((pro, i) => (
                        <li key={i} className="flex gap-2 text-sm text-slate-600 leading-relaxed">
                          <span className="text-emerald-500 mt-1">•</span>
                          {pro}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-rose-600 flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-rose-500" /> CONTRO (Lacune Critiche)
                    </h3>
                    <ul className="space-y-2">
                      {result.matching.cons.map((con, i) => (
                        <li key={i} className="flex gap-2 text-sm text-slate-600 leading-relaxed">
                          <span className="text-rose-500 mt-1">•</span>
                          {con}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-6 border border-slate-100">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-600 mb-4">5 Topic Focus per il Colloquio</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {result.matching.focusTopics.map((topic, i) => (
                      <div key={i} className="bg-white p-3 rounded-lg border border-indigo-100 shadow-sm text-xs font-semibold text-indigo-700 flex items-center gap-2">
                        <span className="bg-indigo-600 text-white w-5 h-5 flex items-center justify-center rounded-full text-[10px] shrink-0">{i+1}</span>
                        {topic}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Grounding Links Section */}
                {result.groundingLinks && result.groundingLinks.length > 0 && (
                  <div className="mt-8 pt-8 border-t border-slate-100">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                      <Globe size={14} /> Fonti della Ricerca Google
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {result.groundingLinks.map((link, i) => (
                        <a 
                          key={i} 
                          href={link.uri} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 rounded-lg border border-slate-200 hover:border-indigo-200 transition-all text-xs font-medium"
                        >
                          <Globe size={12} />
                          {link.title}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Phase 3: Optimized Documents */}
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                    <FileText className="text-indigo-600" /> Taylorizzazione Documenti
                  </h2>
                  <div className="flex bg-slate-200 p-1 rounded-lg">
                    <button 
                      onClick={() => setLangTab('it')}
                      className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${langTab === 'it' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-600 hover:text-indigo-600'}`}
                    >
                      ITALIANO
                    </button>
                    <button 
                      onClick={() => setLangTab('en')}
                      className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${langTab === 'en' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-600 hover:text-indigo-600'}`}
                    >
                      ENGLISH
                    </button>
                  </div>
                </div>

                {/* CV Block */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b flex justify-between items-center bg-slate-50">
                    <h3 className="font-bold text-slate-700 flex items-center gap-2">
                      <Target size={18} /> CV Ottimizzato (ATS-Ready)
                    </h3>
                    <button 
                      onClick={() => handleCopy(langTab === 'it' ? result.optimizedCV.it : result.optimizedCV.en, 'cv')}
                      className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium hover:bg-slate-50 transition-colors"
                    >
                      {copyStatus === 'cv' ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                      {copyStatus === 'cv' ? 'Copiato!' : 'Copia'}
                    </button>
                  </div>
                  <div className="p-8 prose prose-slate max-w-none text-sm whitespace-pre-wrap leading-relaxed max-h-[600px] overflow-y-auto">
                    {langTab === 'it' ? result.optimizedCV.it : result.optimizedCV.en}
                  </div>
                </div>

                {/* Cover Letter Block */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b flex justify-between items-center bg-slate-50">
                    <h3 className="font-bold text-slate-700 flex items-center gap-2">
                      <Languages size={18} /> Lettera di Presentazione Persuasiva
                    </h3>
                    <button 
                      onClick={() => handleCopy(langTab === 'it' ? result.coverLetter.it : result.coverLetter.en, 'cl')}
                      className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium hover:bg-slate-50 transition-colors"
                    >
                      {copyStatus === 'cl' ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                      {copyStatus === 'cl' ? 'Copiato!' : 'Copia'}
                    </button>
                  </div>
                  <div className="p-8 prose prose-slate max-w-none text-sm italic whitespace-pre-wrap leading-relaxed">
                    {langTab === 'it' ? result.coverLetter.it : result.coverLetter.en}
                  </div>
                </div>
              </div>

            </div>
          )}
        </section>
      </main>

      {/* Footer Info */}
      <footer className="mt-20 border-t bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 space-y-4">
          <p className="text-sm">Potenziato da AI Generativa Pro per massimizzare il tuo potenziale di carriera.</p>
          <div className="flex justify-center gap-8 text-xs font-medium uppercase tracking-widest">
            <span>ATS Optimized</span>
            <span>Keyword Targeting</span>
            <span>Semantic Matching</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
