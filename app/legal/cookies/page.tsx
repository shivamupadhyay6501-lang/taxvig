import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <Link href="/">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </Link>

        <Card className="p-8">
          <h1 className="text-4xl font-bold mb-4">Cookie Policy</h1>
          <p className="text-muted-foreground mb-8">Last Updated: January 2026</p>

          <div className="space-y-6">
            <section>
              <h2 className="text-2xl font-bold mb-3">1. What Are Cookies?</h2>
              <p className="text-muted-foreground">
                Cookies are small text files stored on your device to remember your preferences and improve your experience.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">2. How We Use Cookies</h2>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li>Keep you signed in</li>
                <li>Remember your preferences</li>
                <li>Understand platform usage</li>
                <li>Provide security features</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">3. Types of Cookies</h2>
              
              <h3 className="text-xl font-semibold mb-2 mt-4">Essential Cookies (Required)</h3>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li>next-auth.session-token - Authentication</li>
                <li>next-auth.csrf-token - Security</li>
              </ul>

              <h3 className="text-xl font-semibold mb-2 mt-4">Functional Cookies (Optional)</h3>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li>user-preferences - Remember settings</li>
                <li>client-filter - Last selected client</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">4. Third-Party Cookies</h2>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li>Google OAuth - Authentication</li>
                <li>Cloudflare - Security and performance</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">5. Control Cookies</h2>
              <p className="text-muted-foreground">
                You can control cookies through your browser settings. Note that disabling essential cookies will prevent you from using the platform.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">6. Contact</h2>
              <p className="text-muted-foreground">
                Questions about cookies: privacy@taxvig.com
              </p>
            </section>
          </div>
        </Card>
      </div>
    </div>
  );
}
