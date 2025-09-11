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
