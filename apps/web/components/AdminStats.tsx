"use client";

import { useQuery } from "@tanstack/react-query";
import { Users, Flag, CheckCircle, FileText } from "lucide-react";

export default function AdminStats() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["/api/admin/stats"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  if (isLoading) {
    return <AdminStatsSkeleton />;
  }

  // Mock stats if API not available
  const mockStats = {
    pendingApprovals: 7,
    activeReports: 3,
    verifiedArtists: 127,
    totalPosts: 892,
  };

  const displayStats = stats || mockStats;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard
        title="Pending Approvals"
        value={displayStats.pendingApprovals}
        icon={<CheckCircle className="h-6 w-6" />}
        color="primary"
        testId="stat-pending-approvals"
      />
      
      <StatCard
        title="Active Reports"
        value={displayStats.activeReports}
        icon={<Flag className="h-6 w-6" />}
        color="destructive"
        testId="stat-active-reports"
      />
      
      <StatCard
        title="Verified Artists"
        value={displayStats.verifiedArtists}
        icon={<Users className="h-6 w-6" />}
        color="default"
        testId="stat-verified-artists"
      />
      
      <StatCard
        title="Total Posts"
        value={displayStats.totalPosts}
        icon={<FileText className="h-6 w-6" />}
        color="default"
        testId="stat-total-posts"
      />
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  color = "default",
  testId,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color?: "primary" | "destructive" | "default";
  testId: string;
}) {
  const colorClasses = {
    primary: "text-primary border-primary/20 bg-primary/10",
    destructive: "text-destructive border-destructive/20 bg-destructive/10",
    default: "text-foreground border-border bg-card",
  };

  return (
    <div
      className={`border rounded-lg p-6 ${colorClasses[color]}`}
      data-testid={testId}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-1">
            {title}
          </p>
          <p className={`text-2xl font-bold ${color === 'primary' ? 'text-primary' : color === 'destructive' ? 'text-destructive' : ''}`}>
            {value.toLocaleString()}
          </p>
        </div>
        <div className="opacity-75">
          {icon}
        </div>
      </div>
    </div>
  );
}

function AdminStatsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="bg-card border border-border rounded-lg p-6 animate-pulse">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-4 w-24 bg-muted rounded" />
              <div className="h-6 w-16 bg-muted rounded" />
            </div>
            <div className="h-6 w-6 bg-muted rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}
