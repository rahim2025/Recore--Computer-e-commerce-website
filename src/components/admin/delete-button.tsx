"use client";

import { Trash2 } from "lucide-react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";

/** Icon button for a delete form; asks for confirmation first. */
export function DeleteButton({ confirmMessage, label = "Delete" }: { confirmMessage: string; label?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      disabled={pending}
      className="text-slate-500 hover:bg-red-50 hover:text-red-600"
      onClick={(event) => {
        if (!window.confirm(confirmMessage)) event.preventDefault();
      }}
    >
      <Trash2 className="size-4" />
    </Button>
  );
}
