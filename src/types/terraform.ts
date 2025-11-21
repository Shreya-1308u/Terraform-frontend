export type CloudProvider = "aws" | "azure" | "gcp";

export interface Job {
  job_id: string;
  description?: string;
  cloud_provider?: CloudProvider;
  region?: string;
  status: "pending" | "completed" | "failed";
  created_at?: string;
  errors?: string[];
}

export interface TerraformFile {
  filename: string;
  content: string;
}

export interface GenerateResponse {
  job_id: string;
  success: boolean;
  files: TerraformFile[];
  errors: string[];
}
