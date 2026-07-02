"use client";

import { useState, useTransition } from "react";
import { updateRequestStatus } from "@/lib/actions";
import type { RequestStatus } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const statuses: RequestStatus[] = ["접수", "배정", "처리중", "완료"];

export function StatusControl({
  id,
  status,
  assignee,
}: {
  id: string;
  status: RequestStatus;
  assignee: string;
}) {
  const [localStatus, setLocalStatus] = useState(status);
  const [localAssignee, setLocalAssignee] = useState(assignee);
  const [isPending, startTransition] = useTransition();

  function save() {
    startTransition(() => {
      updateRequestStatus(id, localStatus, localAssignee);
    });
  }

  return (
    <div className="flex items-center gap-2">
      <select
        value={localStatus}
        onChange={(e) => setLocalStatus(e.target.value as RequestStatus)}
        className="rounded-md border border-input bg-transparent px-2 py-1 text-xs"
      >
        {statuses.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <Input
        value={localAssignee}
        onChange={(e) => setLocalAssignee(e.target.value)}
        placeholder="배정 업체/기사"
        className="h-7 w-32 text-xs"
      />
      <Button size="sm" variant="secondary" disabled={isPending} onClick={save}>
        저장
      </Button>
    </div>
  );
}
