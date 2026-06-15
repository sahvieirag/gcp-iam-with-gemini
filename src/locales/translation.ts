export interface TranslationType {
  navTitle: string;
  navSubtitle: string;
  langBtn: string;
  apiKeyBtn: string;
  apiKeyModalTitle: string;
  apiKeyModalDesc: string;
  apiKeyLabel: string;
  apiKeyPlaceholder: string;
  apiKeySave: string;
  apiKeyCancel: string;
  apiKeySuccess: string;
  
  promptHeader: string;
  promptSub: string;
  promptPlaceholder: string;
  promptBtn: string;
  promptLoading: string;
  promptSuggestionsTitle: string;
  
  suggestion1Text: string;
  suggestion1Prompt: string;
  suggestion2Text: string;
  suggestion2Prompt: string;
  suggestion3Text: string;
  suggestion3Prompt: string;
  
  resultsHeader: string;
  predefinedTab: string;
  customTab: string;
  predefinedRolesDesc: string;
  predefinedExcessBadge: string;
  predefinedGrantedBadge: string;
  predefinedScore: string;
  
  customRoleTitle: string;
  customRoleIdLabel: string;
  customRoleDescLabel: string;
  customRolePermissionsLabel: string;
  customCopyYaml: string;
  customCopyGcloud: string;
  customDownloadYaml: string;
  customCopied: string;
  
  auditTitle: string;
  auditRiskLabel: string;
  auditWarningsLabel: string;
  auditRecsLabel: string;
  riskLow: string;
  riskMedium: string;
  riskHigh: string;
  
  explorerHeader: string;
  explorerSub: string;
  explorerSearchPlaceholder: string;
  explorerAllServices: string;
  explorerServiceLabel: string;
  explorerRolePermissions: string;
  explorerDescription: string;
  
  errorNoApiKey: string;
  errorMissingPrompt: string;
  errorGeneric: string;
  dbStatusBuiltIn: string;
  dbStatusFull: string;
  dbStatusLive: string;
  
  gcpTokenLabel: string;
  gcpTokenPlaceholder: string;
  gcpTokenHelp: string;
  syncLiveBtn: string;
  syncLiveLoading: string;
  syncLiveSuccess: string;
  syncLiveError: string;

  gcpProjectLabel: string;
  gcpProjectPlaceholder: string;
  gcpProjectHelp: string;
  explorerCatalogTab: string;
  explorerLiveTab: string;
  explorerLiveDesc: string;
  explorerLiveSearchBtn: string;
  explorerLiveNoResults: string;
  explorerLiveProjectRequired: string;
  explorerLiveTokenRequired: string;
  explorerLiveStageLabel: string;
  explorerLiveSupportLabel: string;
  
  roleEvaluatorHeader: string;
  roleEvaluatorSub: string;
  roleEvaluatorLabel: string;
  roleEvaluatorPlaceholder: string;
  roleEvaluatorScoreLabel: string;
  roleEvaluatorLevelLabel: string;
  roleEvaluatorWarningsLabel: string;
  roleEvaluatorPermissionsCount: string;
  roleEvaluatorNoRole: string;
  roleEvaluatorAiAuditBtn: string;
  roleEvaluatorAiAuditLoading: string;
  roleEvaluatorAiAuditHeader: string;
  roleEvaluatorRoleNotFound: string;
}

