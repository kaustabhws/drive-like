import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Cloud, Shield, Zap } from "lucide-react"

export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Section */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 sm:text-6xl">
          Welcome to <span className="text-blue-600">CloudDrive</span>
        </h1>
        <p className="mt-6 text-lg leading-8 text-gray-600 max-w-2xl mx-auto">
          Store, organize, and access your files from anywhere. Your personal cloud storage solution with powerful
          folder management and secure file sharing.
        </p>
        <div className="mt-10 flex items-center justify-center gap-x-6">
          <Link href="/login">
            <Button size="lg">Get Started</Button>
          </Link>
          <Link href="/signup">
            <Button variant="outline" size="lg">
              Sign Up Free
            </Button>
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="mt-20">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-lg bg-blue-100">
              <Cloud className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-gray-900">Cloud Storage</h3>
            <p className="mt-2 text-gray-600">
              Store your files securely in the cloud and access them from any device.
            </p>
          </div>

          <div className="text-center">
            <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-lg bg-green-100">
              <Shield className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-gray-900">Secure & Private</h3>
            <p className="mt-2 text-gray-600">Your files are encrypted and protected with enterprise-grade security.</p>
          </div>

          <div className="text-center">
            <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-lg bg-purple-100">
              <Zap className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-gray-900">Fast & Reliable</h3>
            <p className="mt-2 text-gray-600">Lightning-fast uploads and downloads with 99.9% uptime guarantee.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
