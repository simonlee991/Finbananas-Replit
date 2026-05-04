import React from "react";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { LogIn } from "lucide-react";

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
                        Please tap the <strong>Sign In</strong> button at the top right of the page to sign in or create an account. Your data will be saved securely to your account.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogAction
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                        onClick={() => onOpenChange(false)}
                    >
                        OK
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}