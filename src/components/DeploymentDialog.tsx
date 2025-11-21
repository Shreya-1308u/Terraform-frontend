import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Rocket,
  Loader2,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  Clock,
  Plus,
} from "lucide-react";
import {
  deployInfrastructure,
  listCredentials,
  AWSCredential,
  DeploymentResponse,
} from "@/lib/api";
import { toast } from "sonner";
import CredentialsDialog from "./CredentialsDialog";

interface DeploymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  sessionId: string;
}

type Step = "select" | "deploying" | "completed" | "failed";

export default function DeploymentDialog({
  open,
  onOpenChange,
  userId,
  sessionId,
}: DeploymentDialogProps) {
  const [step, setStep] = useState<Step>("select");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [result, setResult] = useState<DeploymentResponse | null>(null);
  const [showCreds, setShowCreds] = useState(false);

  const { data: creds = [], refetch } = useQuery({
    queryKey: ["credentials", userId],
    queryFn: () => listCredentials(userId),
    enabled: open,
  });

  const deployMutation = useMutation({
    mutationFn: deployInfrastructure,
    onSuccess: (res) => {
      setResult(res);
      setStep(res.success ? "completed" : "failed");
      if (res.success) toast.success("Deployed!");
      else toast.error("Failed", { description: res.error });
    },
    onError: (err: Error) => {
      setStep("failed");
      toast.error("Failed", { description: err.message });
    },
  });

  const handleDeploy = () => {
    if (!selectedId) return;
    setStep("deploying");
    deployMutation.mutate({
      user_id: userId,
      session_id: sessionId,
      credential_id: selectedId,
    });
  };

  const handleClose = () => {
    if (step !== "deploying") {
      onOpenChange(false);
      setTimeout(() => {
        setStep("select");
        setSelectedId(null);
        setResult(null);
      }, 300);
    }
  };

  useEffect(() => {
    if (open) {
      setStep(creds.length > 0 ? "select" : "select");
    }
  }, [open, creds.length]);

  return (
    <>
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Rocket className="h-5 w-5" />
              Deploy to AWS
            </DialogTitle>
            <DialogDescription>
              {step === "select" && "Select credentials to deploy"}
              {step === "deploying" && "Deploying infrastructure..."}
              {step === "completed" && "Deployment successful!"}
              {step === "failed" && "Deployment failed"}
            </DialogDescription>
          </DialogHeader>

          {step === "select" && (
            <SelectStep
              creds={creds}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onAddNew={() => setShowCreds(true)}
              onDeploy={handleDeploy}
            />
          )}

          {step === "deploying" && <DeployingStep />}
          {step === "completed" && result && (
            <CompletedStep result={result} onClose={handleClose} />
          )}
          {step === "failed" && result && (
            <FailedStep result={result} onClose={handleClose} />
          )}
        </DialogContent>
      </Dialog>

      <CredentialsDialog
        open={showCreds}
        onOpenChange={setShowCreds}
        userId={userId}
        onCredentialCreated={(id) => {
          setShowCreds(false);
          setSelectedId(id);
          refetch();
        }}
      />
    </>
  );
}

function SelectStep({ creds, selectedId, onSelect, onAddNew, onDeploy }: any) {
  if (creds.length === 0) {
    return (
      <div className="py-6 text-center space-y-4">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Add AWS credentials to deploy infrastructure
          </AlertDescription>
        </Alert>
        <Button onClick={onAddNew} size="lg">
          <Plus className="h-4 w-4 mr-2" />
          Add AWS Credentials
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {creds.map((c: AWSCredential) => (
          <Card
            key={c.id}
            className={`p-4 cursor-pointer hover:bg-accent ${
              selectedId === c.id ? "border-primary bg-accent" : ""
            }`}
            onClick={() => onSelect(c.id)}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium">{c.credential_name}</p>
                  {selectedId === c.id && (
                    <CheckCircle className="h-4 w-4 text-primary" />
                  )}
                </div>
                <div className="flex gap-2 mt-1">
                  <Badge variant="outline" className="text-xs">
                    {c.region}
                  </Badge>
                  {c.last_used && (
                    <span className="text-xs text-muted-foreground">
                      Last used {new Date(c.last_used).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Button variant="outline" className="w-full" onClick={onAddNew}>
        <Plus className="h-4 w-4 mr-2" />
        Add New
      </Button>

      <Separator />

      <Button onClick={onDeploy} disabled={!selectedId} className="w-full" size="lg">
        <Rocket className="h-4 w-4 mr-2" />
        Deploy Infrastructure
      </Button>
    </div>
  );
}

function DeployingStep() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => (p >= 90 ? p : p + Math.random() * 10));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="py-6 space-y-6">
      <div className="text-center">
        <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
        <h3 className="font-semibold mb-2">Deploying Infrastructure</h3>
        <p className="text-sm text-muted-foreground">This takes 5-10 minutes...</p>
      </div>

      <Progress value={progress} />

      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-green-600" />
          Initializing Terraform
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-green-600" />
          Planning infrastructure
        </div>
        <div className="flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          Creating AWS resources
        </div>
      </div>

      <Alert>
        <Clock className="h-4 w-4" />
        <AlertDescription className="text-xs">
          Don't close this window during deployment
        </AlertDescription>
      </Alert>
    </div>
  );
}

function CompletedStep({ result, onClose }: any) {
  return (
    <div className="py-4 space-y-6">
      <div className="text-center">
        <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="h-6 w-6 text-green-600" />
        </div>
        <h3 className="font-semibold mb-2">Deployment Successful!</h3>
        <p className="text-sm text-muted-foreground">Infrastructure is live on AWS</p>
      </div>

      {result.urls?.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-medium text-sm">Resource URLs:</h4>
          {result.urls.map((url: any, idx: number) => (
            <Card key={idx} className="p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-sm">{url.name}</p>
                    {url.primary && <Badge className="text-xs">Primary</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">
                    {url.description}
                  </p>
                  <code className="text-xs bg-muted px-2 py-1 rounded block break-all">
                    {url.url}
                  </code>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => window.open(url.url, "_blank")}
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Important</AlertTitle>
        <AlertDescription className="text-xs">
          Infrastructure is running and will incur AWS costs. Destroy when done.
        </AlertDescription>
      </Alert>

      <Button onClick={onClose} className="w-full">
        Close
      </Button>
    </div>
  );
}

function FailedStep({ result, onClose }: any) {
  return (
    <div className="py-4 space-y-6">
      <div className="text-center">
        <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="h-6 w-6 text-red-600" />
        </div>
        <h3 className="font-semibold mb-2">Deployment Failed</h3>
      </div>

      {result.error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription className="text-xs font-mono mt-2 max-h-32 overflow-auto">
            {result.error}
          </AlertDescription>
        </Alert>
      )}

      <Button onClick={onClose} className="w-full" variant="outline">
        Close
      </Button>
    </div>
  );
}