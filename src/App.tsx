import { useState, useEffect, useRef, useMemo } from 'react';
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
  AlertCircle,
  Brain
} from 'lucide-react';
import { translations } from './locales/translation';
import type { TranslationType } from './locales/translation';
import { analyzeGcpRequirements, auditRoleRiskWithAi } from './services/geminiService';
import type { GeminiResponse } from './services/geminiService';
import gcpSeedData from './data/gcp_roles_seed.json';

function App() {
  // Lang and API Key states
  const [lang, setLang] = useState<'pt' | 'en'>('pt');
  const [apiKey, setApiKey] = useState<string>('');
  const [showKeyModal, setShowKeyModal] = useState<boolean>(false);
  const [tempApiKey, setTempApiKey] = useState<string>('');
  const [apiKeySavedStatus, setApiKeySuccess] = useState<boolean>(false);

  // GCP Access Token & Sync states
  const [gcpToken, setGcpToken] = useState<string>('');
  const [tempGcpToken, setTempGcpToken] = useState<string>('');
  const [gcpProjectId, setGcpProjectId] = useState<string>('');
  const [tempGcpProjectId, setTempGcpProjectId] = useState<string>('');
  const [syncLoading, setSyncLoading] = useState<boolean>(false);
  const [syncSuccessMessage, setSyncSuccessMessage] = useState<string>('');
  const [syncErrorMessage, setSyncErrorMessage] = useState<string>('');

  // Dynamic Catalog State
  const [gcpData, setGcpData] = useState<any[]>(gcpSeedData);
  const [dbLoadedStatus, setDbLoadedStatus] = useState<'seed' | 'loaded' | 'live'>('seed');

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
  const [explorerTab, setExplorerTab] = useState<'catalog' | 'live-api'>('catalog');
  const [livePermissions, setLivePermissions] = useState<any[]>([]);
  const [liveSearchLoading, setLiveSearchLoading] = useState<boolean>(false);
  const [liveSearchError, setLiveSearchError] = useState<string>('');
  const [liveRoleFetching, setLiveRoleFetching] = useState<boolean>(false);

  // Role Evaluator states
  const [evaluatorRole, setEvaluatorRole] = useState<string>('');
  const [evaluatorResult, setEvaluatorResult] = useState<any>(null);
  const [evaluatorAiReport, setEvaluatorAiReport] = useState<string>('');
  const [evaluatorAiLoading, setEvaluatorAiLoading] = useState<boolean>(false);
  const [evaluatorAiError, setEvaluatorAiError] = useState<string>('');

  // Refs for auto-scroll
  const resultsRef = useRef<HTMLDivElement>(null);

  const t: TranslationType = translations[lang];

  // Mapping of service prefixes (identical to official scraper)
  const SERVICE_MAPPING: Record<string, { name_pt: string; name_en: string }> = {
    "storage": { name_pt: "Cloud Storage", name_en: "Cloud Storage" },
    "bigquery": { name_pt: "BigQuery", name_en: "BigQuery" },
    "compute": { name_pt: "Compute Engine", name_en: "Compute Engine" },
    "pubsub": { name_pt: "Pub/Sub", name_en: "Pub/Sub" },
    "secretmanager": { name_pt: "Secret Manager", name_en: "Secret Manager" },
    "run": { name_pt: "Cloud Run", name_en: "Cloud Run" },
    "datastore": { name_pt: "Cloud Firestore", name_en: "Cloud Firestore" },
    "iam": { name_pt: "Identity & Access Management (IAM)", name_en: "Identity & Access Management (IAM)" },
    "cloudsql": { name_pt: "Cloud SQL", name_en: "Cloud SQL" },
    "cloudkms": { name_pt: "Key Management Service (KMS)", name_en: "Key Management Service (KMS)" },
    "cloudfunctions": { name_pt: "Cloud Functions", name_en: "Cloud Functions" },
    "dns": { name_pt: "Cloud DNS", name_en: "Cloud DNS" },
    "container": { name_pt: "Google Kubernetes Engine (GKE)", name_en: "Google Kubernetes Engine (GKE)" },
    "logging": { name_pt: "Cloud Logging", name_en: "Cloud Logging" },
    "monitoring": { name_pt: "Cloud Monitoring", name_en: "Cloud Monitoring" },
    "artifactregistry": { name_pt: "Artifact Registry", name_en: "Artifact Registry" },
    "cloudbuild": { name_pt: "Cloud Build", name_en: "Cloud Build" },
    "spanner": { name_pt: "Cloud Spanner", name_en: "Cloud Spanner" },
    "apigateway": { name_pt: "API Gateway", name_en: "API Gateway" },
    "appengine": { name_pt: "App Engine", name_en: "App Engine" },
    "redis": { name_pt: "Memorystore for Redis", name_en: "Memorystore for Redis" },
    "vpcaccess": { name_pt: "VPC Access", name_en: "VPC Access" },
    "workflows": { name_pt: "Workflows", name_en: "Workflows" },
    "composer": { name_pt: "Cloud Composer", name_en: "Cloud Composer" },
    "dataflow": { name_pt: "Cloud Dataflow", name_en: "Cloud Dataflow" },
    "dataproc": { name_pt: "Cloud Dataproc", name_en: "Cloud Dataproc" },
    "firebase": { name_pt: "Firebase", name_en: "Firebase" },
    "resourcemanager": { name_pt: "Resource Manager", name_en: "Resource Manager" },
    "serviceusage": { name_pt: "Service Usage", name_en: "Service Usage" },
    "servicemanagement": { name_pt: "Service Management", name_en: "Service Management" },
    "aiplatform": { name_pt: "Vertex AI", name_en: "Vertex AI" },
    "gkehub": { name_pt: "GKE Hub", name_en: "GKE Hub" },
    "deploymentmanager": { name_pt: "Deployment Manager", name_en: "Deployment Manager" }
  };

  const getServicePrefix = (roleName: string): string => {
    if (roleName.includes('/')) {
      const parts = roleName.split('/').pop()?.split('.') || [];
      if (parts.length > 1) {
        return parts[0];
      }
    }
    return "other";
  };

  const generatePermissionDescription = (permName: string) => {
    const parts = permName.split('.');
    if (parts.length >= 3) {
      const service = parts[0];
      const resource = parts[1];
      const verb = parts[2];
      return {
        pt: `Permite realizar a ação '${verb}' no recurso '${resource}' do serviço '${service}'.`,
        en: `Allows performing '${verb}' action on '${resource}' resource of '${service}' service.`
      };
    }
    return {
      pt: `Permissão para realizar operações associadas a ${permName}.`,
      en: `Permission to perform operations associated with ${permName}.`
    };
  };

  // Load API Key and GCP Token on mount
  useEffect(() => {
    const savedKey = localStorage.getItem('advisor_iam_api_key');
    if (savedKey) {
      setApiKey(savedKey);
      setTempApiKey(savedKey);
    } else {
      // Show modal on first load if no key is found to guide the user
      setShowKeyModal(true);
    }

    const savedGcpToken = localStorage.getItem('advisor_iam_gcp_token');
    if (savedGcpToken) {
      setGcpToken(savedGcpToken);
      setTempGcpToken(savedGcpToken);
    }

    const savedProjectId = localStorage.getItem('advisor_iam_gcp_project_id');
    if (savedProjectId) {
      setGcpProjectId(savedProjectId);
      setTempGcpProjectId(savedProjectId);
    }
  }, []);

  // Fetch full dynamic GCP database on mount if available
  useEffect(() => {
    // Check if there is a live-synced DB in localStorage first
    const savedLiveDb = localStorage.getItem('advisor_iam_gcp_live_db');
    if (savedLiveDb) {
      try {
        const parsed = JSON.parse(savedLiveDb);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setGcpData(parsed);
          setDbLoadedStatus('live');
          console.log('AdvisorIAM: Loaded live synced GCP database from localStorage.');
          return;
        }
      } catch (e) {
        console.error('Failed to parse saved live database', e);
      }
    }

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

  // Save API Key, GCP Access Token, and GCP Project ID
  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('advisor_iam_api_key', tempApiKey);
    setApiKey(tempApiKey);

    localStorage.setItem('advisor_iam_gcp_token', tempGcpToken);
    setGcpToken(tempGcpToken);

    localStorage.setItem('advisor_iam_gcp_project_id', tempGcpProjectId);
    setGcpProjectId(tempGcpProjectId);

    setApiKeySuccess(true);
    setTimeout(() => {
      setApiKeySuccess(false);
      setShowKeyModal(false);
    }, 1500);
  };

  // Algoritmo robusto para calcular risco de um papel
  const calculateRoleRisk = (roleName: string, permissions: string[]) => {
    let score = 0;
    const warnings: { pt: string; en: string; type: string }[] = [];

    const lowerRole = roleName.toLowerCase();
    
    // 1. Verificação de superusuário / wildcard completo
    const hasFullWildcard = permissions.some(p => p === '*' || p === '*.*');
    const hasPartialWildcard = permissions.some(p => p.includes('*') && p !== '*' && p !== '*.*');

    if (hasFullWildcard) {
      score += 100;
      warnings.push({
        pt: "Acesso total de Administrador por caractere coringa (*). Este papel tem poder irrestrito sobre os recursos.",
        en: "Full Administrator access via wildcard (*). This role has unrestricted power over resources.",
        type: "wildcard"
      });
    } else if (hasPartialWildcard) {
      score += 45;
      warnings.push({
        pt: "O papel contém permissões parciais com caractere coringa (ex: storage.*). Isso pode conceder privilégios indesejados acidentalmente.",
        en: "The role contains partial wildcard permissions (e.g., storage.*). This may accidentally grant unwanted privileges.",
        type: "wildcard"
      });
    }

    // 2. Verificação de papéis primitivos/broad admin conhecidos
    if (lowerRole.includes('owner')) {
      score += 100;
      warnings.push({
        pt: "Papel de Proprietário (Owner) detectado. Oferece controle total sobre faturamento, IAM e todos os recursos do projeto.",
        en: "Owner role detected. Offers full control over billing, IAM, and all project resources.",
        type: "admin"
      });
    } else if (lowerRole.includes('editor')) {
      score += 90;
      warnings.push({
        pt: "Papel de Editor detectado. Permite criar, modificar e excluir a maioria dos recursos do projeto.",
        en: "Editor role detected. Allows creating, modifying, and deleting most project resources.",
        type: "admin"
      });
    } else if (lowerRole.endsWith('admin') || lowerRole.includes('.admin')) {
      score += 80;
      warnings.push({
        pt: "Papel de Administrador de Serviço detectado. Oferece privilégios totais sobre um serviço específico.",
        en: "Service Administrator role detected. Offers full privileges over a specific service.",
        type: "admin"
      });
    }

    // 3. Verificações de permissões críticas de IAM e privilégios especiais
    const hasSetIamPolicy = permissions.some(p => p.includes('setIamPolicy'));
    const hasGetIamPolicy = permissions.some(p => p.includes('getIamPolicy'));
    const hasActAs = permissions.some(p => p.includes('actAs') || p.includes('accounts.actAs'));
    const hasKeyCreate = permissions.some(p => p.includes('serviceAccountKeys.create'));
    const hasSignBlob = permissions.some(p => p.includes('signBlob') || p.includes('signJwt'));

    if (hasSetIamPolicy) {
      score += 90;
      warnings.push({
        pt: "Permissão de modificar políticas de IAM (setIamPolicy) detectada. Alto risco de escalada de privilégios ou persistência maliciosa.",
        en: "IAM policy modification privilege (setIamPolicy) detected. Extremely high risk of privilege escalation or malicious persistence.",
        type: "iam"
      });
    }
    if (hasGetIamPolicy && !hasSetIamPolicy) {
      score += 20;
      warnings.push({
        pt: "Permissão de leitura de políticas de IAM (getIamPolicy) detectada. Facilita o reconhecimento de segurança por agentes maliciosos.",
        en: "IAM policy read privilege (getIamPolicy) detected. Facilitates security reconnaissance by malicious actors.",
        type: "iam"
      });
    }
    if (hasActAs) {
      score += 95;
      warnings.push({
        pt: "Permissão de personificar Contas de Serviço (actAs) detectada. Permite atuar com as permissões da conta de serviço alvo.",
        en: "Service Account impersonation privilege (actAs) detected. Allows acting with the privileges of the target service account.",
        type: "iam"
      });
    }
    if (hasKeyCreate) {
      score += 90;
      warnings.push({
        pt: "Permissão para criar chaves de Conta de Serviço detectada. Permite gerar credenciais estáticas persistentes que escapam do controle de sessões normais.",
        en: "Service Account key creation privilege detected. Allows generating persistent static credentials that bypass normal session controls.",
        type: "iam"
      });
    }
    if (hasSignBlob) {
      score += 85;
      warnings.push({
        pt: "Permissões de assinatura de tokens/blobs detectadas (signBlob/signJwt). Permite assinar credenciais e forjar solicitações autenticadas.",
        en: "Token/blob signing privileges detected (signBlob/signJwt). Allows signing credentials and forging authenticated requests.",
        type: "iam"
      });
    }

    // 4. Verificações de verbos destrutivos (delete, remove, purge, drop)
    const deletePerms = permissions.filter(p => p.includes('.delete') || p.includes('.remove') || p.includes('.purge') || p.includes('.drop'));
    if (deletePerms.length > 0) {
      score += Math.min(deletePerms.length * 15, 60);
      warnings.push({
        pt: `Contém ${deletePerms.length} permissões de exclusão de dados/recursos (ex: .delete). Alto risco de destruição acidental ou intencional.`,
        en: `Contains ${deletePerms.length} data/resource deletion permissions (e.g., .delete). High risk of accidental or intentional destruction.`,
        type: "destructive"
      });
    }

    // 5. Verificações de criação e modificação (create, update, patch, insert, write)
    const writePerms = permissions.filter(p => p.includes('.create') || p.includes('.update') || p.includes('.patch') || p.includes('.insert') || p.includes('.write'));
    if (writePerms.length > 0 && !hasFullWildcard) {
      score += Math.min(writePerms.length * 8, 40);
      warnings.push({
        pt: `Contém ${writePerms.length} permissões de criação/modificação (ex: .create, .update). Permite alterar o estado de recursos em produção.`,
        en: `Contains ${writePerms.length} creation/modification permissions (e.g., .create, .update). Allows altering resource state in production.`,
        type: "write"
      });
    }

    // 6. Volume geral de permissões
    if (permissions.length > 150) {
      score += 30;
      warnings.push({
        pt: `O papel possui um número massivo de permissões (${permissions.length}). Viola diretamente o princípio do privilégio mínimo de grão fino.`,
        en: `The role holds a massive number of permissions (${permissions.length}). Directly violates the fine-grained least privilege principle.`,
        type: "bulk"
      });
    } else if (permissions.length > 50) {
      score += 15;
      warnings.push({
        pt: `O papel é relativamente amplo, contendo ${permissions.length} permissões. Avalie quebrar este papel em funções mais específicas.`,
        en: `The role is relatively broad, containing ${permissions.length} permissions. Consider splitting it into more specific duties.`,
        type: "bulk"
      });
    }

    // Normalizar score
    const finalScore = Math.max(0, Math.min(score, 100));
    let level: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
    if (finalScore >= 70) level = 'HIGH';
    else if (finalScore >= 40) level = 'MEDIUM';

    return {
      score: finalScore,
      level,
      warnings
    };
  };

  // Handler para avaliar o papel inserido ou clicado pelo usuário
  const handleEvaluateRole = (roleNameInput: string) => {
    if (!roleNameInput) return;
    const target = roleNameInput.trim();
    setEvaluatorRole(target);
    setEvaluatorAiReport('');
    setEvaluatorAiError('');

    let foundRole: any = null;
    for (const service of gcpData) {
      if (service.roles) {
        const matching = service.roles.find((r: any) => r.role === target || r.title === target || r.role.toLowerCase() === target.toLowerCase());
        if (matching) {
          foundRole = matching;
          break;
        }
      }
    }

    if (foundRole) {
      const analysis = calculateRoleRisk(foundRole.role, foundRole.permissions);
      setEvaluatorResult({
        role: foundRole.role,
        title: foundRole.title,
        description: foundRole.description,
        permissions: foundRole.permissions,
        score: analysis.score,
        level: analysis.level,
        warnings: analysis.warnings,
        found: true
      });
    } else {
      const analysis = calculateRoleRisk(target, []);
      setEvaluatorResult({
        role: target,
        title: target.split('/').pop() || target,
        description: lang === 'pt' ? 'Papel não cadastrado localmente.' : 'Role not registered locally.',
        permissions: [],
        score: analysis.score,
        level: analysis.level,
        warnings: [
          ...analysis.warnings,
          {
            pt: "Papel não encontrado no catálogo local. A análise detalhada das permissões não está disponível, mas você pode sincronizar o catálogo com a Google API ou rodar a Auditoria de IA para buscar em tempo real.",
            en: "Role not found in the local catalog. Detailed permissions analysis is not available, but you can sync your catalog with Google API or run the AI Audit to analyze in real-time.",
            type: "missing"
          }
        ],
        found: false
      });
    }
  };

  // Handler para rodar auditoria de IA para o papel atual
  const handleRunAiEvaluatorAudit = async () => {
    if (!evaluatorResult) return;
    setEvaluatorAiError('');
    setEvaluatorAiReport('');

    if (!apiKey) {
      setEvaluatorAiError(t.errorNoApiKey);
      setShowKeyModal(true);
      return;
    }

    setEvaluatorAiLoading(true);

    try {
      const report = await auditRoleRiskWithAi(
        apiKey,
        evaluatorResult.role,
        evaluatorResult.permissions,
        lang
      );
      setEvaluatorAiReport(report);
    } catch (err: any) {
      console.error('Error running AI role risk audit:', err);
      setEvaluatorAiError(err.message || t.errorGeneric);
    } finally {
      setEvaluatorAiLoading(false);
    }
  };

  // Google Cloud IAM Live Sync function
  const handleSyncGcpLive = async () => {
    setSyncErrorMessage('');
    setSyncSuccessMessage('');
    
    const tokenToUse = tempGcpToken.trim() || gcpToken.trim();
    if (!tokenToUse) {
      setSyncErrorMessage(lang === 'pt' ? 'Por favor, insira um GCP Access Token válido.' : 'Please enter a valid GCP Access Token.');
      return;
    }

    setSyncLoading(true);

    try {
      // 1. Fetch from official Google Cloud IAM REST API
      const response = await fetch('https://iam.googleapis.com/v1/roles?view=FULL', {
        headers: {
          'Authorization': `Bearer ${tokenToUse}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error('Google API Error Response:', errText);
        throw new Error(response.statusText || 'GCP Sync failed');
      }

      const resData = await response.json();
      const rawRoles = resData.roles || [];

      if (rawRoles.length === 0) {
        throw new Error('No roles returned from Google API');
      }

      // 2. Format and Group Roles into Services just like our Python Scraper
      const groupedData: Record<string, {
        service: string;
        service_pt: string;
        prefix: string;
        roles: any[];
        permissions_set: Set<string>;
      }> = {};

      let importedRolesCount = 0;

      for (const role of rawRoles) {
        const roleName = role.name || '';
        if (!roleName.startsWith('roles/')) continue;

        const prefix = getServicePrefix(roleName);
        const title = role.title || roleName;
        const description = role.description || (lang === 'pt' ? 'Sem descrição disponível.' : 'No description available.');
        const permissions = role.includedPermissions || [];

        if (permissions.length === 0) continue;

        if (!groupedData[prefix]) {
          const mapping = SERVICE_MAPPING[prefix] || {
            name_pt: prefix.charAt(0).toUpperCase() + prefix.slice(1).replace('_', ' '),
            name_en: prefix.charAt(0).toUpperCase() + prefix.slice(1).replace('_', ' ')
          };

          groupedData[prefix] = {
            service: mapping.name_en,
            service_pt: mapping.name_pt,
            prefix: prefix,
            roles: [],
            permissions_set: new Set<string>()
          };
        }

        groupedData[prefix].roles.push({
          role: roleName,
          title: title,
          description: description,
          permissions: permissions
        });

        permissions.forEach((perm: string) => groupedData[prefix].permissions_set.add(perm));
        importedRolesCount++;
      }

      // 3. Complete restructuring into final array structure
      const finalDb: any[] = [];
      
      for (const prefix of Object.keys(groupedData).sort()) {
        const svcData = groupedData[prefix];
        svcData.roles.sort((a: any, b: any) => a.role.localeCompare(b.role));

        const commonPermissions = Array.from(svcData.permissions_set).sort().map((perm) => {
          const descDict = generatePermissionDescription(perm);
          return {
            name: perm,
            description: descDict.pt,
            description_en: descDict.en
          };
        });

        finalDb.push({
          service: svcData.service,
          service_pt: svcData.service_pt,
          prefix: svcData.prefix,
          roles: svcData.roles,
          commonPermissions: commonPermissions
        });
      }

      // 4. Save to App state and localStorage
      setGcpData(finalDb);
      setDbLoadedStatus('live');
      localStorage.setItem('advisor_iam_gcp_live_db', JSON.stringify(finalDb));
      localStorage.setItem('advisor_iam_gcp_token', tokenToUse);
      setGcpToken(tokenToUse);

      const successMsg = lang === 'pt'
        ? `Sincronizado! ${importedRolesCount} papéis carregados com sucesso da API do Google Cloud!`
        : `Synced! ${importedRolesCount} roles loaded successfully from Google Cloud API!`;
      
      setSyncSuccessMessage(successMsg);
    } catch (err: any) {
      console.error('Error during Google IAM Live Sync:', err);
      setSyncErrorMessage(t.syncLiveError);
    } finally {
      setSyncLoading(false);
    }
  };

  // Google Cloud IAM Live Permission Search function
  const handleLivePermissionSearch = async () => {
    setLiveSearchError('');
    if (!gcpProjectId.trim()) {
      setLiveSearchError(t.explorerLiveProjectRequired);
      return;
    }
    if (!gcpToken.trim()) {
      setLiveSearchError(t.explorerLiveTokenRequired);
      return;
    }

    setLiveSearchLoading(true);

    try {
      const response = await fetch('https://iam.googleapis.com/v1/permissions:queryTestablePermissions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${gcpToken.trim()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          fullResourceName: `//cloudresourcemanager.googleapis.com/projects/${gcpProjectId.trim()}`,
          pageSize: 1000
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error('queryTestablePermissions error response:', errText);
        let errMsg = `Error ${response.status}: ${response.statusText}`;
        try {
          const errJson = JSON.parse(errText);
          if (errJson.error && errJson.error.message) {
            errMsg = errJson.error.message;
          }
        } catch (_) {}
        throw new Error(errMsg);
      }

      const data = await response.json();
      const perms = data.permissions || [];
      setLivePermissions(perms);
    } catch (err: any) {
      console.error('Error querying testable permissions:', err);
      setLiveSearchError(err.message || 'Failed to fetch testable permissions.');
    } finally {
      setLiveSearchLoading(false);
    }
  };

  // Google Cloud IAM Live Role Detail fetch helper
  const fetchLiveRoleDetails = async (roleName: string, localRoleData: any) => {
    if (!gcpToken.trim()) {
      setSelectedExplorerRole({ ...localRoleData, isLive: false });
      return;
    }

    setLiveRoleFetching(true);
    try {
      const response = await fetch(`https://iam.googleapis.com/v1/${roleName}`, {
        headers: {
          'Authorization': `Bearer ${gcpToken.trim()}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`API Error ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setSelectedExplorerRole({
        role: roleName,
        title: data.title || localRoleData.title,
        description: data.description || localRoleData.description,
        permissions: data.includedPermissions || localRoleData.permissions || [],
        isLive: true
      });
    } catch (err: any) {
      console.error(`Error fetching live role ${roleName}:`, err);
      setSelectedExplorerRole({
        ...localRoleData,
        isLive: false,
        error: lang === 'pt' 
          ? `Não foi possível consultar a API do Google (Usando dados locais). Erro: ${err.message}` 
          : `Failed to query Google Cloud API (Using local fallback). Error: ${err.message}`
      });
    } finally {
      setLiveRoleFetching(false);
    }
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

  // Preparar lista de papéis únicos para sugestões na calculadora de risco
  const allRolesFlat = useMemo(() => {
    const list: { role: string; title: string }[] = [];
    const seen = new Set<string>();
    gcpData.forEach(service => {
      if (service.roles) {
        service.roles.forEach((r: any) => {
          if (!seen.has(r.role)) {
            seen.add(r.role);
            list.push({ role: r.role, title: r.title });
          }
        });
      }
    });
    return list;
  }, [gcpData]);

  // Função auxiliar para renderizar bold text no markdown personalizado
  const parseBoldText = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} style={{ color: 'var(--text-primary)' }}>{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  // Função para formatar markdown simples em elementos React com estilos elegantes
  const renderMarkdown = (mdText: string) => {
    if (!mdText) return null;
    const lines = mdText.split('\n');
    return lines.map((line, idx) => {
      if (line.startsWith('### ')) {
        return <h5 key={idx} style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', margin: '1rem 0 0.5rem 0' }}>{line.slice(4)}</h5>;
      }
      if (line.startsWith('## ')) {
        return <h4 key={idx} style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--google-blue)', margin: '1.2rem 0 0.6rem 0', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.2rem' }}>{line.slice(3)}</h4>;
      }
      if (line.startsWith('# ')) {
        return <h3 key={idx} style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--google-blue)', margin: '1.5rem 0 0.8rem 0' }}>{line.slice(2)}</h3>;
      }
      if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
        const cleanLine = line.trim().substring(2);
        return (
          <li key={idx} style={{ fontSize: '0.85rem', margin: '0.3rem 0 0.3rem 1.2rem', listStyleType: 'disc', color: 'var(--text-secondary)' }}>
            {parseBoldText(cleanLine)}
          </li>
        );
      }
      const numMatch = line.trim().match(/^(\d+)\.\s(.*)$/);
      if (numMatch) {
        return (
          <div key={idx} style={{ fontSize: '0.85rem', margin: '0.3rem 0 0.3rem 1.2rem', color: 'var(--text-secondary)', display: 'flex', gap: '0.4rem' }}>
            <strong>{numMatch[1]}.</strong>
            <span>{parseBoldText(numMatch[2])}</span>
          </div>
        );
      }
      if (!line.trim()) {
        return <div key={idx} style={{ height: '0.4rem' }} />;
      }
      return <p key={idx} style={{ fontSize: '0.85rem', lineHeight: 1.5, margin: '0.4rem 0', color: 'var(--text-secondary)' }}>{parseBoldText(line)}</p>;
    });
  };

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

        {/* ROLE RISK EVALUATOR SECTION */}
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', border: '1px solid var(--border-color)', borderRadius: '12px' }}>
          <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.8rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Shield style={{ color: 'var(--google-red)' }} size={24} />
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 500, margin: 0 }}>{t.roleEvaluatorHeader}</h3>
                <p style={{ fontSize: '0.85rem', margin: '0.1rem 0 0 0', color: 'var(--text-muted)' }}>{t.roleEvaluatorSub}</p>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
            
            {/* LEFT COLUMN: INPUT & LOCAL ANALYSIS */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              
              {/* Form Input */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{t.roleEvaluatorLabel}</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <div style={{ position: 'relative', flex: 1 }}>
                    <input 
                      type="text" 
                      className="input"
                      style={{ width: '100%' }}
                      placeholder={t.roleEvaluatorPlaceholder}
                      value={evaluatorRole}
                      onChange={(e) => setEvaluatorRole(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') handleEvaluateRole(evaluatorRole); }}
                      list="predefined-roles-datalist"
                    />
                    <datalist id="predefined-roles-datalist">
                      {allRolesFlat.map((item: { role: string; title: string }, idx: number) => (
                        <option key={idx} value={item.role}>{item.title}</option>
                      ))}
                    </datalist>
                  </div>
                  <button 
                    className="btn btn-primary"
                    style={{ padding: '0 1.2rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                    onClick={() => handleEvaluateRole(evaluatorRole)}
                  >
                    <Search size={16} />
                    {lang === 'pt' ? 'Avaliar' : 'Evaluate'}
                  </button>
                </div>
              </div>

              {/* Evaluation Panel */}
              {!evaluatorResult ? (
                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  padding: '2.5rem 1rem', 
                  border: '1px dashed var(--border-color)', 
                  borderRadius: '8px',
                  backgroundColor: 'rgba(0,0,0,0.02)',
                  color: 'var(--text-muted)',
                  textAlign: 'center'
                }}>
                  <Shield size={36} style={{ color: 'var(--border-color)', marginBottom: '0.75rem' }} />
                  <p style={{ fontSize: '0.85rem', margin: 0 }}>{t.roleEvaluatorNoRole}</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  
                  {/* Role Metadata Header */}
                  <div style={{ 
                    padding: '1rem', 
                    borderRadius: '8px', 
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'rgba(0,0,0,0.01)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <h4 style={{ fontSize: '1rem', fontWeight: 600, margin: 0, color: 'var(--google-blue)' }}>{evaluatorResult.title}</h4>
                      <span style={{ 
                        fontSize: '0.75rem', 
                        fontWeight: 600, 
                        padding: '0.2rem 0.5rem', 
                        borderRadius: '50px',
                        backgroundColor: evaluatorResult.found ? 'var(--google-green-light)' : 'var(--google-yellow-light)',
                        color: evaluatorResult.found ? 'var(--google-green)' : 'var(--google-yellow-hover)',
                        border: '1px solid ' + (evaluatorResult.found ? 'rgba(30,142,62,0.2)' : 'rgba(249,171,0,0.2)')
                      }}>
                        {evaluatorResult.found 
                          ? (lang === 'pt' ? 'Mapeado' : 'Mapped') 
                          : (lang === 'pt' ? 'Dinâmico' : 'Dynamic')}
                      </span>
                    </div>
                    <code style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', margin: '0.25rem 0 0.5rem 0', wordBreak: 'break-all' }}>{evaluatorResult.role}</code>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>{evaluatorResult.description}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.6rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      <Activity size={12} />
                      <span>{t.roleEvaluatorPermissionsCount} <strong>{evaluatorResult.permissions.length}</strong></span>
                    </div>
                  </div>

                  {/* Split Layout: Risk Score & Level */}
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    gap: '1rem',
                    padding: '1rem',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    backgroundColor: evaluatorResult.level === 'HIGH' ? 'rgba(217,48,37,0.02)' : evaluatorResult.level === 'MEDIUM' ? 'rgba(249,171,0,0.02)' : 'rgba(30,142,62,0.02)'
                  }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>{t.roleEvaluatorScoreLabel}</span>
                      <span style={{ 
                        fontSize: '2rem', 
                        fontWeight: 700, 
                        lineHeight: 1,
                        color: evaluatorResult.level === 'HIGH' ? 'var(--google-red)' : evaluatorResult.level === 'MEDIUM' ? 'var(--google-yellow-hover)' : 'var(--google-green)'
                      }}>
                        {evaluatorResult.score}
                        <span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>/100</span>
                      </span>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.4rem' }}>
                        <span style={{ 
                          width: '8px', 
                          height: '8px', 
                          borderRadius: '50%', 
                          backgroundColor: evaluatorResult.level === 'HIGH' ? 'var(--google-red)' : evaluatorResult.level === 'MEDIUM' ? 'var(--google-yellow-hover)' : 'var(--google-green)'
                        }}></span>
                        <strong style={{ 
                          fontSize: '0.8rem', 
                          color: evaluatorResult.level === 'HIGH' ? 'var(--google-red)' : evaluatorResult.level === 'MEDIUM' ? 'var(--google-yellow-hover)' : 'var(--google-green)'
                        }}>
                          {t.roleEvaluatorLevelLabel}: {evaluatorResult.level === 'HIGH' ? t.riskHigh : evaluatorResult.level === 'MEDIUM' ? t.riskMedium : t.riskLow}
                        </strong>
                      </div>
                    </div>

                    {/* SVG Radial Gauge */}
                    <div style={{ position: 'relative', width: '70px', height: '70px' }}>
                      <svg width="70" height="70" viewBox="0 0 36 36" style={{ transform: 'rotate(-90deg)' }}>
                        <path
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke={evaluatorResult.level === 'HIGH' ? 'var(--google-red-light)' : evaluatorResult.level === 'MEDIUM' ? 'var(--google-yellow-light)' : 'var(--google-green-light)'}
                          strokeWidth="3.5"
                        />
                        <path
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke={evaluatorResult.level === 'HIGH' ? 'var(--google-red)' : evaluatorResult.level === 'MEDIUM' ? 'var(--google-yellow-hover)' : 'var(--google-green)'}
                          strokeWidth="3.5"
                          strokeDasharray={`${evaluatorResult.score}, 100`}
                          strokeLinecap="round"
                          style={{ transition: 'stroke-dasharray 0.5s ease-in-out' }}
                        />
                      </svg>
                      <div style={{ 
                        position: 'absolute', 
                        top: 0, 
                        left: 0, 
                        width: '100%', 
                        height: '100%', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        color: 'var(--text-primary)'
                      }}>
                        {evaluatorResult.score}
                      </div>
                    </div>
                  </div>

                  {/* List of Warnings */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{t.roleEvaluatorWarningsLabel}</span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {evaluatorResult.warnings.map((warning: { pt: string; en: string; type: string }, idx: number) => (
                        <div 
                          key={idx} 
                          className={warning.type === 'missing' ? 'alert alert-warning' : 'alert alert-error'} 
                          style={{ margin: 0, padding: '0.6rem 0.8rem', fontSize: '0.8rem', borderLeftWidth: '3px' }}
                        >
                          <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'flex-start' }}>
                            <AlertTriangle size={14} style={{ marginTop: '0.1rem', flexShrink: 0 }} />
                            <span>{lang === 'pt' ? warning.pt : warning.en}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}
            </div>

            {/* RIGHT COLUMN: ON-DEMAND AI SECURITY AUDIT */}
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '1rem'
            }}>
              
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 600, margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Brain size={18} style={{ color: 'var(--google-blue)' }} />
                    {t.roleEvaluatorAiAuditHeader}
                  </h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0.1rem 0 0 0' }}>
                    {lang === 'pt' 
                      ? 'Gere um diagnóstico de ameaças Zero-Trust detalhado via Gemini' 
                      : 'Generate a detailed Zero-Trust threat analysis via Gemini'}
                  </p>
                </div>
                
                <button
                  className="btn btn-secondary"
                  style={{
                    backgroundColor: 'rgba(26,115,232,0.06)',
                    color: 'var(--google-blue)',
                    border: '1px solid rgba(26,115,232,0.15)',
                    padding: '0.5rem 1rem',
                    fontSize: '0.85rem'
                  }}
                  onClick={handleRunAiEvaluatorAudit}
                  disabled={!evaluatorResult || evaluatorAiLoading}
                >
                  {evaluatorAiLoading ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span className="spinner-loader" style={{ width: '12px', height: '12px' }}></span>
                      {t.roleEvaluatorAiAuditLoading}
                    </span>
                  ) : (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Brain size={14} />
                      {t.roleEvaluatorAiAuditBtn}
                    </span>
                  )}
                </button>
              </div>

              {/* AI Report Content Display */}
              {evaluatorAiError && (
                <div className="alert alert-error" style={{ margin: 0 }}>
                  {evaluatorAiError}
                </div>
              )}

              {evaluatorAiReport ? (
                <div style={{ 
                  flex: 1,
                  maxHeight: '380px',
                  overflowY: 'auto',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  padding: '1.2rem',
                  backgroundColor: 'var(--code-bg-color)',
                  lineHeight: 1.6
                }}>
                  {renderMarkdown(evaluatorAiReport)}
                </div>
              ) : !evaluatorAiLoading ? (
                <div style={{ 
                  flex: 1, 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  minHeight: '200px',
                  border: '1px dashed var(--border-color)', 
                  borderRadius: '8px',
                  backgroundColor: 'rgba(0,0,0,0.01)',
                  color: 'var(--text-muted)',
                  textAlign: 'center',
                  padding: '1.5rem'
                }}>
                  <Brain size={28} style={{ color: 'var(--border-color)', marginBottom: '0.5rem' }} />
                  <p style={{ fontSize: '0.8rem', margin: 0 }}>
                    {lang === 'pt' 
                      ? 'Clique em "Auditoria de IA Zero-Trust" para carregar o relatório de inteligência.' 
                      : 'Click "Zero-Trust AI Security Audit" to generate the threat intelligence report.'}
                  </p>
                </div>
              ) : (
                <div style={{ 
                  flex: 1, 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  minHeight: '200px',
                  border: '1px solid var(--border-color)', 
                  borderRadius: '8px',
                  backgroundColor: 'rgba(0,0,0,0.01)',
                  padding: '1.5rem',
                  textAlign: 'center'
                }}>
                  <span className="spinner-loader" style={{ width: '28px', height: '28px', borderTopColor: 'var(--google-blue)', marginBottom: '0.75rem' }}></span>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>{t.roleEvaluatorAiAuditLoading}</p>
                </div>
              )}

            </div>

          </div>
        </section>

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
                    backgroundColor: dbLoadedStatus === 'live' 
                      ? 'var(--google-yellow-light)' 
                      : dbLoadedStatus === 'loaded' 
                        ? 'var(--google-green-light)' 
                        : 'var(--google-blue-light)',
                    color: dbLoadedStatus === 'live' 
                      ? 'var(--google-yellow-hover)' 
                      : dbLoadedStatus === 'loaded' 
                        ? 'var(--google-green)' 
                        : 'var(--google-blue)',
                    border: '1px solid ' + (
                      dbLoadedStatus === 'live' 
                        ? 'rgba(249,171,0,0.3)' 
                        : dbLoadedStatus === 'loaded' 
                          ? 'rgba(30,142,62,0.2)' 
                          : 'rgba(26,115,232,0.2)'
                    ),
                    display: 'inline-flex',
                    alignItems: 'center'
                  }}>
                    {dbLoadedStatus === 'live' 
                      ? t.dbStatusLive 
                      : dbLoadedStatus === 'loaded' 
                        ? t.dbStatusFull 
                        : t.dbStatusBuiltIn}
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
                disabled={explorerTab === 'live-api'}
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

          {/* Sub-tabs for Explorer: Synced Catalog vs Live API Search */}
          <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '0.25rem', paddingBottom: '0.25rem' }}>
            <button
              onClick={() => setExplorerTab('catalog')}
              style={{
                background: 'none',
                border: 'none',
                borderBottom: explorerTab === 'catalog' ? '3px solid var(--google-blue)' : '3px solid transparent',
                color: explorerTab === 'catalog' ? 'var(--google-blue)' : 'var(--text-secondary)',
                fontWeight: 600,
                fontSize: '0.9rem',
                padding: '0.5rem 1rem',
                cursor: 'pointer',
                transition: 'var(--transition-fast)'
              }}
            >
              {t.explorerCatalogTab}
            </button>
            <button
              onClick={() => setExplorerTab('live-api')}
              style={{
                background: 'none',
                border: 'none',
                borderBottom: explorerTab === 'live-api' ? '3px solid var(--google-blue)' : '3px solid transparent',
                color: explorerTab === 'live-api' ? 'var(--google-blue)' : 'var(--text-secondary)',
                fontWeight: 600,
                fontSize: '0.9rem',
                padding: '0.5rem 1rem',
                cursor: 'pointer',
                transition: 'var(--transition-fast)'
              }}
            >
              {t.explorerLiveTab}
            </button>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: explorerTab === 'live-api' ? '1fr' : '300px minmax(0, 1fr)',
            gap: '1.25rem',
            alignItems: 'start'
          }}>
            
            {explorerTab === 'live-api' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
                  {t.explorerLiveDesc}
                </p>

                {/* Warnings / Prerequisites */}
                {(!gcpProjectId || !gcpToken) && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {!gcpProjectId && (
                      <div className="alert alert-error" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <AlertCircle size={18} />
                        <span style={{ fontSize: '0.85rem' }}>{t.explorerLiveProjectRequired}</span>
                      </div>
                    )}
                    {!gcpToken && (
                      <div className="alert alert-error" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <AlertCircle size={18} />
                        <span style={{ fontSize: '0.85rem' }}>{t.explorerLiveTokenRequired}</span>
                      </div>
                    )}
                  </div>
                )}

                {liveSearchError && (
                  <div className="alert alert-error" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <AlertTriangle size={18} />
                    <span style={{ fontSize: '0.85rem' }}>{liveSearchError}</span>
                  </div>
                )}

                {/* Search trigger button */}
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <button
                    className="btn btn-primary"
                    onClick={handleLivePermissionSearch}
                    disabled={liveSearchLoading || !gcpProjectId || !gcpToken}
                    style={{ padding: '0.6rem 1.5rem', fontSize: '0.9rem' }}
                  >
                    {liveSearchLoading ? (
                      <>
                        <div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                        <span>{lang === 'pt' ? 'Consultando API...' : 'Querying API...'}</span>
                      </>
                    ) : (
                      <>
                        <Search size={16} />
                        <span>{t.explorerLiveSearchBtn}</span>
                      </>
                    )}
                  </button>

                  {livePermissions.length > 0 && (
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                      {lang === 'pt' 
                        ? `${livePermissions.length} permissões carregadas ao vivo da API do Google Cloud.` 
                        : `${livePermissions.length} permissions loaded live from Google Cloud API.`}
                    </span>
                  )}
                </div>

                {/* Results Table */}
                <div style={{
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  backgroundColor: 'var(--bg-card)',
                  maxHeight: '400px',
                  overflowY: 'auto',
                  marginTop: '0.5rem'
                }}>
                  {livePermissions.length > 0 ? (
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ backgroundColor: 'var(--bg-app)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                          <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Permission</th>
                          <th style={{ padding: '0.75rem 1rem', fontWeight: 600, width: '90px' }}>Stage</th>
                          <th style={{ padding: '0.75rem 1rem', fontWeight: 600, width: '160px' }}>{t.explorerLiveSupportLabel}</th>
                          <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        {livePermissions
                          .filter((p: any) => 
                            explorerSearch === '' ||
                            p.name.toLowerCase().includes(explorerSearch.toLowerCase()) ||
                            (p.description && p.description.toLowerCase().includes(explorerSearch.toLowerCase()))
                          )
                          .map((perm: any, idx: number) => {
                            const generatedDesc = generatePermissionDescription(perm.name)[lang];
                            const desc = perm.description || generatedDesc;
                            
                            // Stage Badge Style
                            const stage = perm.stage || 'GA';
                            const stageColor = 
                              stage === 'GA' ? 'var(--google-green)' :
                              stage === 'BETA' ? 'var(--google-yellow-hover)' :
                              'var(--google-red)';
                            const stageBg = 
                              stage === 'GA' ? 'var(--google-green-light)' :
                              stage === 'BETA' ? 'var(--google-yellow-light)' :
                              'var(--google-red-light)';

                            // Custom Role Support Badge Style
                            const support = perm.customRolesSupportLevel || 'SUPPORTED';
                            const supportColor = 
                              support === 'SUPPORTED' ? 'var(--google-blue)' :
                              support === 'TESTING' ? 'var(--google-yellow-hover)' :
                              'var(--google-red)';
                            const supportBg = 
                              support === 'SUPPORTED' ? 'var(--google-blue-light)' :
                              support === 'TESTING' ? 'var(--google-yellow-light)' :
                              'var(--google-red-light)';

                            return (
                              <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', fontWeight: 500, color: 'var(--google-blue)' }}>
                                  {perm.name}
                                </td>
                                <td style={{ padding: '0.75rem 1rem' }}>
                                  <span style={{
                                    backgroundColor: stageBg,
                                    color: stageColor,
                                    padding: '0.15rem 0.5rem',
                                    borderRadius: '100px',
                                    fontSize: '0.75rem',
                                    fontWeight: 600,
                                    border: `1px solid ${stageColor}30`,
                                    display: 'inline-block'
                                  }}>
                                    {stage}
                                  </span>
                                </td>
                                <td style={{ padding: '0.75rem 1rem' }}>
                                  <span style={{
                                    backgroundColor: supportBg,
                                    color: supportColor,
                                    padding: '0.15rem 0.5rem',
                                    borderRadius: '100px',
                                    fontSize: '0.75rem',
                                    fontWeight: 600,
                                    border: `1px solid ${supportColor}30`,
                                    display: 'inline-block'
                                  }}>
                                    {support}
                                  </span>
                                </td>
                                <td style={{ padding: '0.75rem 1rem', color: 'var(--text-primary)' }}>
                                  {desc}
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  ) : (
                    <div style={{ padding: '2.5rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      <p style={{ margin: 0, fontSize: '0.9rem' }}>{t.explorerLiveNoResults}</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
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
                              onClick={() => fetchLiveRoleDetails(role.role, role)}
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
                  {liveRoleFetching ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '0.75rem' }}>
                      <div className="spinner" style={{ width: '24px', height: '24px', borderWidth: '3px' }} />
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                        {lang === 'pt' ? 'Consultando papel na API do Google...' : 'Querying role on Google Cloud API...'}
                      </p>
                    </div>
                  ) : selectedExplorerRole ? (
                    <>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div>
                          <h4 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                            {selectedExplorerRole.title}
                            {selectedExplorerRole.isLive && (
                              <span style={{
                                fontSize: '0.7rem',
                                fontWeight: 600,
                                padding: '0.15rem 0.5rem',
                                borderRadius: '50px',
                                backgroundColor: 'var(--google-yellow-light)',
                                color: 'var(--google-yellow-hover)',
                                border: '1px solid rgba(249,171,0,0.3)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.2rem'
                              }}>
                                <Activity size={10} />
                                Live API ⚡
                              </span>
                            )}
                          </h4>
                          <code style={{ fontSize: '0.8rem', color: 'var(--google-blue)', marginTop: '4px', display: 'inline-block' }}>
                            {selectedExplorerRole.role}
                          </code>
                        </div>
                      </div>

                      {selectedExplorerRole.error && (
                        <div className="alert alert-error" style={{ margin: 0, fontSize: '0.8rem', padding: '0.5rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <AlertTriangle size={14} />
                          <span>{selectedExplorerRole.error}</span>
                        </div>
                      )}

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
                            // Find permission description from commonPermissions with fallback
                            const localDesc = gcpData
                              .flatMap(svc => svc.commonPermissions)
                              .find(p => p.name === perm)?.description;
                            const matchedPermDesc = localDesc || generatePermissionDescription(perm)[lang];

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
              </>
            )}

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

            <form onSubmit={handleSaveApiKey} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* GEMINI API KEY */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="label" style={{ fontWeight: 600, margin: 0 }}>{t.apiKeyLabel}</label>
                  <span style={{ fontSize: '0.75rem', color: 'var(--google-blue)', fontWeight: 500 }}>{apiKey ? 'Configurada / Set' : 'Não configurada / Not set'}</span>
                </div>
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

              {/* GCP ACCESS TOKEN */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="label" style={{ fontWeight: 600, margin: 0 }}>{t.gcpTokenLabel}</label>
                  <span style={{ fontSize: '0.75rem', color: gcpToken ? 'var(--google-yellow)' : 'var(--text-muted)', fontWeight: 500 }}>
                    {gcpToken ? (lang === 'pt' ? 'Configurado ✓' : 'Set ✓') : (lang === 'pt' ? 'Não configurado' : 'Not set')}
                  </span>
                </div>
                <input
                  type="password"
                  className="input"
                  value={tempGcpToken}
                  onChange={(e) => setTempGcpToken(e.target.value)}
                  placeholder={t.gcpTokenPlaceholder}
                  style={{ fontSize: '0.95rem' }}
                />
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0.35rem 0 0 0', lineHeight: 1.3 }}>
                  {t.gcpTokenHelp}
                </p>
              </div>

              {/* GCP PROJECT ID */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="label" style={{ fontWeight: 600, margin: 0 }}>{t.gcpProjectLabel}</label>
                  <span style={{ fontSize: '0.75rem', color: gcpProjectId ? 'var(--google-blue)' : 'var(--text-muted)', fontWeight: 500 }}>
                    {gcpProjectId ? (lang === 'pt' ? 'Configurado ✓' : 'Set ✓') : (lang === 'pt' ? 'Não configurado' : 'Not set')}
                  </span>
                </div>
                <input
                  type="text"
                  className="input"
                  value={tempGcpProjectId}
                  onChange={(e) => setTempGcpProjectId(e.target.value)}
                  placeholder={t.gcpProjectPlaceholder}
                  style={{ fontSize: '0.95rem' }}
                />
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0.35rem 0 0 0', lineHeight: 1.3 }}>
                  {t.gcpProjectHelp}
                </p>
              </div>

              {apiKeySavedStatus && (
                <div className="alert alert-success" style={{ margin: 0, padding: '0.5rem 1rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Check size={16} />
                  <span>{t.apiKeySuccess}</span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowKeyModal(false)}>
                  {t.apiKeyCancel}
                </button>
                <button type="submit" className="btn btn-primary">
                  {t.apiKeySave}
                </button>
              </div>
            </form>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '0.25rem 0' }} />

            {/* LIVE GOOGLE CLOUD IAM SYNC SECTION */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Activity size={18} style={{ color: 'var(--google-yellow)' }} />
                <h4 style={{ fontSize: '0.95rem', fontWeight: 600, margin: 0 }}>
                  {lang === 'pt' ? 'Sincronização ao Vivo (Google Cloud API)' : 'Live Synchronization (Google Cloud API)'}
                </h4>
              </div>

              {syncSuccessMessage && (
                <div className="alert alert-success" style={{ margin: 0, padding: '0.5rem 1rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Check size={14} />
                  <span>{syncSuccessMessage}</span>
                </div>
              )}

              {syncErrorMessage && (
                <div style={{ 
                  margin: 0, 
                  padding: '0.5rem 1rem', 
                  fontSize: '0.8rem', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.25rem',
                  backgroundColor: '#fce8e6', 
                  color: 'var(--google-red)', 
                  border: '1px solid rgba(234,67,53,0.2)', 
                  borderRadius: '4px' 
                }}>
                  <AlertCircle size={14} />
                  <span>{syncErrorMessage}</span>
                </div>
              )}

              <button
                type="button"
                className="btn"
                onClick={handleSyncGcpLive}
                disabled={syncLoading || !tempGcpToken.trim()}
                style={{
                  backgroundColor: syncLoading ? 'var(--bg-hover)' : 'var(--google-blue)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  fontWeight: 500,
                  opacity: (!tempGcpToken.trim() || syncLoading) ? 0.6 : 1,
                  cursor: (!tempGcpToken.trim() || syncLoading) ? 'not-allowed' : 'pointer',
                  border: 'none',
                  padding: '0.6rem 1rem',
                  borderRadius: '4px',
                  fontSize: '0.9rem',
                  width: '100%'
                }}
              >
                {syncLoading ? (
                  <>
                    <span className="spinner" style={{
                      width: '14px',
                      height: '14px',
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderTopColor: 'white',
                      borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite'
                    }} />
                    <span>{t.syncLiveLoading}</span>
                  </>
                ) : (
                  <>
                    <Activity size={16} />
                    <span>{t.syncLiveBtn}</span>
                  </>
                )}
              </button>
            </div>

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
