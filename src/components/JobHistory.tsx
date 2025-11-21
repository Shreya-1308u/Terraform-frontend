import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Job } from "@/types/terraform";
import { Download, FileText, Clock, Copy, Check } from "lucide-react";
import { getDownloadUrl } from "@/lib/api";
import { useState } from "react";

interface JobHistoryProps {
  jobs: Job[];
}

function formatDate(dateString?: string) {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  return date.toLocaleDateString() + " " + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function JobHistory({ jobs }: JobHistoryProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (jobs.length === 0) {
    return (
      <Card className="p-12 text-center">
        <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">No Jobs Yet</h3>
        <p className="text-muted-foreground">
          Generate your first Terraform code to see it appear here.
        </p>
      </Card>
    );
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      completed: "default",
      pending: "secondary",
      failed: "destructive",
    };
    return (
      <Badge variant={variants[status] || "secondary"}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const handleCopyJobId = (jobId: string) => {
    navigator.clipboard.writeText(jobId);
    setCopiedId(jobId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <Card>
      <div className="p-6 border-b">
        <h2 className="text-xl font-semibold">Generation History</h2>
        <p className="text-sm text-muted-foreground mt-1">
          View and manage your infrastructure code generations
        </p>
      </div>
      
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Job ID</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Provider</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {jobs.map((job) => (
            <TableRow key={job.job_id}>
              <TableCell className="font-mono text-xs">
                <div className="flex items-center gap-2">
                  <span className="max-w-[150px] truncate" title={job.job_id}>
                    {job.job_id}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={() => handleCopyJobId(job.job_id)}
                  >
                    {copiedId === job.job_id ? (
                      <Check className="h-3 w-3 text-green-600" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </Button>
                </div>
              </TableCell>
              <TableCell className="max-w-md truncate">
                {job.description || "N/A"}
              </TableCell>
              <TableCell>
                <Badge variant="outline">{job.cloud_provider?.toUpperCase()}</Badge>
              </TableCell>
              <TableCell>{getStatusBadge(job.status)}</TableCell>
              <TableCell className="text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Clock className="h-3 w-3" />
                  {formatDate(job.created_at)}
                </div>
              </TableCell>
              <TableCell className="text-right">
                {job.status === "completed" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => window.open(getDownloadUrl(job.job_id), "_blank")}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                )}
                {job.status === "failed" && job.errors && (
                  <span className="text-xs text-destructive">{job.errors[0]}</span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}