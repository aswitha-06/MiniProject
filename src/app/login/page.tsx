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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";


export default function LoginPage() {
  const auth = useAuth();
  const { toast } = useToast();
  
  const [studentEmail, setStudentEmail] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  
  const [adminPassword, setAdminPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (email: string, password?: string) => {
    if (!password) {
        setError("Password is required.");
        return;
    }
    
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
          toastMessage = 'Invalid credentials.';
          formError = 'Invalid credentials. Please double-check and try again.';
          if (email.trim().toLowerCase() === 'tpo@srit.ac.in') {
             formError = 'Invalid admin credentials. If you have not created the admin account yet, please use the signup page first.';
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
  
  const onStudentSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      handleLogin(studentEmail, studentPassword);
  }

  const onAdminSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      handleLogin('tpo@srit.ac.in', adminPassword);
  }

  return (
    <div className="flex items-center justify-center">
      <Tabs defaultValue="student" className="w-full max-w-sm" onValueChange={() => setError(null)}>
        <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="student">Student</TabsTrigger>
            <TabsTrigger value="admin">Admin</TabsTrigger>
        </TabsList>
        <TabsContent value="student">
             <Card>
                <form onSubmit={onStudentSubmit}>
                <CardHeader>
                    <CardTitle className="text-2xl font-headline">Student Login</CardTitle>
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
                        placeholder="student@srit.ac.in" 
                        required 
                        value={studentEmail}
                        onChange={(e) => setStudentEmail(e.target.value)}
                        disabled={isLoading}
                    />
                    </div>
                    <div className="grid gap-2">
                    <Label htmlFor="password">Password</Label>
                    <Input 
                        id="password" 
                        type="password" 
                        required 
                        value={studentPassword}
                        onChange={(e) => setStudentPassword(e.target.value)}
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
        </TabsContent>
        <TabsContent value="admin">
             <Card>
                <form onSubmit={onAdminSubmit}>
                <CardHeader>
                    <CardTitle className="text-2xl font-headline">Admin Login</CardTitle>
                    <CardDescription>
                     Enter the admin password to access the dashboard.
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                    <div className="grid gap-2">
                    <Label htmlFor="admin-email">Email</Label>
                    <Input 
                        id="admin-email" 
                        type="email" 
                        value="tpo@srit.ac.in"
                        readOnly
                    />
                    </div>
                    <div className="grid gap-2">
                    <Label htmlFor="admin-password">Password</Label>
                    <Input 
                        id="admin-password" 
                        type="password" 
                        required 
                        placeholder="Enter password"
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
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
                     <p className="mt-4 text-xs text-center text-muted-foreground">
                        To create the admin account, sign up with the admin email.
                    </p>
                </CardFooter>
                </form>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
