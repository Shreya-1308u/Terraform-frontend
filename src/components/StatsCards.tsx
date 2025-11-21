// src/components/StatsCards.tsx

import { CheckCircle2, FileCode2, Timer, XCircle } from "lucide-react";

interface StatsCardsProps {
  jobs: any[];           // Jobs list from backend
  pendingJobs?: number;  // Optional: pass from parent for more control
}

export default function StatsCards({ jobs, pendingJobs }: StatsCardsProps) {
  // Calculate stats using job status
  const totalJobs = jobs.length;
  const successfulJobs = jobs.filter(j => j.status === "completed").length;
  const failedJobs = jobs.filter(j => j.status === "failed").length;
  // Allow pendingJobs override by prop for polling, otherwise compute from jobs
  const pending = pendingJobs !== undefined
    ? pendingJobs
    : jobs.filter(j => j.status === "pending" || j.status === "processing").length;

  return (
    <div className="grid grid-cols-4 gap-6 pb-8">
      <div className="rounded-lg bg-muted p-6 flex flex-col items-start min-w-[160px]">
        <span className="text-muted-foreground mb-1 font-medium">Total Jobs</span>
        <div className="flex items-center mt-2 gap-3">
          <span className="text-3xl font-extrabold">{totalJobs}</span>
          <FileCode2 className="h-7 w-7 text-blue-500 bg-blue-100 rounded" />
        </div>
      </div>
      <div className="rounded-lg bg-muted p-6 flex flex-col items-start min-w-[160px]">
        <span className="text-muted-foreground mb-1 font-medium">Successful</span>
        <div className="flex items-center mt-2 gap-3">
          <span className="text-3xl font-extrabold">{successfulJobs}</span>
          <CheckCircle2 className="h-7 w-7 text-green-600 bg-green-100 rounded" />
        </div>
      </div>
      <div className="rounded-lg bg-muted p-6 flex flex-col items-start min-w-[160px]">
        <span className="text-muted-foreground mb-1 font-medium">Failed</span>
        <div className="flex items-center mt-2 gap-3">
          <span className="text-3xl font-extrabold">{failedJobs}</span>
          <XCircle className="h-7 w-7 text-red-600 bg-red-100 rounded" />
        </div>
      </div>
      <div className="rounded-lg bg-muted p-6 flex flex-col items-start min-w-[160px]">
        <span className="text-muted-foreground mb-1 font-medium">Pending</span>
        <div className="flex items-center mt-2 gap-3">
          <span className="text-3xl font-extrabold">{pending}</span>
          <Timer className="h-7 w-7 text-orange-600 bg-orange-100 rounded" />
        </div>
      </div>
    </div>
  );
}
