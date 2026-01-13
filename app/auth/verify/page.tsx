"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");
  
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Invalid verification link");
      return;
    }

    verifyEmail();
  }, [token]);

  const verifyEmail = async () => {
    try {
      const response = await fetch(`/api/auth/verify-email?token=${token}`);
      const data = await response.json();

      if (response.ok) {
        setStatus("success");
        setMessage(data.message);
      } else {
        setStatus("error");
        setMessage(data.error);
      }
    } catch (error) {
      setStatus("error");
      setMessage("Failed to verify email. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          {status === "loading" && (
            <>
              <div className="mx-auto w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center mb-4">
                <Loader2 className="h-6 w-6 text-blue-500 animate-spin" />
              </div>
              <CardTitle>Verifying Email</CardTitle>
              <p className="text-sm text-muted-foreground mt-2">Please wait...</p>
            </>
          )}
          
          {status === "success" && (
            <>
              <div className="mx-auto w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 className="h-6 w-6 text-green-500" />
              </div>
              <CardTitle>Email Verified!</CardTitle>
              <p className="text-sm text-muted-foreground mt-2">{message}</p>
            </>
          )}
          
          {status === "error" && (
            <>
              <div className="mx-auto w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
                <XCircle className="h-6 w-6 text-red-500" />
              </div>
              <CardTitle>Verification Failed</CardTitle>
              <p className="text-sm text-muted-foreground mt-2">{message}</p>
            </>
          )}
        </CardHeader>
        
        {status !== "loading" && (
          <CardContent>
            <Button
              className="w-full"
              onClick={() => router.push(status === "success" ? "/auth/signin" : "/auth/signup")}
            >
              {status === "success" ? "Go to Sign In" : "Back to Sign Up"}
            </Button>
          </CardContent>
        )}
      </Card>
    </div>
  );
}


export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
      <VerifyEmailContent />
    </Suspense>
  );
}
