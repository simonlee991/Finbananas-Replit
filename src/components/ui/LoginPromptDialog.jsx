import React from "react";
import { base44 } from "@/api/base44Client";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogCancel,
    AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { LogIn } from "lucide-react";
import { getLoginReturnUrl } from "@/lib/getLoginReturnUrl";

export default function LoginPromptDialog({ open, onOpenChange }) {
    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                        <LogIn className="h-5 w-5 text-emerald-600" />
                        Sign in required
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        You need to be registered and signed in to use this feature. Your data will be saved securely to your account.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                        onClick={() => {
                            onOpenChange(false);
                            setTimeout(() => {
                                base44.auth.redirectToLogin(getLoginReturnUrl());
                            }, 150);
                        }}
                    >
                        Sign In / Register
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}