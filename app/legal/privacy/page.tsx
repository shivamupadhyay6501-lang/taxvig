import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function PrivacyPage() {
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
          <h1 className="text-4xl font-bold mb-4">Privacy Policy</h1>
          <p className="text-muted-foreground mb-8">Last Updated: January 2026</p>

          <div className="space-y-6">
            <section>
              <h2 className="text-2xl font-bold mb-3">1. Information We Collect</h2>
              <p className="text-muted-foreground mb-3">We collect information you provide directly:</p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li>Account information (name, email)</li>
                <li>Business information (company name, GSTIN)</li>
                <li>Financial data (Tally exports, GSTR-2B data)</li>
                <li>Google OAuth credentials (email, profile)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">2. How We Use Your Information</h2>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li>Provide GST reconciliation services</li>
                <li>Process and analyze your financial data</li>
                <li>Authenticate your account</li>
                <li>Send important notifications</li>
                <li>Improve our platform</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">3. Data Storage</h2>
              <p className="text-muted-foreground mb-3">Your data is stored securely:</p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li>Database: Neon PostgreSQL (encrypted at rest)</li>
                <li>File Storage: Cloudflare R2 (encrypted)</li>
                <li>HTTPS encryption for all data transmission</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">4. Data Sharing</h2>
              <p className="text-muted-foreground">
                We DO NOT sell your data. We only share data with service providers necessary for platform operation (Google OAuth, Cloudflare, Neon).
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">5. Your Rights</h2>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li>Access your data</li>
                <li>Correct inaccurate data</li>
                <li>Delete your account and data</li>
                <li>Export your data</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">6. Contact</h2>
              <p className="text-muted-foreground">
                For privacy questions: privacy@taxvig.com
              </p>
            </section>
          </div>
        </Card>
      </div>
    </div>
  );
}
