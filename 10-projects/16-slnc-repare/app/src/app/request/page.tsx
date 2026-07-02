import { getEquipment, getRequests } from "@/lib/data";
import { CURRENT_STORE } from "@/lib/store";
import { RequestForm } from "@/components/request-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function RequestPage() {
  const [equipment, allRequests] = await Promise.all([
    getEquipment(),
    getRequests(),
  ]);
  const requests = allRequests.filter((r) => r.storeCode === CURRENT_STORE.code);
  const pending = requests.filter((r) => r.status !== "완료");
  const recent = requests.slice(0, 5);

  const threeMonthsAgo = Date.now() - 90 * 24 * 60 * 60 * 1000;
  const repeatCounts = new Map<string, number>();
  for (const r of requests) {
    if (!r.equipmentId) continue;
    if (new Date(r.createdAt).getTime() < threeMonthsAgo) continue;
    repeatCounts.set(r.equipmentId, (repeatCounts.get(r.equipmentId) ?? 0) + 1);
  }
  const repeatAlerts = [...repeatCounts.entries()]
    .filter(([, count]) => count >= 2)
    .map(([id, count]) => {
      const item = equipment.find((e) => e.id === id);
      return { id, name: item?.name ?? id, count };
    });

  return (
    <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            {CURRENT_STORE.name} · AS 접수
          </h1>
          <p className="text-sm text-slate-500">
            고장난 주방설비를 선택하고 증상을 입력해 접수하세요.
          </p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <RequestForm equipment={equipment} />
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-slate-500">
              우리 매장 처리 대기 중
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold text-slate-900">
              {pending.length}건
            </p>
          </CardContent>
        </Card>

        {repeatAlerts.length > 0 && (
          <Card className="border-amber-300 bg-amber-50">
            <CardHeader>
              <CardTitle className="text-sm text-amber-800">
                반복 고장 알림
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm text-amber-800">
              {repeatAlerts.map((a) => (
                <p key={a.id}>
                  [{a.id}] {a.name}은(는) 최근 3개월간 {a.count}회 접수 이력이
                  있습니다. 교체 검토가 필요할 수 있습니다.
                </p>
              ))}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-slate-500">
              최근 접수 이력
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recent.length === 0 && (
              <p className="text-sm text-slate-400">접수 이력이 없습니다.</p>
            )}
            {recent.map((r) => (
              <div key={r.id} className="text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-800">
                    {r.equipmentName}
                  </span>
                  <Badge variant="outline">{r.status}</Badge>
                </div>
                <p className="text-xs text-slate-400">
                  {new Date(r.createdAt).toLocaleString("ko-KR")}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
