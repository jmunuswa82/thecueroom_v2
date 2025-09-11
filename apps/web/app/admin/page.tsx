import { Suspense } from "react";
import Header from "../components/Header";
import AdminConsole from "../components/AdminConsole";
import AdminStats from "../components/AdminStats";
import MobileNav from "../components/MobileNav";
import { ShieldAlert } from "lucide-react";

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center space-x-2 mb-8">
          <ShieldAlert className="h-6 w-6 text-destructive" />
          <h1 className="text-3xl font-bold text-destructive">Admin Console</h1>
          <div className="ml-4 text-sm text-muted-foreground">
            Moderating the underground since 2024
          </div>
        </div>

        <Suspense fallback={<AdminSkeleton />}>
          <div className="space-y-8">
            <AdminStats />
            <AdminConsole />
          </div>
        </Suspense>
      </main>
      
      <MobileNav />
    </div>
  );
}

function AdminSkeleton() {
  return (
    <div className="space-y-8">
      {/* Stats skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-card border border-border rounded-lg p-4 animate-pulse">
            <div className="h-4 w-24 bg-muted rounded mb-2" />
            <div className="h-8 w-16 bg-muted rounded" />
          </div>
        ))}
      </div>

      {/* Console skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-card border border-border rounded-lg p-6 animate-pulse">
          <div className="h-6 w-48 bg-muted rounded mb-4" />
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between bg-muted/20 rounded-lg p-3">
                <div className="flex items-center space-x-3">
                  <div className="h-8 w-8 bg-muted rounded-full" />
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
            ))}
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 animate-pulse">
          <div className="h-6 w-32 bg-muted rounded mb-4" />
          <div className="space-y-3">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="bg-muted/20 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="h-4 w-32 bg-muted rounded" />
                  <div className="h-3 w-16 bg-muted rounded" />
                </div>
                <div className="h-3 w-full bg-muted rounded mb-2" />
                <div className="flex items-center justify-between">
                  <div className="h-3 w-24 bg-muted rounded" />
                  <div className="flex space-x-2">
                    <div className="h-6 w-12 bg-muted rounded" />
                    <div className="h-6 w-20 bg-muted rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
"use client";

import { useQuery } from "@tanstack/react-query";
import Header from "../components/Header";
import MobileNav from "../components/MobileNav";
import { Button } from "@thecueroom/ui";
import { Shield, Users, Flag, BarChart3, Settings, AlertTriangle } from "lucide-react";

export default function AdminPage() {
  const { data: stats } = useQuery({
    queryKey: ["/api/admin/stats"],
  });

  const { data: reports } = useQuery({
    queryKey: ["/api/admin/reports"],
  });

  const { data: users } = useQuery({
    queryKey: ["/api/admin/users"],
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8 flex items-center space-x-3">
            <Shield className="h-8 w-8 text-destructive" />
            <div>
              <h1 className="text-3xl font-bold">Admin Console</h1>
              <p className="text-muted-foreground">
                Manage community, monitor content, and maintain platform integrity
              </p>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center space-x-2 mb-2">
                <Users className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Total Users</span>
              </div>
              <p className="text-2xl font-bold" data-testid="stat-total-users">
                {stats?.totalUsers || 0}
              </p>
            </div>

            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center space-x-2 mb-2">
                <Flag className="h-5 w-5 text-destructive" />
                <span className="text-sm font-medium">Open Reports</span>
              </div>
              <p className="text-2xl font-bold" data-testid="stat-open-reports">
                {stats?.openReports || 0}
              </p>
            </div>

            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center space-x-2 mb-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Posts Today</span>
              </div>
              <p className="text-2xl font-bold" data-testid="stat-posts-today">
                {stats?.postsToday || 0}
              </p>
            </div>

            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center space-x-2 mb-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                <span className="text-sm font-medium">Pending Verifications</span>
              </div>
              <p className="text-2xl font-bold" data-testid="stat-pending-verifications">
                {stats?.pendingVerifications || 0}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recent Reports */}
            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                <Flag className="h-5 w-5 text-destructive" />
                <span>Recent Reports</span>
              </h3>

              {reports?.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No pending reports
                </p>
              ) : (
                <div className="space-y-3">
                  {reports?.slice(0, 5).map((report: any) => (
                    <div key={report.id} className="border border-border rounded-lg p-3" data-testid={`report-${report.id}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="text-sm font-medium" data-testid={`report-reason-${report.id}`}>
                            {report.reason}
                          </p>
                          <p className="text-xs text-muted-foreground" data-testid={`report-target-${report.id}`}>
                            {report.targetType}: {report.targetId}
                          </p>
                        </div>
                        <Button size="sm" variant="destructive" data-testid={`report-review-${report.id}`}>
                          Review
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <Button variant="outline" className="w-full mt-4" data-testid="button-view-all-reports">
                View All Reports
              </Button>
            </div>

            {/* User Management */}
            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                <Users className="h-5 w-5 text-primary" />
                <span>User Management</span>
              </h3>

              {users?.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No users found
                </p>
              ) : (
                <div className="space-y-3">
                  {users?.slice(0, 5).map((user: any) => (
                    <div key={user.id} className="flex items-center justify-between border border-border rounded-lg p-3" data-testid={`user-${user.id}`}>
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
                          <span className="text-xs font-medium">
                            {user.handle?.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium" data-testid={`user-handle-${user.id}`}>
                            @{user.handle}
                          </p>
                          <p className="text-xs text-muted-foreground" data-testid={`user-status-${user.id}`}>
                            {user.verified ? 'Verified' : 'Unverified'}
                          </p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" data-testid={`user-manage-${user.id}`}>
                        Manage
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              <Button variant="outline" className="w-full mt-4" data-testid="button-view-all-users">
                View All Users
              </Button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-8 bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
              <Settings className="h-5 w-5 text-primary" />
              <span>Quick Actions</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button variant="outline" className="h-12" data-testid="button-broadcast-message">
                Broadcast Message
              </Button>
              <Button variant="outline" className="h-12" data-testid="button-content-moderation">
                Content Moderation
              </Button>
              <Button variant="outline" className="h-12" data-testid="button-system-settings">
                System Settings
              </Button>
            </div>
          </div>
        </div>
      </main>
      
      <MobileNav />
    </div>
  );
}
