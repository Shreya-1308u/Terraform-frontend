import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CheckCircle2,
  XCircle,
  Download,
  FileCode,
  Copy,
  Check,
  Loader2,
} from "lucide-react";
import { GenerateResponse } from "@/types/terraform";
import { getDownloadUrl } from "@/lib/api";

interface ResultsDisplayProps {
  result: GenerateResponse;
  isPolling?: boolean;
}

interface TerraformFile {
  filename: string;
  content: string;
}

export default function ResultsDisplay({ result, isPolling = false }: ResultsDisplayProps) {
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [files, setFiles] = useState<TerraformFile[]>([]);

  // Transform terraform_files object to files array
  useEffect(() => {
    if (result?.terraform_files) {
      const transformedFiles = Object.entries(result.terraform_files).map(
        ([filename, content]) => ({
          filename,
          content: content as string,
        })
      );
      setFiles(transformedFiles);
    } else if (result?.files) {
      setFiles(result.files);
    }
  }, [result]);

  if (!result) {
    return (
      <Card className="p-12 text-center">
        <FileCode className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-20" />
        <h3 className="text-lg font-semibold mb-2">No Results Yet</h3>
        <p className="text-muted-foreground">
          Generate Terraform code to see results here.
        </p>
      </Card>
    );
  }

  const handleCopy = (filename: string, content: string) => {
    try {
      navigator.clipboard.writeText(content);
      setCopiedFile(filename);
      setTimeout(() => setCopiedFile(null), 2000);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  const handleDownload = () => {
    try {
      if (result.job_id) {
        const url = getDownloadUrl(result.job_id);
        window.open(url, "_blank");
      }
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

  const hasFiles = files && files.length > 0;
  
  // Show loading state while polling and no files yet
  if (isPolling && !hasFiles) {
    return (
      <Card className="p-12 text-center">
        <Loader2 className="h-16 w-16 mx-auto mb-4 text-primary animate-spin" />
        <h3 className="text-lg font-semibold mb-2">Generating Terraform Code...</h3>
        <p className="text-muted-foreground">
          Your infrastructure code is being generated. This usually takes 10-30 seconds.
        </p>
        {result.job_id && (
          <p className="text-xs text-muted-foreground mt-4">
            Job ID: <code className="font-mono">{result.job_id}</code>
          </p>
        )}
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Status Card */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {result.success && hasFiles ? (
              <>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                  <CheckCircle2 className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Generation Successful</h3>
                  <p className="text-sm text-muted-foreground">
                    Generated {files.length} files
                  </p>
                </div>
              </>
            ) : result.errors && result.errors.length > 0 ? (
              <>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                  <XCircle className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Generation Failed</h3>
                  <p className="text-sm text-muted-foreground">
                    {result.errors[0]}
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100">
                  <Loader2 className="h-6 w-6 text-yellow-600 animate-spin" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Processing...</h3>
                  <p className="text-sm text-muted-foreground">
                    {result.current_step || "Waiting for generation to complete"}
                  </p>
                </div>
              </>
            )}
          </div>
          
          {result.success && hasFiles && (
            <Button onClick={handleDownload}>
              <Download className="mr-2 h-4 w-4" />
              Download ZIP
            </Button>
          )}
        </div>

        {result.job_id && (
          <div className="mt-4 pt-4 border-t">
            <p className="text-sm text-muted-foreground">
              Job ID: <code className="font-mono text-xs bg-muted px-2 py-1 rounded">{result.job_id}</code>
            </p>
          </div>
        )}

        {/* Progress Messages */}
        {result.progress_messages && result.progress_messages.length > 0 && (
          <div className="mt-4 pt-4 border-t">
            <p className="text-sm font-medium mb-2">Progress:</p>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {result.progress_messages.map((msg, idx) => (
                <p key={idx} className="text-xs text-muted-foreground">
                  {msg}
                </p>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Files Display */}
      {hasFiles && (
        <Card>
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold">Generated Terraform Files</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {files.length} files generated successfully
            </p>
          </div>

          <div className="p-6">
            <Tabs defaultValue={files[0]?.filename || "file-0"}>
              <TabsList className="mb-4 flex-wrap h-auto">
                {files.map((file, idx) => (
                  <TabsTrigger key={idx} value={file.filename} className="gap-2">
                    <FileCode className="h-4 w-4" />
                    {file.filename}
                  </TabsTrigger>
                ))}
              </TabsList>

              {files.map((file, idx) => (
                <TabsContent key={idx} value={file.filename} className="mt-0">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className="font-mono">
                          {file.filename}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {file.content.length} characters · {file.content.split('\n').length} lines
                        </span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopy(file.filename, file.content)}
                      >
                        {copiedFile === file.filename ? (
                          <>
                            <Check className="h-4 w-4 mr-2" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4 mr-2" />
                            Copy
                          </>
                        )}
                      </Button>
                    </div>

                    <div className="relative">
                      <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm font-mono border max-h-[500px] overflow-y-auto">
                        <code>{file.content}</code>
                      </pre>
                    </div>
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </div>
        </Card>
      )}

      {/* Errors */}
      {result.errors && result.errors.length > 0 && (
        <Card className="p-6 border-destructive bg-destructive/5">
          <h4 className="font-semibold text-destructive mb-2">Errors:</h4>
          <ul className="list-disc pl-5 space-y-1 text-sm">
            {result.errors.map((error, idx) => (
              <li key={idx} className="text-destructive">{error}</li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}