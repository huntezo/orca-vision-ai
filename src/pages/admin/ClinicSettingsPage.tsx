/**
 * CLINIC BRANDING SETTINGS
 * Upload logo, clinic name, address, PDF header customization, watermark toggle.
 */
import { useState, useCallback } from "react";
import { Upload, Building2, FileText, Image, Save, X, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface ClinicBranding {
  clinicName: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  logo: string | null;
  watermarkEnabled: boolean;
  headerColor: string;
  showLogoInReports: boolean;
}

export default function ClinicSettingsPage() {
  const [branding, setBranding] = useState<ClinicBranding>({
    clinicName: "",
    address: "",
    phone: "",
    email: "",
    website: "",
    logo: null,
    watermarkEnabled: false,
    headerColor: "#0066cc",
    showLogoInReports: true,
  });
  const [previewMode, setPreviewMode] = useState(false);

  const handleLogoUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Please upload an image"); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setBranding(prev => ({ ...prev, logo: ev.target?.result as string }));
      toast.success("Logo uploaded");
    };
    reader.readAsDataURL(file);
  }, []);

  const handleSave = () => {
    // In production, save to database
    localStorage.setItem("clinicBranding", JSON.stringify(branding));
    toast.success("Clinic branding saved", { description: "Reports will now use your branding" });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Clinic Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Configure your clinic branding for reports and documents</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Settings Form */}
        <div className="space-y-6">
          {/* Clinic Info */}
          <div className="stat-card">
            <div className="flex items-center gap-2 mb-4">
              <Building2 className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Clinic Information</h3>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Clinic Name</label>
                <input value={branding.clinicName} onChange={e => setBranding(prev => ({ ...prev, clinicName: e.target.value }))}
                  placeholder="Your Orthodontic Clinic"
                  className="w-full mt-1.5 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Address</label>
                <textarea value={branding.address} onChange={e => setBranding(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="123 Main St, Suite 100, City, State 12345"
                  className="w-full mt-1.5 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none" rows={2} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Phone</label>
                  <input value={branding.phone} onChange={e => setBranding(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+1 (555) 123-4567"
                    className="w-full mt-1.5 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Email</label>
                  <input value={branding.email} onChange={e => setBranding(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="info@clinic.com"
                    className="w-full mt-1.5 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Website</label>
                <input value={branding.website} onChange={e => setBranding(prev => ({ ...prev, website: e.target.value }))}
                  placeholder="https://www.clinic.com"
                  className="w-full mt-1.5 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
            </div>
          </div>

          {/* Logo Upload */}
          <div className="stat-card">
            <div className="flex items-center gap-2 mb-4">
              <Image className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Clinic Logo</h3>
            </div>
            {branding.logo ? (
              <div className="flex items-center gap-4">
                <div className="rounded-lg border border-border p-2 bg-background">
                  <img src={branding.logo} alt="Logo" className="h-16 w-auto max-w-[200px] object-contain" />
                </div>
                <div className="space-y-2">
                  <label className="cursor-pointer flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
                    <Upload className="h-3.5 w-3.5" /> Change
                    <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                  </label>
                  <button onClick={() => setBranding(prev => ({ ...prev, logo: null }))}
                    className="flex items-center gap-1.5 rounded-lg border border-destructive/30 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors">
                    <X className="h-3 w-3" /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <label className="cursor-pointer block rounded-lg border-2 border-dashed border-border py-8 text-center hover:border-primary/50 transition-colors">
                <Upload className="h-8 w-8 mx-auto text-muted-foreground/30 mb-2" />
                <p className="text-sm font-medium text-muted-foreground">Upload your clinic logo</p>
                <p className="text-xs text-muted-foreground mt-1">PNG, JPG or SVG, max 2MB</p>
                <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
              </label>
            )}
          </div>

          {/* Report Settings */}
          <div className="stat-card">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Report Settings</h3>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Show Logo in Reports</p>
                  <p className="text-xs text-muted-foreground">Include clinic logo in PDF headers</p>
                </div>
                <button onClick={() => setBranding(prev => ({ ...prev, showLogoInReports: !prev.showLogoInReports }))}
                  className={cn("relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                    branding.showLogoInReports ? "bg-primary" : "bg-secondary")}>
                  <span className={cn("inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                    branding.showLogoInReports ? "translate-x-6" : "translate-x-1")} />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Watermark</p>
                  <p className="text-xs text-muted-foreground">Add clinic name watermark to reports</p>
                </div>
                <button onClick={() => setBranding(prev => ({ ...prev, watermarkEnabled: !prev.watermarkEnabled }))}
                  className={cn("relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                    branding.watermarkEnabled ? "bg-primary" : "bg-secondary")}>
                  <span className={cn("inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                    branding.watermarkEnabled ? "translate-x-6" : "translate-x-1")} />
                </button>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Header Color</label>
                <div className="flex items-center gap-3 mt-1.5">
                  <input type="color" value={branding.headerColor}
                    onChange={e => setBranding(prev => ({ ...prev, headerColor: e.target.value }))}
                    className="h-8 w-8 rounded cursor-pointer" />
                  <span className="text-xs text-muted-foreground font-mono">{branding.headerColor}</span>
                </div>
              </div>
            </div>
          </div>

          <button onClick={handleSave}
            className="w-full flex items-center justify-center gap-2 rounded-lg medical-gradient px-4 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
            <Save className="h-4 w-4" /> Save Branding Settings
          </button>
        </div>

        {/* Live Preview */}
        <div className="stat-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Report Preview</h3>
            </div>
          </div>
          <div className="rounded-lg border border-border bg-white p-6 space-y-4" style={{ minHeight: 400 }}>
            {/* Simulated PDF header */}
            <div className="rounded-lg p-4" style={{ backgroundColor: branding.headerColor || "#0066cc" }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {branding.logo && branding.showLogoInReports && (
                    <img src={branding.logo} alt="Logo" className="h-8 w-auto max-w-[80px] object-contain brightness-0 invert" />
                  )}
                  <div>
                    <p className="text-sm font-bold text-white">{branding.clinicName || "Your Clinic Name"}</p>
                    <p className="text-[9px] text-white/70">{branding.address || "Clinic Address"}</p>
                  </div>
                </div>
                <p className="text-[9px] text-white/70">{new Date().toLocaleDateString()}</p>
              </div>
            </div>

            {/* Report title */}
            <div>
              <h4 className="text-sm font-bold text-gray-900">Cephalometric Analysis Report</h4>
              <p className="text-[9px] text-gray-500">Patient analysis results</p>
              <div className="h-px bg-gray-200 mt-2" />
            </div>

            {/* Simulated content */}
            <div className="space-y-2">
              {["Patient Information", "Skeletal Analysis", "Dental Analysis"].map(section => (
                <div key={section} className="rounded bg-gray-50 p-2">
                  <p className="text-[9px] font-semibold" style={{ color: branding.headerColor || "#0066cc" }}>{section}</p>
                  <div className="h-3 bg-gray-100 rounded mt-1 w-3/4" />
                  <div className="h-3 bg-gray-100 rounded mt-1 w-1/2" />
                </div>
              ))}
            </div>

            {/* Watermark */}
            {branding.watermarkEnabled && branding.clinicName && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <p className="text-4xl font-bold text-gray-100 rotate-[-30deg] select-none">{branding.clinicName}</p>
              </div>
            )}

            {/* Footer */}
            <div className="border-t border-gray-200 pt-2">
              <p className="text-[7px] text-gray-400">
                {branding.clinicName || "ORCA Dental AI"} — {branding.phone} — {branding.email}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
