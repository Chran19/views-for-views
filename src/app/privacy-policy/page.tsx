import React from "react";
import { Metadata } from "next";
import { ShieldCheck, EyeOff, Activity, Cookie, Lock, Mail, Globe, Database, Scale, FileText, Cpu, Key, AlertCircle, Server } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | Kaizer",
  description: "Read our comprehensive privacy policy to understand how Kaizer handles your data securely and privately. Your privacy is our priority.",
  alternates: {
    canonical: "https://kaizer.page/privacy-policy",
  },
};

export default function PrivacyPolicyPage() {
  const highlights = [
    {
      icon: <EyeOff className="w-5 h-5 text-indigo-500" />,
      title: "Zero Data Retention",
      desc: "All tool inputs and file operations run purely in your browser. We never store or upload your personal data to any external servers.",
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-emerald-500" />,
      title: "100% Client-Side",
      desc: "Computations are executed locally on your device. Once you close the tab, the data is gone forever, ensuring maximum data security.",
    },
    {
      icon: <Lock className="w-5 h-5 text-sky-500" />,
      title: "No Account Required",
      desc: "Use all our online tools instantly without registering, sharing personal details, or setting up accounts. Total anonymity is guaranteed.",
    },
  ];

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:py-20">
      {/* Hero section */}
      <div className="mb-16 text-center max-w-4xl mx-auto space-y-6">
        <h1 className="text-4xl font-black tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          Comprehensive Privacy Policy
        </h1>
        <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed">
          Your privacy is our utmost priority. Learn how Kaizer ensures your data stays in your hands—always. We believe in transparency and absolute data ownership for our users.
        </p>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-bold border border-primary/20">
          <AlertCircle className="w-4 h-4" />
          Last Updated: June 2026
        </div>
      </div>

      {/* Highlights Grid */}
      <div className="grid gap-6 sm:grid-cols-3 mb-16">
        {highlights.map((h, i) => (
          <div key={i} className="flex flex-col gap-4 p-6 rounded-3xl border border-border bg-card shadow-sm hover:border-primary/30 hover:shadow-md transition-all duration-300">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-muted border border-border/50">
              {h.icon}
            </div>
            <div>
              <h3 className="font-bold text-foreground mb-2 text-lg">{h.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{h.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Structured Content Container */}
      <div className="flex flex-col lg:flex-row gap-12 items-start">
        {/* Sticky Table of Contents */}
        <aside className="lg:sticky lg:top-24 w-full lg:w-72 shrink-0 rounded-3xl border border-border bg-card p-6 hidden lg:block shadow-sm">
          <h2 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-4 pb-4 border-b border-border">
            Table of Contents
          </h2>
          <nav className="flex flex-col gap-3 text-sm font-semibold text-muted-foreground">
            <a href="#introduction" className="hover:text-primary transition-colors flex items-center gap-2"><Globe className="w-4 h-4" /> Introduction</a>
            <a href="#client-side" className="hover:text-primary transition-colors flex items-center gap-2"><Cpu className="w-4 h-4" /> 1. Client-Side Processing</a>
            <a href="#data-collection" className="hover:text-primary transition-colors flex items-center gap-2"><Database className="w-4 h-4" /> 2. Information We Collect</a>
            <a href="#cookies" className="hover:text-primary transition-colors flex items-center gap-2"><Cookie className="w-4 h-4" /> 3. Cookies & Tracking</a>
            <a href="#third-parties" className="hover:text-primary transition-colors flex items-center gap-2"><Server className="w-4 h-4" /> 4. Third-Party Services</a>
            <a href="#gdpr-ccpa" className="hover:text-primary transition-colors flex items-center gap-2"><Scale className="w-4 h-4" /> 5. GDPR & CCPA Rights</a>
            <a href="#data-security" className="hover:text-primary transition-colors flex items-center gap-2"><Key className="w-4 h-4" /> 6. Data Security</a>
            <a href="#children" className="hover:text-primary transition-colors flex items-center gap-2"><EyeOff className="w-4 h-4" /> 7. Children's Privacy</a>
            <a href="#policy-changes" className="hover:text-primary transition-colors flex items-center gap-2"><FileText className="w-4 h-4" /> 8. Policy Changes</a>
            <a href="#contact" className="hover:text-primary transition-colors flex items-center gap-2"><Mail className="w-4 h-4" /> 9. Contact Us</a>
          </nav>
        </aside>

        {/* Policy Content */}
        <div className="flex-1 space-y-16">
          {/* Introduction */}
          <section id="introduction" className="scroll-mt-28 space-y-6">
            <h2 className="text-3xl font-black text-foreground border-b border-border pb-4">Introduction</h2>
            <div className="prose prose-sm sm:prose-base dark:prose-invert text-muted-foreground leading-loose">
              <p>
                At Kaizer (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;), we respect your privacy and are deeply committed to protecting it. This Privacy Policy is a legally binding document that explains what data we collect, how it is handled, and the stringent measures we take to secure your privacy when you use our website (<span className="text-foreground font-semibold">kaizer.page</span>) and its associated suite of free online developer and SEO tools.
              </p>
              <p>
                In an era where personal data is constantly harvested, we have built Kaizer on a foundational philosophy of absolute data minimization. We do not want your data, we do not need your data, and our technical architecture is specifically designed to function without it. By accessing or using our services, you acknowledge that you have read, understood, and agree to the practices described in this comprehensive Privacy Policy. If you do not agree with any part of this policy, please discontinue the use of our services immediately.
              </p>
            </div>
          </section>

          {/* 1. Client-Side Operations */}
          <section id="client-side" className="scroll-mt-28 space-y-6">
            <div className="flex items-center gap-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500 text-lg font-bold border border-indigo-500/20">1</span>
              <h2 className="text-3xl font-black text-foreground">Client-Side Processing Framework</h2>
            </div>
            <div className="prose prose-sm sm:prose-base dark:prose-invert text-muted-foreground leading-loose">
              <p>
                We are proud to state that the vast majority of our online tools—including text formatters, code minifiers, hash generators, and utility calculators—operate <strong>entirely within your web browser (client-side)</strong>. This represents a paradigm shift from traditional cloud-based utilities that require data to be sent across the internet for processing.
              </p>
              <p>
                By leveraging modern web technologies such as HTML5, WebAssembly, and advanced JavaScript APIs, we bring the processing power directly to your device. This means that when you format a JSON file containing sensitive API keys, generate a secure password, or check the differences between two proprietary text documents, the calculations are executed locally on your machine's CPU.
              </p>
            </div>
            <div className="p-6 rounded-3xl bg-muted border border-border space-y-4">
              <h4 className="text-lg font-bold text-foreground flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-500" /> What this technical architecture means for you:
              </h4>
              <ul className="list-disc pl-6 space-y-3 text-muted-foreground leading-relaxed">
                <li><strong>No Data Transmission:</strong> Your sensitive text inputs, uploaded files, or specific tool configurations are never transmitted over the internet to our backend servers.</li>
                <li><strong>No Database Storage:</strong> Because data is never received by our servers, it is impossible for us to store, log, or database your private information.</li>
                <li><strong>Instant Deletion:</strong> Once you close your browser window or tab, your processed data and temporary local states are deleted from your device's RAM permanently.</li>
                <li><strong>Offline Capabilities:</strong> Many of our tools will continue to function flawlessly even if you disconnect from the internet after the initial page load, proving that no server communication is necessary for computation.</li>
              </ul>
            </div>
          </section>

          {/* 2. Information We Collect */}
          <section id="data-collection" className="scroll-mt-28 space-y-6">
            <div className="flex items-center gap-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500 text-lg font-bold border border-emerald-500/20">2</span>
              <h2 className="text-3xl font-black text-foreground">Information We Collect</h2>
            </div>
            <div className="prose prose-sm sm:prose-base dark:prose-invert text-muted-foreground leading-loose">
              <p>
                While we intentionally avoid collecting any of your private tool inputs or generated outputs, we do gather standard, aggregated analytics and diagnostic data. This data is essential for us to evaluate website traffic, perform search engine optimization (SEO), monitor server health, and understand which of our tools are most popular so we can allocate development resources accordingly.
              </p>
              <p>
                This collected information is purely statistical and cannot be reasonably used to identify you as an individual. We categorize this collected information into two main types: Usage Metrics and Technical Data.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="p-6 rounded-2xl border border-border bg-card shadow-sm">
                <h4 className="font-bold text-foreground text-lg mb-3 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-emerald-500" /> Usage Metrics
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  We track generalized usage patterns. This includes the specific pages and tools you visit, the duration of time spent on each tool, generic scroll behavior, search terms typed into our local directory search bar, and referring site headers (which website linked you to us). This helps us improve our user interface and tool accessibility.
                </p>
              </div>
              <div className="p-6 rounded-2xl border border-border bg-card shadow-sm">
                <h4 className="font-bold text-foreground text-lg mb-3 flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-sky-500" /> Technical & Device Data
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Our servers and analytics providers automatically log technical specifications provided by your browser. This includes your browser client software and version, screen resolution, operating system, device type (mobile, tablet, desktop), and general coarse geolocation (typically restricted to the city or country level based on anonymized IP addresses).
                </p>
              </div>
            </div>
          </section>

          {/* 3. Cookies */}
          <section id="cookies" className="scroll-mt-28 space-y-6">
            <div className="flex items-center gap-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-500 text-lg font-bold border border-sky-500/20">3</span>
              <h2 className="text-3xl font-black text-foreground">Cookies & Tracking Technologies</h2>
            </div>
            <div className="prose prose-sm sm:prose-base dark:prose-invert text-muted-foreground leading-loose">
              <p>
                Like almost all modern websites, Kaizer utilizes cookies—small text files saved onto your computer or mobile device by your web browser. These cookies serve critical functions in remembering your preferences, optimizing site functionality, and providing us with aggregated analytics.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-6 p-6 rounded-3xl border border-border bg-card shadow-sm">
              <Cookie className="w-12 h-12 text-sky-500 shrink-0" />
              <div className="space-y-3">
                <h4 className="text-lg font-bold text-foreground">How We Apply Cookies</h4>
                <div className="prose prose-sm dark:prose-invert text-muted-foreground leading-relaxed">
                  <p>
                    We primarily use <strong>Local Storage</strong> and <strong>Session Cookies</strong> to enhance your user experience. For example, if you toggle the website into "Dark Mode," we store a small token in your local storage so that the site remains dark on your next visit. Similarly, if you add player names in our Truth or Dare game, we save them locally so you don't have to retype them if you accidentally refresh the page.
                  </p>
                  <p>
                    You maintain full control over these cookies. You can configure your browser to block all cookies, delete existing ones, or alert you when a cookie is being set. Please note that disabling cookies may result in a degraded user experience, as your personal UI preferences and locally saved tool states will be lost upon navigating away from the site.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 4. Third-Party Services */}
          <section id="third-parties" className="scroll-mt-28 space-y-6">
            <div className="flex items-center gap-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 text-lg font-bold border border-amber-500/20">4</span>
              <h2 className="text-3xl font-black text-foreground">Third-Party Integrations & Links</h2>
            </div>
            <div className="prose prose-sm sm:prose-base dark:prose-invert text-muted-foreground leading-loose">
              <p>
                To provide a robust and continuously improving service, our site may integrate third-party analytics and optimization networks (such as Google Analytics or Vercel Analytics). These services may set their own cookies or utilize tracking pixels to compile reports on website activity. We ensure that these integrations are configured to anonymize IP addresses and minimize data sharing wherever technically feasible.
              </p>
              <p>
                Furthermore, Kaizer may contain outbound links to external websites, open-source repositories, or reference materials that are not operated by us. If you click on a third-party link, you will be directed to that third party's site. We strongly advise you to review the Privacy Policy of every site you visit. We hold no liability for their separate content, data practices, or distinct terms and policies, as we have no control over their operations.
              </p>
            </div>
          </section>
          
          {/* 5. GDPR & CCPA Rights */}
          <section id="gdpr-ccpa" className="scroll-mt-28 space-y-6">
            <div className="flex items-center gap-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-fuchsia-500/10 text-fuchsia-500 text-lg font-bold border border-fuchsia-500/20">5</span>
              <h2 className="text-3xl font-black text-foreground">Your Privacy Rights (GDPR & CCPA)</h2>
            </div>
            <div className="prose prose-sm sm:prose-base dark:prose-invert text-muted-foreground leading-loose">
              <p>
                Depending on your geographical location, you may have specific rights regarding your personal data under the General Data Protection Regulation (GDPR) in Europe, the California Consumer Privacy Act (CCPA), or other regional privacy frameworks. 
              </p>
              <p>
                Because Kaizer operates on a strict no-account and client-side processing model, we do not possess identifiable personal profiles of our users. However, we fully respect your theoretical rights to:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li><strong>Access:</strong> Request copies of your personal data (though we generally have none to provide).</li>
                <li><strong>Rectification:</strong> Request correction of inaccurate information.</li>
                <li><strong>Erasure:</strong> Request the deletion of your data ("Right to be Forgotten").</li>
                <li><strong>Restrict Processing:</strong> Request limitations on how we process data.</li>
                <li><strong>Data Portability:</strong> Request the transfer of data to another organization.</li>
              </ul>
              <p>
                If you wish to exercise any of these rights concerning any aggregated analytics data we might hold, please contact us at the email address provided in the Contact section. We will respond to all legitimate requests within 30 days.
              </p>
            </div>
          </section>

          {/* 6. Data Security */}
          <section id="data-security" className="scroll-mt-28 space-y-6">
            <div className="flex items-center gap-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500 text-lg font-bold border border-orange-500/20">6</span>
              <h2 className="text-3xl font-black text-foreground">Data Security Measures</h2>
            </div>
            <div className="prose prose-sm sm:prose-base dark:prose-invert text-muted-foreground leading-loose">
              <p>
                The security of your information is incredibly important to us. We have implemented a variety of security measures to maintain the safety of your data. The entire Kaizer domain is strictly served over HTTPS, ensuring that all communications between your browser and our edge servers are encrypted using modern TLS protocols.
              </p>
              <p>
                Despite our client-side architecture and robust encryption, it is a universal truth that no method of transmission over the Internet, or method of electronic storage, is 100% secure. While we strive to use commercially acceptable means to protect your data, we cannot guarantee its absolute security against sophisticated cyber-attacks, zero-day vulnerabilities, or compromises of the underlying infrastructure provided by our hosting partners.
              </p>
            </div>
          </section>

          {/* 7. Children's Privacy */}
          <section id="children" className="scroll-mt-28 space-y-6">
            <div className="flex items-center gap-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-500 text-lg font-bold border border-purple-500/20">7</span>
              <h2 className="text-3xl font-black text-foreground">Children's Privacy</h2>
            </div>
            <div className="prose prose-sm sm:prose-base dark:prose-invert text-muted-foreground leading-loose">
              <p>
                Our web services, developer tools, and utility calculators are designed for a general audience of developers, professionals, and students. They are not specifically targeted at or designed to attract children under the age of 13 (or under 16 in certain EU jurisdictions). 
              </p>
              <p>
                We do not knowingly or actively gather any personally identifying information from children under the applicable age threshold. If you are a parent or guardian and you are aware that your child has provided us with Personal Data (for example, through an email inquiry), please contact us immediately. If we become aware that we have collected Personal Data from children without verification of parental consent, we will take immediate steps to remove that information from our servers.
              </p>
            </div>
          </section>
          
          {/* 8. Policy Changes */}
          <section id="policy-changes" className="scroll-mt-28 space-y-6">
            <div className="flex items-center gap-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-500 text-lg font-bold border border-teal-500/20">8</span>
              <h2 className="text-3xl font-black text-foreground">Modifications to this Policy</h2>
            </div>
            <div className="prose prose-sm sm:prose-base dark:prose-invert text-muted-foreground leading-loose">
              <p>
                The digital landscape evolves rapidly, and as we continuously add new tools, features, and capabilities to Kaizer, our privacy practices may need to be updated. We reserve the right to update or completely modify this Privacy Policy at any time without prior individual notice.
              </p>
              <p>
                Any modifications will be effective immediately upon posting the updated Privacy Policy on this page. The "Last Updated" date at the top of this document will reflect the most recent revisions. We encourage you to review this Privacy Policy periodically for any changes. Your continued use of the service after modifications have been posted constitutes your acknowledgment and acceptance of the revised Privacy Policy.
              </p>
            </div>
          </section>

          {/* 9. Inquiries & Contact */}
          <section id="contact" className="scroll-mt-28 space-y-6">
            <div className="flex items-center gap-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500 text-lg font-bold border border-rose-500/20">9</span>
              <h2 className="text-3xl font-black text-foreground">Inquiries & Contact Information</h2>
            </div>
            <div className="prose prose-sm sm:prose-base dark:prose-invert text-muted-foreground leading-loose mb-6">
              <p>
                Transparency is a core value at Kaizer. If you have any questions, concerns, or feedback regarding how we process user data, how our client-side tools function, or if you would like to exercise any of your privacy rights, please do not hesitate to reach out to our team.
              </p>
            </div>
            <div className="inline-flex items-center gap-3 p-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 transition-all font-bold text-lg shadow-sm">
              <Mail className="w-6 h-6 shrink-0" />
              <a href="mailto:privacy@kaizer.page">privacy@kaizer.page</a>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

