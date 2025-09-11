import { Suspense } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Feed from "./components/Feed";
import Sidebar from "./components/Sidebar";
import MobileNav from "./components/MobileNav";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main>
        <Hero />
        
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Suspense fallback={<div>Loading feed...</div>}>
                <Feed />
              </Suspense>
            </div>
            
            <aside className="lg:col-span-1">
              <Suspense fallback={<div>Loading sidebar...</div>}>
                <Sidebar />
              </Suspense>
            </aside>
          </div>
        </div>
      </main>
      
      <MobileNav />
    </div>
  );
}
