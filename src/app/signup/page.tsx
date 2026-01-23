'use client';

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useAuth, useFirestore, type UserProfile } from "@/firebase";
import { createUserWithEmailAndPassword, AuthError } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Updated schema for student-only signup
const formSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.preprocess(
    (val) => (typeof val === 'string' ? val.trim().toLowerCase() : val),
    z.string().email({ message: "Please enter a valid email." }).refine(
      (email) => email.endsWith("@srit.ac.in"),
      {
        message: "Only college emails are allowed. Please use your official college email to sign up.",
      }
    )
  ),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  rollNumber: z.string().optional(),
  branch: z.string().optional(),
  year: z.string().optional(),
}).superRefine((data, ctx) => {
    // Student fields are only required if the email is not the admin email
    if (data.email !== 'tpo@srit.ac.in') {
        if (!data.rollNumber || data.rollNumber.length < 1) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Roll number is required.", path: ['rollNumber'] });
        }
        if (!data.branch) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Please select a branch.", path: ['branch'] });
        }
        if (!data.year) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Please select a year.", path: ['year'] });
        }
    }
});


const branches = ["CSE", "CSM", "CAD", "CIV", "MEC", "ECE", "EEE"];
const years = ["1", "2", "3", "4"];

export default function SignupPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      rollNumber: "",
    },
  });

  const emailValue = form.watch("email");

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      if (user && firestore) {
        const isAmin = values.email === 'tpo@srit.ac.in';
        const userProfile: UserProfile = {
          id: user.uid,
          name: values.name,
          email: values.email,
          role: isAmin ? 'admin' : 'student',
        };

        if (!isAmin) {
          userProfile.rollNumber = values.rollNumber;
          userProfile.branch = values.branch;
          userProfile.year = values.year;
        }
        
        const userDocRef = doc(firestore, "users", user.uid);
        await setDoc(userDocRef, userProfile, { merge: true });
      }
      
      toast({
        title: "Account Created",
        description: "You have successfully signed up.",
      });
      // Redirection is handled by AuthHandler
    } catch (e) {
      const err = e as AuthError;
      let errorMessage = "An unknown error occurred.";
      if (err.code === 'auth/email-already-in-use') {
        errorMessage = "This email is already registered.";
      } else {
        errorMessage = "Failed to create an account. Please try again.";
      }
      setError(errorMessage);
      toast({
        variant: "destructive",
        title: "Signup Failed",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex items-center justify-center">
      <Card className="w-full max-w-md">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle className="text-2xl font-headline">Sign Up</CardTitle>
              <CardDescription>
                Create a student account using your official college email.<br/>To create the admin account, use tpo@srit.ac.in
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="John Doe" {...field} disabled={isLoading} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="your-id@srit.ac.in" {...field} disabled={isLoading} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} disabled={isLoading} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {emailValue !== 'tpo@srit.ac.in' && (
                <>
                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="rollNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Roll Number</FormLabel>
                          <FormControl>
                            <Input placeholder="12345" {...field} disabled={isLoading} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="year"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Year</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoading}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a year" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {years.map(year => (
                                <SelectItem key={year} value={year}>{year}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="branch"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Branch</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoading}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a branch" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {branches.map(branch => (
                              <SelectItem key={branch} value={branch}>{branch}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}
              
              {error && <p className="text-sm text-destructive">{error}</p>}
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button className="w-full" type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Account
              </Button>
               <div className="text-xs text-center text-gray-700 space-x-2">
                <span>Already have an account?</span>
                <Link href="/login" className=" text-primary hover:underline">
                  Log in
                </Link>
              </div>
              <div className="relative w-full flex items-center justify-center my-2">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t"></span>
                </div>
                <span className="relative px-2 bg-card text-xs text-muted-foreground">OR</span>
              </div>
              <Button variant="outline" className="w-full" asChild>
                  <Link href="/alumni">Alumni Portal</Link>
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
