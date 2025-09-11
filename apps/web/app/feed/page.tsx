import { Suspense } from "react";
import Header from "../components/Header";
import Feed from "../components/Feed";
import MobileNav from "../components/MobileNav";

export default function FeedPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <Suspense fallback={<div>Loading feed...</div>}>
          <Feed />
        </Suspense>
      </main>
      
      <MobileNav />
    </div>
  );
}
