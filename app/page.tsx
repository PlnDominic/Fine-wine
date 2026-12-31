"use client"
import { Button } from "@/components/ui/button"
import { Building2, ArrowRight } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-hidden relative bg-background">
      {/* Background Effects */}
      <div className="absolute inset-0">
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Header */}
        <header className="p-6 md:p-8">
          <div className="flex items-center justify-between max-w-7xl mx-auto">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/20 bg-green-600">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-green-700 dark:text-green-400">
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
                <span className="text-ink">
                  Manage Your
                </span>
                <br />
                <span className="text-green-700 dark:text-green-400">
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
                  className="rounded-xl text-lg px-8 py-6 group shadow-lg shadow-green-500/25 bg-green-700 hover:bg-green-800 text-white"
                >
                  Get Started
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-8 mt-12 pt-8 border-t border-ink/10">
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-green-700 dark:text-green-400">
                    50+
                  </div>
                  <div className="text-sm text-ink/60 mt-1">Happy Clients</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-green-700 dark:text-green-400">
                    1K+
                  </div>
                  <div className="text-sm text-ink/60 mt-1">Sales Tracked</div>
                </div>
              </div>
            </div>

            {/* Right Content - Hero Image */}
            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden p-1 bg-green-500/15">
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
