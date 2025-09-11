import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { ArrowLeft, Plus, X, Save } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const profileEditSchema = z.object({
  bio: z.string().max(500, "Bio must be 500 characters or less").optional(),
  links: z.array(z.string().url("Must be a valid URL")).optional(),
  genres: z.array(z.string().min(1, "Genre cannot be empty")).optional(),
});

type ProfileEditForm = z.infer<typeof profileEditSchema>;

// Type for auth response
type AuthUser = {
  id: string;
  handle: string;
  role: string;
  verified: boolean;
};

type AuthResponse = {
  user: AuthUser;
};

type PublicUser = {
  id: string;
  handle: string;
  role: string;
  verified: boolean;
  bio?: string;
  links?: string[];
  genres?: string[];
  createdAt: string;
};

function ProfileEdit() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // States for dynamic arrays
  const [links, setLinks] = useState<string[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [newLink, setNewLink] = useState("");
  const [newGenre, setNewGenre] = useState("");

  const { data: currentUser, isLoading: userLoading } = useQuery<AuthResponse>({
    queryKey: ['/api/auth/me'],
    retry: false,
  });

  const form = useForm<ProfileEditForm>({
    resolver: zodResolver(profileEditSchema),
    defaultValues: {
      bio: "",
      links: [],
      genres: [],
    },
  });

  // Load user's current profile data
  const { data: profileData } = useQuery<PublicUser | null>({
    queryKey: ['/api/users', currentUser?.user?.handle],
    queryFn: async () => {
      if (!currentUser?.user?.handle) return null;
      const response = await fetch(`/api/users/${currentUser.user.handle}`);
      if (!response.ok) throw new Error('Failed to fetch profile');
      return response.json();
    },
    enabled: !!currentUser?.user?.handle,
  });

  // Use useEffect to handle profile data loading
  useEffect(() => {
    if (profileData) {
      form.reset({
        bio: profileData.bio || "",
        links: profileData.links || [],
        genres: profileData.genres || [],
      });
      setLinks(profileData.links || []);
      setGenres(profileData.genres || []);
    }
  }, [profileData, form]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileEditForm) => {
      const response = await apiRequest('PUT', '/api/users/profile', {
        bio: data.bio,
        links: links,
        genres: genres,
      });
      return response.json();
    },
    onSuccess: (updatedUser) => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', currentUser?.user?.handle] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      toast({
        title: "Profile updated!",
        description: "Your profile has been successfully updated."
      });
      navigate(`/profile/${currentUser?.user?.handle}`);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to update profile",
        description: error.message || "Please try again",
        variant: "destructive"
      });
    }
  });

  const addLink = () => {
    if (newLink.trim() && links.length < 5) {
      try {
        new URL(newLink); // Validate URL
        setLinks([...links, newLink.trim()]);
        setNewLink("");
      } catch {
        toast({
          title: "Invalid URL",
          description: "Please enter a valid URL",
          variant: "destructive"
        });
      }
    }
  };

  const removeLink = (index: number) => {
    setLinks(links.filter((_, i) => i !== index));
  };

  const addGenre = () => {
    if (newGenre.trim() && !genres.includes(newGenre.trim()) && genres.length < 10) {
      setGenres([...genres, newGenre.trim()]);
      setNewGenre("");
    }
  };

  const removeGenre = (index: number) => {
    setGenres(genres.filter((_, i) => i !== index));
  };

  const onSubmit = (data: ProfileEditForm) => {
    updateProfileMutation.mutate(data);
  };

  if (userLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <Card>
            <CardContent className="p-8 text-center">
              <h1 className="text-2xl font-semibold mb-2">Access Denied</h1>
              <p className="text-muted-foreground mb-4">
                You need to be logged in to edit your profile.
              </p>
              <Button asChild data-testid="button-login">
                <Link href="/login">Log In</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="sm" asChild data-testid="button-back-profile">
            <Link href={`/profile/${currentUser.user.handle}`}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Profile
            </Link>
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Edit Profile</CardTitle>
            <CardDescription>
              Update your profile information to help others discover and connect with you.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                {/* Bio Section */}
                <FormField
                  control={form.control}
                  name="bio"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bio</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Tell people about yourself, your music style, and what makes you unique..."
                          className="min-h-[120px]"
                          {...field}
                          data-testid="textarea-bio"
                        />
                      </FormControl>
                      <FormDescription>
                        Share your story and music journey. Maximum 500 characters.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Genres Section */}
                <div className="space-y-4">
                  <div>
                    <FormLabel>Genres</FormLabel>
                    <FormDescription>
                      Add genres that describe your music style. Maximum 10 genres.
                    </FormDescription>
                  </div>
                  
                  {/* Current Genres */}
                  {genres.length > 0 && (
                    <div className="flex flex-wrap gap-2" data-testid="current-genres">
                      {genres.map((genre, index) => (
                        <Badge key={index} variant="secondary" className="pr-1">
                          {genre}
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-4 w-4 p-0 ml-1 hover:bg-destructive hover:text-destructive-foreground"
                            onClick={() => removeGenre(index)}
                            data-testid={`remove-genre-${index}`}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </Badge>
                      ))}
                    </div>
                  )}

                  {/* Add Genre */}
                  {genres.length < 10 && (
                    <div className="flex gap-2">
                      <Input
                        placeholder="e.g., Techno, House, Ambient"
                        value={newGenre}
                        onChange={(e) => setNewGenre(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addGenre();
                          }
                        }}
                        data-testid="input-new-genre"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addGenre}
                        disabled={!newGenre.trim() || genres.includes(newGenre.trim())}
                        data-testid="button-add-genre"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>

                {/* Links Section */}
                <div className="space-y-4">
                  <div>
                    <FormLabel>Social Links</FormLabel>
                    <FormDescription>
                      Add your website, SoundCloud, Bandcamp, or other links. Maximum 5 links.
                    </FormDescription>
                  </div>
                  
                  {/* Current Links */}
                  {links.length > 0 && (
                    <div className="space-y-2" data-testid="current-links">
                      {links.map((link, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 border rounded">
                          <div className="flex-1 text-sm truncate">
                            <a 
                              href={link} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline"
                            >
                              {link}
                            </a>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeLink(index)}
                            className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                            data-testid={`remove-link-${index}`}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Link */}
                  {links.length < 5 && (
                    <div className="flex gap-2">
                      <Input
                        placeholder="https://soundcloud.com/your-profile"
                        value={newLink}
                        onChange={(e) => setNewLink(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addLink();
                          }
                        }}
                        data-testid="input-new-link"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addLink}
                        disabled={!newLink.trim()}
                        data-testid="button-add-link"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <div className="flex justify-end gap-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    asChild
                    data-testid="button-cancel"
                  >
                    <Link href={`/profile/${currentUser.user.handle}`}>
                      Cancel
                    </Link>
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={updateProfileMutation.isPending}
                    data-testid="button-save-profile"
                  >
                    {updateProfileMutation.isPending ? (
                      <>Saving...</>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Save Profile
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default ProfileEdit;