import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function TermsPage() {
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
          <h1 className="text-4xl font-bold mb-4">Terms of Service</h1>
          <p className="text-muted-foreground mb-8">Last Updated: January 2026</p>

          <div className="space-y-6">
            <section>
              <h2 className="text-2xl font-bold mb-3">1. Acceptance of Terms</h2>
              <p className="text-muted-foreground">
                By using TaxVig, you agree to these terms. If you do not agree, do not use the service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">2. Service Description</h2>
              <p className="text-muted-foreground mb-3">TaxVig provides:</p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li>GST reconciliation between Tally and GSTR-2B</li>
                <li>Discrepancy identification</li>
                <li>IMS action recommendations</li>
                <li>Report generation</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">3. User Responsibilities</h2>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li>Provide accurate data</li>
                <li>Maintain account security</li>
                <li>Verify reconciliation results</li>
                <li>Comply with applicable laws</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">4. Prohibited Activities</h2>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li>Upload malicious files</li>
                <li>Attempt to breach security</li>
                <li>Use for illegal activities</li>
                <li>Impersonate others</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">5. Limitation of Liability</h2>
              <p className="text-muted-foreground">
                TaxVig is a tool to assist with GST reconciliation. You are responsible for final decisions and compliance. We are not liable for errors in reconciliation results or tax penalties.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">6. Contact</h2>
              <p className="text-muted-foreground">
                For questions: legal@taxvig.com
              </p>
            </section>
          </div>
        </Card>
      </div>
    </div>
  );
}
