'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useAuth, useFirestore } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { AuthError, signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { doc, setDoc } from "firebase/firestore";


export default function LoginPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [studentEmail, setStudentEmail] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  
  const [alumniEmail, setAlumniEmail] = useState('');
  const [alumniPassword, setAlumniPassword] = useState('');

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
    const sanitizedEmail = email.trim().toLowerCase();

    try {
      await signInWithEmailAndPassword(auth, sanitizedEmail, password);
      toast({
        title: "Success",
        description: "Logged in successfully. Redirecting...",
      });
      // Redirection is handled by AuthHandler
    } catch (e) {
      const err = e as AuthError;

      // Special case: if admin login fails because user not found, create the admin user automatically.
      if ((err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') && sanitizedEmail === 'aswithamasineni25@gmail.com') {
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, sanitizedEmail, password);
            const user = userCredential.user;
            if (user && firestore) {
                // Non-blocking write to Firestore
                setDoc(doc(firestore, "users", user.uid), {
                    id: user.uid,
                    name: 'TPO Admin',
                    email: sanitizedEmail,
                    role: 'admin',
                }).catch(firestoreError => {
                    console.error("Failed to create admin user profile in Firestore:", firestoreError);
                    toast({
                        variant: "destructive",
                        title: "Profile Creation Failed",
                        description: "Your account was created but we couldn't save the profile. Please log out and try again.",
                    });
                });
            }
            toast({
                title: "Admin Account Created",
                description: "Logged in successfully. Redirecting...",
            });
            // AuthHandler will handle redirection
        } catch (creationError: any) {
            let toastMessage = 'Could not create admin account automatically.';
            let formError = 'An unexpected error occurred during admin account creation.';
            if (creationError.code === 'auth/weak-password') {
                toastMessage = 'The provided password is too weak.';
                formError = 'The password must be at least 6 characters long.';
            } else if (creationError.code === 'auth/email-already-in-use') {
                toastMessage = 'Invalid credentials.';
                formError = 'Invalid credentials. Please double-check and try again.';
            }
            setError(formError);
            toast({
                variant: "destructive",
                title: "Login Failed",
                description: toastMessage,
            });
        }
      } else {
        // General error handling for students or other admin errors
        let toastMessage = 'Failed to log in. Please try again.';
        let formError = "An unknown error occurred.";

        switch (err.code) {
            case 'auth/user-not-found':
            case 'auth/wrong-password':
            case 'auth/invalid-credential':
              toastMessage = 'Invalid credentials. Please check your email and password.';
              formError = 'Invalid credentials. Please check your email and password.';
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
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  const onStudentSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      handleLogin(studentEmail, studentPassword);
  }

  const onAlumniSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      handleLogin(alumniEmail, alumniPassword);
  }

  const onAdminSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      handleLogin('aswithamasineni25@gmail.com', adminPassword);
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-center">
        <Tabs defaultValue="student" className="w-full max-w-sm" onValueChange={() => setError(null)}>
          <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="student">Student</TabsTrigger>
              <TabsTrigger value="alumni">Alumni</TabsTrigger>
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
                        <div className="flex items-center">
                          <Label htmlFor="password">Password</Label>
                          <Link href="/forgot-password" className="ml-auto inline-block text-xs text-primary hover:underline">
                              Forgot your password?
                          </Link>
                        </div>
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
                  <CardFooter className="flex flex-col gap-4">
                      <Button className="w-full" type="submit" disabled={isLoading}>
                      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Sign In
                      </Button>
                      <div className="text-xs text-center text-gray-700 space-x-2">
                          <span>Don't have an account?</span>
                          <Link href="/signup" className="text-primary hover:underline">
                              Sign up
                          </Link>
                      </div>
                  </CardFooter>
                  </form>
              </Card>
          </TabsContent>
          <TabsContent value="alumni">
              <Card>
                  <form onSubmit={onAlumniSubmit}>
                  <CardHeader>
                      <CardTitle className="text-2xl font-headline">Alumni Login</CardTitle>
                      <CardDescription>
                          Enter your credentials to access the alumni portal.
                      </CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-4">
                      <div className="grid gap-2">
                      <Label htmlFor="alumni-email">Email</Label>
                      <Input 
                          id="alumni-email" 
                          type="email" 
                          placeholder="you@example.com"
                          required 
                          value={alumniEmail}
                          onChange={(e) => setAlumniEmail(e.target.value)}
                          disabled={isLoading}
                      />
                      </div>
                      <div className="grid gap-2">
                        <div className="flex items-center">
                          <Label htmlFor="alumni-password">Password</Label>
                          <Link href="/forgot-password" className="ml-auto inline-block text-xs text-primary hover:underline">
                            Forgot your password?
                          </Link>
                        </div>
                        <Input 
                            id="alumni-password" 
                            type="password" 
                            required 
                            value={alumniPassword}
                            onChange={(e) => setAlumniPassword(e.target.value)}
                            disabled={isLoading}
                        />
                      </div>
                      {error && <p className="text-sm text-destructive">{error}</p>}
                  </CardContent>
                  <CardFooter className="flex flex-col gap-4">
                      <Button className="w-full" type="submit" disabled={isLoading}>
                      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Sign In
                      </Button>
                      <div className="text-xs text-center text-gray-700 space-x-2">
                          <span>Don't have an alumni account?</span>
                          <Link href="/signup" className="text-primary hover:underline">
                              Sign up
                          </Link>
                      </div>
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
                          value="aswithamasineni25@gmail.com"
                          readOnly
                      />
                      </div>
                      <div className="grid gap-2">
                        <div className="flex items-center">
                          <Label htmlFor="admin-password">Password</Label>
                          <Link href="/forgot-password" className="ml-auto inline-block text-xs text-primary hover:underline">
                            Forgot your password?
                          </Link>
                        </div>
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
                          First-time admin login will create the account.
                      </p>
                  </CardFooter>
                  </form>
              </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
