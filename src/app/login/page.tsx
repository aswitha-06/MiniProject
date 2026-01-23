'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useAuth } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { AuthError, signInWithEmailAndPassword } from "firebase/auth";

export default function LoginPage() {
  const auth = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const sanitizedEmail = email.trim().toLowerCase();
      await signInWithEmailAndPassword(auth, sanitizedEmail, password);
      toast({
        title: "Success",
        description: "Logged in successfully. Redirecting...",
      });
      // Redirection is handled by AuthHandler
    } catch (e) {
      const err = e as AuthError;
      let toastMessage = 'Failed to log in. Please try again.';
      let formError = "An unknown error occurred.";

      switch (err.code) {
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
          toastMessage = 'Invalid email or password.';
          formError = 'Invalid email or password. Please double-check your credentials.';
          if (email.trim().toLowerCase() === 'tpo@srit.ac.in') {
            formError = 'Invalid admin credentials. If you have not created the admin account yet, please go to the Sign Up page first.';
          }
          break;
        case 'auth/invalid-email':
          toastMessage = 'Invalid Email';
          formError = 'Please enter a valid email address.';
          break;
        default:
          formError = 'Failed to log in. Please try again.';
          break;
      }
      
      setError(formError);
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: toastMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center">
      <Card className="w-full max-w-sm">
        <form onSubmit={handleLogin}>
          <CardHeader>
            <CardTitle className="text-2xl font-headline">Login</CardTitle>
            <CardDescription>
              Enter your credentials to access your account.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="student@example.com" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </CardContent>
          <CardFooter className="flex flex-col">
            <Button className="w-full" type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Sign In
            </Button>
             <p className="mt-4 text-xs text-center text-gray-700">
              {" "}
              Don't have an account?{" "}
              <Link href="/signup" className="text-primary hover:underline">
                Sign up
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
