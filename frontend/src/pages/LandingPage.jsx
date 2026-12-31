import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Droplets,
  Zap,
  Construction,
  Trash2,
  Lightbulb,
  ShieldCheck,
  Clock,
  BarChart3,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  Megaphone,
  Menu,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/common/BrandLogo';
import { useAuth, getHomeRouteForRole } from '../context/AuthContext';
import { announcementApi, departmentApi } from '../api/services';
import { formatDate } from '../utils/formatters';

const SERVICES = [
  { icon: Droplets, title: 'Water Supply', desc: 'Report pipeline leaks, water quality issues, or apply for new metered water connections.' },
  { icon: Zap, title: 'Electricity & Grid', desc: 'Track power outages, transformer faults, voltage fluctuations, and new utility hookups.' },
  { icon: Construction, title: 'Roads & Infrastructure', desc: 'Submit pothole alerts, resurfacing requests, and sidewalk accessibility reports.' },
  { icon: Trash2, title: 'Waste Management', desc: 'Schedule bulk e-waste pickups and resolve missed municipal garbage collection routes.' },
  { icon: Lightbulb, title: 'Street Lighting', desc: 'Keep neighborhoods brightly lit by reporting dark poles or faulty dusk-to-dawn sensors.' },
  { icon: ShieldCheck, title: 'Public Safety', desc: 'Coordinate rapid responses for drainage flooding, broken SOS beacons, and civic hazards.' },
];

const FEATURES = [
  { icon: MapPin, title: 'Unique Tracking IDs', desc: 'Every complaint gets a traceable ID with real-time status timeline from submission to resolution.' },
  { icon: ShieldCheck, title: 'Role-Based Security', desc: 'Enterprise Spring Security with JWT authentication separating Admin, Officer, and Citizen access.' },
  { icon: Clock, title: 'Automated Routing', desc: 'Issues are automatically routed to the responsible municipal department for faster dispatch.' },
  { icon: BarChart3, title: 'Live City Analytics', desc: 'Administrators monitor department SLA performance, monthly trends, and citizen satisfaction.' },
];

