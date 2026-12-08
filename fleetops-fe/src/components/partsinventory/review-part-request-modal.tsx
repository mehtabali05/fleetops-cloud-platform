import { useEffect, useState } from "react";
import { useReviewPartRequest } from "@/hooks/usePartRequestsQueries";
import { usePartsInventory } from "@/hooks/usePartInventoryQueries";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface ReviewPartRequestModalProps {
    triggerButton: React.ReactNode;
    initialData: any;
}

export function ReviewPartRequestModal({
    triggerButton,
    initialData,
}: ReviewPartRequestModalProps) {
    const [open, setOpen] = useState(false);
    const { data: parts = [] } = usePartsInventory();
    const reviewMutation = useReviewPartRequest();

    const [status, setStatus] = useState("approved");
    const [partInventoryId, setPartInventoryId] = useState("");
    const [managerNote, setManagerNote] = useState("");

    useEffect(() => {
        if (open && initialData) {
            setStatus(initialData.status || "approved");
            setPartInventoryId(initialData.partInventory?.id || "");
            setManagerNote(initialData.managerNote || "");
        }
    }, [open, initialData]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        reviewMutation.mutate(
            {
                id: initialData.id,
                payload: {
                    status: status as any,
                    partInventoryId: partInventoryId || undefined,
                    managerNote,
                },
            },
            {
                onSuccess: () => setOpen(false),
            }
        );
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{triggerButton}</DialogTrigger>

            <DialogContent className="max-w-2xl rounded-3xl p-8">
                <DialogHeader>
                    <DialogTitle>Review Part Request</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <p className="text-sm text-slate-500">Part Requested</p>
                        <p className="font-semibold text-slate-800">{initialData.requestedPartName}</p>
                    </div>

                    <div>
                        <p className="text-sm text-slate-500">Quantity</p>
                        <p className="font-semibold text-slate-800">{initialData.quantity}</p>
                    </div>

                    <div className="space-y-2">
                        <Label>Status</Label>
                        <Select value={status} onValueChange={setStatus}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="approved">Approved</SelectItem>
                                <SelectItem value="rejected">Rejected</SelectItem>
                                <SelectItem value="ready_for_pickup">Ready for Pickup</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Inventory Part (required for Ready for Pickup)</Label>
                        <Select value={partInventoryId} onValueChange={setPartInventoryId}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select inventory part" />
                            </SelectTrigger>
                            <SelectContent>
                                {parts.map((part: any) => (
                                    <SelectItem key={part.id} value={part.id}>
                                        {part.name} ({part.partId})
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Manager Note</Label>
                        <Textarea
                            value={managerNote}
                            onChange={(e) => setManagerNote(e.target.value)}
                            placeholder="Add manager note"
                        />
                    </div>

                    <div className="flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit">Save Review</Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}