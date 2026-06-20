"use client";

import { useState, useRef, useEffect } from "react";
import { QRCodeSVG, QRCodeCanvas } from "qrcode.react";
import ToolLayout from "@/components/ToolLayout";

type QrType = "url" | "text" | "wifi" | "vcard" | "email" | "sms";

export default function QrGeneratorPage() {
  const [activeTab, setActiveTab] = useState<QrType>("url");
  
  // Content States
  const [url, setUrl] = useState("https://kaizer.page");
  const [text, setText] = useState("");
  
  // WiFi
  const [wifiSsid, setWifiSsid] = useState("");
  const [wifiPassword, setWifiPassword] = useState("");
  const [wifiEncryption, setWifiEncryption] = useState("WPA");
  const [wifiHidden, setWifiHidden] = useState(false);
  
  // vCard
  const [vcName, setVcName] = useState("");
  const [vcPhone, setVcPhone] = useState("");
  const [vcEmail, setVcEmail] = useState("");
  const [vcCompany, setVcCompany] = useState("");
  const [vcWebsite, setVcWebsite] = useState("");
  
  // Email
  const [emailTo, setEmailTo] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  
  // SMS
  const [smsPhone, setSmsPhone] = useState("");
  const [smsMessage, setSmsMessage] = useState("");

  // Appearance States
  const [size, setSize] = useState(300);
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [level, setLevel] = useState<"L" | "M" | "Q" | "H">("H");
  const [includeMargin, setIncludeMargin] = useState(true);
  
  // Logo Settings
  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  const [logoSize, setLogoSize] = useState(50);
  const [excavate, setExcavate] = useState(true);

  // The final string passed to the QR generator
  const [qrValue, setQrValue] = useState("https://kaizer.page");

  const canvasRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Compile the appropriate QR string based on active tab
  useEffect(() => {
    let val = "";
    switch (activeTab) {
      case "url":
        val = url || "https://";
        break;
      case "text":
        val = text || " ";
        break;
      case "wifi":
        const hiddenParam = wifiHidden ? "H:true;" : "";
        val = `WIFI:T:${wifiEncryption};S:${wifiSsid};P:${wifiPassword};${hiddenParam};`;
        break;
      case "vcard":
        val = `BEGIN:VCARD\nVERSION:3.0\nFN:${vcName}\nTEL:${vcPhone}\nEMAIL:${vcEmail}\nORG:${vcCompany}\nURL:${vcWebsite}\nEND:VCARD`;
        break;
      case "email":
        val = `MATMSG:TO:${emailTo};SUB:${emailSubject};BODY:${emailBody};;`;
        break;
      case "sms":
        val = `SMSTO:${smsPhone}:${smsMessage}`;
        break;
    }
    setQrValue(val);
  }, [activeTab, url, text, wifiSsid, wifiPassword, wifiEncryption, wifiHidden, vcName, vcPhone, vcEmail, vcCompany, vcWebsite, emailTo, emailSubject, emailBody, smsPhone, smsMessage]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setLogoSrc(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const removeLogo = () => {
    setLogoSrc(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const downloadPng = () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current.querySelector("canvas");
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = `qr-code-${activeTab}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const downloadSvg = () => {
    if (!canvasRef.current) return;
    const svg = canvasRef.current.querySelector("svg");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const urlBlob = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.download = `qr-code-${activeTab}.svg`;
    link.href = urlBlob;
    link.click();

    setTimeout(() => URL.revokeObjectURL(urlBlob), 100);
  };

  const imageSettings = logoSrc ? {
    src: logoSrc,
    height: logoSize,
    width: logoSize,
    excavate: excavate,
  } : undefined;

  return (
    <ToolLayout
      title="Advanced QR Code Generator"
      description="Create custom, branded QR codes for URLs, WiFi, vCards, Emails, and SMS. Add your own logo and export in high-res PNG or vector SVG."
      slug="qr-generator"
      howToUse={[
        "Select the type of QR code you want to generate from the tabs (URL, WiFi, Contact/vCard, etc.).",
        "Fill in the requested data fields. The QR code will update instantly in real-time.",
        "Under the 'Appearance' section, customize the Foreground and Background colors.",
        "Upload a custom Logo (like your brand icon) to sit perfectly in the center of your QR code.",
        "Adjust Error Correction to 'High' (H) if using a large logo to ensure the code remains scannable.",
        "Click Download PNG for web/digital use, or SVG for infinitely scalable print formats.",
      ]}
      features={[
        "Pre-formatted templates: URL, Plain Text, WiFi Networks, vCard Contacts, Email, and SMS",
        "Center Logo Embedding: Upload any image to perfectly brand your QR code",
        "Live Preview Rendering: See your QR code update instantly as you type",
        "Customizable Colors & Quiet Zone margins",
        "Configurable error correction levels (L-7%, M-15%, Q-25%, H-30%)",
        "High-resolution PNG export for digital sharing and websites",
        "Scalable vector SVG export for professional print media",
        "100% Client-side Processing: your private WiFi passwords or contact info never leave your browser",
      ]}
      faqs={[
        {
          question: "How does the WiFi QR code work?",
          answer: "By scanning a WiFi QR code with a smartphone camera, the device will automatically prompt the user to connect to the network without needing to manually type the password. It supports WPA, WEP, and hidden networks.",
        },
        {
          question: "Can I add my business logo to the QR code?",
          answer: "Yes! Use the 'Upload Logo' feature to place your brand image in the center. The tool automatically removes the QR dots underneath it ('excavation') to make the logo pop.",
        },
        {
          question: "Will my QR code expire?",
          answer: "No. Our tool generates Static QR codes. The data is hard-coded directly into the image pattern itself. They never expire and have zero scan limits.",
        },
        {
          question: "What error correction should I use?",
          answer: "Error correction allows a code to be scanned even if damaged or covered by a logo. If you upload a logo, you should set the Error Correction to 'H' (High, 30%) to ensure it remains scannable.",
        },
        {
          question: "Is it safe to generate WiFi or vCard codes online?",
          answer: "Most online tools send your private data to a server. Our generator is 100% secure because it processes everything via local JavaScript in your browser. Your passwords and contact info are never uploaded anywhere.",
        },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        
        {/* Left Column: Controls */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-6">
          
          {/* Data Type Tabs */}
          <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="flex overflow-x-auto border-b border-border bg-muted/50 scrollbar-hide">
              {[
                { id: "url", label: "URL Link" },
                { id: "text", label: "Text" },
                { id: "wifi", label: "WiFi" },
                { id: "vcard", label: "vCard" },
                { id: "email", label: "Email" },
                { id: "sms", label: "SMS" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as QrType)}
                  className={`px-5 py-3 text-sm font-semibold whitespace-nowrap transition-colors ${
                    activeTab === tab.id 
                      ? "bg-card text-primary border-b-2 border-primary" 
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Form Fields Based on Tab */}
            <div className="p-5">
              {activeTab === "url" && (
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Website URL</label>
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="w-full rounded-lg border border-input-border bg-input px-4 py-2.5 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              )}

              {activeTab === "text" && (
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Plain Text Message</label>
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Enter any text here..."
                    className="w-full rounded-lg border border-input-border bg-input px-4 py-2.5 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    rows={4}
                  />
                </div>
              )}

              {activeTab === "wifi" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-sm font-medium text-foreground">Network Name (SSID)</label>
                    <input
                      type="text"
                      value={wifiSsid}
                      onChange={(e) => setWifiSsid(e.target.value)}
                      placeholder="MyHomeNetwork"
                      className="w-full rounded-lg border border-input-border bg-input px-4 py-2.5 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Password</label>
                    <input
                      type="text"
                      value={wifiPassword}
                      onChange={(e) => setWifiPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-lg border border-input-border bg-input px-4 py-2.5 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Encryption</label>
                    <select
                      value={wifiEncryption}
                      onChange={(e) => setWifiEncryption(e.target.value)}
                      className="w-full rounded-lg border border-input-border bg-input px-4 py-2.5 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="WPA">WPA/WPA2/WPA3</option>
                      <option value="WEP">WEP</option>
                      <option value="nopass">None (Open)</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="flex cursor-pointer items-center gap-2">
                      <input type="checkbox" checked={wifiHidden} onChange={(e) => setWifiHidden(e.target.checked)} className="accent-primary" />
                      <span className="text-sm font-medium text-foreground">Hidden Network</span>
                    </label>
                  </div>
                </div>
              )}

              {activeTab === "vcard" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Full Name</label>
                    <input type="text" value={vcName} onChange={(e) => setVcName(e.target.value)} placeholder="John Doe" className="w-full rounded-lg border border-input-border bg-input px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Phone</label>
                    <input type="tel" value={vcPhone} onChange={(e) => setVcPhone(e.target.value)} placeholder="+1 234 567 8900" className="w-full rounded-lg border border-input-border bg-input px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Email</label>
                    <input type="email" value={vcEmail} onChange={(e) => setVcEmail(e.target.value)} placeholder="john@example.com" className="w-full rounded-lg border border-input-border bg-input px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Company</label>
                    <input type="text" value={vcCompany} onChange={(e) => setVcCompany(e.target.value)} placeholder="Acme Corp" className="w-full rounded-lg border border-input-border bg-input px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-sm font-medium text-foreground">Website</label>
                    <input type="url" value={vcWebsite} onChange={(e) => setVcWebsite(e.target.value)} placeholder="https://example.com" className="w-full rounded-lg border border-input-border bg-input px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
                  </div>
                </div>
              )}

              {activeTab === "email" && (
                <div className="grid gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">To Email</label>
                    <input type="email" value={emailTo} onChange={(e) => setEmailTo(e.target.value)} placeholder="support@example.com" className="w-full rounded-lg border border-input-border bg-input px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Subject</label>
                    <input type="text" value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} placeholder="Support Request" className="w-full rounded-lg border border-input-border bg-input px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Message Body</label>
                    <textarea value={emailBody} onChange={(e) => setEmailBody(e.target.value)} placeholder="Write your message..." className="w-full rounded-lg border border-input-border bg-input px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none" rows={3} />
                  </div>
                </div>
              )}

              {activeTab === "sms" && (
                <div className="grid gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Phone Number</label>
                    <input type="tel" value={smsPhone} onChange={(e) => setSmsPhone(e.target.value)} placeholder="+1234567890" className="w-full rounded-lg border border-input-border bg-input px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Message</label>
                    <textarea value={smsMessage} onChange={(e) => setSmsMessage(e.target.value)} placeholder="Write your text message..." className="w-full rounded-lg border border-input-border bg-input px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none" rows={3} />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Appearance Settings */}
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-6">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider border-b border-border pb-2">Appearance & Branding</h3>
            
            <div className="grid gap-6 sm:grid-cols-2">
              {/* Colors */}
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">Foreground Color</label>
                  <div className="flex items-center gap-3">
                    <input type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="h-10 w-12 cursor-pointer rounded bg-transparent border-0 p-0" />
                    <input type="text" value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="font-mono text-sm uppercase rounded-lg border border-input-border bg-input px-3 py-1.5 flex-1 focus:border-primary focus:outline-none" />
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">Background Color</label>
                  <div className="flex items-center gap-3">
                    <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-10 w-12 cursor-pointer rounded bg-transparent border-0 p-0" />
                    <input type="text" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="font-mono text-sm uppercase rounded-lg border border-input-border bg-input px-3 py-1.5 flex-1 focus:border-primary focus:outline-none" />
                  </div>
                </div>
              </div>

              {/* Logo & Settings */}
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground flex justify-between">
                    <span>Center Logo</span>
                    {logoSrc && <button onClick={removeLogo} className="text-xs text-danger hover:underline">Remove</button>}
                  </label>
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/svg+xml"
                    ref={fileInputRef}
                    onChange={handleLogoUpload}
                    className="w-full text-sm text-muted-foreground file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer"
                  />
                  {logoSrc && (
                    <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                       <span>Logo Size: {logoSize}px</span>
                       <input type="range" min="30" max="100" value={logoSize} onChange={(e) => setLogoSize(parseInt(e.target.value))} className="w-1/2 accent-primary" />
                    </div>
                  )}
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Error Correction (Density)</label>
                  <select value={level} onChange={(e) => setLevel(e.target.value as any)} className="w-full rounded-lg border border-input-border bg-input px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none">
                    <option value="L">L - Low (7%)</option>
                    <option value="M">M - Medium (15%)</option>
                    <option value="Q">Q - Quartile (25%)</option>
                    <option value="H">H - High (30% - Best for Logos)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-4 border-t border-border pt-4">
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={includeMargin} onChange={(e) => setIncludeMargin(e.target.checked)} className="accent-primary w-4 h-4" />
                <span className="text-sm font-medium text-foreground">Quiet Zone Margin</span>
              </label>
              {logoSrc && (
                <label className="flex cursor-pointer items-center gap-2">
                  <input type="checkbox" checked={excavate} onChange={(e) => setExcavate(e.target.checked)} className="accent-primary w-4 h-4" />
                  <span className="text-sm font-medium text-foreground">Excavate Logo Area</span>
                </label>
              )}
            </div>
          </div>

        </div>

        {/* Right Column: Live Preview Sticky */}
        <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-8">
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm flex flex-col items-center">
            <h3 className="mb-6 w-full text-sm font-bold text-foreground uppercase tracking-wider border-b border-border pb-2 text-center">Live Preview</h3>
            
            <div className="rounded-2xl border-2 border-dashed border-border bg-white p-6 shadow-sm mb-6 w-full flex justify-center items-center overflow-hidden" ref={canvasRef}>
              {/* We render SVG for crisp display, but keep Canvas hidden for PNG export */}
              {qrValue && qrValue !== "WIFI:T:WPA;S:;P:;;;" ? (
                <>
                  <QRCodeSVG
                    value={qrValue}
                    size={220} // Fixed display size
                    fgColor={fgColor}
                    bgColor={bgColor}
                    level={level}
                    includeMargin={includeMargin}
                    imageSettings={imageSettings}
                  />
                  <div className="hidden">
                    <QRCodeCanvas
                      value={qrValue}
                      size={1024} // Extremely high-res for PNG export
                      fgColor={fgColor}
                      bgColor={bgColor}
                      level={level}
                      includeMargin={includeMargin}
                      imageSettings={logoSrc ? { src: logoSrc, excavate: excavate, height: logoSize * (1024/220), width: logoSize * (1024/220) } : undefined}
                    />
                  </div>
                </>
              ) : (
                <div className="w-[220px] h-[220px] flex items-center justify-center bg-gray-50 rounded-xl text-center p-4">
                  <span className="text-sm text-gray-400">Fill in the fields to generate your QR Code</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 w-full">
              <button
                onClick={downloadPng}
                disabled={!qrValue || qrValue === "WIFI:T:WPA;S:;P:;;;"}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                PNG
              </button>
              <button
                onClick={downloadSvg}
                disabled={!qrValue || qrValue === "WIFI:T:WPA;S:;P:;;;"}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-surface px-4 py-3 text-sm font-bold text-foreground border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                SVG Vector
              </button>
            </div>
            <p className="text-xs text-muted-foreground mt-4 text-center">
              PNG exports in ultra high-res (1024px). SVG allows for infinite scaling in Adobe Illustrator.
            </p>
          </div>
        </div>

      </div>
    </ToolLayout>
  );
}
