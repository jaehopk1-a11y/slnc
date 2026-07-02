export type Equipment = {
  id: string;
  zone: string;
  zoneName: string;
  name: string;
  dimension: string;
  qty: number | null;
  spec: string;
  model: string;
  remarks: string;
};

export type RequestStatus = "접수" | "배정" | "처리중" | "완료";

export type ASRequest = {
  id: string;
  createdAt: string;
  storeCode: string;
  storeName: string;
  inputMode: "master" | "free";
  equipmentId: string | null;
  equipmentName: string;
  symptom: string;
  status: RequestStatus;
  assignee: string;
  completedAt: string | null;
};
