import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Heart, CreditCard, X } from "lucide-react";

// 🍌 REPLACE THESE PLACEHOLDERS WITH YOUR ACTUAL DETAILS
const PAYPAL_ME_URL = "https://paypal.me/YOUR_USERNAME"; // e.g. https://paypal.me/johndoe
const STRIPE_PAYMENT_URL = "https://buy.stripe.com/YOUR_LINK"; // e.g. https://buy.stripe.com/test_abc123

const AMOUNTS = [3, 5, 10, 20];

export default function DonateButton() {
    const [open, setOpen] = useState(false);
    const [selectedAmount, setSelectedAmount] = useState(5);

    const handlePayPal = () => {
        window.open(`${PAYPAL_ME_URL}/${selectedAmount}`, "_blank");
    };

    const handleStripe = () => {
        window.open(STRIPE_PAYMENT_URL, "_blank");
    };

    return (
        <>
            <Button
                onClick={() => setOpen(true)}
                className="bg-yellow-400 hover:bg-yellow-500 text-yellow-900 font-semibold shadow-sm border border-yellow-300"
            >
                🍌 Buy Us Bananas
            </Button>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-xl">
                            🍌 Buy Us Bananas
                        </DialogTitle>
                    </DialogHeader>

                    <div className="space-y-5 pt-1">
                        <p className="text-sm text-slate-500">
                            If WealthWise has been helpful, consider supporting us with a small donation. Every banana counts! 🐒
                        </p>

                        {/* Amount selector */}
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Choose an amount (USD)</p>
                            <div className="grid grid-cols-4 gap-2">
                                {AMOUNTS.map(amt => (
                                    <button
                                        key={amt}
                                        onClick={() => setSelectedAmount(amt)}
                                        className={`py-2 rounded-lg text-sm font-semibold border transition-all ${
                                            selectedAmount === amt
                                                ? "bg-yellow-400 border-yellow-400 text-yellow-900"
                                                : "border-slate-200 text-slate-700 hover:border-yellow-300 hover:bg-yellow-50"
                                        }`}
                                    >
                                        ${amt}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Payment buttons */}
                        <div className="space-y-2">
                            <Button
                                onClick={handlePayPal}
                                className="w-full bg-[#003087] hover:bg-[#002070] text-white font-semibold"
                            >
                                <img
                                    src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg"
                                    alt="PayPal"
                                    className="h-4 mr-2"
                                />
                                Pay with PayPal
                            </Button>
                            <Button
                                onClick={handleStripe}
                                variant="outline"
                                className="w-full border-slate-300 text-slate-700 font-semibold"
                            >
                                <CreditCard className="h-4 w-4 mr-2 text-indigo-500" />
                                Pay with Card (Stripe)
                            </Button>
                        </div>

                        <p className="text-xs text-center text-slate-400">
                            Secure payments via PayPal & Stripe. No account needed for card.
                        </p>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}