#!/usr/bin/env python3
import subprocess
import json
import urllib.request
import urllib.error
import sys
import os

# Mapping of prefix to friendly names in PT-BR and EN
SERVICE_MAPPING = {
    "storage": {"name_pt": "Cloud Storage", "name_en": "Cloud Storage"},
    "bigquery": {"name_pt": "BigQuery", "name_en": "BigQuery"},
    "compute": {"name_pt": "Compute Engine", "name_en": "Compute Engine"},
    "pubsub": {"name_pt": "Pub/Sub", "name_en": "Pub/Sub"},
    "secretmanager": {"name_pt": "Secret Manager", "name_en": "Secret Manager"},
    "run": {"name_pt": "Cloud Run", "name_en": "Cloud Run"},
    "datastore": {"name_pt": "Cloud Firestore", "name_en": "Cloud Firestore"},
    "iam": {"name_pt": "Identity & Access Management (IAM)", "name_en": "Identity & Access Management (IAM)"},
    "cloudsql": {"name_pt": "Cloud SQL", "name_en": "Cloud SQL"},
    "cloudkms": {"name_pt": "Key Management Service (KMS)", "name_en": "Key Management Service (KMS)"},
    "cloudfunctions": {"name_pt": "Cloud Functions", "name_en": "Cloud Functions"},
    "dns": {"name_pt": "Cloud DNS", "name_en": "Cloud DNS"},
    "container": {"name_pt": "Google Kubernetes Engine (GKE)", "name_en": "Google Kubernetes Engine (GKE)"},
    "logging": {"name_pt": "Cloud Logging", "name_en": "Cloud Logging"},
    "monitoring": {"name_pt": "Cloud Monitoring", "name_en": "Cloud Monitoring"},
    "artifactregistry": {"name_pt": "Artifact Registry", "name_en": "Artifact Registry"},
    "cloudbuild": {"name_pt": "Cloud Build", "name_en": "Cloud Build"},
    "spanner": {"name_pt": "Cloud Spanner", "name_en": "Cloud Spanner"},
    "apigateway": {"name_pt": "API Gateway", "name_en": "API Gateway"},
    "appengine": {"name_pt": "App Engine", "name_en": "App Engine"},
    "redis": {"name_pt": "Memorystore for Redis", "name_en": "Memorystore for Redis"},
    "vpcaccess": {"name_pt": "VPC Access", "name_en": "VPC Access"},
    "workflows": {"name_pt": "Workflows", "name_en": "Workflows"},
    "composer": {"name_pt": "Cloud Composer", "name_en": "Cloud Composer"},
    "dataflow": {"name_pt": "Cloud Dataflow", "name_en": "Cloud Dataflow"},
    "dataproc": {"name_pt": "Cloud Dataproc", "name_en": "Cloud Dataproc"},
    "firebase": {"name_pt": "Firebase", "name_en": "Firebase"},
    "resourcemanager": {"name_pt": "Resource Manager", "name_en": "Resource Manager"},
    "serviceusage": {"name_pt": "Service Usage", "name_en": "Service Usage"},
    "servicemanagement": {"name_pt": "Service Management", "name_en": "Service Management"},
    "aiplatform": {"name_pt": "Vertex AI", "name_en": "Vertex AI"},
    "gkehub": {"name_pt": "GKE Hub", "name_en": "GKE Hub"},
    "deploymentmanager": {"name_pt": "Deployment Manager", "name_en": "Deployment Manager"}
}

def get_service_prefix(role_name):
    # E.g., roles/storage.objectViewer -> storage
    if '/' in role_name:
        parts = role_name.split('/')[-1].split('.')
        if len(parts) > 1:
            return parts[0]
    return "other"

def generate_permission_description(perm_name):
    parts = perm_name.split('.')
    if len(parts) >= 3:
        service, resource, verb = parts[0], parts[1], parts[2]
        pt = f"Permite realizar a ação '{verb}' no recurso '{resource}' do serviço '{service}'."
        en = f"Allows performing '{verb}' action on '{resource}' resource of '{service}' service."
    else:
        pt = f"Permissão para realizar operações associadas a {perm_name}."
        en = f"Permission to perform operations associated with {perm_name}."
    return {"pt": pt, "en": en}

