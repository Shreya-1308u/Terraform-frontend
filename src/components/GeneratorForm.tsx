import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { CloudProvider } from "@/types/terraform";
import { Loader2, Send, Cloud, Layers, Database, Upload, FileText, X } from "lucide-react";

interface GeneratorFormProps {
  onSubmit: (description: string, cloudProvider: CloudProvider, region: string) => void;
  onProjectSubmit: (file: File, cloudProvider: CloudProvider) => void;
  isLoading: boolean;
}

const CLOUD_PROVIDERS = [
  { value: "aws" as CloudProvider, label: "Amazon Web Services", icon: Cloud },
  { value: "azure" as CloudProvider, label: "Microsoft Azure", icon: Layers },
  { value: "gcp" as CloudProvider, label: "Google Cloud Platform", icon: Database },
];

const AWS_REGIONS = [
  { value: "us-east-1", label: "US East (N. Virginia)" },
  { value: "us-west-2", label: "US West (Oregon)" },
  { value: "eu-west-1", label: "EU (Ireland)" },
  { value: "ap-southeast-1", label: "Asia Pacific (Singapore)" },
];

const EXAMPLE_DESCRIPTIONS = [
  "Create a VPC with 2 public subnets, an EC2 instance, and an RDS database",
  "Set up a scalable web application with load balancer, auto-scaling group, and RDS",
  "Deploy a microservices architecture with ECS, ALB, and Aurora database",
];

type InputMode = "description" | "project";

export default function GeneratorForm({ onSubmit, onProjectSubmit, isLoading }: GeneratorFormProps) {
  const [inputMode, setInputMode] = useState<InputMode>("description");
  const [description, setDescription] = useState("");
  const [cloudProvider, setCloudProvider] = useState<CloudProvider>("aws");
  const [region, setRegion] = useState("us-east-1");
  const [projectFile, setProjectFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const handleDescriptionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (description.trim()) {
      onSubmit(description, cloudProvider, region);
    }
  };

  const handleProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (projectFile) {
      onProjectSubmit(projectFile, cloudProvider);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFileError(null);

    if (file) {
      // Validate file type
      if (!file.name.endsWith('.zip')) {
        setFileError('Please upload a ZIP file');
        return;
      }

      // Validate file size (50MB max)
      const maxSize = 50 * 1024 * 1024; // 50MB
      if (file.size > maxSize) {
        setFileError('File size must be less than 50MB');
        return;
      }

      setProjectFile(file);
    }
  };

  const clearFile = () => {
    setProjectFile(null);
    setFileError(null);
  };

  const fillExample = (example: string) => {
    setDescription(example);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <Card className="p-6">
      <Tabs value={inputMode} onValueChange={(v) => setInputMode(v as InputMode)}>
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="description" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Text Description
          </TabsTrigger>
          <TabsTrigger value="project" className="flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Upload Project
          </TabsTrigger>
        </TabsList>

        {/* Text Description Tab */}
        <TabsContent value="description">
          <form onSubmit={handleDescriptionSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="description" className="text-base font-semibold">
                Infrastructure Description
              </Label>
              <Textarea
                id="description"
                placeholder="Describe your infrastructure requirements in plain English..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[140px] resize-none"
                disabled={isLoading}
              />
              
              {!description && !isLoading && (
                <div className="space-y-2 pt-2">
                  <p className="text-sm text-muted-foreground">Examples:</p>
                  <div className="flex flex-wrap gap-2">
                    {EXAMPLE_DESCRIPTIONS.map((example, idx) => (
                      <Button
                        key={idx}
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => fillExample(example)}
                        className="text-xs h-auto py-2"
                      >
                        {example.split(',')[0]}...
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="provider" className="text-base font-semibold">
                  Cloud Provider
                </Label>
                <Select
                  value={cloudProvider}
                  onValueChange={(value) => setCloudProvider(value as CloudProvider)}
                  disabled={isLoading}
                >
                  <SelectTrigger id="provider">
                    <SelectValue placeholder="Select provider" />
                  </SelectTrigger>
                  <SelectContent>
                    {CLOUD_PROVIDERS.map((provider) => (
                      <SelectItem key={provider.value} value={provider.value}>
                        <div className="flex items-center gap-2">
                          <provider.icon className="h-4 w-4" />
                          {provider.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="region" className="text-base font-semibold">
                  Region
                </Label>
                <Select value={region} onValueChange={setRegion} disabled={isLoading}>
                  <SelectTrigger id="region">
                    <SelectValue placeholder="Select region" />
                  </SelectTrigger>
                  <SelectContent>
                    {AWS_REGIONS.map((r) => (
                      <SelectItem key={r.value} value={r.value}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={!description.trim() || isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Generating Code...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-5 w-5" />
                  Generate Infrastructure Code
                </>
              )}
            </Button>
          </form>
        </TabsContent>

        {/* Project Upload Tab */}
        <TabsContent value="project">
          <form onSubmit={handleProjectSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="project-upload" className="text-base font-semibold">
                Upload Project ZIP
              </Label>
              
              {!projectFile ? (
                <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                  <input
                    type="file"
                    accept=".zip"
                    onChange={handleFileChange}
                    className="hidden"
                    id="project-upload"
                    disabled={isLoading}
                  />
                  <label htmlFor="project-upload" className="cursor-pointer block">
                    <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="font-medium text-foreground mb-1">
                      Click to upload project ZIP
                    </p>
                    <p className="text-sm text-muted-foreground mb-2">
                      or drag and drop
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Maximum file size: 50MB
                    </p>
                  </label>
                </div>
              ) : (
                <div className="border-2 border-primary rounded-lg p-4 bg-primary/5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="bg-primary/10 p-2 rounded">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">
                          {projectFile.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatFileSize(projectFile.size)}
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={clearFile}
                      disabled={isLoading}
                      className="h-8 w-8 p-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}

              {fileError && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <p className="text-sm text-destructive">{fileError}</p>
                </div>
              )}

              <div className="bg-muted/50 p-4 rounded-lg border">
                <p className="text-sm font-medium mb-2">Supported Project Types:</p>
                <ul className="text-xs text-muted-foreground space-y-1">
                  <li>• Python (Django, Flask, FastAPI)</li>
                  <li>• Node.js (Express, React, Vue, Angular)</li>
                  <li>• Java (Spring Boot)</li>
                  <li>• Go applications</li>
                  <li>• Ruby on Rails</li>
                  <li>• PHP applications</li>
                </ul>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="project-provider" className="text-base font-semibold">
                Cloud Provider
              </Label>
              <Select
                value={cloudProvider}
                onValueChange={(value) => setCloudProvider(value as CloudProvider)}
                disabled={isLoading}
              >
                <SelectTrigger id="project-provider">
                  <SelectValue placeholder="Select provider" />
                </SelectTrigger>
                <SelectContent>
                  {CLOUD_PROVIDERS.map((provider) => (
                    <SelectItem key={provider.value} value={provider.value}>
                      <div className="flex items-center gap-2">
                        <provider.icon className="h-4 w-4" />
                        {provider.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={!projectFile || isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Analyzing Project...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-5 w-5" />
                  Generate from Project
                </>
              )}
            </Button>
          </form>
        </TabsContent>
      </Tabs>
    </Card>
  );
}