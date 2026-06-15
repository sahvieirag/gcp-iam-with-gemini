import { useState, useEffect, useRef } from 'react';
import { 
  Key, 
  Globe, 
  ShieldCheck, 
  Search, 
  Copy, 
  Download, 
  AlertTriangle, 
  Check, 
  BookOpen, 
  Cpu, 
  ArrowRight, 
  Lock, 
  X, 
  Shield, 
  FileCode, 
  Activity,
  AlertCircle
} from 'lucide-react';
import { translations } from './locales/translation';
import type { TranslationType } from './locales/translation';
import { analyzeGcpRequirements } from './services/geminiService';
import type { GeminiResponse } from './services/geminiService';
import gcpSeedData from './data/gcp_roles_seed.json';

function App() {
  // Lang and API Key states
  const [lang, setLang] = useState<'pt' | 'en'>('pt');
  const [apiKey, setApiKey] = useState<string>('');
  const [showKeyModal, setShowKeyModal] = useState<boolean>(false);
  const [tempApiKey, setTempApiKey] = useState<string>('');
  const [apiKeySavedStatus, setApiKeySuccess] = useState<boolean>(false);

  // Dynamic Catalog State
  const [gcpData, setGcpData] = useState<any[]>(gcpSeedData);
  const [dbLoadedStatus, setDbLoadedStatus] = useState<'seed' | 'loaded'>('seed');

  // Prompt and Loader states
  const [prompt, setPrompt] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  
  // Analysis results
  const [result, setResult] = useState<GeminiResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'predefined' | 'custom'>('predefined');

  // Copy/Download UI feedback states
  const [copiedYaml, setCopiedYaml] = useState<boolean>(false);
  const [copiedCommand, setCopiedGcloud] = useState<boolean>(false);

  // IAM Explorer states
  const [explorerSearch, setExplorerSearch] = useState<string>('');
  const [selectedService, setSelectedService] = useState<string>('all');
  const [selectedExplorerRole, setSelectedExplorerRole] = useState<any>(null);

  // Refs for auto-scroll
  const resultsRef = useRef<HTMLDivElement>(null);

  const t: TranslationType = translations[lang];

  // Load API Key on mount
  useEffect(() => {
    const savedKey = localStorage.getItem('advisor_iam_api_key');
    if (savedKey) {
      setApiKey(savedKey);
      setTempApiKey(savedKey);
    } else {
      // Show modal on first load if no key is found to guide the user
      setShowKeyModal(true);
    }
  }, []);

  // Fetch full dynamic GCP database on mount if available
  useEffect(() => {
    fetch('/gcp_iam_db.json')
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Not found');
      })
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setGcpData(data);
          setDbLoadedStatus('loaded');
          console.log('AdvisorIAM: Loaded full dynamic GCP database successfully!');
        }
      })
      .catch(() => {
        // Fallback to static seed data (already set as default state)
        console.log('AdvisorIAM: Using built-in local seed database.');
      });
  }, []);

  // Save API Key
  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('advisor_iam_api_key', tempApiKey);
    setApiKey(tempApiKey);
    setApiKeySuccess(true);
    setTimeout(() => {
      setApiKeySuccess(false);
      setShowKeyModal(false);
    }, 1500);
  };

  // Toggle Language
  const toggleLanguage = () => {
    setLang(prev => (prev === 'pt' ? 'en' : 'pt'));
  };

  // Run Gemini Analysis
  const handleAnalyze = async () => {
    setError('');
    if (!apiKey) {
      setError(t.errorNoApiKey);
      setShowKeyModal(true);
      return;
    }
    if (!prompt.trim()) {
      setError(t.errorMissingPrompt);
      return;
    }

    setLoading(true);
    try {
      const response = await analyzeGcpRequirements(apiKey, prompt, lang, gcpData);
      setResult(response);
      setActiveTab('predefined');
      
      // Smooth scroll to results
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 300);
    } catch (err: any) {
      console.error(err);
      setError(t.errorGeneric);
    } finally {
      setLoading(false);
    }
  };

  // Pre-populate suggestion
  const handleSuggestionClick = (suggestionPrompt: string) => {
    setPrompt(suggestionPrompt);
  };

  // Copy text helper
  const copyToClipboard = (text: string, stateSetter: (val: boolean) => void) => {
    navigator.clipboard.writeText(text);
    stateSetter(true);
    setTimeout(() => stateSetter(false), 2000);
  };

  // Download YAML helper
  const downloadYamlFile = (content: string, filename: string) => {
    const element = document.createElement("a");
    const file = new Blob([content], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Filter data for explorer
  const filteredExplorerData = gcpData.filter(serviceData => {
    if (selectedService !== 'all' && serviceData.prefix !== selectedService) {
      return false;
    }
    return true;
  });

  // Flat roles/permissions for search autocompletion
  const searchedRoles: any[] = [];
  const searchedPermissions: any[] = [];

  gcpData.forEach((service: any) => {
    service.roles.forEach((role: any) => {
      if (
        explorerSearch === '' || 
        role.role.toLowerCase().includes(explorerSearch.toLowerCase()) ||
        role.title.toLowerCase().includes(explorerSearch.toLowerCase()) ||
        role.description.toLowerCase().includes(explorerSearch.toLowerCase())
      ) {
        searchedRoles.push({ ...role, serviceName: service.service });
      }
    });

    service.commonPermissions.forEach((perm: any) => {
      if (
        explorerSearch === '' ||
        perm.name.toLowerCase().includes(explorerSearch.toLowerCase()) ||
        perm.description.toLowerCase().includes(explorerSearch.toLowerCase())
      ) {
        searchedPermissions.push({ ...perm, serviceName: service.service });
      }
    });
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      
      {/* HEADER / NAVBAR */}
      <header style={{
        backgroundColor: 'var(--bg-card)',
        borderBottom: '1px solid var(--border-color)',
        padding: '0.8rem 2rem',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 1px 2px 0 rgba(60,64,67,0.05)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            backgroundColor: 'var(--google-blue-light)',
            color: 'var(--google-blue)',
            width: '40px',
            height: '40px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: '1.2rem'
          }}>
            <Shield size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.3rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.5px' }}>
              {t.navTitle}
            </h1>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
              {t.navSubtitle}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* Language Toggle */}
          <button className="btn btn-secondary" onClick={toggleLanguage} style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}>
            <Globe size={16} />
            {t.langBtn}
          </button>

          {/* API Key Configure Button */}
          <button 
            className={`btn ${apiKey ? 'btn-secondary' : 'btn-primary pulse-primary'}`} 
            onClick={() => {
              setTempApiKey(apiKey);
              setShowKeyModal(true);
            }}
            style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}
          >
            <Key size={16} />
            {t.apiKeyBtn}
            {apiKey && <Check size={14} style={{ color: 'var(--google-green)' }} />}
          </button>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="container" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* LANDING SECTION AND INPUT */}
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', border: '1px solid var(--border-color)', borderRadius: '12px' }}>
          <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Cpu style={{ color: 'var(--google-blue)' }} size={24} />
            <div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 500, margin: 0 }}>{t.promptHeader}</h2>
              <p style={{ fontSize: '0.9rem', margin: 0, marginTop: '2px' }}>{t.promptSub}</p>
            </div>
          </div>

          {error && (
            <div className="alert alert-error" style={{ display: 'flex', alignItems: 'center' }}>
              <AlertCircle size={20} />
              <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{error}</span>
            </div>
          )}

          <div className="form-group" style={{ marginBottom: 0 }}>
            <textarea
              className="input textarea"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={t.promptPlaceholder}
              disabled={loading}
              style={{
                fontSize: '1rem',
                lineHeight: '1.5',
                padding: '1rem',
                minHeight: '140px',
                fontFamily: 'inherit',
                borderColor: error && !prompt.trim() ? 'var(--google-red)' : 'var(--border-color)'
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                {t.promptSuggestionsTitle}
              </span>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button 
                  className="btn btn-secondary" 
                  onClick={() => handleSuggestionClick(lang === 'pt' ? t.suggestion1Prompt : t.suggestion1Prompt)}
                  style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
                  disabled={loading}
                >
                  {t.suggestion1Text}
                </button>
                <button 
                  className="btn btn-secondary" 
                  onClick={() => handleSuggestionClick(lang === 'pt' ? t.suggestion2Prompt : t.suggestion2Prompt)}
                  style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
                  disabled={loading}
                >
                  {t.suggestion2Text}
                </button>
                <button 
                  className="btn btn-secondary" 
                  onClick={() => handleSuggestionClick(lang === 'pt' ? t.suggestion3Prompt : t.suggestion3Prompt)}
                  style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
                  disabled={loading}
                >
                  {t.suggestion3Text}
                </button>
              </div>
            </div>

            <button 
              className="btn btn-primary" 
              onClick={handleAnalyze} 
              disabled={loading} 
              style={{ padding: '0.8rem 2rem', fontSize: '1rem', alignSelf: 'flex-end' }}
            >
              {loading ? (
                <>
                  <div className="spinner" style={{ width: '18px', height: '18px', borderWidth: '2px' }} />
                  {t.promptLoading}
                </>
              ) : (
                <>
                  {t.promptBtn}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>
        </section>

        {/* RESULTS PANEL */}
        {result && (
          <section ref={resultsRef} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', scrollMarginTop: '100px' }}>
            
            {/* Header of results */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2px solid var(--border-color)', paddingBottom: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldCheck size={26} style={{ color: 'var(--google-green)' }} />
                <h2 style={{ fontSize: '1.5rem', fontWeight: 500 }}>{t.resultsHeader}</h2>
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                <strong>{t.explorerServiceLabel}</strong> {result.identifiedServices.map(s => s.toUpperCase()).join(', ')}
              </div>
            </div>

            {/* Structured requirements summary block */}
            <div className="alert alert-info" style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <strong style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {lang === 'pt' ? 'Requisitos Analisados' : 'Analyzed Requirements'}:
              </strong>
              <p style={{ color: 'inherit', margin: 0, fontSize: '0.95rem' }}>
                {result.userRequirementsSummary}
              </p>
            </div>

            {/* Split Screen Panel */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
              gap: '1.5rem',
              alignItems: 'stretch'
            }}>
              
              {/* LEFT COLUMN: ROLES COMPARISON (TAB LAYOUT) */}
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', height: '100%' }}>
                
                {/* Tabs */}
                <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', gap: '1rem' }}>
                  <button 
                    onClick={() => setActiveTab('predefined')}
                    style={{
                      padding: '0.75rem 0.5rem',
                      fontWeight: 500,
                      fontSize: '0.95rem',
                      background: 'none',
                      border: 'none',
                      borderBottom: activeTab === 'predefined' ? '3px solid var(--google-blue)' : '3px solid transparent',
                      color: activeTab === 'predefined' ? 'var(--google-blue)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      transition: 'var(--transition-fast)'
                    }}
                  >
                    {t.predefinedTab}
                  </button>
                  <button 
                    onClick={() => setActiveTab('custom')}
                    style={{
                      padding: '0.75rem 0.5rem',
                      fontWeight: 500,
                      fontSize: '0.95rem',
                      background: 'none',
                      border: 'none',
                      borderBottom: activeTab === 'custom' ? '3px solid var(--google-blue)' : '3px solid transparent',
                      color: activeTab === 'custom' ? 'var(--google-blue)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      transition: 'var(--transition-fast)'
                    }}
                  >
                    {t.customTab}
                  </button>
                </div>

                {/* Tab Predefined Content */}
                {activeTab === 'predefined' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', flexGrow: 1 }}>
                    <p style={{ fontSize: '0.9rem' }}>{t.predefinedRolesDesc}</p>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto', maxHeight: '420px', paddingRight: '4px' }}>
                      {result.predefinedRoles.map((roleInfo, index) => {
                        // Score styling
                        const isHigh = roleInfo.suitabilityScore >= 80;
                        const isMid = roleInfo.suitabilityScore >= 50 && roleInfo.suitabilityScore < 80;
                        const scoreColor = isHigh ? 'var(--google-green)' : isMid ? 'var(--google-yellow)' : 'var(--google-red)';
                        const scoreBg = isHigh ? 'var(--google-green-light)' : isMid ? 'var(--google-yellow-light)' : 'var(--google-red-light)';

                        return (
                          <div key={index} style={{
                            border: '1px solid var(--border-color)',
                            borderRadius: '8px',
                            padding: '1rem',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.75rem',
                            backgroundColor: 'var(--bg-app)'
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                              <div>
                                <h4 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>{roleInfo.title}</h4>
                                <code style={{ fontSize: '0.75rem', marginTop: '2px', color: 'var(--google-blue)', backgroundColor: 'transparent', padding: 0 }}>
                                  {roleInfo.role}
                                </code>
                              </div>
                              <div style={{
                                backgroundColor: scoreBg,
                                color: scoreColor,
                                padding: '0.25rem 0.75rem',
                                borderRadius: '100px',
                                fontSize: '0.8rem',
                                fontWeight: 600,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                border: `1px solid ${scoreColor}40`
                              }}>
                                <span style={{ fontSize: '0.6rem', textTransform: 'uppercase', opacity: 0.8 }}>Score</span>
                                <span style={{ fontSize: '1.05rem', margin: 0 }}>{roleInfo.suitabilityScore}%</span>
                              </div>
                            </div>

                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
                              {roleInfo.reason}
                            </p>

                            {/* Score Bar */}
                            <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--border-color)', borderRadius: '100px', overflow: 'hidden' }}>
                              <div style={{ width: `${roleInfo.suitabilityScore}%`, height: '100%', backgroundColor: scoreColor }} />
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.25rem' }}>
                              {/* Useful permissions */}
                              {roleInfo.permissionsGranted.length > 0 && (
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', alignItems: 'center' }}>
                                  <span style={{ fontSize: '0.75rem', fontWeight: 600, marginRight: '4px', minWidth: '85px', color: 'var(--google-green)' }}>
                                    {t.predefinedGrantedBadge.toUpperCase()}:
                                  </span>
                                  {roleInfo.permissionsGranted.map((perm, idx) => (
                                    <span key={idx} className="badge badge-green" style={{ fontSize: '0.7rem', padding: '0.1rem 0.4rem' }}>
                                      {perm}
                                    </span>
                                  ))}
                                </div>
                              )}

                              {/* Excess permissions */}
                              {roleInfo.excessPermissions.length > 0 ? (
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', alignItems: 'center' }}>
                                  <span style={{ fontSize: '0.75rem', fontWeight: 600, marginRight: '4px', minWidth: '85px', color: 'var(--google-red)' }}>
                                    {t.predefinedExcessBadge.toUpperCase()}:
                                  </span>
                                  {roleInfo.excessPermissions.map((perm, idx) => (
                                    <span key={idx} className="badge badge-red" style={{ fontSize: '0.7rem', padding: '0.1rem 0.4rem' }}>
                                      {perm}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--google-green)', fontSize: '0.75rem', fontWeight: 500 }}>
                                  <ShieldCheck size={14} />
                                  <span>{lang === 'pt' ? 'Nenhuma permissão excessiva detectada.' : 'No excess permissions detected.'}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Tab Custom Role Content */}
                {activeTab === 'custom' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', flexGrow: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <h3 style={{ fontSize: '1.15rem', fontWeight: 500 }}>{t.customRoleTitle}</h3>
                      <span className="badge badge-green" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Shield size={12} />
                        100% {lang === 'pt' ? 'Mínimo Privilégio' : 'Least Privilege'}
                      </span>
                    </div>

                    <div style={{
                      backgroundColor: 'var(--bg-app)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '8px',
                      padding: '1rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem',
                      fontSize: '0.9rem'
                    }}>
                      <div>
                        <strong>{t.customRoleIdLabel}</strong> <code style={{ color: 'var(--google-blue)' }}>{result.customRoleProposed.roleId}</code>
                      </div>
                      <div>
                        <strong>{lang === 'pt' ? 'Título do Papel:' : 'Role Title:'}</strong> {result.customRoleProposed.title}
                      </div>
                      <div>
                        <strong>{t.customRoleDescLabel}</strong> {result.customRoleProposed.description}
                      </div>
                    </div>

                    {/* Permissions list chips */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <strong style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{t.customRolePermissionsLabel}</strong>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', overflowY: 'auto', maxHeight: '100px', paddingBottom: '4px' }}>
                        {result.customRoleProposed.permissions.map((perm, idx) => (
                          <span key={idx} className="badge badge-blue" style={{ fontSize: '0.75rem' }}>
                            {perm}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Code Editor view */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flexGrow: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <FileCode size={14} />
                          custom-role.yaml
                        </span>
                        <div style={{ display: 'flex', gap: '0.25rem' }}>
                          <button 
                            className="btn btn-secondary"
                            onClick={() => copyToClipboard(result.customRoleProposed.yamlContent, setCopiedYaml)}
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                          >
                            {copiedYaml ? t.customCopied : t.customCopyYaml}
                            {copiedYaml ? <Check size={12} /> : <Copy size={12} />}
                          </button>
                          <button 
                            className="btn btn-secondary"
                            onClick={() => downloadYamlFile(result.customRoleProposed.yamlContent, `${result.customRoleProposed.roleId}.yaml`)}
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                          >
                            {t.customDownloadYaml}
                            <Download size={12} />
                          </button>
                        </div>
                      </div>
                      <pre className="code-block" style={{ height: '140px', overflowY: 'auto', fontSize: '0.8rem', margin: 0 }}>
                        {result.customRoleProposed.yamlContent}
                      </pre>
                    </div>

                    {/* gcloud command to run */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                          {lang === 'pt' ? 'Criar via Terminal CLI:' : 'Create via CLI Terminal:'}
                        </span>
                        <button 
                          className="btn btn-secondary"
                          onClick={() => copyToClipboard(result.customRoleProposed.gcloudCommand, setCopiedGcloud)}
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                        >
                          {copiedCommand ? t.customCopied : t.customCopyGcloud}
                          {copiedCommand ? <Check size={12} /> : <Copy size={12} />}
                        </button>
                      </div>
                      <pre className="code-block" style={{ backgroundColor: '#202124', color: '#f1f3f4', padding: '0.75rem 1rem', fontSize: '0.8rem', border: 'none' }}>
                        {result.customRoleProposed.gcloudCommand}
                      </pre>
                    </div>

                  </div>
                )}

              </div>

              {/* RIGHT COLUMN: SECURITY AUDIT & RECOMMENDED POLICIES */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', height: '100%' }}>
                
                {/* AUDIT SUMMARY CARD */}
                <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', flexGrow: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                    <Activity size={22} style={{ color: 'var(--google-blue)' }} />
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 500, margin: 0 }}>{t.auditTitle}</h3>
                  </div>

                  {/* Risk Badge card */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1rem',
                    borderRadius: '8px',
                    border: '1px solid',
                    backgroundColor: 
                      result.securityAudit.riskLevel === 'HIGH' ? 'var(--google-red-light)' :
                      result.securityAudit.riskLevel === 'MEDIUM' ? 'var(--google-yellow-light)' :
                      'var(--google-green-light)',
                    borderColor:
                      result.securityAudit.riskLevel === 'HIGH' ? 'var(--google-red)' :
                      result.securityAudit.riskLevel === 'MEDIUM' ? 'var(--google-yellow)' :
                      'var(--google-green)',
                    color:
                      result.securityAudit.riskLevel === 'HIGH' ? 'var(--google-red-hover)' :
                      result.securityAudit.riskLevel === 'MEDIUM' ? 'var(--google-yellow-hover)' :
                      'var(--google-green-hover)'
                  }}>
                    <strong style={{ fontSize: '0.95rem' }}>{t.auditRiskLabel}</strong>
                    <span style={{ 
                      fontSize: '1.1rem', 
                      fontWeight: 700, 
                      letterSpacing: '1px',
                      textDecoration: 'underline',
                      textUnderlineOffset: '4px'
                    }}>
                      {result.securityAudit.riskLevel === 'HIGH' ? t.riskHigh :
                       result.securityAudit.riskLevel === 'MEDIUM' ? t.riskMedium :
                       t.riskLow}
                    </span>
                  </div>

                  {/* Warnings alert box */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <strong style={{ fontSize: '0.85rem', color: 'var(--google-red-hover)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <AlertTriangle size={14} />
                      {t.auditWarningsLabel}
                    </strong>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {result.securityAudit.warnings.map((warning, idx) => (
                        <div key={idx} className="alert alert-error" style={{ margin: 0, padding: '0.6rem 0.8rem', fontSize: '0.85rem', borderLeftWidth: '3px' }}>
                          {warning}
                        </div>
                      ))}
                      {result.securityAudit.warnings.length === 0 && (
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          {lang === 'pt' ? 'Nenhum alerta de risco detectado.' : 'No risk warnings detected.'}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Recommendations alert box */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: 'auto' }}>
                    <strong style={{ fontSize: '0.85rem', color: 'var(--google-green-hover)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <ShieldCheck size={14} />
                      {t.auditRecsLabel}
                    </strong>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {result.securityAudit.recommendations.map((rec, idx) => (
                        <div key={idx} className="alert alert-success" style={{ margin: 0, padding: '0.6rem 0.8rem', fontSize: '0.85rem', borderLeftWidth: '3px' }}>
                          {rec}
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>

            </div>

          </section>
        )}

        {/* INTERACTIVE IAM EXPLORER SECTION */}
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', border: '1px solid var(--border-color)', borderRadius: '12px' }}>
          <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BookOpen style={{ color: 'var(--google-blue)' }} size={24} />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 500, margin: 0 }}>{t.explorerHeader}</h3>
                  <span style={{
                    fontSize: '0.75rem',
                    fontWeight: 500,
                    padding: '0.2rem 0.6rem',
                    borderRadius: '50px',
                    backgroundColor: dbLoadedStatus === 'loaded' ? 'var(--google-green-light)' : 'var(--google-blue-light)',
                    color: dbLoadedStatus === 'loaded' ? 'var(--google-green)' : 'var(--google-blue)',
                    border: '1px solid ' + (dbLoadedStatus === 'loaded' ? 'rgba(30,142,62,0.2)' : 'rgba(26,115,232,0.2)'),
                    display: 'inline-flex',
                    alignItems: 'center'
                  }}>
                    {dbLoadedStatus === 'loaded' ? t.dbStatusFull : t.dbStatusBuiltIn}
                  </span>
                </div>
                <p style={{ fontSize: '0.85rem', margin: '0.1rem 0 0 0' }}>{t.explorerSub}</p>
              </div>
            </div>

            {/* Filter controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <select 
                className="input" 
                value={selectedService} 
                onChange={(e) => {
                  setSelectedService(e.target.value);
                  setSelectedExplorerRole(null);
                }}
                style={{ width: '180px', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
              >
                <option value="all">{t.explorerAllServices}</option>
                {gcpData.map((svc, i) => (
                  <option key={i} value={svc.prefix}>{svc.service}</option>
                ))}
              </select>

              <div style={{ position: 'relative', width: '220px' }}>
                <input
                  type="text"
                  className="input"
                  value={explorerSearch}
                  onChange={(e) => setExplorerSearch(e.target.value)}
                  placeholder={t.explorerSearchPlaceholder}
                  style={{ padding: '0.4rem 0.8rem 0.4rem 2rem', fontSize: '0.85rem' }}
                />
                <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '300px minmax(0, 1fr)',
            gap: '1.25rem',
            alignItems: 'start'
          }}>
            
            {/* Left Box: Roles catalog list */}
            <div style={{
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              backgroundColor: 'var(--bg-app)',
              maxHeight: '340px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column'
            }}>
              {filteredExplorerData.map((service: any, sIdx: number) => {
                const matchedRoles = service.roles.filter((role: any) => 
                  explorerSearch === '' ||
                  role.role.toLowerCase().includes(explorerSearch.toLowerCase()) ||
                  role.title.toLowerCase().includes(explorerSearch.toLowerCase())
                );

                if (matchedRoles.length === 0) return null;

                return (
                  <div key={sIdx} style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{
                      backgroundColor: 'var(--border-color)',
                      padding: '0.4rem 0.8rem',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      {service.service}
                    </div>
                    {matchedRoles.map((role: any, rIdx: number) => {
                      const isSelected = selectedExplorerRole?.role === role.role;
                      return (
                        <button
                          key={rIdx}
                          onClick={() => setSelectedExplorerRole(role)}
                          style={{
                            textAlign: 'left',
                            padding: '0.6rem 0.8rem',
                            border: 'none',
                            borderBottom: '1px solid var(--border-color)',
                            backgroundColor: isSelected ? 'var(--google-blue-light)' : 'transparent',
                            color: isSelected ? 'var(--google-blue)' : 'var(--text-primary)',
                            cursor: 'pointer',
                            fontSize: '0.85rem',
                            fontWeight: isSelected ? 500 : 400,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.1rem',
                            transition: 'var(--transition-fast)'
                          }}
                        >
                          <span style={{ fontWeight: 500 }}>{role.title}</span>
                          <code style={{ fontSize: '0.7rem', backgroundColor: 'transparent', padding: 0, color: isSelected ? 'var(--google-blue)' : 'var(--text-muted)' }}>
                            {role.role}
                          </code>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
              {searchedRoles.length === 0 && (
                <div style={{ padding: '1rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {lang === 'pt' ? 'Nenhum papel correspondente.' : 'No matching roles.'}
                </div>
              )}
            </div>

            {/* Right Box: Selected role details */}
            <div style={{
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '1.25rem',
              height: '340px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              backgroundColor: 'var(--bg-card)'
            }}>
              {selectedExplorerRole ? (
                <>
                  <div>
                    <h4 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {selectedExplorerRole.title}
                    </h4>
                    <code style={{ fontSize: '0.8rem', color: 'var(--google-blue)', marginTop: '4px' }}>
                      {selectedExplorerRole.role}
                    </code>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      {t.explorerDescription}
                    </span>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', margin: 0 }}>
                      {selectedExplorerRole.description}
                    </p>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flexGrow: 1 }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      {t.explorerRolePermissions}
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', contentVisibility: 'auto' }}>
                      {selectedExplorerRole.permissions.map((perm: string, idx: number) => {
                        // Find permission description from commonPermissions
                        const matchedPermDesc = gcpData
                          .flatMap(svc => svc.commonPermissions)
                          .find(p => p.name === perm)?.description;

                        return (
                          <div 
                            key={idx} 
                            className="badge badge-blue" 
                            title={matchedPermDesc || perm}
                            style={{ 
                              fontSize: '0.75rem', 
                              cursor: matchedPermDesc ? 'help' : 'default',
                              border: '1px solid var(--border-color)'
                            }}
                          >
                            {perm}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '0.75rem', color: 'var(--text-muted)' }}>
                  <Shield size={40} style={{ opacity: 0.5 }} />
                  <p style={{ fontSize: '0.9rem', margin: 0 }}>
                    {lang === 'pt' ? 'Selecione um papel na lista à esquerda para detalhar suas permissões IAM.' : 'Select a role from the left list to inspect its IAM permissions.'}
                  </p>
                </div>
              )}
            </div>

          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer style={{
        backgroundColor: 'var(--bg-card)',
        borderTop: '1px solid var(--border-color)',
        padding: '1.5rem 2rem',
        marginTop: 'auto',
        textAlign: 'center',
        fontSize: '0.85rem',
        color: 'var(--text-secondary)'
      }}>
        <div className="container" style={{ padding: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <strong>AdvisorIAM</strong> - Google Cloud IAM Security Optimization and Compliance Tool
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <a href="https://cloud.google.com/iam/docs/understanding-roles" target="_blank" rel="noopener noreferrer">GCP IAM Docs</a>
            <a href="https://cloud.google.com/iam/docs/understanding-custom-roles" target="_blank" rel="noopener noreferrer">Custom Roles</a>
          </div>
        </div>
      </footer>

      {/* API KEY CONFIGURATION MODAL */}
      {showKeyModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(32, 33, 36, 0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100
        }}>
          <div className="card" style={{
            width: '100%',
            maxWidth: '500px',
            boxShadow: 'var(--shadow-md)',
            animation: 'pulse-highlight 0.3s ease-out',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem'
          }}>
            <button 
              className="btn-icon" 
              onClick={() => setShowKeyModal(false)}
              style={{ position: 'absolute', right: '1rem', top: '1rem' }}
            >
              <X size={18} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Key size={22} style={{ color: 'var(--google-blue)' }} />
              <h3 style={{ fontSize: '1.25rem', fontWeight: 600, margin: 0 }}>
                {t.apiKeyModalTitle}
              </h3>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
              {t.apiKeyModalDesc}
            </p>

            <form onSubmit={handleSaveApiKey} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="label" style={{ fontWeight: 600 }}>{t.apiKeyLabel}</label>
                <input
                  type="password"
                  className="input"
                  value={tempApiKey}
                  onChange={(e) => setTempApiKey(e.target.value)}
                  placeholder={t.apiKeyPlaceholder}
                  required
                  style={{ fontSize: '0.95rem' }}
                />
              </div>

              {apiKeySavedStatus && (
                <div className="alert alert-success" style={{ margin: 0, padding: '0.5rem 1rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center' }}>
                  <Check size={16} />
                  <span>{t.apiKeySuccess}</span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowKeyModal(false)}>
                  {t.apiKeyCancel}
                </button>
                <button type="submit" className="btn btn-primary">
                  {t.apiKeySave}
                </button>
              </div>
            </form>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Lock size={12} />
              <span>Sua chave é armazenada de forma segura na Sandbox local.</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
