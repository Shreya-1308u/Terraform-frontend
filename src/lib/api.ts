// src/lib/api.ts - Complete API Service

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:1818";

// ============================================================================
// Types
// ============================================================================

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  metadata?: any;
}

export interface ChatSession {
  session_id: string;
  user_id: string;
  title: string;
  cloud_provider: string;
  status: string;
  created_at: string;
  updated_at: string;
  message_count: number;
  has_code?: boolean;
}

export interface ChatMessageRequest {
  user_id: string;
  message: string;
  session_id?: string;
  cloud_provider?: string;
}

export interface ChatMessageResponse {
  session_id: string;
  message_id?: string;
  role: string;
  content: string;
  timestamp: string;
  terraform_code?: any;
  architecture?: any;
  error?: boolean;
}

export interface ConversationHistory {
  session_id: string;
  messages: ChatMessage[];
  total_messages: number;
}

export interface AWSCredential {
  id: number;
  user_id: string;
  credential_name: string;
  provider: string;
  region: string;
  created_at: string;
  last_used?: string;
}

export interface CreateCredentialRequest {
  user_id: string;
  credential_name: string;
  access_key_id: string;
  secret_access_key: string;
  region?: string;
}

export interface CreateCredentialResponse {
  message: string;
  credential_id: number;
  user_id: string;
}

export interface DeploymentRequest {
  user_id: string;
  session_id: string;
  credential_id: number;
}

export interface DeploymentURL {
  name: string;
  url: string;
  type: string;
  description: string;
  primary?: boolean;
}

export interface DeploymentResponse {
  success: boolean;
  status: string;
  deployment_id: string;
  session_id: string;
  urls: DeploymentURL[];
  outputs: Record<string, any>;
  error?: string;
  logs?: string;
}

// ============================================================================
// Chat Functions
// ============================================================================

export async function sendChatMessage(
  data: ChatMessageRequest
): Promise<ChatMessageResponse> {
  const formData = new FormData();
  formData.append("user_id", data.user_id);
  formData.append("message", data.message);
  formData.append("cloud_provider", data.cloud_provider || "aws");
  
  if (data.session_id) {
    formData.append("session_id", data.session_id);
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/chat/message`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to send message");
  }

  return response.json();
}

export async function sendChatMessageWithUpload(
  userId: string,
  message: string,
  file: File,
  cloudProvider: string = "aws",
  sessionId?: string
): Promise<ChatMessageResponse> {
  const formData = new FormData();
  formData.append("user_id", userId);
  formData.append("message", message);
  formData.append("file", file);
  formData.append("cloud_provider", cloudProvider);
  
  if (sessionId) {
    formData.append("session_id", sessionId);
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/chat/message`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to upload");
  }

  return response.json();
}

export async function getUserSessions(
  userId: string,
  status?: string
): Promise<ChatSession[]> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/chat/sessions/${userId}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch sessions");
  }

  const data = await response.json();
  return data.sessions || [];
}

export async function getConversationHistory(
  sessionId: string
): Promise<ConversationHistory> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/chat/session/${sessionId}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch conversation");
  }

  return response.json();
}

export async function archiveSession(sessionId: string): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/chat/session/${sessionId}`,
    { method: "DELETE" }
  );

  if (!response.ok) {
    throw new Error("Failed to delete session");
  }
}

export function getDownloadUrl(sessionId: string): string {
  return `${API_BASE_URL}/api/v1/terraform/download/${sessionId}`;
}

// ============================================================================
// Credentials Functions
// ============================================================================

export async function createAWSCredentials(
  data: CreateCredentialRequest
): Promise<CreateCredentialResponse> {
  const formData = new FormData();
  formData.append("user_id", data.user_id);
  formData.append("credential_name", data.credential_name);
  formData.append("access_key_id", data.access_key_id);
  formData.append("secret_access_key", data.secret_access_key);
  formData.append("region", data.region || "us-east-1");

  const response = await fetch(`${API_BASE_URL}/api/v1/credentials/aws`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to store credentials");
  }

  return response.json();
}

export async function listCredentials(userId: string): Promise<AWSCredential[]> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/credentials/${userId}`
  );

  if (!response.ok) {
    if (response.status === 404) return [];
    throw new Error("Failed to fetch credentials");
  }

  const data = await response.json();
  return data.credentials || [];
}

export async function deleteCredential(
  userId: string,
  credentialId: number
): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/credentials/${credentialId}?user_id=${userId}`,
    { method: "DELETE" }
  );

  if (!response.ok) {
    throw new Error("Failed to delete credential");
  }
}

// ============================================================================
// Deployment Functions
// ============================================================================

export async function deployInfrastructure(
  data: DeploymentRequest
): Promise<DeploymentResponse> {
  const formData = new FormData();
  formData.append("user_id", data.user_id);
  formData.append("session_id", data.session_id);
  formData.append("credential_id", data.credential_id.toString());

  const response = await fetch(`${API_BASE_URL}/api/v1/deploy`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Deployment failed");
  }

  return response.json();
}

export async function checkHealth(): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/health`);
  return response.json();
}