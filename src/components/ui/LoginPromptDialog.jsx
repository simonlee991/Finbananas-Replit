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
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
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
                    <Button
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                        onClick={() => {
                            onOpenChange(false);
                            setTimeout(() => {
                                base44.auth.redirectToLogin(getLoginReturnUrl());
                            }, 200);
                        }}
                    >
                        <LogIn className="h-4 w-4 mr-2" />
                        Sign In / Register
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}