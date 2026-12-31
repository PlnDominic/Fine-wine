"use client"
import { Button } from "@/components/ui/button"
import { Building2, ArrowRight } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-paper via-green-600/10 dark:via-green-900/20 to-paper dark:to-paper overflow-hidden relative">
      {/* Background Effects */}
      <div className="absolute inset-0">
                  <div className="absolute top-20 left-20 w-72 h-72 bg-green-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-green-500/5 to-emerald-500/5 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Header */}
        <header className="p-6 md:p-8">
          <div className="flex items-center justify-between max-w-7xl mx-auto">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/20">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-800 dark:from-green-400 dark:to-emerald-600">
                Camp's Inputs
              </span>
            </div>
            <Link href="/login">
              <Button variant="outline" className="rounded-xl bg-ink/5 border-ink/10 hover:bg-ink/10 text-ink">
                Sign In
              </Button>
            </Link>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex items-center justify-center px-6 md:px-8">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="text-center lg:text-left">
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-ink to-ink/80">
                  Manage Your
                </span>
                <br />
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-800 dark:from-green-400 dark:to-emerald-600">
                  Input Solutions
                </span>
              </h1>
              <p className="text-xl md:text-2xl text-ink/70 mb-8 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Track sales, manage clients, handle payments, and store documentation for your input supply business
                with our futuristic management platform.
              </p>

              {/* CTA Button */}
              <Link href="/login">
                <Button
                  size="lg"
                  className="rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-lg px-8 py-6 group shadow-lg shadow-green-500/25"
                >
                  Get Started
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-8 mt-12 pt-8 border-t border-ink/10">
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-800 dark:from-green-400 dark:to-emerald-600">
                    50+
                  </div>
                  <div className="text-sm text-ink/60 mt-1">Happy Clients</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-800 dark:from-green-400 dark:to-emerald-600">
                    1K+
                  </div>
                  <div className="text-sm text-ink/60 mt-1">Sales Tracked</div>
                </div>
              </div>
            </div>

            {/* Right Content - Hero Image */}
            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-green-500/20 to-emerald-600/20 p-1">
                <div className="rounded-xl overflow-hidden bg-paper/20 backdrop-blur-sm">
                  <Image
                    src="/images/hero-image.jpeg"
                    alt="Professional business owner managing wholesale operations"
                    width={600}
                    height={800}
                    className="w-full h-auto object-cover rounded-xl"
                    priority
                  />
                </div>
              </div>

              {/* Floating Elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-br from-green-500/30 to-emerald-600/30 rounded-full blur-xl"></div>
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-gradient-to-br from-emerald-500/30 to-green-600/30 rounded-full blur-xl"></div>

              {/* Success Badge */}
              <div className="absolute top-8 left-8 bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-white">Business Growing</span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