def main():
    print("🔐 Sincronizador de Permissões GCP IAM — AdvisorIAM")
    print("===================================================")
    
    # 1. Obtain Access Token from gcloud
    print("🔑 Obtendo token de acesso do gcloud...")
    try:
        # We try standard print-access-token first
        proc = subprocess.run(
            ["gcloud", "auth", "print-access-token"], 
            capture_output=True, 
            text=True, 
            check=True
        )
        token = proc.stdout.strip()
    except subprocess.CalledProcessError as e:
        print("❌ Falha ao obter token de acesso. Tentando com credenciais padrão...")
        try:
            proc = subprocess.run(
                ["gcloud", "auth", "application-default", "print-access-token"], 
                capture_output=True, 
                text=True, 
                check=True
            )
            token = proc.stdout.strip()
        except subprocess.CalledProcessError:
            print("❌ Erro: Não foi possível obter um token de autenticação.")
            print("Certifique-se de estar autenticada executando: gcloud auth login")
            sys.exit(1)
            
    # 2. Call the IAM REST API
    print("📡 Baixando catálogo completo de papéis e permissões da API do GCP...")
    print("Isso pode levar de 5 a 15 segundos dependendo da sua conexão...")
    
    url = "https://iam.googleapis.com/v1/roles?view=FULL"
    req = urllib.request.Request(
        url,
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        }
    )
    
    try:
        with urllib.request.urlopen(req) as response:
            resp_data = json.loads(response.read().decode("utf-8"))
    except urllib.error.URLError as e:
        print(f"❌ Erro na requisição HTTP: {e}")
        if hasattr(e, 'read'):
            print(f"Detalhes do erro: {e.read().decode('utf-8')}")
        sys.exit(1)
        
    raw_roles = resp_data.get("roles", [])
    print(f"✅ Sucesso! {len(raw_roles)} papéis recuperados da API do GCP.")
    print("🏗️ Estruturando dados por serviço...")
    
    # 3. Group by service prefix
    grouped_data = {}
    for role in raw_roles:
        role_name = role.get("name", "")
        if not role_name.startswith("roles/"):
            continue # Skip custom roles
            
        prefix = get_service_prefix(role_name)
        title = role.get("title", role_name)
        desc = role.get("description", "Sem descrição disponível.")
        permissions = role.get("includedPermissions", [])
        
        if not permissions:
            continue # Skip empty roles
            
        if prefix not in grouped_data:
            mapping = SERVICE_MAPPING.get(prefix, {
                "name_pt": prefix.replace('_', ' ').title(),
                "name_en": prefix.replace('_', ' ').title()
            })
            grouped_data[prefix] = {
                "service": mapping["name_en"],
                "service_pt": mapping["name_pt"],
                "prefix": prefix,
                "roles": [],
                "permissions_set": set()
            }
            
        grouped_data[prefix]["roles"].append({
            "role": role_name,
            "title": title,
            "description": desc,
            "permissions": permissions
        })
        
        for perm in permissions:
            grouped_data[prefix]["permissions_set"].add(perm)

    # 4. Format output database structure
    final_db = []
    total_permissions = 0
    total_roles = 0
    
    for prefix in sorted(grouped_data.keys()):
        svc_data = grouped_data[prefix]
        svc_data["roles"].sort(key=lambda r: r["role"])
        
        common_perms = []
        for perm in sorted(list(svc_data["permissions_set"])):
            desc_dict = generate_permission_description(perm)
            common_perms.append({
                "name": perm,
                "description": desc_dict["pt"],
                "description_en": desc_dict["en"]
            })
            
        total_permissions += len(common_perms)
        total_roles += len(svc_data["roles"])
        
        final_db.append({
            "service": svc_data["service"],
            "service_pt": svc_data["service_pt"],
            "prefix": svc_data["prefix"],
            "roles": svc_data["roles"],
            "commonPermissions": common_perms
        })
        
    # 5. Save database file
    output_path = os.path.join(os.path.dirname(__file__), "..", "public", "gcp_iam_db.json")
    try:
        with open(output_path, "w", encoding="utf-8") as f:
            json.dump(final_db, f, indent=2, ensure_ascii=False)
        print(f"💾 Banco de dados completo salvo em: {os.path.abspath(output_path)}")
    except IOError as e:
        print(f"❌ Erro ao salvar arquivo: {e}")
        sys.exit(1)
        
    print("\n📊 Resumo da Sincronização:")
    print(f"• Total de Serviços Mapeados: {len(final_db)}")
    print(f"• Total de Papéis Predefinidos: {total_roles}")
    print(f"• Total de Permissões Mapeadas: {total_permissions}")
    print("\n✨ Sincronização realizada com sucesso! O AdvisorIAM agora contém todo o catálogo do GCP!")

if __name__ == "__main__":
    main()
