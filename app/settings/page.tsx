"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Shield, Palette, Database, Mail } from "lucide-react"

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  // The saved theme is only known in the browser, so wait before showing it
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-green-700 dark:text-green-400">
            Settings
          </h2>
          <p className="text-ink/60 mt-2">Manage your account settings and preferences.</p>
        </div>

        <div className="grid gap-8">
          {/* Security Settings */}
          <div className="rounded-xl bg-ink/5 border border-ink/10 p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="h-10 w-10 rounded-xl flex items-center justify-center bg-green-500/15">
                <Shield className="h-5 w-5 text-green-700 dark:text-green-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-ink">Security</h3>
                <p className="text-ink/60 text-sm">Manage your password and security preferences.</p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-ink/80 mb-2">Current Password</label>
                <Input
                  type="password"
                  placeholder="Enter current password"
                  className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink/80 mb-2">New Password</label>
                <Input
                  type="password"
                  placeholder="Enter new password"
                  className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink/80 mb-2">Confirm New Password</label>
                <Input
                  type="password"
                  placeholder="Confirm new password"
                  className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                />
              </div>
            </div>
            <Button className="rounded-xl mt-6 bg-green-700 hover:bg-green-800 text-white">
              Update Password
            </Button>
          </div>

          {/* Appearance Settings */}
          <div className="rounded-xl bg-ink/5 border border-ink/10 p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="h-10 w-10 rounded-xl flex items-center justify-center bg-green-500/15">
                <Palette className="h-5 w-5 text-green-700 dark:text-green-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-ink">Appearance</h3>
                <p className="text-ink/60 text-sm">Customize the look and feel of your dashboard.</p>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-ink/80 mb-2" htmlFor="theme">Theme</label>
                <Select value={mounted ? theme : undefined} onValueChange={setTheme}>
                  <SelectTrigger id="theme" className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500">
                    <SelectValue placeholder="Select theme" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button className="rounded-xl mt-6 bg-green-700 hover:bg-green-800 text-white">
              Save Preferences
            </Button>
          </div>
        </div>
      </div>

      <Tabs defaultValue="security" className="space-y-6">
        <TabsList className="bg-paper/40 backdrop-blur-md border border-ink/10 rounded-xl p-1 w-full sm:w-auto grid grid-cols-2 sm:grid-cols-4 gap-1">
          <TabsTrigger
            value="security"
            className="rounded-lg data-[state=active]:bg-ink/10 data-[state=active]:text-ink"
          >
            Security
          </TabsTrigger>
          <TabsTrigger
            value="appearance"
            className="rounded-lg data-[state=active]:bg-ink/10 data-[state=active]:text-ink"
          >
            Appearance
          </TabsTrigger>
          <TabsTrigger
            value="backup"
            className="rounded-lg data-[state=active]:bg-ink/10 data-[state=active]:text-ink"
          >
            Backup
          </TabsTrigger>
          <TabsTrigger
            value="integrations"
            className="rounded-lg data-[state=active]:bg-ink/10 data-[state=active]:text-ink"
          >
            Integrations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="security" className="space-y-6">
          <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl flex items-center justify-center bg-red-500/15">
                  <Shield className="h-5 w-5 text-red-700 dark:text-red-400" />
                </div>
                <div>
                  <CardTitle className="text-lg font-semibold">Security Settings</CardTitle>
                  <CardDescription>Manage your account security and privacy</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="current-password">Current Password</Label>
                <Input
                  id="current-password"
                  type="password"
                  placeholder="Enter current password"
                  className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-password">New Password</Label>
                <Input
                  id="new-password"
                  type="password"
                  placeholder="Enter new password"
                  className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm New Password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  placeholder="Confirm new password"
                  className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                />
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg bg-ink/5">
                <div className="space-y-1">
                  <h4 className="font-medium">Two-Factor Authentication</h4>
                  <p className="text-sm text-muted-foreground">Add an extra layer of security to your account</p>
                </div>
                <Switch />
              </div>
              <Button className="rounded-xl bg-green-700 hover:bg-green-800 text-white">
                Update Security
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance" className="space-y-6">
          <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl flex items-center justify-center bg-pink-500/15">
                  <Palette className="h-5 w-5 text-pink-700 dark:text-pink-400" />
                </div>
                <div>
                  <CardTitle className="text-lg font-semibold">Appearance Settings</CardTitle>
                  <CardDescription>Customize the look and feel of your application</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="appearance-theme">Theme</Label>
                <Select value={mounted ? theme : undefined} onValueChange={setTheme}>
                  <SelectTrigger id="appearance-theme" className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-paper/90 backdrop-blur-md border-ink/10">
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Default Currency</Label>
                <Select defaultValue="ghs">
                  <SelectTrigger className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-paper/90 backdrop-blur-md border-ink/10">
                    <SelectItem value="ghs">Ghanaian Cedi (GH₵)</SelectItem>
                    <SelectItem value="usd">US Dollar ($)</SelectItem>
                    <SelectItem value="eur">Euro (€)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="rounded-xl bg-green-700 hover:bg-green-800 text-white">
                Save Appearance
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="backup" className="space-y-6">
          <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl flex items-center justify-center bg-green-500/15">
                  <Database className="h-5 w-5 text-green-700 dark:text-green-400" />
                </div>
                <div>
                  <CardTitle className="text-lg font-semibold">Data Backup & Export</CardTitle>
                  <CardDescription>Manage your data backups and export options</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between p-4 rounded-lg bg-ink/5">
                <div className="space-y-1">
                  <h4 className="font-medium">Automatic Backups</h4>
                  <p className="text-sm text-muted-foreground">Automatically backup your data daily</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="space-y-2">
                <Label htmlFor="backup-frequency">Backup Frequency</Label>
                <Select defaultValue="daily">
                  <SelectTrigger className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-paper/90 backdrop-blur-md border-ink/10">
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-3">
                <h4 className="font-medium">Export Data</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Button variant="outline" className="rounded-xl bg-ink/5 border-ink/10 hover:bg-ink/10">
                    Export Clients
                  </Button>
                  <Button variant="outline" className="rounded-xl bg-ink/5 border-ink/10 hover:bg-ink/10">
                    Export Sales
                  </Button>
                  <Button variant="outline" className="rounded-xl bg-ink/5 border-ink/10 hover:bg-ink/10">
                    Export Payments
                  </Button>
                  <Button variant="outline" className="rounded-xl bg-ink/5 border-ink/10 hover:bg-ink/10">
                    Export All Data
                  </Button>
                </div>
              </div>
              <Button className="rounded-xl bg-green-700 hover:bg-green-800 text-white">
                Create Backup Now
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-6">
          <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl flex items-center justify-center bg-cyan-500/15">
                  <Mail className="h-5 w-5 text-cyan-700 dark:text-cyan-400" />
                </div>
                <div>
                  <CardTitle className="text-lg font-semibold">Third-Party Integrations</CardTitle>
                  <CardDescription>Connect with external services and tools</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg bg-ink/5">
                  <div className="space-y-1">
                    <h4 className="font-medium">Mobile Money API</h4>
                    <p className="text-sm text-muted-foreground">Connect with MTN Mobile Money and Vodafone Cash</p>
                  </div>
                  <Button variant="outline" className="rounded-lg bg-ink/5 border-ink/10 hover:bg-ink/10">
                    Configure
                  </Button>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg bg-ink/5">
                  <div className="space-y-1">
                    <h4 className="font-medium">Email Service</h4>
                    <p className="text-sm text-muted-foreground">Send automated emails and receipts</p>
                  </div>
                  <Button variant="outline" className="rounded-lg bg-ink/5 border-ink/10 hover:bg-ink/10">
                    Configure
                  </Button>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg bg-ink/5">
                  <div className="space-y-1">
                    <h4 className="font-medium">SMS Gateway</h4>
                    <p className="text-sm text-muted-foreground">Send SMS notifications to clients</p>
                  </div>
                  <Button variant="outline" className="rounded-lg bg-ink/5 border-ink/10 hover:bg-ink/10">
                    Configure
                  </Button>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg bg-ink/5">
                  <div className="space-y-1">
                    <h4 className="font-medium">Cloud Storage</h4>
                    <p className="text-sm text-muted-foreground">Sync documents with Google Drive or Dropbox</p>
                  </div>
                  <Button variant="outline" className="rounded-lg bg-ink/5 border-ink/10 hover:bg-ink/10">
                    Configure
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
