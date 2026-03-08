import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Stethoscope, ArrowRight, Shield, Zap, Brain, Globe, BarChart3,
  CheckCircle, ChevronRight, Star, Building2, Users, ImageIcon,
  Crosshair, Layers, Wind, Box, Sparkles
} from "lucide-react";

import featureCephTracing from "@/assets/feature-ceph-tracing.jpg";
import featureAnalysisWizard from "@/assets/feature-analysis-wizard.jpg";
import featureSuperimposition from "@/assets/feature-superimposition.jpg";
import feature3dSegmentation from "@/assets/feature-3d-segmentation.jpg";
import featureAirwayAnalysis from "@/assets/feature-airway-analysis.jpg";

const features = [
  { icon: Brain, title: "AI-Powered Analysis", desc: "Automated cephalometric landmark detection with 97%+ accuracy using state-of-the-art deep learning." },
  { icon: ImageIcon, title: "Radiology Viewer", desc: "Professional DICOM-ready viewer with annotation tools, measurements, and high-contrast viewing modes." },
  { icon: Zap, title: "Instant Reports", desc: "Generate comprehensive clinical reports in seconds with AI-driven measurements and recommendations." },
  { icon: Shield, title: "Enterprise Security", desc: "HIPAA-compliant, SOC 2 certified platform with end-to-end encryption and on-premise deployment options." },
  { icon: Globe, title: "Edge Inference", desc: "Deploy AI models on-premise or at the edge for ultra-low latency clinical workflows." },
  { icon: BarChart3, title: "Research Platform", desc: "Built-in dataset management, model training, and experiment tracking for continuous improvement." },
];

const advancedFeatures = [
  {
    icon: Crosshair,
    title: "Automatic Ceph Landmark Tracing",
    desc: "Save time and improve accuracy with automated landmark tracing. Our AI detects and places 100+ cephalometric landmarks in under 2 seconds with sub-millimeter precision.",
    badge: "FDA Approved",
    badgeColor: "bg-success/10 text-success border-success/20",
    image: featureCephTracing,
    highlights: ["100+ landmarks detected", "Sub-millimeter precision", "< 2 second processing", "FDA 510(k) cleared"],
  },
  {
    icon: Sparkles,
    title: "Hundreds of Analyses with Analysis Wizard",
    desc: "Perform a wide range of orthodontic and cephalometric analyses using our intuitive wizard. From Steiner to Ricketts, Jarabak to McNamara — all in one platform.",
    badge: "200+ Analyses",
    badgeColor: "bg-primary/10 text-primary border-primary/20",
    image: featureAnalysisWizard,
    highlights: ["Steiner, Ricketts, Downs", "Jarabak, McNamara, Wits", "Custom analysis builder", "Comparative normative data"],
  },
  {
    icon: Layers,
    title: "Superimposition & AI Profile Overlay",
    desc: "Visualize treatment progress with powerful superimposition tools. AI-generated soft tissue profile predictions help patients understand expected outcomes.",
    badge: "AI-Powered",
    badgeColor: "bg-chart-5/10 text-chart-5 border-chart-5/20",
    image: featureSuperimposition,
    highlights: ["Before/after overlay", "Soft tissue prediction", "Growth tracking", "Treatment visualization"],
  },
  {
    icon: Box,
    title: "3D Segmentation of CBCT Images",
    desc: "Gain detailed insights with advanced 3D segmentation. Automatically isolate mandible, maxilla, teeth, and airways from CBCT volumes for precise surgical planning.",
    badge: "3D Imaging",
    badgeColor: "bg-warning/10 text-warning border-warning/20",
    image: feature3dSegmentation,
    highlights: ["Automatic bone segmentation", "Tooth isolation", "Surgical planning", "STL export for printing"],
  },
  {
    icon: Wind,
    title: "Air Volume Analysis",
    desc: "Evaluate airway restrictions with volumetric analysis. Identify narrowing, calculate cross-sectional areas, and assess obstructive patterns for comprehensive patient assessments.",
    badge: "Airway",
    badgeColor: "bg-accent/10 text-accent-foreground border-accent/20",
    image: featureAirwayAnalysis,
    highlights: ["Volumetric measurements", "Cross-sectional analysis", "Restriction detection", "Sleep apnea screening"],
  },
];

