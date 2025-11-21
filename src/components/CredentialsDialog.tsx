import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Key,
  Loader2,
  Plus,
  Trash2,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import {
  createAWSCredentials,
  listCredentials,
  deleteCredential,
  AWSCredential,
} from "@/lib/api";
import { toast } from "sonner";

interface CredentialsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  onCredentialCreated?: (credentialId: number) => void;
}

const AWS_REGIONS = [
  { value: "us-east-1", label: "US East (N. Virginia)" },
  { value: "us-east-2", label: "US East (Ohio)" },
  { value: "us-west-1", label: "US West (N. California)" },
  { value: "us-west-2", label: "US West (Oregon)" },
  { value: "eu-west-1", label: "EU (Ireland)" },
  { value: "eu-central-1", label: "EU (Frankfurt)" },
  { value: "ap-south-1", label: "Asia Pacific (Mumbai)" },
  { value: "ap-southeast-1", label: "Asia Pacific (Singapore)" },
];

export default function CredentialsDialog({
  open,
  onOpenChange,
  userId,
  onCredentialCreated,
}: CredentialsDialogProps) {
  const [mode, setMode] = useState<"list" | "create">("list");
  const [formData, setFormData] = useState({
    credential_name: "",
    access_key_id: "",
    secret_access_key: "",
    region: "us-east-1",
  });

  const queryClient = useQueryClient();

  const { data: credentials = [], isLoading } = useQuery({
    queryKey: ["credentials", userId],
    queryFn: () => listCredentials(userId),
    enabled: open,
  });

  const createMutation = useMutation({
    mutationFn: createAWSCredentials,
    onSuccess: (response) => {
      toast.success("Credentials saved!");
      queryClient.invalidateQueries({ queryKey: ["credentials"] });
      setMode("list");
      setFormData({
        credential_name: "",
        access_key_id: "",
        secret_access_key: "",
        region: "us-east-1",
      });
      if (onCredentialCreated) {
        onCredentialCreated(response.credential_id);
      }
    },
    onError: (error: Error) => {
      toast.error("Failed to save", { description: error.message });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: ({ credentialId }: { credentialId: number }) =>
      deleteCredential(userId, credentialId),
    onSuccess: () => {
      toast.success("Credential deleted");
      queryClient.invalidateQueries({ queryKey: ["credentials"] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ user_id: userId, ...formData });
  };

  useEffect(() => {
    if (open) {
      setMode(credentials.length > 0 ? "list" : "create");
    }
  }, [open, credentials.length]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            AWS Credentials
          </DialogTitle>
          <DialogDescription>
            {mode === "list"
              ? "Manage your AWS credentials"
              : "Add new AWS IAM credentials"}
          </DialogDescription>
        </DialogHeader>

        {mode === "list" ? (
          <ListCredentials
            credentials={credentials}
            loading={isLoading}
            onAddNew={() => setMode("create")}
            onDelete={(id) => deleteMutation.mutate({ credentialId: id })}
            deleting={deleteMutation.isPending}
          />
        ) : (
          <CreateCredential
            formData={formData}
            setFormData={setFormData}
            onSubmit={handleSubmit}
            onCancel={() => setMode("list")}
            creating={createMutation.isPending}
            hasExisting={credentials.length > 0}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function ListCredentials({
  credentials,
  loading,
  onAddNew,
  onDelete,
  deleting,
}: any) {
  if (loading) {
    return (
      <div className="py-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (credentials.length === 0) {
    return (
      <div className="py-8 text-center">
        <Key className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
        <p className="text-sm text-muted-foreground mb-4">No credentials yet</p>
        <Button onClick={onAddNew}>
          <Plus className="h-4 w-4 mr-2" />
          Add AWS Credentials
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {credentials.map((cred: AWSCredential) => (
          <Card key={cred.id} className="p-4 hover:bg-accent/50 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-medium">{cred.credential_name}</p>
                  <Badge variant="outline" className="text-xs">
                    {cred.region}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Added {new Date(cred.created_at).toLocaleDateString()}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(cred.id)}
                disabled={deleting}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Button onClick={onAddNew} className="w-full" variant="outline">
        <Plus className="h-4 w-4 mr-2" />
        Add New
      </Button>
    </div>
  );
}

function CreateCredential({
  formData,
  setFormData,
  onSubmit,
  onCancel,
  creating,
  hasExisting,
}: any) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription className="text-xs">
          Credentials are encrypted and stored securely
        </AlertDescription>
      </Alert>

      <div className="space-y-2">
        <Label>Credential Name</Label>
        <Input
          placeholder="My AWS Account"
          value={formData.credential_name}
          onChange={(e) =>
            setFormData({ ...formData, credential_name: e.target.value })
          }
          disabled={creating}
        />
      </div>

      <div className="space-y-2">
        <Label>AWS Access Key ID</Label>
        <Input
          placeholder="AKIAIOSFODNN7EXAMPLE"
          value={formData.access_key_id}
          onChange={(e) =>
            setFormData({ ...formData, access_key_id: e.target.value })
          }
          disabled={creating}
        />
      </div>

      <div className="space-y-2">
        <Label>AWS Secret Access Key</Label>
        <Input
          type="password"
          placeholder="wJalrXUtnFEMI/K7MDENG..."
          value={formData.secret_access_key}
          onChange={(e) =>
            setFormData({ ...formData, secret_access_key: e.target.value })
          }
          disabled={creating}
        />
      </div>

      <div className="space-y-2">
        <Label>Region</Label>
        <Select
          value={formData.region}
          onValueChange={(value) =>
            setFormData({ ...formData, region: value })
          }
          disabled={creating}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {AWS_REGIONS.map((region) => (
              <SelectItem key={region.value} value={region.value}>
                {region.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DialogFooter>
        {hasExisting && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={creating}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={creating}>
          {creating ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <CheckCircle className="h-4 w-4 mr-2" />
              Save
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}