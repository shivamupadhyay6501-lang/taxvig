"use client";

import { Settings } from "lucide-react";

export default function SettingsPage() {

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center space-y-4">
        <Settings className="h-16 w-16 mx-auto text-muted-foreground" />
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Coming soon</p>
      </div>
    </div>
  );
}