export const translations: Record<'pt' | 'en', TranslationType> = {
  pt: {
    navTitle: "AdvisorIAM",
    navSubtitle: "Mínimo Privilégio GCP com IA",
    langBtn: "English",
    apiKeyBtn: "Chave API",
    apiKeyModalTitle: "Configurar Chave da API do Gemini",
    apiKeyModalDesc: "Sua chave de API é salva com segurança apenas no seu navegador (localStorage) e é enviada diretamente para os servidores do Google Gen AI.",
    apiKeyLabel: "Chave de API do Gemini",
    apiKeyPlaceholder: "Cole sua chave AIzaSy... aqui",
    apiKeySave: "Salvar Chave",
    apiKeyCancel: "Cancelar",
    apiKeySuccess: "Chave API salva com sucesso!",
    
    promptHeader: "Analisador de Mínimo Privilégio",
    promptSub: "Escreva em linguagem natural quais acessos seu usuário ou serviço precisa no GCP",
    promptPlaceholder: "Ex: Preciso de um acesso para um desenvolvedor que precisa ler arquivos no Cloud Storage e executar consultas SQL no BigQuery, mas sem excluir nada...",
    promptBtn: "Analisar Requisitos",
    promptLoading: "O Gemini está calculando as permissões ideais...",
    promptSuggestionsTitle: "Sugestões Rápidas de Teste:",
    
    suggestion1Text: "Leitura de Cloud Storage",
    suggestion1Prompt: "Preciso de um acesso para um usuário ler e baixar arquivos de um bucket do Cloud Storage, sem poder listar outros buckets ou excluir dados.",
    suggestion2Text: "Pipeline Pub/Sub para Firestore",
    suggestion2Prompt: "Configurar um serviço em segundo plano para consumir mensagens do Pub/Sub e salvar novos registros no Firestore, com permissão apenas de gravação.",
    suggestion3Text: "Acesso a Chaves e Segredos",
    suggestion3Prompt: "Criar uma permissão de leitura estrita para ler um segredo do Secret Manager e gerenciar chaves de criptografia KMS, além de desligar VMs do Compute Engine em caso de emergência.",
    
    resultsHeader: "IAM Recommendations",
    predefinedTab: "Papéis Predefinidos (GCP)",
    customTab: "Papel Customizado Recomendado",
    predefinedRolesDesc: "Papéis nativos do GCP mapeados para o seu requisito. Note as permissões adicionadas em excesso que podem comprometer a segurança.",
    predefinedExcessBadge: "em excesso",
    predefinedGrantedBadge: "concedidas",
    predefinedScore: "Índice de Mínimo Privilégio",
    
    customRoleTitle: "Papel Customizado Proposto (Mínimo Privilégio Real)",
    customRoleIdLabel: "ID do Papel:",
    customRoleDescLabel: "Descrição:",
    customRolePermissionsLabel: "Permissões Incluídas:",
    customCopyYaml: "Copiar YAML",
    customCopyGcloud: "Copiar Comando gcloud",
    customDownloadYaml: "Baixar YAML",
    customCopied: "Copiado!",
    
    auditTitle: "Auditoria de Segurança & Zero Trust",
    auditRiskLabel: "Nível de Risco Geral:",
    auditWarningsLabel: "Avisos de Risco:",
    auditRecsLabel: "Melhores Práticas Recomendadas:",
    riskLow: "BAIXO",
    riskMedium: "MÉDIO",
    riskHigh: "ALTO",
    
    explorerHeader: "IAM Explorer Interativo",
    explorerSub: "Consulte rapidamente as permissões e papéis nativos do GCP contidos no nosso catálogo local",
    explorerSearchPlaceholder: "Pesquise por permissão (ex: storage.objects) ou papel (ex: viewer)...",
    explorerAllServices: "Todos os Serviços",
    explorerServiceLabel: "Serviço:",
    explorerRolePermissions: "Permissões contidas neste papel:",
    explorerDescription: "Descrição do Papel:",
    
    errorNoApiKey: "Por favor, configure sua Chave de API do Gemini no botão superior direito antes de prosseguir.",
    errorMissingPrompt: "Por favor, digite os seus requisitos de acesso antes de analisar.",
    errorGeneric: "Ocorreu um erro ao processar a requisição com o Gemini. Por favor, verifique sua chave de API ou tente novamente.",
    dbStatusBuiltIn: "Catálogo: Semente Local 📦",
    dbStatusFull: "Catálogo: Completo GCP (Estático) 🚀",
    dbStatusLive: "Catálogo: GCP Live API ⚡",
    
    gcpTokenLabel: "GCP Access Token (Opcional - Sincronização ao Vivo)",
    gcpTokenPlaceholder: "Cole o token de 'gcloud auth print-access-token'",
    gcpTokenHelp: "Gere o token temporário rodando no terminal: gcloud auth print-access-token",
    syncLiveBtn: "Sincronizar com a API do Google",
    syncLiveLoading: "Baixando e estruturando dados do Google Cloud...",
    syncLiveSuccess: "Catálogo atualizado com sucesso! {count} papéis importados.",
    syncLiveError: "Falha ao sincronizar com o GCP. Verifique se o seu Access Token é válido.",

    gcpProjectLabel: "ID do Projeto GCP (Opcional - Busca em Tempo Real)",
    gcpProjectPlaceholder: "Ex: meu-projeto-gcp-123",
    gcpProjectHelp: "Descubra o ID do projeto atual rodando: gcloud config get-value project",
    explorerCatalogTab: "Catálogo Sincronizado",
    explorerLiveTab: "Pesquisa na API (Tempo Real ⚡)",
    explorerLiveDesc: "Consulte diretamente o registro oficial de permissões testáveis no seu projeto do Google Cloud usando o seu token de acesso.",
    explorerLiveSearchBtn: "Buscar Permissões na API",
    explorerLiveNoResults: "Nenhuma permissão encontrada. Digite um termo de busca e clique em Buscar.",
    explorerLiveProjectRequired: "Por favor, configure o ID do Projeto GCP nas configurações (API Key / Token no canto superior direito) para usar a busca ao vivo na API.",
    explorerLiveTokenRequired: "Por favor, configure o GCP Access Token nas configurações para autenticar a chamada na API do Google Cloud.",
    explorerLiveStageLabel: "Estágio:",
    explorerLiveSupportLabel: "Suporte Custom Role:",
    
    roleEvaluatorHeader: "Calculadora de Risco de Papel (Role Risk Evaluator)",
    roleEvaluatorSub: "Insira qualquer papel do GCP para avaliar instantaneamente seu nível de risco de segurança, vulnerabilidades potenciais e executar uma auditoria de IA.",
    roleEvaluatorLabel: "Papel do GCP desejado:",
    roleEvaluatorPlaceholder: "Ex: roles/storage.objectAdmin, roles/owner, roles/compute.viewer",
    roleEvaluatorScoreLabel: "Score de Risco",
    roleEvaluatorLevelLabel: "Severidade",
    roleEvaluatorWarningsLabel: "Vulnerabilidades Detectadas",
    roleEvaluatorPermissionsCount: "Número de permissões inclusas:",
    roleEvaluatorNoRole: "Digite ou selecione um papel para iniciar a avaliação.",
    roleEvaluatorAiAuditBtn: "Auditoria de IA Zero-Trust",
    roleEvaluatorAiAuditLoading: "Analisando ameaças com IA Zero-Trust...",
    roleEvaluatorAiAuditHeader: "Relatório de Auditoria de IA Zero-Trust",
    roleEvaluatorRoleNotFound: "Papel não encontrado no catálogo local. A avaliação usará detecções dinâmicas se você prosseguir."
  },
  en: {
    navTitle: "AdvisorIAM",
    navSubtitle: "GCP Least Privilege with AI",
    langBtn: "Português",
    apiKeyBtn: "API Key",
    apiKeyModalTitle: "Configure Gemini API Key & GCP Token",
    apiKeyModalDesc: "Your API key and tokens are saved securely only inside your browser (localStorage) and are sent directly to official Google APIs.",
    apiKeyLabel: "Gemini API Key",
    apiKeyPlaceholder: "Paste your AIzaSy... key here",
    apiKeySave: "Save Configurations",
    apiKeyCancel: "Cancel",
    apiKeySuccess: "API Key saved successfully!",
    
    promptHeader: "Least Privilege Analyzer",
    promptSub: "Write in natural language what access your user or service needs in GCP",
    promptPlaceholder: "e.g., I need access for a developer who needs to read files in Cloud Storage and run SQL queries in BigQuery, but with no deletion permissions...",
    promptBtn: "Analyze Requirements",
    promptLoading: "Gemini is calculating the optimal permissions...",
    promptSuggestionsTitle: "Quick Test Suggestions:",
    
    suggestion1Text: "Read-only Cloud Storage",
    suggestion1Prompt: "I need access for a user to read and download files from a Cloud Storage bucket, without being able to list other buckets or delete data.",
    suggestion2Text: "Pub/Sub pipeline to Firestore",
    suggestion2Prompt: "Set up a background service to consume messages from Pub/Sub and save new documents in Firestore with write-only permission.",
    suggestion3Text: "Secret & KMS Access",
    suggestion3Prompt: "Create a strict read permission to read a secret from Secret Manager, manage KMS encryption keys, and turn off Compute Engine VMs in case of emergency.",
    
    resultsHeader: "IAM Recommendations",
    predefinedTab: "Predefined Roles (GCP)",
    customTab: "Recommended Custom Role",
    predefinedRolesDesc: "Native GCP roles mapped to your requirements. Note the excess permissions included, which may compromise security.",
    predefinedExcessBadge: "excess",
    predefinedGrantedBadge: "granted",
    predefinedScore: "Least Privilege Index",
    
    customRoleTitle: "Proposed Custom Role (True Least Privilege)",
    customRoleIdLabel: "Role ID:",
    customRoleDescLabel: "Description:",
    customRolePermissionsLabel: "Included Permissions:",
    customCopyYaml: "Copy YAML",
    customCopyGcloud: "Copy gcloud Command",
    customDownloadYaml: "Download YAML",
    customCopied: "Copied!",
    
    auditTitle: "Security Audit & Zero Trust",
    auditRiskLabel: "Overall Risk Level:",
    auditWarningsLabel: "Risk Warnings:",
    auditRecsLabel: "Recommended Best Practices:",
    riskLow: "LOW",
    riskMedium: "MEDIUM",
    riskHigh: "HIGH",
    
    explorerHeader: "Interactive IAM Explorer",
    explorerSub: "Quickly browse native GCP permissions and roles contained in our local catalog",
    explorerSearchPlaceholder: "Search by permission (e.g. storage.objects) or role (e.g. viewer)...",
    explorerAllServices: "All Services",
    explorerServiceLabel: "Service:",
    explorerRolePermissions: "Permissions included in this role:",
    explorerDescription: "Role Description:",
    
    errorNoApiKey: "Please configure your Gemini API Key in the top right button before proceeding.",
    errorMissingPrompt: "Please write your access requirements before analyzing.",
    errorGeneric: "An error occurred while processing the request with Gemini. Please verify your API Key or try again.",
    dbStatusBuiltIn: "Catalog: Local Seed 📦",
    dbStatusFull: "Catalog: Full GCP (Static) 🚀",
    dbStatusLive: "Catalog: GCP Live API ⚡",
    
    gcpTokenLabel: "GCP Access Token (Optional - Live Sync)",
    gcpTokenPlaceholder: "Paste your token from 'gcloud auth print-access-token'",
    gcpTokenHelp: "Generate your temporary token in terminal by running: gcloud auth print-access-token",
    syncLiveBtn: "Sync with Google API",
    syncLiveLoading: "Fetching and organizing Google Cloud data...",
    syncLiveSuccess: "Catalog updated successfully! {count} roles imported.",
    syncLiveError: "Failed to sync with GCP. Verify your Access Token is valid.",

    gcpProjectLabel: "GCP Project ID (Optional - Real-Time Search)",
    gcpProjectPlaceholder: "e.g., my-gcp-project-123",
    gcpProjectHelp: "Discover the current project ID in terminal by running: gcloud config get-value project",
    explorerCatalogTab: "Synced Catalog",
    explorerLiveTab: "Live API Search ⚡",
    explorerLiveDesc: "Directly query the official Google Cloud live testable permissions registry using your access token.",
    explorerLiveSearchBtn: "Search Permissions on API",
    explorerLiveNoResults: "No permissions found. Type a search term and click Search.",
    explorerLiveProjectRequired: "Please configure the GCP Project ID in the settings (API Key / Token in the top-right corner) to use live API search.",
    explorerLiveTokenRequired: "Please configure the GCP Access Token in the settings to authenticate requests with Google Cloud API.",
    explorerLiveStageLabel: "Stage:",
    explorerLiveSupportLabel: "Custom Role Support:",
    
    roleEvaluatorHeader: "GCP Role Risk Evaluator",
    roleEvaluatorSub: "Enter any GCP Role to instantly evaluate its security risk level, potential vulnerabilities, and run an on-demand AI security audit.",
    roleEvaluatorLabel: "Desired GCP Role:",
    roleEvaluatorPlaceholder: "e.g., roles/storage.objectAdmin, roles/owner, roles/compute.viewer",
    roleEvaluatorScoreLabel: "Risk Score",
    roleEvaluatorLevelLabel: "Severity Level",
    roleEvaluatorWarningsLabel: "Detected Vulnerabilities",
    roleEvaluatorPermissionsCount: "Included permissions count:",
    roleEvaluatorNoRole: "Enter or select a role to start the evaluation.",
    roleEvaluatorAiAuditBtn: "Zero-Trust AI Security Audit",
    roleEvaluatorAiAuditLoading: "Analyzing threats with Zero-Trust AI...",
    roleEvaluatorAiAuditHeader: "Zero-Trust AI Security Audit Report",
    roleEvaluatorRoleNotFound: "Role not found in the local catalog. Dynamic analysis will be performed if you proceed."
  }
};
