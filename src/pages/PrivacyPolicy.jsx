import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { Shield, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function PrivacyPolicy() {
    useEffect(() => {
        document.title = "Privacy Policy - FinBananas | Your Data Security Matters";
        
        // Add canonical URL
        let canonicalLink = document.querySelector('link[rel="canonical"]');
        if (!canonicalLink) {
            canonicalLink = document.createElement('link');
            canonicalLink.rel = "canonical";
            document.head.appendChild(canonicalLink);
        }
        canonicalLink.href = "https://www.finbananas.com/PrivacyPolicy";
        
        const schemaScript = document.createElement('script');
        schemaScript.type = 'application/ld+json';
        schemaScript.text = JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            "name": "Privacy Policy",
            "description": "FinBananas Privacy Policy - Learn how we protect your financial data with industry-leading security measures.",
            "url": "https://www.finbananas.com/PrivacyPolicy",
            "publisher": {
                "@type": "Organization",
                "name": "FinBananas",
                "logo": {
                    "@type": "ImageObject",
                    "url": "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a002fd07319414f5436caf/f273d908f_06417a74a_logo.png"
                }
            },
            "datePublished": "2026-03-10",
            "dateModified": "2026-03-10"
        });
        document.head.appendChild(schemaScript);

        return () => {
            document.head.removeChild(schemaScript);
        };
    }, []);

    return (
        <div className="min-h-screen p-4 md:p-8" style={{ background: 'linear-gradient(160deg, #f8f4e8 0%, #fdf9f0 50%, #f0f4ff 100%)' }}>
            <div className="w-full h-2 mb-6" style={{ background: 'repeating-linear-gradient(90deg, #cc0001 0px, #cc0001 20px, #010066 20px, #010066 40px, #ffd700 40px, #ffd700 60px)' }} />
            <div className="max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-xl shadow-sm p-6 md:p-8 border-t-4" style={{ borderTopColor: '#010066' }}
                >
                    <div className="flex items-center gap-3 mb-6">
                        <Shield className="h-8 w-8" style={{ color: '#010066' }} />
                        <h1 className="text-3xl font-bold" style={{ color: '#010066' }}>Privacy Policy</h1>
                    </div>
                    
                    <p className="text-sm text-slate-500 mb-8">Last updated: March 10, 2026</p>

                    <div className="prose prose-slate max-w-none space-y-6">
                        <section>
                            <h2 className="text-xl font-semibold mb-3" style={{ color: '#010066' }}>1. Information We Collect</h2>
                            <p className="text-slate-600 leading-relaxed">
                                We collect information you provide directly to us when you create an account, including your name, email address, and financial data you choose to input into our application. This information is necessary to provide you with our financial management services.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold mb-3" style={{ color: '#010066' }}>2. How We Use Your Information</h2>
                            <p className="text-slate-600 leading-relaxed mb-3">
                                We use the information we collect to:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-slate-600 ml-4">
                                <li>Provide, maintain, and improve our services</li>
                                <li>Process your financial calculations and projections</li>
                                <li>Send you technical notices and support messages</li>
                                <li>Respond to your comments and questions</li>
                                <li>Analyze usage patterns to enhance user experience</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold mb-3" style={{ color: '#010066' }}>3. Data Security</h2>
                            <p className="text-slate-600 leading-relaxed">
                                We implement industry-standard security measures to protect your personal and financial information. Your data is encrypted both in transit and at rest. We regularly review and update our security practices to ensure the highest level of protection.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold mb-3" style={{ color: '#010066' }}>4. Data Sharing</h2>
                            <p className="text-slate-600 leading-relaxed">
                                We do not sell, trade, or rent your personal information to third parties. We may share your information only in the following circumstances: with your consent, to comply with legal obligations, or to protect our rights and safety.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold mb-3" style={{ color: '#010066' }}>5. Your Rights</h2>
                            <p className="text-slate-600 leading-relaxed mb-3">
                                You have the right to:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-slate-600 ml-4">
                                <li>Access your personal data</li>
                                <li>Correct inaccurate data</li>
                                <li>Request deletion of your data</li>
                                <li>Export your data</li>
                                <li>Opt-out of marketing communications</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold mb-3" style={{ color: '#010066' }}>6. Cookies and Tracking</h2>
                            <p className="text-slate-600 leading-relaxed">
                                We use cookies and similar tracking technologies to enhance your experience, analyze usage, and maintain session security. You can control cookie preferences through your browser settings.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold mb-3" style={{ color: '#010066' }}>7. Children's Privacy</h2>
                            <p className="text-slate-600 leading-relaxed">
                                Our services are not intended for individuals under the age of 18. We do not knowingly collect personal information from children.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold mb-3" style={{ color: '#010066' }}>8. Changes to This Policy</h2>
                            <p className="text-slate-600 leading-relaxed">
                                We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last updated" date.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold mb-3" style={{ color: '#010066' }}>9. Contact Us</h2>
                            <p className="text-slate-600 leading-relaxed">
                                If you have any questions about this Privacy Policy, please contact us through the app's support channels.
                            </p>
                        </section>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}