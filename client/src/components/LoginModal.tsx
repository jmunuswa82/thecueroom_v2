
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const [handle, setHandle] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const loginMutation = useMutation({
    mutationFn: async (data: { handle: string; password: string }) => {
      const response = await apiRequest('POST', '/api/auth/login', data);
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['/api/auth/me'], data);
      toast({
        title: "Welcome back!",
        description: "You've been logged in successfully."
      });
      onClose();
      setHandle("");
      setPassword("");
    },
    onError: (error: any) => {
      toast({
        title: "Login failed",
        description: error.message || "Invalid credentials",
        variant: "destructive"
      });
    }
  });

  const registerMutation = useMutation({
    mutationFn: async (data: { handle: string; password: string }) => {
      const response = await apiRequest('POST', '/api/auth/register', data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Account created!",
        description: "Please sign in with your new account."
      });
      setIsRegister(false);
      setPassword("");
    },
    onError: (error: any) => {
      toast({
        title: "Registration failed",
        description: error.message || "Could not create account",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!handle || !password) {
      toast({
        title: "Missing fields",
        description: "Please enter both handle and password",
        variant: "destructive"
      });
      return;
    }

    if (isRegister) {
      registerMutation.mutate({ handle, password });
    } else {
      loginMutation.mutate({ handle, password });
    }
  };

  const handleClose = () => {
    onClose();
    setHandle("");
    setPassword("");
    setIsRegister(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-black border-gray-800 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-8 h-8 bg-[#D1E231] rounded-full flex items-center justify-center">
                <span className="text-black font-bold text-sm">C</span>
              </div>
              <span className="text-xl font-semibold">thecueRoom</span>
            </div>
            <p className="text-gray-400 text-sm font-normal">
              {isRegister ? "Create your account" : "Sign in to your account"}
            </p>
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="handle" className="text-gray-300">Handle</Label>
            <Input
              id="handle"
              type="text"
              placeholder="@yourhandle"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              required
              className="bg-gray-900 border-gray-700 text-white placeholder-gray-500"
              data-testid="input-handle"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="password" className="text-gray-300">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="bg-gray-900 border-gray-700 text-white placeholder-gray-500"
              data-testid="input-password"
            />
          </div>
          
          <Button 
            type="submit" 
            className="w-full bg-[#D1E231] text-black hover:bg-[#B8C727] font-medium" 
            disabled={loginMutation.isPending || registerMutation.isPending}
            data-testid="button-submit"
          >
            {loginMutation.isPending || registerMutation.isPending 
              ? (isRegister ? "Creating account..." : "Signing in...") 
              : (isRegister ? "Create Account" : "Sign In")
            }
          </Button>
        </form>
        
        <div className="text-center">
          <p className="text-sm text-gray-400">
            {isRegister ? "Already have an account?" : "New to thecueRoom?"}{" "}
            <button 
              type="button"
              onClick={() => setIsRegister(!isRegister)}
              className="text-[#D1E231] hover:underline"
              data-testid="toggle-mode"
            >
              {isRegister ? "Sign in" : "Create an account"}
            </button>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
