import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Heart, MessageCircle, Share2, Send } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

function Feed() {
  const [newPost, setNewPost] = useState("");
  const [newComments, setNewComments] = useState<{[postId: string]: string}>({});
  const [expandedComments, setExpandedComments] = useState<{[postId: string]: boolean}>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: posts, isLoading: isLoadingPosts } = useQuery({
    queryKey: ['/api/posts'],
  });

  const { data: currentUser } = useQuery({
    queryKey: ['/api/auth/me'],
    retry: false,
  });

  const createPostMutation = useMutation({
    mutationFn: async (body: string) => {
      const response = await apiRequest('POST', '/api/posts', { body });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      setNewPost("");
      toast({
        title: "Post created!",
        description: "Your post has been shared with the community."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to create post",
        description: error.message || "Please try again",
        variant: "destructive"
      });
    }
  });

  const createCommentMutation = useMutation({
    mutationFn: async ({ postId, body }: { postId: string; body: string }) => {
      const response = await apiRequest('POST', `/api/posts/${postId}/comments`, { body });
      return response.json();
    },
    onSuccess: (_, { postId }) => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      setNewComments(prev => ({ ...prev, [postId]: "" }));
      toast({
        title: "Comment added!",
        description: "Your comment has been posted."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to add comment",
        description: error.message || "Please try again",
        variant: "destructive"
      });
    }
  });

  const toggleReactionMutation = useMutation({
    mutationFn: async (postId: string) => {
      const response = await apiRequest('POST', `/api/posts/${postId}/reactions`, { kind: 'like' });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      toast({
        title: data.created ? "Post liked!" : "Like removed",
        description: data.created ? "You liked this post." : "You unliked this post."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to react",
        description: error.message || "Please try again",
        variant: "destructive"
      });
    }
  });

  const handleCreatePost = () => {
    if (!newPost.trim()) {
      toast({
        title: "Empty post",
        description: "Please write something before posting",
        variant: "destructive"
      });
      return;
    }
    createPostMutation.mutate(newPost.trim());
  };

  const handleCreateComment = (postId: string) => {
    const commentText = newComments[postId]?.trim();
    if (!commentText) {
      toast({
        title: "Empty comment",
        description: "Please write something before commenting",
        variant: "destructive"
      });
      return;
    }
    createCommentMutation.mutate({ postId, body: commentText });
  };

  const toggleComments = (postId: string) => {
    setExpandedComments(prev => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  };

  const handleReaction = (postId: string) => {
    // Prevent multiple requests for the same post
    if (toggleReactionMutation.isPending) {
      return;
    }
    toggleReactionMutation.mutate(postId);
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="p-6">
            <p className="text-muted-foreground">Please log in to view the feed</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-6">Community Feed</h1>
          
          {/* Post Creation */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Share with the community</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Textarea
                  placeholder="What's happening in the underground scene?"
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  className="min-h-[100px]"
                  data-testid="textarea-new-post"
                />
                <div className="flex justify-between">
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" data-testid="button-add-media">
                      📷 Media
                    </Button>
                    <Button variant="outline" size="sm" data-testid="button-add-location">
                      📍 Location
                    </Button>
                  </div>
                  <Button 
                    onClick={handleCreatePost}
                    disabled={!newPost.trim() || createPostMutation.isPending}
                    data-testid="button-post"
                  >
                    {createPostMutation.isPending ? "Posting..." : "Post"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Posts Feed */}
        <div className="space-y-6">
          {isLoadingPosts ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Loading posts...</p>
            </div>
          ) : posts && Array.isArray(posts) && posts.length > 0 ? (
            posts.map((post: any) => (
              <Card key={post.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback>
                        {post.author?.handle?.slice(0, 2).toUpperCase() || 'UN'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <Link 
                        href={`/profile/${post.author?.handle}`} 
                        className="font-semibold hover:underline"
                      >
                        {post.author?.handle || 'Unknown'}
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="mb-4">{post.body}</p>
                  {post.mediaUrl && (
                    <div className="mb-4">
                      <img 
                        src={post.mediaUrl} 
                        alt="Post media" 
                        className="rounded-lg max-w-full h-auto"
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-6 text-muted-foreground">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className={`flex items-center gap-2 ${(post as any).likedByMe ? 'text-red-500' : ''}`}
                      onClick={() => handleReaction(post.id)}
                      disabled={toggleReactionMutation.isPending}
                      data-testid={`button-like-${post.id}`}
                    >
                      <Heart className={`w-4 h-4 ${(post as any).likedByMe ? 'fill-current' : ''}`} />
                      <span>{post.reactions?.length || 0}</span>
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="flex items-center gap-2" 
                      onClick={() => toggleComments(post.id)}
                      data-testid={`button-comment-${post.id}`}
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{post.comments?.length || 0}</span>
                    </Button>
                    <Button variant="ghost" size="sm" className="flex items-center gap-2" data-testid={`button-share-${post.id}`}>
                      <Share2 className="w-4 h-4" />
                      <span>Share</span>
                    </Button>
                  </div>

                  {/* Comments Section */}
                  {expandedComments[post.id] && (
                    <div className="mt-4 space-y-4">
                      <Separator />
                      
                      {/* Existing Comments */}
                      {post.comments && post.comments.length > 0 && (
                        <div className="space-y-3">
                          {post.comments.map((comment: any) => (
                            <div key={comment.id} className="flex gap-3">
                              <Avatar className="w-8 h-8">
                                <AvatarFallback className="text-xs">
                                  {comment.author?.handle?.slice(0, 2).toUpperCase() || 'UN'}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <div className="bg-muted rounded-lg p-3">
                                  <Link 
                                    href={`/profile/${comment.author?.handle}`} 
                                    className="font-semibold text-sm hover:underline"
                                  >
                                    {comment.author?.handle || 'Unknown'}
                                  </Link>
                                  <p className="text-sm">{comment.body}</p>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                  {new Date(comment.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Comment Creation */}
                      <div className="flex gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="text-xs">
                            {(currentUser as any)?.user?.handle?.slice(0, 2).toUpperCase() || 'ME'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 flex gap-2">
                          <Input
                            placeholder="Write a comment..."
                            value={newComments[post.id] || ""}
                            onChange={(e) => setNewComments(prev => ({
                              ...prev,
                              [post.id]: e.target.value
                            }))}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleCreateComment(post.id);
                              }
                            }}
                            data-testid={`input-comment-${post.id}`}
                          />
                          <Button
                            size="sm"
                            onClick={() => handleCreateComment(post.id)}
                            disabled={!newComments[post.id]?.trim() || createCommentMutation.isPending}
                            data-testid={`button-send-comment-${post.id}`}
                          >
                            <Send className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-muted-foreground">No posts yet. Be the first to share something!</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export default Feed;