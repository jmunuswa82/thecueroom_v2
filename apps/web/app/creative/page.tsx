"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import Header from "../components/Header";
import MobileNav from "../components/MobileNav";
import { Button } from "@thecueroom/ui";
import { ImagePlus, Download, Share } from "lucide-react";

export default function CreativePage() {
  const [prompt, setPrompt] = useState("");
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const { data: recentMemes } = useQuery({
    queryKey: ["/api/creative/memes"],
  });

  const generateMemeMutation = useMutation({
    mutationFn: async (data: { prompt: string }) => {
      const response = await fetch("/api/creative/meme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to generate meme");
      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedImage(data.imageUrl);
    },
  });

  const handleGenerate = () => {
    if (prompt.trim()) {
      generateMemeMutation.mutate({ prompt: prompt.trim() });
    }
  };

  const handleDownload = async () => {
    if (!generatedImage) return;
    
    try {
      const response = await fetch(generatedImage);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'thecueroom-meme.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download image:', error);
    }
  };

  const handleShare = async () => {
    if (!generatedImage) return;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'TheCueRoom Meme',
          text: `Check out this underground meme: ${prompt}`,
          url: generatedImage,
        });
      } catch (error) {
        console.error('Failed to share:', error);
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(generatedImage);
        alert('Image URL copied to clipboard!');
      } catch (error) {
        console.error('Failed to copy to clipboard:', error);
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center space-x-2 mb-8">
            <ImagePlus className="h-6 w-6 text-primary" />
            <h1 className="text-3xl font-bold">AI Meme Creator</h1>
          </div>

          {/* Generation Interface */}
          <div className="bg-card border border-border rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">Create Underground Memes</h2>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="meme-prompt" className="block text-sm font-medium mb-2">
                  Meme Prompt
                </label>
                <textarea
                  id="meme-prompt"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe your underground music meme... e.g., 'When the bass drops at 3AM and you realize you've transcended reality'"
                  className="w-full h-24 p-3 bg-input border border-border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                  data-testid="textarea-meme-prompt"
                />
              </div>

              <Button
                onClick={handleGenerate}
                disabled={!prompt.trim() || generateMemeMutation.isPending}
                className="w-full md:w-auto"
                data-testid="button-generate-meme"
              >
                {generateMemeMutation.isPending ? "Generating..." : "Generate Meme"}
              </Button>

              {generateMemeMutation.error && (
                <div className="text-destructive text-sm">
                  Failed to generate meme. Please try again.
                </div>
              )}
            </div>
          </div>

          {/* Generated Meme Display */}
          {generatedImage && (
            <div className="bg-card border border-border rounded-lg p-6 mb-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Generated Meme</h3>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownload}
                    data-testid="button-download-meme"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleShare}
                    data-testid="button-share-meme"
                  >
                    <Share className="h-4 w-4 mr-2" />
                    Share
                  </Button>
                </div>
              </div>

              <div className="flex justify-center">
                <img
                  src={generatedImage}
                  alt="Generated meme"
                  className="max-w-full h-auto rounded-lg border border-border"
                  data-testid="img-generated-meme"
                />
              </div>

              <div className="mt-4 text-sm text-muted-foreground">
                <strong>Prompt:</strong> {prompt}
              </div>
            </div>
          )}

          {/* Recent Memes Gallery */}
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Community Memes</h3>
            
            {recentMemes?.length === 0 ? (
              <div className="text-center py-12">
                <ImagePlus className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  No community memes yet. Be the first to create one!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {recentMemes?.map((meme: any) => (
                  <div key={meme.id} className="group cursor-pointer" data-testid={`meme-${meme.id}`}>
                    <img
                      src={meme.imageUrl}
                      alt={meme.prompt}
                      className="w-full aspect-square object-cover rounded-lg border border-border group-hover:border-primary transition-colors"
                    />
                    <p className="text-xs text-muted-foreground mt-2 truncate">
                      {meme.prompt}
                    </p>
                  </div>
                )) || 
                // Show placeholder if no data yet
                Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="aspect-square bg-secondary rounded-lg flex items-center justify-center">
                    <span className="text-xs text-muted-foreground">Create memes!</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      
      <MobileNav />
    </div>
  );
}
