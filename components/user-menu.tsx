"use client";

import { useAuth } from "./auth-provider";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { User, LogOut, FileText, Shield, HelpCircle, Mail, Phone, MessageCircle } from "lucide-react";

export function UserMenu() {
  const { user } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut({ redirect: false });
    router.push("/");
    router.refresh();
  };

  const handleContactClick = (type: 'email' | 'phone' | 'whatsapp') => {
    switch (type) {
      case 'email':
        window.location.href = 'mailto:gfring094@gmail.com';
        break;
      case 'phone':
        window.location.href = 'tel:+919336863929';
        break;
      case 'whatsapp':
        window.open('https://wa.me/919336863929', '_blank');
        break;
    }
  };

  if (!user) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full">
          <User className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium">{user.name || user.email?.split('@')[0] || "User"}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        <DropdownMenuItem onClick={() => router.push("/legal/terms")}>
          <FileText className="mr-2 h-4 w-4" />
          Terms & Conditions
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={() => router.push("/legal/privacy")}>
          <Shield className="mr-2 h-4 w-4" />
          Privacy Policy
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
          Help & Support
        </DropdownMenuLabel>
        
        <DropdownMenuItem onClick={() => handleContactClick('email')}>
          <Mail className="mr-2 h-4 w-4" />
          Email Support
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={() => handleContactClick('phone')}>
          <Phone className="mr-2 h-4 w-4" />
          Call Us
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={() => handleContactClick('whatsapp')}>
          <MessageCircle className="mr-2 h-4 w-4" />
          WhatsApp
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem onClick={handleSignOut}>
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
