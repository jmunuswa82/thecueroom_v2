"use client";

import { useQuery } from "@tanstack/react-query";
import { Button } from "@thecueroom/ui";
import PostCard from "./PostCard";
import CreatePostModal from "./CreatePostModal";
import { useState } from "react";

export default function Feed() {
  const [showCreatePost, setShowCreatePost] = useState(false);

  const { data: posts, isLoading, error } = useQuery({
    queryKey: ["/api/posts"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-card border border-border rounded-lg p-6 animate-pulse">
            <div className="flex items-center space-x-3 mb-4">
              <div className="h-10 w-10 bg-muted rounded-full" />
              <div className="space-y-2">
                <div className="h-4 w-24 bg-muted rounded" />
                <div className="h-3 w-16 bg-muted rounded" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="h-4 w-full bg-muted rounded" />
              <div className="h-4 w-3/4 bg-muted rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-card border border-destructive/20 rounded-lg p-6 text-center">
        <p className="text-destructive">Failed to load feed. Please try again.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Community Feed</h2>
        <Button onClick={() => setShowCreatePost(true)} data-testid="button-create-post">
          + New Post
        </Button>
      </div>

      <div className="space-y-6">
        {posts?.length === 0 ? (
          <div className="bg-card border border-border rounded-lg p-12 text-center">
            <p className="text-muted-foreground mb-4">No posts yet. Be the first to share something!</p>
            <Button onClick={() => setShowCreatePost(true)} data-testid="button-first-post">
              Create First Post
            </Button>
          </div>
        ) : (
          posts?.map((post: any) => (
            <PostCard key={post.id} post={post} />
          ))
        )}
      </div>

      <CreatePostModal 
        open={showCreatePost} 
        onOpenChange={setShowCreatePost} 
      />
    </div>
  );
}