const stats = [
  { value: "50M+", label: "Images Analyzed" },
  { value: "99.2%", label: "Uptime SLA" },
  { value: "200+", label: "Clinics Worldwide" },
  { value: "<2s", label: "Avg. Analysis Time" },
];

const testimonials = [
  { name: "Dr. Sarah Chen", role: "Orthodontist, NYC", quote: "ORCA has transformed our practice. Cephalometric analysis that took 20 minutes now takes seconds.", rating: 5 },
  { name: "Prof. Ahmed Hassan", role: "Radiology Dept, Cairo University", quote: "The research platform is exceptional. We've published 3 papers using ORCA's training infrastructure.", rating: 5 },
  { name: "Dr. Maria Rodriguez", role: "Chief of Radiology, Barcelona", quote: "Enterprise deployment was seamless. The on-prem mode meets all our hospital compliance requirements.", rating: 5 },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-lg">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg medical-gradient">
              <Stethoscope className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-foreground">ORCA</span>
            <span className="text-sm font-medium text-muted-foreground">Medical AI</span>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Features</a>
            <a href="#advanced" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Advanced</a>
            <a href="#solutions" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Solutions</a>
            <a href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Pricing</a>
            <Link to="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Sign In</Link>
            <Link to="/register" className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 hero-gradient opacity-[0.03]" />
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto max-w-4xl text-center"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5">
              <Zap className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-semibold text-primary">Enterprise Medical AI Platform</span>
            </div>
            <h1 className="mb-6 text-5xl font-bold leading-tight tracking-tight text-foreground md:text-7xl">
              AI-Powered
              <span className="text-gradient-medical"> Radiology</span>
              <br />for Modern Medicine
            </h1>
            <p className="mb-10 text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Enterprise-grade AI platform for cephalometric analysis, dental radiography, and clinical imaging.
              Trusted by 200+ clinics and research institutions worldwide.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register" className="rounded-xl medical-gradient px-8 py-3.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity shadow-glow flex items-center gap-2">
                Start Free Trial <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/demo/treatment-assistant" className="rounded-xl border border-primary/30 bg-primary/5 px-8 py-3.5 text-sm font-semibold text-primary hover:bg-primary/10 transition-colors flex items-center gap-2">
                Try Demo <Sparkles className="h-4 w-4" />
              </Link>
              <Link to="/app" className="rounded-xl border border-border px-8 py-3.5 text-sm font-semibold text-foreground hover:bg-secondary transition-colors flex items-center gap-2">
                View Demo <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-3xl mx-auto"
          >
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl font-bold text-gradient-medical">{stat.value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground md:text-4xl">Everything You Need for Clinical AI</h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              From image analysis to enterprise deployment, ORCA covers the complete medical AI workflow.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="rounded-xl border border-border bg-background p-6 hover:shadow-elevated transition-all duration-300"
              >
                <div className="mb-4 inline-flex rounded-xl bg-primary/10 p-3">
                  <f.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-foreground">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Advanced Features Showcase ─── */}
      <section id="advanced" className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-semibold text-primary">Advanced Capabilities</span>
            </div>
            <h2 className="text-3xl font-bold text-foreground md:text-5xl">
              Features That Set Us
              <span className="text-gradient-medical"> Apart</span>
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              Industry-leading tools designed for precision diagnostics, treatment planning, and clinical excellence.
            </p>
          </motion.div>

          <div className="space-y-24 max-w-6xl mx-auto">
            {advancedFeatures.map((feature, i) => {
              const isReversed = i % 2 !== 0;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.6 }}
                  className={`flex flex-col gap-10 items-center ${isReversed ? "lg:flex-row-reverse" : "lg:flex-row"}`}
                >
                  {/* Image */}
                  <div className="flex-1 w-full">
                    <div className="relative group">
                      <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-primary/20 via-transparent to-primary/10 blur-sm group-hover:blur-md transition-all duration-500 opacity-60" />
                      <div className="relative overflow-hidden rounded-2xl border border-border shadow-elevated">
                        <img
                          src={feature.image}
                          alt={feature.title}
                          className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                          loading="lazy"
                        />
                        {/* Badge overlay */}
                        <div className="absolute top-4 left-4">
                          <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold backdrop-blur-md ${feature.badgeColor}`}>
                            <feature.icon className="h-3 w-3" />
                            {feature.badge}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 w-full">
                    <div className="inline-flex rounded-xl bg-primary/10 p-3 mb-4">
                      <feature.icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-2xl font-bold text-foreground mb-3 leading-tight md:text-3xl">
                      {feature.title}
                    </h3>
                    <p className="text-base text-muted-foreground leading-relaxed mb-6">
                      {feature.desc}
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      {feature.highlights.map((h) => (
                        <div key={h} className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-success shrink-0" />
                          <span className="text-sm text-foreground font-medium">{h}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-8">
                      <Link
                        to="/register"
                        className="inline-flex items-center gap-2 rounded-xl medical-gradient px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
                      >
                        Try It Free <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="solutions" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground md:text-4xl">How It Works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { step: "01", title: "Upload", desc: "Upload radiographic images in any format — DICOM, PNG, JPG, or WebP." },
              { step: "02", title: "Analyze", desc: "AI automatically detects landmarks, calculates measurements, and generates insights." },
              { step: "03", title: "Report", desc: "Review AI results, add clinical notes, and generate comprehensive PDF reports." },
            ].map((s, i) => (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="text-center"
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full medical-gradient text-lg font-bold text-primary-foreground">
                  {s.step}
                </div>
                <h3 className="mb-2 text-xl font-semibold text-foreground">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground md:text-4xl">Trusted by Clinicians Worldwide</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="rounded-xl border border-border bg-background p-6"
              >
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-warning text-warning" />
                  ))}
                </div>
                <p className="text-sm text-foreground mb-4 leading-relaxed">"{t.quote}"</p>
                <div>
                  <p className="text-sm font-semibold text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground md:text-4xl">Simple, Transparent Pricing</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              { name: "Clinic", price: "$299", period: "/month", features: ["Up to 5 users", "500 analyses/month", "Basic reporting", "Email support", "Cloud deployment"], cta: "Start Free Trial" },
              { name: "Hospital", price: "$999", period: "/month", features: ["Up to 50 users", "5,000 analyses/month", "Advanced reporting", "Priority support", "Custom AI models", "PACS integration"], cta: "Contact Sales", featured: true },
              { name: "Enterprise", price: "Custom", period: "", features: ["Unlimited users", "Unlimited analyses", "On-premise deployment", "Dedicated support", "Custom training", "Edge inference", "SLA guarantee"], cta: "Contact Sales" },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-xl border p-8 ${plan.featured ? "border-primary shadow-glow bg-background" : "border-border bg-background"}`}
              >
                {plan.featured && (
                  <div className="mb-4 inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">Most Popular</div>
                )}
                <h3 className="text-xl font-bold text-foreground">{plan.name}</h3>
                <div className="mt-4 mb-6">
                  <span className="text-4xl font-bold text-foreground">{plan.price}</span>
                  <span className="text-muted-foreground">{plan.period}</span>
                </div>
                <ul className="mb-8 space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle className="h-4 w-4 text-success shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
                <button className={`w-full rounded-lg py-2.5 text-sm font-semibold transition-colors ${plan.featured ? "medical-gradient text-primary-foreground hover:opacity-90" : "border border-border text-foreground hover:bg-secondary"}`}>
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl rounded-2xl medical-gradient p-12 text-center">
            <h2 className="text-3xl font-bold text-primary-foreground md:text-4xl">Ready to Transform Your Practice?</h2>
            <p className="mt-4 text-primary-foreground/80">
              Join 200+ clinics using ORCA Medical AI to deliver faster, more accurate diagnoses.
            </p>
            <Link to="/register" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-background px-8 py-3.5 text-sm font-semibold text-foreground hover:bg-background/90 transition-colors">
              Get Started Free <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg medical-gradient">
                  <Stethoscope className="h-3.5 w-3.5 text-primary-foreground" />
                </div>
                <span className="font-bold text-foreground">ORCA</span>
              </div>
              <p className="text-xs text-muted-foreground">Enterprise Medical AI Platform for radiology and dental imaging.</p>
            </div>
            {[
              { title: "Product", links: ["Features", "Pricing", "Security", "Integrations"] },
              { title: "Company", links: ["About", "Blog", "Careers", "Contact"] },
              { title: "Legal", links: ["Privacy Policy", "Terms of Service", "HIPAA", "BAA"] },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="mb-3 text-sm font-semibold text-foreground">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-8 border-t border-border pt-8 text-center text-xs text-muted-foreground">
            © 2026 ORCA Medical AI. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
