"use client";

import { useActionState, useState } from "react";
import { submitRequest, type SubmitState } from "@/lib/actions";
import type { Equipment } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

const zoneOrder = ["A", "B", "C"];

export function RequestForm({ equipment }: { equipment: Equipment[] }) {
  const [state, formAction, pending] = useActionState<SubmitState, FormData>(
    submitRequest,
    null
  );
  const [useFreeText, setUseFreeText] = useState(false);

  const grouped = zoneOrder
    .map((zone) => ({
      zone,
      zoneName: equipment.find((e) => e.zone === zone)?.zoneName ?? zone,
      items: equipment.filter((e) => e.zone === zone),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <form action={formAction} className="space-y-5" key={state?.ok ? Date.now() : "form"}>
      <div className="space-y-2">
        <Label>고장난 장비</Label>
        {!useFreeText ? (
          <>
            <select
              name="equipmentId"
              className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs"
              defaultValue=""
            >
              <option value="">장비를 선택하세요</option>
              {grouped.map((g) => (
                <optgroup key={g.zone} label={g.zoneName}>
                  {g.items.map((item) => (
                    <option key={item.id} value={item.id}>
                      [{item.id}] {item.name}
                      {item.qty ? ` (수량 ${item.qty})` : ""}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setUseFreeText(true)}
              className="text-xs text-slate-500 underline underline-offset-2"
            >
              목록에 없는 장비인가요? 직접 입력하기
            </button>
          </>
        ) : (
          <>
            <Input name="freeText" placeholder="장비 이름을 직접 입력하세요" />
            <button
              type="button"
              onClick={() => setUseFreeText(false)}
              className="text-xs text-slate-500 underline underline-offset-2"
            >
              목록에서 선택하기
            </button>
          </>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="symptom">고장 증상</Label>
        <Textarea
          id="symptom"
          name="symptom"
          placeholder="예: 냉장고에서 소음이 심하게 나고 온도가 안 내려가요"
          rows={4}
          required
        />
      </div>

      {state && (
        <p
          className={`text-sm ${state.ok ? "text-emerald-600" : "text-red-600"}`}
        >
          {state.message}
        </p>
      )}

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "접수 중..." : "AS 접수하기"}
      </Button>
    </form>
  );
}
