import { Link } from 'react-router-dom'
import {
  CalendarCheck,
  CheckCircle2,
  Construction,
  CreditCard,
  Home,
  Info,
  ListChecks,
  LogIn,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
  UserPlus,
  Zap,
} from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Header */}
      <header className="sticky z-50 bg-[#1E2A3A] border-b border-white/10">
        <div className="flex top-0 px-12 justify-between items-center h-16">
          <div className="flex items-center gap-2">
            <div className="size-9 rounded-lg bg-blue-600 flex justify-center items-center">
              <Truck className="size-5 text-white" />
            </div>
            <span className="font-bold text-white text-lg leading-7">HeavyRent</span>
          </div>
          <nav className="flex items-center gap-8">
            <a className="border-b-2 border-blue-600 font-semibold text-white text-sm leading-5 pb-1 flex items-center gap-1.5">
              <Home className="size-4" />
              Home
            </a>
            <a className="font-medium text-neutral-300 text-sm leading-5 flex items-center gap-1.5 hover:text-white transition-colors">
              <Zap className="size-4" />
              Features
            </a>
            <a className="font-medium text-neutral-300 text-sm leading-5 flex items-center gap-1.5 hover:text-white transition-colors">
              <ListChecks className="size-4" />
              How It Works
            </a>
            <a className="font-medium text-neutral-300 text-sm leading-5 flex items-center gap-1.5 hover:text-white transition-colors">
              <Info className="size-4" />
              About
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button
                variant="outline"
                className="bg-transparent font-semibold rounded-lg text-white border-white/30 border px-5 gap-2 h-9 hover:bg-white/10"
              >
                <LogIn className="size-4" />
                Login
              </Button>
            </Link>
            <Link to="/register">
              <Button className="font-semibold rounded-lg bg-blue-600 text-white px-5 gap-2 h-9 hover:bg-blue-700">
                <UserPlus className="size-4" />
                Register
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="relative bg-[#1E2A3A] px-12 pt-12 pb-16 overflow-hidden">
        <div className="flex mb-12 items-center gap-2">
          <div className="size-10 rounded-lg bg-blue-600 flex justify-center items-center">
            <Truck className="size-6 text-white" />
          </div>
          <span className="font-bold text-white text-xl leading-7">HeavyRent</span>
        </div>

        <div className="flex items-center gap-12">
          <div className="flex flex-col flex-1 gap-6">
            <span className="inline-flex font-medium rounded-full bg-blue-600/15 text-blue-400 text-sm leading-5 px-4 py-1.5 items-center gap-2 w-fit">
              <Sparkles className="size-4" />
              India's #1 Machinery Marketplace
            </span>

            <h1 className="leading-tight font-bold text-white text-5xl leading-12">
              Rent Heavy Machinery
              <span className="text-blue-600">Anytime, Anywhere.</span>
            </h1>

            <p className="max-w-lg text-neutral-300 text-base leading-7">
              Connect with verified owners to rent excavators, cranes, bulldozers and more across India — or list your machinery and start earning today.
            </p>

            <div className="flex mt-2 items-center gap-4">
              <Link to="/login">
                <Button className="font-semibold rounded-lg bg-blue-600 text-white px-8 gap-2 h-12 hover:bg-blue-700">
                  <Search className="size-5" />
                  Browse Machinery
                </Button>
              </Link>
              <Link to="/register">
                <Button
                  variant="outline"
                  className="bg-transparent font-semibold rounded-lg text-white border-white/30 border px-8 gap-2 h-12 hover:bg-white/10"
                >
                  <Plus className="size-5" />
                  List Your Equipment
                </Button>
              </Link>
            </div>

            <div className="flex mt-8 items-center gap-12">
              <div className="flex flex-col">
                <span className="font-bold text-white text-3xl leading-9">500+</span>
                <span className="text-neutral-400 text-sm leading-5">Machines Listed</span>
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-white text-3xl leading-9">120+</span>
                <span className="text-neutral-400 text-sm leading-5">Verified Owners</span>
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-white text-3xl leading-9">98%</span>
                <span className="text-neutral-400 text-sm leading-5">Satisfaction</span>
              </div>
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative shrink-0 w-[440px] h-[340px]">
            <div className="size-72 blur-3xl rounded-full bg-blue-600/25 absolute -right-4 -top-8" />
            <div className="size-40 blur-3xl bg-amber-500/20 rounded-full absolute left-0 bottom-0" />
            <div className="relative ring-1 ring-white/10 rounded-2xl w-full h-full overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1503708928676-1cb796a0891e?w=600"
                alt="Excavator"
                className="object-cover w-full h-full"
              />
              <div className="bg-gradient-to-t from-[#1E2A3A] via-transparent to-transparent absolute inset-0" />
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-white p-12">
        <div className="text-center flex mb-8 flex-col items-center gap-2">
          <span className="font-semibold uppercase text-blue-600 text-sm leading-5 tracking-wide">
            Features
          </span>
          <h2 className="font-bold text-neutral-950 text-3xl leading-9">
            Everything You Need to Rent Smarter
          </h2>
          <p className="max-w-xl text-neutral-500 text-base leading-6">
            A complete platform designed to make heavy machinery rental simple, secure, and fast.
          </p>
        </div>

        <div className="grid grid-cols-4 gap-6">
          <Card className="p-6 gap-4">
            <CardHeader className="p-0 gap-4">
              <div className="size-12 rounded-xl bg-blue-600/10 flex justify-center items-center">
                <Search className="size-6 text-blue-600" />
              </div>
              <CardTitle className="font-bold text-lg leading-7">Smart Search</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <p className="text-neutral-500 text-sm leading-6">
                Filter machinery by category, location, and daily rate to find the perfect match in seconds.
              </p>
            </CardContent>
          </Card>

          <Card className="p-6 gap-4">
            <CardHeader className="p-0 gap-4">
              <div className="size-12 rounded-xl bg-blue-600/10 flex justify-center items-center">
                <ShieldCheck className="size-6 text-blue-600" />
              </div>
              <CardTitle className="font-bold text-lg leading-7">Verified Owners</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <p className="text-neutral-500 text-sm leading-6">
                Every owner and machine is verified, so you can rent with complete confidence and safety.
              </p>
            </CardContent>
          </Card>

          <Card className="p-6 gap-4">
            <CardHeader className="p-0 gap-4">
              <div className="size-12 rounded-xl bg-blue-600/10 flex justify-center items-center">
                <CalendarCheck className="size-6 text-blue-600" />
              </div>
              <CardTitle className="font-bold text-lg leading-7">Easy Booking</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <p className="text-neutral-500 text-sm leading-6">
                Reserve machinery for your project dates with real-time availability and instant confirmation.
              </p>
            </CardContent>
          </Card>

          <Card className="p-6 gap-4">
            <CardHeader className="p-0 gap-4">
              <div className="size-12 rounded-xl bg-blue-600/10 flex justify-center items-center">
                <CreditCard className="size-6 text-blue-600" />
              </div>
              <CardTitle className="font-bold text-lg leading-7">Secure Payments</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <p className="text-neutral-500 text-sm leading-6">
                Pay safely through protected transactions with transparent pricing and no hidden fees.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* How It Works Section */}
      <div className="bg-neutral-100 p-12">
        <div className="text-center flex mb-8 flex-col items-center gap-2">
          <span className="font-semibold uppercase text-blue-600 text-sm leading-5 tracking-wide">
            How It Works
          </span>
          <h2 className="font-bold text-neutral-950 text-3xl leading-9">
            Rent in Three Simple Steps
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-6">
          <div className="rounded-2xl bg-white border border-neutral-200 flex p-6 flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="size-10 font-bold rounded-full bg-[#1E2A3A] text-white flex justify-center items-center">1</div>
              <Search className="size-6 text-blue-600" />
            </div>
            <h3 className="font-bold text-neutral-950 text-lg leading-7">Find Machinery</h3>
            <p className="text-neutral-500 text-sm leading-6">
              Search and compare available machines from verified owners near your project location.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-neutral-200 flex p-6 flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="size-10 font-bold rounded-full bg-[#1E2A3A] text-white flex justify-center items-center">2</div>
              <CalendarCheck className="size-6 text-blue-600" />
            </div>
            <h3 className="font-bold text-neutral-950 text-lg leading-7">Book & Pay</h3>
            <p className="text-neutral-500 text-sm leading-6">
              Select your rental dates, confirm the booking, and pay securely through the platform.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-neutral-200 flex p-6 flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="size-10 font-bold rounded-full bg-[#1E2A3A] text-white flex justify-center items-center">3</div>
              <Truck className="size-6 text-blue-600" />
            </div>
            <h3 className="font-bold text-neutral-950 text-lg leading-7">Get to Work</h3>
            <p className="text-neutral-500 text-sm leading-6">
              Receive the machinery on-site and complete your project with reliable equipment.
            </p>
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className="bg-white p-12">
        <div className="flex items-center gap-12">
          <div className="relative shrink-0 rounded-2xl w-[440px] h-80 overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1630288214117-5ebf6c9de343?w=600"
              alt="Construction site"
              className="object-cover w-full h-full"
            />
          </div>

          <div className="flex flex-col flex-1 gap-4">
            <span className="font-semibold uppercase text-blue-600 text-sm leading-5 tracking-wide">
              About HeavyRent
            </span>
            <h2 className="font-bold text-neutral-950 text-3xl leading-9">
              Built to Connect Builders With the Right Equipment
            </h2>
            <p className="text-neutral-500 text-base leading-7">
              HeavyRent is a final-year project that reimagines how construction businesses across India access heavy machinery. We bridge the gap between equipment owners with idle assets and contractors who need reliable machines — saving cost, time, and effort for everyone.
            </p>

            <div className="flex mt-2 items-center gap-6">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-5 text-blue-600" />
                <span className="font-medium text-neutral-950 text-sm leading-5">Verified Listings</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-5 text-blue-600" />
                <span className="font-medium text-neutral-950 text-sm leading-5">Nationwide Coverage</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-5 text-blue-600" />
                <span className="font-medium text-neutral-950 text-sm leading-5">Secure Payments</span>
              </div>
            </div>
          </div>
        </div>

        {/* Team Section */}
        <div className="mt-12">
          <h3 className="font-bold text-center text-neutral-950 text-2xl leading-8 mb-6">
            Meet the Team
          </h3>
          <div className="grid grid-cols-3 gap-6">
            <Card className="border-t-4 border-blue-600 text-center p-6 items-center gap-4">
              <Avatar className="size-20">
                <AvatarFallback className="font-bold bg-blue-600 text-white text-xl leading-7">MA</AvatarFallback>
              </Avatar>
              <CardContent className="flex p-0 flex-col items-center gap-1">
                <span className="font-bold text-neutral-950 text-lg leading-7">Mushfiq Raza</span>
                <span className="text-neutral-500 text-sm leading-5">Full Stack Developer</span>
              </CardContent>
            </Card>

            <Card className="border-t-4 border-blue-600 text-center p-6 items-center gap-4">
              <Avatar className="size-20">
                <AvatarFallback className="font-bold bg-blue-600 text-white text-xl leading-7">AR</AvatarFallback>
              </Avatar>
              <CardContent className="flex p-0 flex-col items-center gap-1">
                <span className="font-bold text-neutral-950 text-lg leading-7">Ayyub Khan</span>
                <span className="text-neutral-500 text-sm leading-5">Backend Developer</span>
              </CardContent>
            </Card>

            <Card className="border-t-4 border-blue-600 text-center p-6 items-center gap-4">
              <Avatar className="size-20">
                <AvatarFallback className="font-bold bg-blue-600 text-white text-xl leading-7">MH</AvatarFallback>
              </Avatar>
              <CardContent className="flex p-0 flex-col items-center gap-1">
                <span className="font-bold text-neutral-950 text-lg leading-7">Mehfooz Khan</span>
                <span className="text-neutral-500 text-sm leading-5">UI/UX Designer</span>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-[#1E2A3A] flex px-12 py-8 justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-lg bg-blue-600 flex justify-center items-center">
            <Truck className="size-5 text-white" />
          </div>
          <span className="font-bold text-white text-lg leading-7">HeavyRent</span>
        </div>
        <p className="text-neutral-400 text-sm leading-5">
          © 2025 HeavyRent — Final Year Project
        </p>
      </footer>
    </div>
  )
}