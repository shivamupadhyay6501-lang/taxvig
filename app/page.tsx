"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  CheckCircle2, 
  Zap, 
  Shield, 
  TrendingUp, 
  FileText,
  ArrowRight,
  Sparkles,
  BarChart3,
  AlertTriangle,
  XCircle,
  Upload,
  Download
} from "lucide-react";

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (status !== "loading" && session) {
      router.push("/dashboard");
    }
  }, [session, status, router]);

  if (status === "loading" || !mounted) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center space-y-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full text-primary text-sm font-medium border border-primary/20">
              <Sparkles className="h-4 w-4" />
              <span>AI-Powered GST Reconciliation</span>
            </div>
            
            <h1 className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-primary via-blue-500 to-purple-500 bg-clip-text text-transparent pb-2">
              TaxVig
            </h1>
            
            <p className="text-2xl md:text-3xl text-foreground font-medium">
              Reconcile GST Returns in Minutes
            </p>
            
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Automated reconciliation between Tally and GSTR-2B with intelligent matching, 
              discrepancy detection, and IMS action recommendations.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
            <Button 
              size="lg" 
              className="text-lg px-8 py-6 shadow-lg hover:shadow-xl transition-all duration-300 group"
              onClick={() => router.push("/auth/signup")}
            >
              Start Free Trial - 30 Days
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            
            <Button 
              size="lg" 
              variant="outline"
              className="text-lg px-8 py-6"
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Learn More
            </Button>
          </div>

          <p className="text-sm text-muted-foreground pt-4">
            No credit card required • Unlimited GSTINs • All features included
          </p>
        </div>
      </div>

      {/* IMS Actions Highlight - KILLER FEATURE */}
      <div className="container mx-auto px-4 py-20">
        <Card className="p-12 bg-gradient-to-br from-primary/10 via-blue-500/10 to-purple-500/10 border-primary/20">
          <div className="text-center space-y-6">
            <h2 className="text-4xl font-bold">IMS Actions - One-Click GSTN Compliance</h2>
            
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Automatically generate IMS action JSON files for GSTN portal. 
              Accept, reject, or mark invoices as pending with smart AI recommendations.
            </p>

            <div className="grid md:grid-cols-3 gap-6 pt-8">
              <Card className="p-6 bg-background/50 border-green-500/20">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <CheckCircle2 className="h-8 w-8 text-green-500" />
                  <span className="text-3xl font-bold text-green-500">Accept</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Perfect matches auto-accepted. Claim ITC instantly.
                </p>
              </Card>

              <Card className="p-6 bg-background/50 border-red-500/20">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <XCircle className="h-8 w-8 text-red-500" />
                  <span className="text-3xl font-bold text-red-500">Reject</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Fraudulent invoices rejected. Protect your business.
                </p>
              </Card>

              <Card className="p-6 bg-background/50 border-orange-500/20">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <AlertTriangle className="h-8 w-8 text-orange-500" />
                  <span className="text-3xl font-bold text-orange-500">Pending</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Partial matches marked for review. Manual verification.
                </p>
              </Card>
            </div>

            <div className="flex items-center justify-center gap-4 pt-6">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Upload className="h-4 w-4" />
                <span>Upload to GSTN Portal</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Download className="h-4 w-4" />
                <span>Export JSON Format</span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Features Section */}
      <div id="features" className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">
            Powerful Features
          </h2>
          <p className="text-lg text-muted-foreground">
            Everything you need for GST reconciliation
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
              <Zap className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-3">Lightning Fast V2 Engine</h3>
            <p className="text-muted-foreground">
              Web worker-based reconciliation processes thousands of invoices in seconds.
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
              <CheckCircle2 className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-3">AI Smart Matching</h3>
            <p className="text-muted-foreground">
              Fuzzy matching finds invoices even with typos, date variations, and amount differences.
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
              <TrendingUp className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-3">ITC Recovery</h3>
            <p className="text-muted-foreground">
              Identify missing invoices and potential ITC recovery opportunities automatically.
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-3">Auto Column Mapping</h3>
            <p className="text-muted-foreground">
              Intelligent detection for Tally and GSTR-2B files. Save mappings for reuse.
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
              <BarChart3 className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-3">Detailed Reports</h3>
            <p className="text-muted-foreground">
              Comprehensive reports with perfect matches, partial matches, and discrepancies.
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-3">Secure Storage</h3>
            <p className="text-muted-foreground">
              Encrypted storage in Cloudflare R2 with automatic backups.
            </p>
          </Card>
        </div>
      </div>

      {/* How It Works */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">
            How It Works
          </h2>
          <p className="text-lg text-muted-foreground">
            Get started in 3 simple steps
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-12 max-w-5xl mx-auto">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-2xl font-bold mx-auto">
              1
            </div>
            <h3 className="text-xl font-bold">Upload Files</h3>
            <p className="text-muted-foreground">
              Upload Tally export and GSTR-2B JSON. Auto-detection handles the rest.
            </p>
          </div>

          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-2xl font-bold mx-auto">
              2
            </div>
            <h3 className="text-xl font-bold">AI Reconciliation</h3>
            <p className="text-muted-foreground">
              V2 engine matches invoices with intelligent fuzzy matching.
            </p>
          </div>

          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-2xl font-bold mx-auto">
              3
            </div>
            <h3 className="text-xl font-bold">Export IMS Actions</h3>
            <p className="text-muted-foreground">
              Download GSTN-ready JSON and upload to IMS portal.
            </p>
          </div>
        </div>
      </div>

      {/* Pricing Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full text-primary text-xs font-medium border border-primary/20 mb-6">
            <Sparkles className="h-3 w-3" />
            <span>Limited Time Offer</span>
          </div>
          
          <h2 className="text-4xl font-bold mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-lg text-muted-foreground">
            Choose the plan that fits your CA firm's needs
          </p>
        </div>

        {/* Free Trial Highlight */}
        <Card className="max-w-4xl mx-auto mb-12 p-8 border-primary/20">
          <div className="text-center space-y-4">
            <h3 className="text-3xl font-bold">
              Get 30 Days FREE Unlimited Access
            </h3>
            
            <p className="text-xl text-muted-foreground">
              Sign up now and enjoy unlimited GSTINs, unlimited reconciliations, and all features for 30 days. No credit card required!
            </p>

            <div className="grid md:grid-cols-3 gap-4 pt-6">
              <div className="flex items-center justify-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                <span className="font-medium">Unlimited GSTINs</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                <span className="font-medium">All Features</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                <span className="font-medium">No Credit Card</span>
              </div>
            </div>

            <Button 
              size="lg" 
              className="text-lg px-8 py-6 mt-4"
              onClick={() => router.push("/auth/signup")}
            >
              Start Free Trial Now
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </Card>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-6 max-w-7xl mx-auto">
          <Card className="p-6 text-center">
            <h4 className="text-lg font-bold mb-2">Starter</h4>
            <div className="text-3xl font-bold mb-1">₹99</div>
            <p className="text-sm text-muted-foreground mb-4">/month</p>
            <p className="text-sm font-medium mb-4">1 GSTIN</p>
            <p className="text-xs text-muted-foreground">Perfect for solo CAs</p>
          </Card>

          <Card className="p-6 text-center border-primary shadow-lg scale-105">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <span className="bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">
                Popular
              </span>
            </div>
            <h4 className="text-lg font-bold mb-2">Professional</h4>
            <div className="text-3xl font-bold mb-1">₹299</div>
            <p className="text-sm text-muted-foreground mb-4">/month</p>
            <p className="text-sm font-medium mb-4">10 GSTINs</p>
            <p className="text-xs text-muted-foreground">Best for small firms</p>
          </Card>

          <Card className="p-6 text-center">
            <h4 className="text-lg font-bold mb-2">Business</h4>
            <div className="text-3xl font-bold mb-1">₹399</div>
            <p className="text-sm text-muted-foreground mb-4">/month</p>
            <p className="text-sm font-medium mb-4">50 GSTINs</p>
            <p className="text-xs text-muted-foreground">Growing CA firms</p>
          </Card>

          <Card className="p-6 text-center">
            <h4 className="text-lg font-bold mb-2">Enterprise</h4>
            <div className="text-3xl font-bold mb-1">₹799</div>
            <p className="text-sm text-muted-foreground mb-4">/month</p>
            <p className="text-sm font-medium mb-4">100 GSTINs</p>
            <p className="text-xs text-muted-foreground">Large firms</p>
          </Card>

          <Card className="p-6 text-center">
            <h4 className="text-lg font-bold mb-2">Unlimited</h4>
            <div className="text-3xl font-bold mb-1">₹1,500</div>
            <p className="text-sm text-muted-foreground mb-4">/month</p>
            <p className="text-sm font-medium mb-4">Unlimited</p>
            <p className="text-xs text-muted-foreground">Enterprise scale</p>
          </Card>
        </div>

        <div className="text-center mt-8">
          <p className="text-sm text-muted-foreground">
            All plans include unlimited reconciliations, email support, and data retention
          </p>
        </div>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-4 py-20">
        <Card className="p-12 text-center border-primary/20">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full text-primary text-xs font-medium border border-primary/20 mb-6">
            <Sparkles className="h-3 w-3" />
            <span>Limited Time Offer</span>
          </div>
          
          <h2 className="text-4xl font-bold mb-4">
            Ready to Transform Your GST Reconciliation?
          </h2>
          <p className="text-xl mb-2 text-muted-foreground">
            Start your 30-day free trial today
          </p>
          <p className="text-lg mb-8 text-muted-foreground">
            Unlimited GSTINs • All Features • No Credit Card Required
          </p>
          <Button 
            size="lg" 
            className="text-lg px-8 py-6 shadow-lg"
            onClick={() => router.push("/auth/signup")}
          >
            Start Free Trial Now
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </Card>
      </div>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>© 2026 TaxVig. All rights reserved.</p>
          <div className="flex justify-center gap-6 mt-4">
            <a href="/legal/privacy" className="hover:text-primary transition-colors">Privacy</a>
            <a href="/legal/terms" className="hover:text-primary transition-colors">Terms</a>
            <a href="/legal/cookies" className="hover:text-primary transition-colors">Cookies</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
