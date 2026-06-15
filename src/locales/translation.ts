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
    
    resultsHeader: "Recomendações de IAM Sugeridas",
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
    dbStatusFull: "Catálogo: Completo GCP (Estático) 🚀"
  },
  en: {
    navTitle: "AdvisorIAM",
    navSubtitle: "GCP Least Privilege with AI",
    langBtn: "Português",
    apiKeyBtn: "API Key",
    apiKeyModalTitle: "Configure Gemini API Key",
    apiKeyModalDesc: "Your API key is saved securely only inside your browser (localStorage) and is sent directly to Google Gen AI servers.",
    apiKeyLabel: "Gemini API Key",
    apiKeyPlaceholder: "Paste your AIzaSy... key here",
    apiKeySave: "Save Key",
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
    
    resultsHeader: "Suggested IAM Recommendations",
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
    dbStatusFull: "Catalog: Full GCP (Static) 🚀"
  }
};
