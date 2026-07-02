"use server";

import { revalidatePath } from "next/cache";
import { getRequests, saveRequests, getEquipment } from "./data";
import { CURRENT_STORE } from "./store";
import type { ASRequest, RequestStatus } from "./types";

export type SubmitState = { ok: boolean; message: string } | null;

export async function submitRequest(_prevState: SubmitState, formData: FormData): Promise<SubmitState> {
  const equipmentId = String(formData.get("equipmentId") || "");
  const freeText = String(formData.get("freeText") || "").trim();
  const symptom = String(formData.get("symptom") || "").trim();

  if (!symptom) {
    return { ok: false, message: "고장 증상을 입력해주세요." };
  }
  if (!equipmentId && !freeText) {
    return { ok: false, message: "장비를 선택하거나 직접 입력해주세요." };
  }

  let equipmentName = freeText;
  let inputMode: "master" | "free" = "free";
  if (equipmentId) {
    const equipment = await getEquipment();
    const found = equipment.find((e) => e.id === equipmentId);
    if (found) {
      equipmentName = `[${found.id}] ${found.name}`;
      inputMode = "master";
    }
  }

  const requests = await getRequests();
  const newRequest: ASRequest = {
    id: `AS${Date.now()}`,
    createdAt: new Date().toISOString(),
    storeCode: CURRENT_STORE.code,
    storeName: CURRENT_STORE.name,
    inputMode,
    equipmentId: equipmentId || null,
    equipmentName,
    symptom,
    status: "접수",
    assignee: "",
    completedAt: null,
  };

  await saveRequests([newRequest, ...requests]);
  revalidatePath("/request");
  revalidatePath("/admin");
  return { ok: true, message: "AS 접수가 완료됐습니다." };
}

export async function updateRequestStatus(
  id: string,
  status: RequestStatus,
  assignee: string
) {
  const requests = await getRequests();
  const updated = requests.map((r) =>
    r.id === id
      ? {
          ...r,
          status,
          assignee,
          completedAt: status === "완료" ? new Date().toISOString() : r.completedAt,
        }
      : r
  );
  await saveRequests(updated);
  revalidatePath("/admin");
  revalidatePath("/request");
}
