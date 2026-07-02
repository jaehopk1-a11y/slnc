import { getEquipment, getRequests } from "@/lib/data";
import { CURRENT_STORE } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StoreRankingChart } from "@/components/admin-charts";

const zoneOrder = ["A", "B", "C"];
const oneYearMs = 365 * 24 * 60 * 60 * 1000;

export default async function EquipmentPage() {
  const [equipment, requests] = await Promise.all([getEquipment(), getRequests()]);
  const storeRequests = requests.filter((r) => r.storeCode === CURRENT_STORE.code);
  const recentYearCount = storeRequests.filter(
    (r) => Date.now() - new Date(r.createdAt).getTime() <= oneYearMs
  ).length;

  const historyCountByEquipment = new Map<string, number>();
  for (const r of storeRequests) {
    if (!r.equipmentId) continue;
    historyCountByEquipment.set(
      r.equipmentId,
      (historyCountByEquipment.get(r.equipmentId) ?? 0) + 1
    );
  }

  const zoneData = zoneOrder
    .map((zone) => ({
      name: equipment.find((e) => e.zone === zone)?.zoneName ?? zone,
      count: equipment.filter((e) => e.zone === zone).length,
    }))
    .filter((z) => z.count > 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          {CURRENT_STORE.name} · 설비 현황
        </h1>
        <p className="text-sm text-slate-500">
          출처: 왕십리역점 주방장비 일람(2026.04.09) · 선반류·소모품 제외, AS 대상 장비만 표시
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-slate-500">
              총 보유 장비 수
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold text-slate-900">
              {equipment.length}개 품목
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-slate-500">
              최근 1년 AS 이력 건수
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold text-slate-900">
              {recentYearCount}건
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm text-slate-500">
            구역별 보유 수량 분포
          </CardTitle>
        </CardHeader>
        <CardContent>
          <StoreRankingChart data={zoneData} />
        </CardContent>
      </Card>

      {zoneOrder.map((zone) => {
        const items = equipment.filter((e) => e.zone === zone);
        if (items.length === 0) return null;
        return (
          <Card key={zone}>
            <CardHeader>
              <CardTitle className="text-sm text-slate-500">
                {items[0].zoneName} ({items.length}개 품목)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {items.map((item) => {
                const historyCount = historyCountByEquipment.get(item.id) ?? 0;
                return (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 border-b border-slate-100 py-2 text-sm last:border-0"
                  >
                    <div>
                      <p className="font-medium text-slate-800">
                        [{item.id}] {item.name}
                        {item.qty ? ` · 수량 ${item.qty}` : ""}
                      </p>
                      <p className="text-xs text-slate-400">
                        {[item.dimension, item.spec, item.model]
                          .filter(Boolean)
                          .join(" · ") || "규격 정보 없음"}
                      </p>
                    </div>
                    {historyCount > 0 && (
                      <Badge variant="outline" className="whitespace-nowrap">
                        AS 이력 {historyCount}건
                      </Badge>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
