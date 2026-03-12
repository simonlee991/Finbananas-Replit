import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { Loader2, CheckCircle } from "lucide-react";

export default function FeedbackForm({ open, onOpenChange }) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showAcknowledgement, setShowAcknowledgement] = useState(false);
    const [submittedType, setSubmittedType] = useState("");
    const [formData, setFormData] = useState({
        type: "feedback",
        subject: "",
        message: ""
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.subject || !formData.message) {
            toast.error("Please fill in all fields");
            return;
        }

        setIsSubmitting(true);
        
        try {
            const user = await base44.auth.me();
            
            await base44.integrations.Core.SendEmail({
                to: "leeshunhua@gmail.com",
                subject: `[${formData.type.toUpperCase()}] ${formData.subject}`,
                body: `
From: ${user?.email || "Anonymous User"}
Name: ${user?.full_name || "Unknown"}
Type: ${formData.type}

Subject: ${formData.subject}

Message:
${formData.message}
                `.trim()
            });

            const typeLabels = {
                feedback: "Feedback",
                bug: "Bug Report",
                feature: "Feature Request",
                question: "Question"
            };
            
            setSubmittedType(typeLabels[formData.type]);
            setFormData({ type: "feedback", subject: "", message: "" });
            onOpenChange(false);
            
            // Show acknowledgement dialog after form closes
            setTimeout(() => {
                setShowAcknowledgement(true);
            }, 100);
        } catch (error) {
            toast.error("Failed to submit feedback. Please try again.");
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Submit Feedback</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                        <div className="space-y-2">
                            <Label>Type</Label>
                            <Select
                                value={formData.type}
                                onValueChange={(value) => setFormData({ ...formData, type: value })}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="feedback">Feedback</SelectItem>
                                    <SelectItem value="bug">Bug Report</SelectItem>
                                    <SelectItem value="feature">Feature Request</SelectItem>
                                    <SelectItem value="question">Question</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Subject</Label>
                            <Input
                                placeholder="Brief summary of your feedback"
                                value={formData.subject}
                                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Message</Label>
                            <Textarea
                                placeholder="Describe your feedback, issue, or suggestion in detail..."
                                value={formData.message}
                                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                rows={6}
                                required
                            />
                        </div>

                        <div className="flex gap-3 justify-end">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Submit
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={showAcknowledgement} onOpenChange={setShowAcknowledgement}>
                <DialogContent className="sm:max-w-[400px]">
                    <div className="flex flex-col items-center text-center space-y-4 py-4">
                        <div className="rounded-full bg-emerald-100 p-3">
                            <CheckCircle className="h-8 w-8 text-emerald-600" />
                        </div>
                        <div className="space-y-2">
                            <DialogTitle className="text-xl">Thank You!</DialogTitle>
                            <p className="text-sm text-slate-600">
                                Your {submittedType} has been sent to our admin team. We appreciate your input!
                            </p>
                        </div>
                        <Button 
                            onClick={() => setShowAcknowledgement(false)}
                            className="w-full"
                        >
                            Close
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}