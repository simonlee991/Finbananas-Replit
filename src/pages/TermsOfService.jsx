import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { FileText, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function TermsOfService() {
    useEffect(() => {
        document.title = "Terms of Service - FinBananas | User Agreement";
        
        // Add canonical URL
        let canonicalLink = document.querySelector('link[rel="canonical"]');
        if (!canonicalLink) {
            canonicalLink = document.createElement('link');
            canonicalLink.rel = "canonical";
            document.head.appendChild(canonicalLink);
        }
        canonicalLink.href = "https://www.finbananas.com/TermsOfService";
        
        const schemaScript = document.createElement('script');
        schemaScript.type = 'application/ld+json';
        schemaScript.text = JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            "name": "Terms of Service",
            "description": "FinBananas Terms of Service - User agreement and terms for using our personal finance management platform.",
            "url": "https://www.finbananas.com/TermsOfService",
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
                    className="bg-white rounded-xl shadow-sm p-6 md:p-8 border-t-4" style={{ borderTopColor: '#cc0001' }}
                >
                    <div className="flex items-center gap-3 mb-6">
                        <FileText className="h-8 w-8" style={{ color: '#cc0001' }} />
                        <h1 className="text-3xl font-bold" style={{ color: '#010066' }}>Terms of Service</h1>
                    </div>
                    
                    <p className="text-sm text-slate-500 mb-8">Last updated: March 10, 2026</p>

                    <div className="prose prose-slate max-w-none space-y-6">
                        <section>
                            <h2 className="text-xl font-semibold mb-3" style={{ color: '#010066' }}>1. Acceptance of Terms</h2>
                            <p className="text-slate-600 leading-relaxed">
                                By accessing and using FinBananas, you accept and agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold mb-3" style={{ color: '#010066' }}>2. Description of Service</h2>
                            <p className="text-slate-600 leading-relaxed">
                                FinBananas provides personal finance management tools including transaction tracking, net worth calculation, investment monitoring, financial calculators, and AI-powered financial advice. The service is provided "as is" and we reserve the right to modify or discontinue features at any time.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold mb-3" style={{ color: '#010066' }}>3. User Accounts</h2>
                            <p className="text-slate-600 leading-relaxed mb-3">
                                To use our services, you must:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-slate-600 ml-4">
                                <li>Create an account with accurate information</li>
                                <li>Maintain the security of your account credentials</li>
                                <li>Be at least 18 years of age</li>
                                <li>Notify us immediately of any unauthorized access</li>
                                <li>Be responsible for all activities under your account</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold mb-3" style={{ color: '#010066' }}>4. Financial Information Disclaimer</h2>
                            <p className="text-slate-600 leading-relaxed">
                                The financial calculations, projections, and advice provided by FinBananas are for informational purposes only and should not be considered as professional financial advice. We do not guarantee the accuracy of calculations or the suitability of recommendations for your specific situation. Always consult with qualified financial professionals before making significant financial decisions.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold mb-3" style={{ color: '#010066' }}>5. User Responsibilities</h2>
                            <p className="text-slate-600 leading-relaxed mb-3">
                                You agree to:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-slate-600 ml-4">
                                <li>Provide accurate financial information</li>
                                <li>Use the service only for lawful purposes</li>
                                <li>Not attempt to gain unauthorized access to our systems</li>
                                <li>Not use the service to engage in fraudulent activities</li>
                                <li>Respect the intellectual property rights of FinBananas</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold mb-3" style={{ color: '#010066' }}>6. Data Accuracy</h2>
                            <p className="text-slate-600 leading-relaxed">
                                While we strive to provide accurate calculations and data processing, we cannot guarantee that all information will be error-free. You are responsible for verifying the accuracy of all data and calculations before making financial decisions.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold mb-3" style={{ color: '#010066' }}>7. Intellectual Property</h2>
                            <p className="text-slate-600 leading-relaxed">
                                All content, features, and functionality of FinBananas are owned by us and are protected by copyright, trademark, and other intellectual property laws. You may not reproduce, distribute, or create derivative works without our express written permission.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold mb-3" style={{ color: '#010066' }}>8. Limitation of Liability</h2>
                            <p className="text-slate-600 leading-relaxed">
                                FinBananas and its affiliates shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use or inability to use the service, including but not limited to financial losses based on calculations or advice provided by the platform.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold mb-3" style={{ color: '#010066' }}>9. Termination</h2>
                            <p className="text-slate-600 leading-relaxed">
                                We reserve the right to terminate or suspend your account at any time for violation of these terms or for any other reason. You may also terminate your account at any time by contacting us. Upon termination, you will lose access to your data unless you export it beforehand.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold mb-3" style={{ color: '#010066' }}>10. Changes to Terms</h2>
                            <p className="text-slate-600 leading-relaxed">
                                We may modify these Terms of Service at any time. We will notify users of significant changes via email or through the application. Continued use of the service after changes constitutes acceptance of the modified terms.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold mb-3" style={{ color: '#010066' }}>11. Governing Law</h2>
                            <p className="text-slate-600 leading-relaxed">
                                These Terms of Service shall be governed by and construed in accordance with the laws of Singapore, without regard to its conflict of law provisions.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold mb-3" style={{ color: '#010066' }}>12. Contact Information</h2>
                            <p className="text-slate-600 leading-relaxed">
                                For questions about these Terms of Service, please contact us through the app's support channels.
                            </p>
                        </section>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}