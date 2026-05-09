/**
 * usePropertySync
 * Syncs all PropertyListing records for the current user into:
 *  - Transaction: category=rental, description="My Total Rental"
 *  - Transaction: category=debt_payment, description="My Total Housing Instalments"
 *  - Asset: name="Consolidated Property", type=real_estate
 *  - Liability: name="Consolidated Housing Mortgage", type=mortgage
 *
 * Runs whenever the properties list changes.
 */
import { useEffect } from "react";
import { base44 } from "@/api/base44Client";

const RENTAL_DESC = "My Total Rental";
const INSTALMENT_DESC = "My Total Housing Instalments";
const PROPERTY_ASSET_NAME = "Consolidated Property";
const MORTGAGE_LIABILITY_NAME = "Consolidated Housing Mortgage";

// We use a stable base currency of MYR as anchor for consolidation;
// the sync just uses the raw sum in the "primary" currency concept.
// Since properties can have different currencies we convert all to base currency first.
// But for simplicity (and because these are user-entered manual records), 
// we store consolidated values in MYR unless all properties share one currency.
// Strategy: store in user's base currency. If all same currency → use that, else use the first property's currency.

export function usePropertySync(properties, userEmail, fxRates, baseCurrency) {
    useEffect(() => {
        if (!userEmail || !properties) return;
        // Don't sync until fx rates are loaded — avoids wiping consolidated records with zeros
        if (!fxRates || !baseCurrency) return;

        async function sync() {
            const convertToBase = (amount, fromCurrency) => {
                if (!amount || !fxRates || !baseCurrency) return amount || 0;
                if (fromCurrency === baseCurrency) return amount;
                return (amount / (fxRates[fromCurrency] || 1)) * (fxRates[baseCurrency] || 1);
            };

            // Compute consolidated totals (in baseCurrency)
            let totalRental = 0;
            let totalInstalment = 0;
            let totalMarketPrice = 0;
            let totalLoanAmount = 0;

            for (const p of properties) {
                if (p.rental) totalRental += convertToBase(p.rental, p.currency || "MYR");
                if (p.instalment) totalInstalment += convertToBase(p.instalment, p.currency || "MYR");
                if (p.market_price) totalMarketPrice += convertToBase(p.market_price, p.currency || "MYR");
                if (p.loan_amount) totalLoanAmount += convertToBase(p.loan_amount, p.currency || "MYR");
            }

            const currency = baseCurrency || "MYR";

            // --- Transactions ---
            const allTx = await base44.entities.Transaction.filter({ created_by: userEmail });

            const rentalTx = allTx.find(tx => tx.description === RENTAL_DESC && tx.category === "rental");
            const instalmentTx = allTx.find(tx => tx.description === INSTALMENT_DESC && tx.category === "debt_payment");

            if (totalRental > 0) {
                const rentalData = { type: "income", category: "rental", description: RENTAL_DESC, amount: Math.round(totalRental * 100) / 100, currency, is_recurring: true, recurring_frequency: "monthly" };
                if (rentalTx) await base44.entities.Transaction.update(rentalTx.id, rentalData);
                else await base44.entities.Transaction.create(rentalData);
            } else if (rentalTx) {
                await base44.entities.Transaction.delete(rentalTx.id);
            }

            if (totalInstalment > 0) {
                const instData = { type: "expense", category: "debt_payment", description: INSTALMENT_DESC, amount: Math.round(totalInstalment * 100) / 100, currency, is_recurring: true, recurring_frequency: "monthly" };
                if (instalmentTx) await base44.entities.Transaction.update(instalmentTx.id, instData);
                else await base44.entities.Transaction.create(instData);
            } else if (instalmentTx) {
                await base44.entities.Transaction.delete(instalmentTx.id);
            }

            // --- Assets ---
            const allAssets = await base44.entities.Asset.filter({ created_by: userEmail });
            const propAsset = allAssets.find(a => a.name === PROPERTY_ASSET_NAME && a.type === "real_estate");

            if (totalMarketPrice > 0) {
                const assetData = { name: PROPERTY_ASSET_NAME, type: "real_estate", value: Math.round(totalMarketPrice * 100) / 100, currency, notes: `Consolidated from ${properties.length} propert${properties.length === 1 ? "y" : "ies"} — auto-synced from Property page` };
                if (propAsset) await base44.entities.Asset.update(propAsset.id, assetData);
                else await base44.entities.Asset.create(assetData);
            } else if (propAsset) {
                await base44.entities.Asset.delete(propAsset.id);
            }

            // --- Liabilities ---
            const allLiab = await base44.entities.Liability.filter({ created_by: userEmail });
            const mortgageLiab = allLiab.find(l => l.name === MORTGAGE_LIABILITY_NAME && l.type === "mortgage");

            if (totalLoanAmount > 0) {
                const liabData = { name: MORTGAGE_LIABILITY_NAME, type: "mortgage", balance: Math.round(totalLoanAmount * 100) / 100, currency, notes: `Consolidated from ${properties.length} propert${properties.length === 1 ? "y" : "ies"} — auto-synced from Property page` };
                if (mortgageLiab) await base44.entities.Liability.update(mortgageLiab.id, liabData);
                else await base44.entities.Liability.create(liabData);
            } else if (mortgageLiab) {
                await base44.entities.Liability.delete(mortgageLiab.id);
            }
        }

        sync().catch(console.error);
    }, [JSON.stringify(properties?.map(p => ({ id: p.id, rental: p.rental, instalment: p.instalment, market_price: p.market_price, loan_amount: p.loan_amount, currency: p.currency }))), userEmail, baseCurrency]);
}