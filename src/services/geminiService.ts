import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import type { Schema } from '@google/generative-ai';

export interface PredefinedRoleAnalysis {
  role: string;
  title: string;
  reason: string;
  permissionsGranted: string[];
  excessPermissions: string[];
  suitabilityScore: number; // 0-100
}

export interface CustomRoleProposal {
  needed: boolean;
  roleId: string;
  title: string;
  description: string;
  permissions: string[];
  gcloudCommand: string;
  yamlContent: string;
}

export interface SecurityAudit {
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  warnings: string[];
  recommendations: string[];
}

export interface GeminiResponse {
  userRequirementsSummary: string;
  identifiedServices: string[];
  predefinedRoles: PredefinedRoleAnalysis[];
  customRoleProposed: CustomRoleProposal;
  securityAudit: SecurityAudit;
}

const gcpIamAnalysisSchema: Schema = {
  type: SchemaType.OBJECT,
  properties: {
    userRequirementsSummary: {
      type: SchemaType.STRING,
      description: "A clear, structured summary of what the user requested in the selected language.",
    },
    identifiedServices: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
      description: "List of identified GCP service prefixes (e.g., storage, bigquery, pubsub, compute, secretmanager, run, datastore).",
    },
    predefinedRoles: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          role: { type: SchemaType.STRING, description: "GCP standard role name (e.g., roles/storage.objectViewer)." },
          title: { type: SchemaType.STRING, description: "Display title of the role." },
          reason: { type: SchemaType.STRING, description: "Explanation in the requested language of why this role matches the requirements." },
          permissionsGranted: {
            type: SchemaType.ARRAY,
            items: { type: SchemaType.STRING },
            description: "Permissions granted by this role that are useful for the requirements.",
          },
          excessPermissions: {
            type: SchemaType.ARRAY,
            items: { type: SchemaType.STRING },
            description: "Permissions granted by this role that are excessive or unnecessary for the requirements.",
          },
          suitabilityScore: {
            type: SchemaType.INTEGER,
            description: "Score from 0 to 100 on how well it fits least privilege. High score means fewer excess permissions.",
          },
        },
        required: ["role", "title", "reason", "permissionsGranted", "excessPermissions", "suitabilityScore"],
      },
    },
    customRoleProposed: {
      type: SchemaType.OBJECT,
      properties: {
        needed: { type: SchemaType.BOOLEAN, description: "Whether a custom role is recommended." },
        roleId: { type: SchemaType.STRING, description: "camelCase ID for the custom role (e.g. storageReader)." },
        title: { type: SchemaType.STRING, description: "Title of the custom role." },
        description: { type: SchemaType.STRING, description: "Description in the requested language of what this custom role does." },
        permissions: {
          type: SchemaType.ARRAY,
          items: { type: SchemaType.STRING },
          description: "List of exact GCP permissions included in this custom role.",
        },
        gcloudCommand: { type: SchemaType.STRING, description: "Exact gcloud command to create this role." },
        yamlContent: { type: SchemaType.STRING, description: "YAML string definition of the custom role." },
      },
      required: ["needed", "roleId", "title", "description", "permissions", "gcloudCommand", "yamlContent"],
    },
    securityAudit: {
      type: SchemaType.OBJECT,
      properties: {
        riskLevel: { type: SchemaType.STRING, description: "Overall security risk level (LOW, MEDIUM, HIGH)." },
        warnings: {
          type: SchemaType.ARRAY,
          items: { type: SchemaType.STRING },
          description: "Specific security warnings or potential vulnerabilities in the requested language.",
        },
        recommendations: {
          type: SchemaType.ARRAY,
          items: { type: SchemaType.STRING },
          description: "Security recommendations and best practices in the requested language.",
        },
      },
      required: ["riskLevel", "warnings", "recommendations"],
    },
  },
  required: [
    "userRequirementsSummary",
    "identifiedServices",
    "predefinedRoles",
    "customRoleProposed",
    "securityAudit",
  ],
};

