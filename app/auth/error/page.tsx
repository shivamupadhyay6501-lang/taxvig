"use client";

import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, ArrowLeft, RefreshCw } from "lucide-react";
import { Suspense } from "react";

function AuthErrorContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const error = searchParams.get("error");

  const errorMessages: Record<string, { title: string; description: string; action: string }> = {
    Configuration: {
      title: "Configuration Error",
      description: "There's an issue with the authentication setup. Please contact support or try again later.",
      action: "This usually means environment variables are missing or incorrect."
    },
    AccessDenied: {
      title: "Access Denied",
      description: "You do not have permission to sign in. Please contact an administrator.",
      action: "You may need to be added as an authorized user."
    },
    Verification: {
      title: "Verification Required",
      description: "Please check your email to verify your account before signing in.",
      action: "Check your inbox for a verification link."
    },
    OAuthSignin: {
      title: "OAuth Sign In Error",
      description: "There was an error connecting to the authentication provider.",
      action: "Try signing in again or use a different method."
    },
    OAuthCallback: {
      title: "OAuth Callback Error",
      description: "There was an error during the authentication callback.",
      action: "This might be a temporary issue. Please try again."
    },
    OAuthCreateAccount: {
      title: "Account Creation Error",
      description: "Could not create your account. The email might already be in use.",
      action: "Try signing in instead of signing up."
    },
    EmailCreateAccount: {
      title: "Email Account Error",
      description: "Could not create an account with this email address.",
      action: "The email might already be registered."
    },
    Callback: {
      title: "Callback Error",
      description: "There was an error during the authentication process.",
      action: "Please try signing in again."
    },
    OAuthAccountNotLinked: {
      title: "Account Not Linked",
      description: "This email is already associated with another sign-in method.",
      action: "Try signing in with your original method (email or Google)."
    },
    EmailSignin: {
      title: "Email Sign In Error",
      description: "Could not send sign-in email. Please check your email address.",
      action: "Verify your email address is correct."
    },
    CredentialsSignin: {
      title: "Sign In Failed",
      description: "Invalid email or password. Please check your credentials and try again.",
      action: "Make sure your email and password are correct."
    },
    SessionRequired: {
      title: "Session Required",
      description: "You must be signed in to access this page.",
      action: "Please sign in to continue."
    },
    Default: {
      title: "Authentication Error",
      description: "An unexpected error occurred during authentication.",
      action: "Please try again or contact support if the issue persists."
    }
  };

  const errorInfo = errorMessages[error || "Default"] || errorMessages.Default;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 p-4">
      <Card className="w-full max-w-md border-red-200 shadow-lg">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="h-8 w-8 text-red-600" />
          </div>
          <div>
            <CardTitle className="text-2xl text-red-600">{errorInfo.title}</CardTitle>
            <CardDescription className="text-base mt-2">
              {errorInfo.description}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-800">
              <strong>What to do:</strong> {errorInfo.action}
            </p>
          </div>

          {error === "Configuration" && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>For Developers:</strong> Check your environment variables:
              </p>
              <ul className="text-xs text-yellow-700 mt-2 space-y-1 list-disc list-inside">
                <li>NEXTAUTH_URL is set correctly</li>
                <li>NEXTAUTH_SECRET is configured</li>
                <li>GOOGLE_CLIENT_ID is valid</li>
                <li>GOOGLE_CLIENT_SECRET is valid</li>
                <li>DATABASE_URL is accessible</li>
              </ul>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <Button 
              onClick={() => router.push("/auth/signin")} 
              className="w-full"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>
            <Button 
              onClick={() => router.push("/")} 
              variant="outline"
              className="w-full"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go to Home
            </Button>
          </div>

          {error && (
            <div className="text-center">
              <p className="text-xs text-gray-500">
                Error Code: <code className="bg-gray-100 px-2 py-1 rounded">{error}</code>
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    }>
      <AuthErrorContent />
    </Suspense>
  );
}
