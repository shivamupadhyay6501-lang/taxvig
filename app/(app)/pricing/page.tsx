"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Sparkles, Crown, Zap } from "lucide-react";

const pricingPlans = [
  {
    id: "plan_1",
    name: "Starter",
    gstins: 1,
    monthlyPrice: 99,
    yearlyPrice: 990,
    icon: Sparkles,
    features: ["1 GSTIN", "Unlimited Reconciliations", "IMS Actions", "Email Support", "30-day Data Retention"]
  },
  {
    id: "plan_10",
    name: "Professional",
    gstins: 10,
    monthlyPrice: 299,
    yearlyPrice: 2990,
    icon: Zap,
    popular: true,
    features: ["10 GSTINs", "Unlimited Reconciliations", "IMS Actions", "Priority Support", "1-year Data Retention", "Auto-save Mappings"]
  },
  {
    id: "plan_50",
    name: "Business",
    gstins: 50,
    monthlyPrice: 399,
    yearlyPrice: 3990,
    icon: Crown,
    features: ["50 GSTINs", "Unlimited Reconciliations", "IMS Actions", "Priority Support", "2-year Data Retention", "Auto-save Mappings", "Bulk Export"]
  },
  {
    id: "plan_100",
    name: "Enterprise",
    gstins: 100,
    monthlyPrice: 799,
    yearlyPrice: 7990,
    icon: Crown,
    features: ["100 GSTINs", "Unlimited Reconciliations", "IMS Actions", "WhatsApp Support", "5-year Data Retention", "Auto-save Mappings", "Bulk Export", "API Access"]
  },
  {
    id: "unlimited",
    name: "Unlimited",
    gstins: 999999,
    monthlyPrice: 1500,
    yearlyPrice: 11999,
    icon: Crown,
    features: ["Unlimited GSTINs", "Unlimited Reconciliations", "IMS Actions", "Dedicated Support", "Lifetime Data Retention", "All Features", "Custom Integrations"]
  }
];

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");

  const handleContactUs = () => {
    window.location.href = 'mailto:gfring094@gmail.com?subject=TaxVig Subscription Inquiry';
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Free Plan Banner - Always show */}
      <Card className="mb-8 border-green-500 bg-green-500/5">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-green-500" />
                You're on Free Plan
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                Enjoy unlimited reconciliations - all features included!
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-green-500">FREE</div>
              <div className="text-xs text-muted-foreground">Currently Active</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Simple, Transparent Pricing</h1>
        <p className="text-xl text-muted-foreground mb-8">
          Choose the plan that fits your CA firm's needs
        </p>

        {/* Billing Toggle */}
        <div className="inline-flex items-center gap-2 p-2 bg-muted rounded-lg border">
          <button
            onClick={() => setBillingCycle("monthly")}
            className={`px-6 py-2 rounded-md transition-all ${
              billingCycle === "monthly"
                ? "bg-background shadow-sm font-medium border"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle("yearly")}
            className={`px-6 py-2 rounded-md transition-all ${
              billingCycle === "yearly"
                ? "bg-background shadow-sm font-medium border"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Yearly
            <span className="ml-2 text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
              Save 17%
            </span>
          </button>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {/* Free Plan Card - Always show as current plan */}
        <Card className="relative border-green-500 bg-green-500/5 shadow-lg flex flex-col h-full min-h-[520px]">
          <div className="absolute -top-4 left-1/2 -translate-x-1/2">
            <span className="bg-green-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
              Your Current Plan
            </span>
          </div>

          <CardHeader>
            <div className="flex items-center justify-between mb-2">
              <CardTitle className="text-2xl">Free Plan</CardTitle>
              <Sparkles className="h-6 w-6 text-green-500" />
            </div>
            <CardDescription className="text-lg font-semibold">
              Unlimited GSTINs
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col flex-grow">
            <div className="mb-6">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold text-green-600">₹0</span>
                <span className="text-muted-foreground">/month</span>
              </div>
              <p className="text-sm text-green-600 font-semibold mt-1">
                Currently Active
              </p>
            </div>

            <ul className="space-y-3 mb-6 flex-grow">
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                <span className="text-sm">Unlimited GSTINs</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                <span className="text-sm">Unlimited Reconciliations</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                <span className="text-sm">All Features Included</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                <span className="text-sm">Email & WhatsApp Support</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                <span className="text-sm">IMS Actions</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                <span className="text-sm">Auto Column Mapping</span>
              </li>
            </ul>

            <Button className="w-full bg-green-500 hover:bg-green-600 mt-auto" disabled>
              ✓ Active Now
            </Button>
          </CardContent>
        </Card>

        {pricingPlans.map((plan) => {
          const Icon = plan.icon;
          const price = billingCycle === "monthly" ? plan.monthlyPrice : plan.yearlyPrice;

          return (
            <Card
              key={plan.id}
              className={`relative flex flex-col h-full min-h-[520px] ${
                plan.popular ? "border-primary shadow-lg scale-105" : ""
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">
                    Most Popular
                  </span>
                </div>
              )}

              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <CardDescription className="text-lg font-semibold">
                  {plan.gstins === 999999 ? "Unlimited" : plan.gstins} GSTIN{plan.gstins > 1 ? "s" : ""}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-col h-full flex-grow">
                <div className="mb-6">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">₹{price}</span>
                    <span className="text-muted-foreground">
                      /{billingCycle === "monthly" ? "month" : "year"}
                    </span>
                  </div>
                  {billingCycle === "yearly" && (
                    <p className="text-sm text-muted-foreground mt-1">
                      ₹{Math.round(price / 12)}/month billed annually
                    </p>
                  )}
                </div>

                <ul className="space-y-3 mb-6 flex-grow">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={handleContactUs}
                  className="w-full mt-auto cursor-not-allowed opacity-60"
                  variant={plan.popular ? "default" : "outline"}
                  disabled
                >
                  Upgrade
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* FAQ Section */}
      <Card>
        <CardHeader>
          <CardTitle>Frequently Asked Questions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-semibold mb-2">When will paid plans be available?</h4>
            <p className="text-sm text-muted-foreground">
              We're currently in free beta. Paid plans will be available soon. Enjoy unlimited access for now!
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Can I change plans later?</h4>
            <p className="text-sm text-muted-foreground">
              Yes! You can upgrade or downgrade your plan anytime. Contact us for assistance.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">What payment methods do you accept?</h4>
            <p className="text-sm text-muted-foreground">
              We accept UPI, Net Banking, Credit/Debit Cards, and Bank Transfers. Contact us to set up your subscription.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Is there a refund policy?</h4>
            <p className="text-sm text-muted-foreground">
              Yes, we offer a 7-day money-back guarantee if you're not satisfied with the service.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Contact CTA */}
      <div className="text-center mt-12">
        <h3 className="text-2xl font-bold mb-4">Need a Custom Plan?</h3>
        <p className="text-muted-foreground mb-6">
          Contact us for enterprise solutions and custom pricing
        </p>
        <Button onClick={handleContactUs} size="lg">
          Contact Us
        </Button>
      </div>
    </div>
  );
}
