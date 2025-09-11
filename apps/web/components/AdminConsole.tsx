"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@thecueroom/ui";
import { UserCheck, Flag, Clock, Eye, Gavel } from "lucide-react";
import { formatRelativeTime } from "@thecueroom/utils";

export default function AdminConsole() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <VerificationQueue />
      <ReportsQueue />
    </div>
  );
}

function VerificationQueue() {
  const queryClient = useQueryClient();
  
  const { data: pendingVerifications, isLoading } = useQuery({
    queryKey: ["/api/admin/verify"],
  });

  const verifyMutation = useMutation({
    mutationFn: async ({ userId, action, reason }: { userId: string; action: "approve" | "reject"; reason?: string }) => {
      const response = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, action, reason }),
      });
      if (!response.ok) throw new Error("Verification failed");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/verify"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
    },
  });

  const handleApprove = (userId: string) => {
    verifyMutation.mutate({ userId, action: "approve" });
  };

  const handleReject = (userId: string, reason?: string) => {
    verifyMutation.mutate({ userId, action: "reject", reason });
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
        <UserCheck className="h-5 w-5 text-primary" />
        <span>Artist Verification Queue</span>
      </h3>

      {isLoading ? (
        <VerificationSkeleton />
      ) : (
        <div className="space-y-3">
          {pendingVerifications?.length === 0 ? (
            <div className="text-center py-8">
              <UserCheck className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                No pending verifications
              </p>
            </div>
          ) : (
            // Mock data for demonstration
            [
              {
                id: "550e8400-e29b-41d4-a716-446655440010",
                handle: "newproducer24",
                email: "newproducer@email.com",
                bio: "Techno producer from Bangalore, been making music for 5 years",
                genres: ["techno", "minimal"],
                createdAt: new Date("2024-12-10T10:00:00Z"),
              },
              {
                id: "550e8400-e29b-41d4-a716-446655440011", 
                handle: "technoqueen",
                email: "technoqueen@email.com",
                bio: "Underground house DJ, regular at local venues",
                genres: ["house", "deep house"],
                createdAt: new Date("2024-12-09T15:30:00Z"),
              },
            ].map((request) => (
              <VerificationCard
                key={request.id}
                request={request}
                onApprove={() => handleApprove(request.id)}
                onReject={() => handleReject(request.id, "Did not meet verification criteria")}
                isProcessing={verifyMutation.isPending}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}

function VerificationCard({
  request,
  onApprove,
  onReject,
  isProcessing,
}: {
  request: any;
  onApprove: () => void;
  onReject: () => void;
  isProcessing: boolean;
}) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="bg-secondary/20 border border-border rounded-lg p-4" data-testid={`verification-${request.id}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
            <span className="text-xs font-medium text-primary">
              {request.handle.slice(1, 3).toUpperCase()}
            </span>
          </div>
          <div>
            <p className="font-medium text-sm" data-testid={`text-handle-${request.id}`}>
              @{request.handle}
            </p>
            <p className="text-xs text-muted-foreground" data-testid={`text-email-${request.id}`}>
              {request.email}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowDetails(!showDetails)}
            data-testid={`button-details-${request.id}`}
          >
            <Eye className="h-4 w-4" />
          </Button>
          <div className="flex space-x-2">
            <Button
              size="sm"
              onClick={onApprove}
              disabled={isProcessing}
              data-testid={`button-approve-${request.id}`}
            >
              Approve
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={onReject}
              disabled={isProcessing}
              data-testid={`button-reject-${request.id}`}
            >
              Reject
            </Button>
          </div>
        </div>
      </div>

      {showDetails && (
        <div className="mt-3 pt-3 border-t border-border text-sm">
          <div className="space-y-2">
            <div>
              <span className="font-medium">Bio:</span>
              <p className="text-muted-foreground mt-1">{request.bio}</p>
            </div>
            <div>
              <span className="font-medium">Genres:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {request.genres?.map((genre: string, index: number) => (
                  <span
                    key={index}
                    className="text-xs px-2 py-1 bg-primary/20 text-primary rounded"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <span className="font-medium">Applied:</span>
              <span className="text-muted-foreground ml-2">
                {formatRelativeTime(request.createdAt)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ReportsQueue() {
  const { data: reports, isLoading } = useQuery({
    queryKey: ["/api/admin/reports"],
  });

  const mockReports = [
    {
      id: "report-1",
      reason: "Inappropriate Content",
      description: "Post contains mainstream content violation",
      createdAt: new Date("2024-12-11T16:00:00Z"),
      reporter: { handle: "moderator1" },
      entityType: "post",
      entityId: "post-123",
    },
    {
      id: "report-2", 
      reason: "Spam/Self-Promotion",
      description: "User posting excessive self-promotional content",
      createdAt: new Date("2024-12-11T13:00:00Z"),
      reporter: { handle: "community_watch" },
      entityType: "user",
      entityId: "user-456",
    },
  ];

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
        <Flag className="h-5 w-5 text-destructive" />
        <span>Content Reports</span>
      </h3>

      {isLoading ? (
        <ReportsSkeleton />
      ) : (
        <div className="space-y-3">
          {mockReports.length === 0 ? (
            <div className="text-center py-8">
              <Flag className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                No active reports
              </p>
            </div>
          ) : (
            mockReports.map((report) => (
              <ReportCard key={report.id} report={report} />
            ))
          )}
        </div>
      )}
    </div>
  );
}

function ReportCard({ report }: { report: any }) {
  const [showActions, setShowActions] = useState(false);

  return (
    <div className="bg-secondary/20 border border-destructive/20 rounded-lg p-4" data-testid={`report-${report.id}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-destructive" data-testid={`text-reason-${report.id}`}>
          {report.reason}
        </span>
        <div className="flex items-center space-x-2 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          <time data-testid={`text-time-${report.id}`}>
            {formatRelativeTime(report.createdAt)}
          </time>
        </div>
      </div>

      <p className="text-sm text-muted-foreground mb-2" data-testid={`text-description-${report.id}`}>
        {report.description}
      </p>

      <div className="flex items-center justify-between">
        <div className="text-xs text-muted-foreground">
          <span>Reported by: </span>
          <span className="font-medium" data-testid={`text-reporter-${report.id}`}>
            @{report.reporter.handle}
          </span>
          <span className="ml-2 px-2 py-1 bg-muted rounded text-xs">
            {report.entityType}
          </span>
        </div>

        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowActions(!showActions)}
            data-testid={`button-review-${report.id}`}
          >
            <Eye className="h-4 w-4 mr-1" />
            Review
          </Button>
          <Button
            variant="outline"
            size="sm"
            data-testid={`button-action-${report.id}`}
          >
            <Gavel className="h-4 w-4 mr-1" />
            Take Action
          </Button>
        </div>
      </div>

      {showActions && (
        <div className="mt-3 pt-3 border-t border-border">
          <div className="flex space-x-2">
            <Button size="sm" variant="destructive">
              Remove Content
            </Button>
            <Button size="sm" variant="outline">
              Warn User
            </Button>
            <Button size="sm" variant="ghost">
              Dismiss Report
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function VerificationSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 2 }).map((_, i) => (
        <div key={i} className="bg-secondary/20 border border-border rounded-lg p-4 animate-pulse">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-muted rounded-full" />
              <div className="space-y-1">
                <div className="h-4 w-24 bg-muted rounded" />
                <div className="h-3 w-32 bg-muted rounded" />
              </div>
            </div>
            <div className="flex space-x-2">
              <div className="h-6 w-16 bg-muted rounded" />
              <div className="h-6 w-16 bg-muted rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ReportsSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 2 }).map((_, i) => (
        <div key={i} className="bg-secondary/20 border border-destructive/20 rounded-lg p-4 animate-pulse">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="h-4 w-32 bg-muted rounded" />
              <div className="h-3 w-16 bg-muted rounded" />
            </div>
            <div className="h-3 w-full bg-muted rounded" />
            <div className="flex items-center justify-between">
              <div className="h-3 w-24 bg-muted rounded" />
              <div className="flex space-x-2">
                <div className="h-6 w-16 bg-muted rounded" />
                <div className="h-6 w-20 bg-muted rounded" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