export function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [departmentsCount, setDepartmentsCount] = useState(6);

  useEffect(() => {
    announcementApi
      .getAll({ activeOnly: true, page: 0, size: 3 })
      .then((res) => setAnnouncements(res.content || []))
      .catch(() => {});
    departmentApi
      .getAll()
      .then((res) => {
        if (Array.isArray(res) && res.length > 0) setDepartmentsCount(res.length);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#about" className="transition hover:text-brand-600">About</a>
            <a href="#services" className="transition hover:text-brand-600">Services</a>
            <a href="#features" className="transition hover:text-brand-600">Features</a>
            <a href="#contact" className="transition hover:text-brand-600">Contact</a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <Link to={getHomeRouteForRole(user.role)} className="btn-primary">
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-secondary">Sign In</Link>
                <Link to="/register" className="btn-primary">Register</Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-sm font-medium text-slate-700">
              <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
              <a href="#services" onClick={() => setMenuOpen(false)}>Services</a>
              <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
              <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
              <div className="mt-2 flex gap-2">
                {isAuthenticated ? (
                  <Link to={getHomeRouteForRole(user.role)} className="btn-primary w-full">Open Dashboard</Link>
                ) : (
                  <>
                    <Link to="/login" className="btn-secondary flex-1">Sign In</Link>
                    <Link to="/register" className="btn-primary flex-1">Register</Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, #3b82f6 0%, transparent 45%), radial-gradient(circle at 80% 70%, #1d4ed8 0%, transparent 40%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-28">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold text-blue-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Unified Municipal Operations Platform
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Smarter Civic Services.{' '}
              <span className="text-blue-400">Faster Resolution.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              CivicPulse connects citizens, field officers, and city administrators in one transparent platform—streamlining complaint reporting, service requests, and real-time infrastructure analytics.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to={isAuthenticated ? getHomeRouteForRole(user.role) : '/register'} className="btn-primary px-6 py-3 text-base">
                {isAuthenticated ? 'Go to Dashboard' : 'Report an Issue'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-6 py-3 text-base font-semibold text-white transition hover:bg-white/20"
              >
                Staff & Citizen Login
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-white/10 pt-8 sm:max-w-lg">
              <div>
                <p className="text-2xl font-bold text-white">{departmentsCount}</p>
                <p className="mt-0.5 text-xs text-slate-400">City Departments</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">24/7</p>
                <p className="mt-0.5 text-xs text-slate-400">Online Tracking</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">3 Roles</p>
                <p className="mt-0.5 text-xs text-slate-400">Unified Portal</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/15 bg-navy-800/80 p-6 shadow-2xl backdrop-blur">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <Megaphone className="h-5 w-5 text-blue-400" />
                  <h2 className="text-sm font-semibold text-white">Live City Updates</h2>
                </div>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  Public Feed
                </span>
              </div>

              <div className="mt-4 space-y-3.5">
                {announcements.length > 0 ? (
                  announcements.map((a) => (
                    <div key={a.id} className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-blue-300">
                          {a.category}
                        </span>
                        <span className="text-[11px] text-slate-400">{formatDate(a.createdAt)}</span>
                      </div>
                      <p className="mt-1.5 text-sm font-semibold text-white">{a.title}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-300">{a.content}</p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-center">
                    <p className="text-sm font-medium text-white">Real-time Municipal Advisories</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Sign in to view live city alerts, report civic issues, and track service requests.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">About CivicPulse</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
              Built for accountable, transparent urban governance
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Modern cities require responsive digital infrastructure. CivicPulse replaces fragmented paper forms and untracked calls with an integrated, auditable workflow linking every resident request directly to the right department officer.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-700">
              {[
                'Citizens submit complaints with location details and photo evidence.',
                'Administrators assign cases, manage departments, and monitor KPIs.',
                'Department officers update progress with transparent resolution notes.',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Architecture</p>
              <p className="mt-2 text-lg font-bold text-navy-900">Spring Boot + React</p>
              <p className="mt-1 text-xs text-slate-500">Java 21, REST APIs, Spring Data JPA, MySQL 8.0, Vite, Tailwind CSS.</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Authentication</p>
              <p className="mt-2 text-lg font-bold text-navy-900">Stateless JWT</p>
              <p className="mt-1 text-xs text-slate-500">BCrypt password hashing and role-based endpoint protection.</p>
            </div>
            <div className="col-span-2 rounded-2xl border border-brand-200 bg-brand-50 p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">Auditability</p>
              <p className="mt-2 text-lg font-bold text-navy-900">End-to-End Complaint History Log</p>
              <p className="mt-1 text-sm text-slate-600">
                Every status transition records timestamp, previous state, new state, actor identity, and resolution commentary directly in MySQL.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="border-y border-slate-200 bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Municipal Services</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
              One portal for every city department
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Submit complaints or request essential utility connections online with transparent progress tracking.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((svc) => {
              const Icon = svc.icon;
              return (
                <div key={svc.title} className="card-hover p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-navy-900">{svc.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{svc.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Platform Capabilities</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
              Engineered for reliability & scale
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="rounded-2xl border border-slate-200 bg-white p-6">
                  <Icon className="h-6 w-6 text-brand-600" />
                  <h3 className="mt-4 text-base font-bold text-navy-900">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="border-t border-slate-200 bg-navy-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <BrandLogo dark />
              <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
                Connecting residents with municipal administration for cleaner streets, reliable utilities, and faster civic resolution.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Quick Links</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-400">
                <li><Link to="/login" className="hover:text-white">Sign In</Link></li>
                <li><Link to="/register" className="hover:text-white">Citizen Registration</Link></li>
                <li><a href="#services" className="hover:text-white">Smart City Services</a></li>
                <li><a href="#features" className="hover:text-white">Platform Features</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Civic Helpline</h3>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-400">
                <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-blue-400" /> 1800-555-CITY</li>
                <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-blue-400" /> support@smartcity.gov</li>
                <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-blue-400" /> City Hall, Central Plaza</li>
              </ul>
            </div>
          </div>
          <div className="mt-12 border-t border-white/10 pt-6 text-center text-xs text-slate-500">
            © {new Date().getFullYear()} CivicPulse Smart City Management System. All rights reserved.
          </div>
        </div>
      </section>
    </div>
  );
}