export const analyzeGcpRequirements = async (
  apiKey: string,
  prompt: string,
  language: 'pt' | 'en',
  seedData: any[]
): Promise<GeminiResponse> => {
  const genAI = new GoogleGenerativeAI(apiKey);
  
  // Using gemini-3.5-flash as the frontier standard model
  const model = genAI.getGenerativeModel({
    model: 'gemini-3.5-flash',
  });

  const langDirective = language === 'pt' 
    ? "Return all descriptions, titles, explanations, reasons, warnings, and recommendations in Portuguese (Português - PT-BR)." 
    : "Return all descriptions, titles, explanations, reasons, warnings, and recommendations in English (EN).";

  const systemInstruction = `You are a Principal Google Cloud (GCP) Security and IAM Architect.
Your task is to analyze user requirements (what an employee, service, or pipeline needs to achieve) and propose the absolute least-privilege IAM configuration.

Follow these strict guidelines:
1. Identify standard GCP Predefined Roles that could fit, and analyze them. List the exact permissions they grant that are useful for the requirements, and list all excess permissions (permissions granted by the role that the user did NOT request or need). This is crucial for showing the security gap!
2. Calculate a "Suitability Score" (0-100) for predefined roles. If a predefined role grants administrative or excess write/delete capabilities that the user didn't ask for, the score should be low.
3. Propose a highly custom, zero-trust GCP Custom Role containing ONLY the exact permissions necessary to satisfy the requirements.
4. Provide the YAML definition for the custom role and the exact 'gcloud iam roles create' command.
5. Create a Security Audit identifying the general risk level (LOW, MEDIUM, HIGH), any dangerous permissions requested (e.g. deleting, modifying IAM policies, access to encryption keys, full admin access), and list actionable security best-practices.

${langDirective}

Here is a seed database of common GCP roles and permissions to guide you on formatting and standard roles:
${JSON.stringify(seedData, null, 2)}

Ensure your response is valid JSON that strictly adheres to the requested schema.`;

  try {
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: `Analyze the following requirements:\n"${prompt}"` }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: gcpIamAnalysisSchema,
        temperature: 0.1, // Low temperature for high precision and analytical consistency
      },
      systemInstruction,
    });

    const responseText = result.response.text();
    if (!responseText) {
      throw new Error("Empty response from Gemini API");
    }
    return JSON.parse(responseText) as GeminiResponse;
  } catch (error) {
    console.error("Gemini API call failed:", error);
    throw error;
  }
};

export const auditRoleRiskWithAi = async (
  apiKey: string,
  roleName: string,
  permissions: string[],
  language: 'pt' | 'en'
): Promise<string> => {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-3.5-flash',
  });
  
  const systemInstruction = `You are a Principal Google Cloud (GCP) Security and IAM Architect.
Your task is to perform an on-demand, deep-dive Zero-Trust Security Threat Audit of a requested GCP IAM Role.
Analyze the role name, its set of permissions, and evaluate potential threats, misuse cases, privilege escalation vectors, lateral movement capabilities, and destructive potential.

Follow these strict guidelines:
1. Provide a comprehensive summary of the role and its core intent.
2. Outline specific attack scenarios / threat models (e.g., what an attacker could do if they compromised a service account with this role).
3. Evaluate privilege escalation vectors (such as iam.serviceAccounts.actAs, setIamPolicy, key creation).
4. List recommendations following Zero-Trust principles.
5. Keep the report highly professional, technical, structured, and formatted in beautiful Markdown.
6. The report must be written entirely in ${language === 'pt' ? 'Portuguese (Português - PT-BR)' : 'English (EN)'}.`;

  const prompt = `Analyze the following GCP Role:
Role Name: ${roleName}
Permissions Included (${permissions.length} total):
${permissions.join('\n')}`;

  try {
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
      },
      systemInstruction,
    });
    return result.response.text() || '';
  } catch (error) {
    console.error("Gemini API call failed for role audit:", error);
    throw error;
  }
};
