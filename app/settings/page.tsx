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
import { Textarea } from "@/components/ui/textarea"
import { User, Bell, Shield, Palette, Database, Mail } from "lucide-react"

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  // The saved theme is only known in the browser, so wait before showing it
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: true,
  })

  const [profile, setProfile] = useState({
    name: "John Doe",
          email: "john@campsinputs.com",
    phone: "+233 24 123 4567",
    company: "Camp's Inputs Distribution",
  })

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-800 dark:from-green-400 dark:to-emerald-600">
            Settings
          </h2>
          <p className="text-ink/60 mt-2">Manage your account settings and preferences.</p>
        </div>

        <div className="grid gap-8">
          {/* Profile Settings */}
          <div className="rounded-xl bg-ink/5 border border-ink/10 p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-600/20 flex items-center justify-center">
                <User className="h-5 w-5 text-green-700 dark:text-green-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-ink">Profile Information</h3>
                <p className="text-ink/60 text-sm">Update your personal information and contact details.</p>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-ink/80 mb-2">Full Name</label>
                <Input
                  placeholder="Enter your full name"
                  className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink/80 mb-2">Email</label>
                <Input
                  type="email"
                  placeholder="Enter your email"
                  className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink/80 mb-2">Phone</label>
                <Input
                  placeholder="Enter your phone number"
                  className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink/80 mb-2">Company</label>
                <Input
                  placeholder="Enter your company name"
                  className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink/80 mb-2">Position</label>
                <Input
                  placeholder="Enter your position"
                  className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                />
              </div>
            </div>
            <Button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-xl mt-6">
              Save Changes
            </Button>
          </div>

          {/* Security Settings */}
          <div className="rounded-xl bg-ink/5 border border-ink/10 p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-600/20 flex items-center justify-center">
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
            <Button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-xl mt-6">
              Update Password
            </Button>
          </div>

          {/* Appearance Settings */}
          <div className="rounded-xl bg-ink/5 border border-ink/10 p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-600/20 flex items-center justify-center">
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
              <div>
                <label className="block text-sm font-medium text-ink/80 mb-2">Language</label>
                <Select>
                  <SelectTrigger className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="es">Spanish</SelectItem>
                    <SelectItem value="fr">French</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-ink/80 mb-2">Date Format</label>
                <Select>
                  <SelectTrigger className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500">
                    <SelectValue placeholder="Select date format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mm/dd/yyyy">MM/DD/YYYY</SelectItem>
                    <SelectItem value="dd/mm/yyyy">DD/MM/YYYY</SelectItem>
                    <SelectItem value="yyyy-mm-dd">YYYY-MM-DD</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-xl mt-6">
              Save Preferences
            </Button>
          </div>

          {/* Notification Settings */}
          <div className="rounded-xl bg-ink/5 border border-ink/10 p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-600/20 flex items-center justify-center">
                <Bell className="h-5 w-5 text-green-700 dark:text-green-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-ink">Notifications</h3>
                <p className="text-ink/60 text-sm">Configure how you receive notifications.</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-ink font-medium">Email Notifications</h4>
                  <p className="text-ink/60 text-sm">Receive notifications via email</p>
                </div>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-ink font-medium">Push Notifications</h4>
                  <p className="text-ink/60 text-sm">Receive push notifications in your browser</p>
                </div>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-ink font-medium">Sales Alerts</h4>
                  <p className="text-ink/60 text-sm">Get notified when new sales are made</p>
                </div>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-ink font-medium">Payment Reminders</h4>
                  <p className="text-ink/60 text-sm">Receive reminders for pending payments</p>
                </div>
                <Switch />
              </div>
            </div>
            <div className="mt-6">
              <label className="block text-sm font-medium text-ink/80 mb-2">Notification Frequency</label>
              <Select>
                <SelectTrigger className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500">
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="instant">Instant</SelectItem>
                  <SelectItem value="daily">Daily Digest</SelectItem>
                  <SelectItem value="weekly">Weekly Summary</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-xl mt-6">
              Save Notification Settings
            </Button>
          </div>
        </div>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="bg-paper/40 backdrop-blur-md border border-ink/10 rounded-xl p-1 w-full sm:w-auto grid grid-cols-2 sm:grid-cols-6 gap-1">
          <TabsTrigger
            value="profile"
            className="rounded-lg data-[state=active]:bg-ink/10 data-[state=active]:text-ink"
          >
            Profile
          </TabsTrigger>
          <TabsTrigger
            value="notifications"
            className="rounded-lg data-[state=active]:bg-ink/10 data-[state=active]:text-ink"
          >
            Notifications
          </TabsTrigger>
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

        <TabsContent value="profile" className="space-y-6">
          <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-600/20 flex items-center justify-center">
                  <User className="h-5 w-5 text-green-700 dark:text-green-400" />
                </div>
                <div>
                  <CardTitle className="text-lg font-semibold">Profile Information</CardTitle>
                  <CardDescription>Update your personal and business information</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company">Company Name</Label>
                  <Input
                    id="company"
                    value={profile.company}
                    onChange={(e) => setProfile({ ...profile, company: e.target.value })}
                    className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  placeholder="Tell us about yourself and your business..."
                  className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                />
              </div>
              <Button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-xl">
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-600/20 flex items-center justify-center">
                  <Bell className="h-5 w-5 text-blue-700 dark:text-blue-400" />
                </div>
                <div>
                  <CardTitle className="text-lg font-semibold">Notification Preferences</CardTitle>
                  <CardDescription>Choose how you want to be notified about important events</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg bg-ink/5">
                  <div className="space-y-1">
                    <h4 className="font-medium">Email Notifications</h4>
                    <p className="text-sm text-muted-foreground">Receive notifications via email</p>
                  </div>
                  <Switch
                    checked={notifications.email}
                    onCheckedChange={(checked) => setNotifications({ ...notifications, email: checked })}
                  />
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg bg-ink/5">
                  <div className="space-y-1">
                    <h4 className="font-medium">Push Notifications</h4>
                    <p className="text-sm text-muted-foreground">Receive push notifications in your browser</p>
                  </div>
                  <Switch
                    checked={notifications.push}
                    onCheckedChange={(checked) => setNotifications({ ...notifications, push: checked })}
                  />
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg bg-ink/5">
                  <div className="space-y-1">
                    <h4 className="font-medium">SMS Notifications</h4>
                    <p className="text-sm text-muted-foreground">Receive important alerts via SMS</p>
                  </div>
                  <Switch
                    checked={notifications.sms}
                    onCheckedChange={(checked) => setNotifications({ ...notifications, sms: checked })}
                  />
                </div>
              </div>
              <Button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-xl">
                Save Preferences
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-red-500/20 to-orange-600/20 flex items-center justify-center">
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
              <Button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-xl">
                Update Security
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance" className="space-y-6">
          <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-pink-500/20 to-purple-600/20 flex items-center justify-center">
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
                <Label htmlFor="language">Language</Label>
                <Select defaultValue="en">
                  <SelectTrigger className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-paper/90 backdrop-blur-md border-ink/10">
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="tw">Twi</SelectItem>
                    <SelectItem value="ga">Ga</SelectItem>
                    <SelectItem value="fr">French</SelectItem>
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
              <Button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-xl">
                Save Appearance
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="backup" className="space-y-6">
          <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-green-500/20 to-blue-600/20 flex items-center justify-center">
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
              <Button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-xl">
                Create Backup Now
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-6">
          <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 flex items-center justify-center">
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
