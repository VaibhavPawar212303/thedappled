"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateDisplayName } from "@/actions/update-display-name";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Design: Penpot "04 - Dashboard" → board "Learner dashboard · Edit name dialog".
export function EditNameDialog({ firstName, lastName }: { firstName: string; lastName: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [first, setFirst] = useState(firstName);
  const [last, setLast] = useState(lastName);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    startTransition(async () => {
      const res = await updateDisplayName(first, last);
      if (!res.ok) return setError(res.error);
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (o) { setFirst(firstName); setLast(lastName); setError(""); } }}>
      <DialogTrigger className="text-sm font-semibold text-blue-600 hover:underline">Edit name</DialogTrigger>
      <DialogContent>
        <form onSubmit={save} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Edit your name</DialogTitle>
            <DialogDescription>Shown on the leaderboard as first name + last initial.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="first-name">First name</Label>
            <Input id="first-name" value={first} onChange={(e) => setFirst(e.target.value)} maxLength={24} required autoComplete="given-name" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="last-name">Last name (optional)</Label>
            <Input id="last-name" value={last} onChange={(e) => setLast(e.target.value)} maxLength={40} autoComplete="family-name" />
          </div>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={pending || !first.trim()}>{pending ? "Saving…" : "Save"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
