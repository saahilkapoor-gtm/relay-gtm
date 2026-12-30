import type { ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useDeleteRun, getListRunsQueryKey, getGetDashboardQueryKey } from "@workspace/api-client-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

export function DeleteRunConfirm({ id, name, onDeleted, children }: { id: string; name: string; onDeleted?: () => void; children: ReactNode }) {
  const del = useDeleteRun();
  const qc = useQueryClient();
  const { toast } = useToast();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent className="bg-card">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display">Delete this run?</AlertDialogTitle>
          <AlertDialogDescription>"{name}" and all of its step outputs will be removed from this workspace. Export it first if you want a copy.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel data-testid="button-cancel-delete">Keep it</AlertDialogCancel>
          <AlertDialogAction
            data-testid="button-confirm-delete"
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={() =>
              del.mutate({ id }, {
                onSuccess: () => {
                  qc.invalidateQueries({ queryKey: getListRunsQueryKey() });
                  qc.invalidateQueries({ queryKey: getGetDashboardQueryKey() });
                  toast({ title: "Run deleted" });
                  onDeleted?.();
                },
                onError: () => toast({ title: "Delete failed", variant: "destructive" }),
              })
            }
          >
            Delete run
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
