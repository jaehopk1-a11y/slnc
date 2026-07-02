import { getRequests } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusControl } from "@/components/status-control";
import {
  EquipmentFrequencyChart,
  StoreRankingChart,
} from "@/components/admin-charts";

const SLA_DAYS = 3;

export default async function AdminPage() {
  const requests = await getRequests();

  const now = Date.now();
  const oneDayMs = 24 * 60 * 60 * 1000;

  const unresolved = requests.filter((r) => r.status !== "완료");
  const delayed = unresolved.filter(
    (r) => (now - new Date(r.createdAt).getTime()) / oneDayMs > SLA_DAYS
  );
  const thisWeek = requests.filter(
    (r) => (now - new Date(r.createdAt).getTime()) / oneDayMs <= 7
  );
  const completed = requests.filter((r) => r.status === "완료" && r.completedAt);
  const avgResolutionDays =
    completed.length > 0
      ? (
          completed.reduce(
            (sum, r) =>
              sum +
              (new Date(r.completedAt!).getTime() -
                new Date(r.createdAt).getTime()) /
                oneDayMs,
            0
          ) / completed.length
        ).toFixed(1)
      : "-";

  const storeCounts = new Map<string, number>();
  const equipmentCounts = new Map<string, number>();
  for (const r of requests) {
    storeCounts.set(r.storeName, (storeCounts.get(r.storeName) ?? 0) + 1);
    const label = r.equipmentName.replace(/^\[[^\]]+\]\s*/, "");
    equipmentCounts.set(label, (equipmentCounts.get(label) ?? 0) + 1);
  }
  const storeData = [...storeCounts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
  const equipmentData = [...equipmentCounts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">관리자 모니터링</h1>
        <p className="text-sm text-slate-500">
          데이터 기준: {new Date().toLocaleString("ko-KR")} · SLA {SLA_DAYS}일 기준
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="미처리 건수" value={`${unresolved.length}건`} />
        <Kpi
          label={`처리 지연 (${SLA_DAYS}일 초과)`}
          value={`${delayed.length}건`}
          tone={delayed.length > 0 ? "warn" : undefined}
        />
        <Kpi label="이번 주 신규 접수" value={`${thisWeek.length}건`} />
        <Kpi label="평균 처리 소요일" value={avgResolutionDays === "-" ? "-" : `${avgResolutionDays}일`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-slate-500">
              매장별 접수 건수
            </CardTitle>
          </CardHeader>
          <CardContent>
            <StoreRankingChart data={storeData} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-slate-500">
              장비 유형별 고장 빈도 (상위 10)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <EquipmentFrequencyChart data={equipmentData} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm text-slate-500">전체 접수 목록</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>접수일시</TableHead>
                <TableHead>매장</TableHead>
                <TableHead>장비</TableHead>
                <TableHead>증상</TableHead>
                <TableHead>상태/배정</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-slate-400">
                    접수된 AS가 없습니다.
                  </TableCell>
                </TableRow>
              )}
              {requests.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="whitespace-nowrap text-xs text-slate-500">
                    {new Date(r.createdAt).toLocaleString("ko-KR")}
                  </TableCell>
                  <TableCell>{r.storeName}</TableCell>
                  <TableCell>
                    {r.equipmentName}
                    {r.inputMode === "free" && (
                      <Badge variant="outline" className="ml-1 text-[10px]">
                        직접입력
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="max-w-xs truncate" title={r.symptom}>
                    {r.symptom}
                  </TableCell>
                  <TableCell>
                    <StatusControl
                      id={r.id}
                      status={r.status}
                      assignee={r.assignee}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function Kpi({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "warn";
}) {
  return (
    <Card className={tone === "warn" ? "border-amber-300 bg-amber-50" : undefined}>
      <CardHeader>
        <CardTitle className="text-sm text-slate-500">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <p
          className={`text-2xl font-semibold ${
            tone === "warn" ? "text-amber-800" : "text-slate-900"
          }`}
        >
          {value}
        </p>
      </CardContent>
    </Card>
  );
}
