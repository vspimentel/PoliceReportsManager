import CountsStatistics from "@/components/statistics/count/counts-statistics";
import GraphsStatistics from "@/components/statistics/graphs/graph-statistics";
import HeatmapStatistics from "@/components/statistics/heatmap/heatmap-statisctics";
import AppLayout from "@/layouts/app-layout";
import { StatisticsContextProvider } from "@/lib/contexts/statistics-context";
import { HeatmapData } from "@/types/components/map";
import { ReportsCount } from "@/types/modules/statistics/counts";
import { StatisticsFilters } from "@/types/modules/statistics/general";
import { GraphsData } from "@/types/modules/statistics/graphs";
import { NaturesCount } from "@/types/modules/statistics/heatmap";

//TODO: Poner función de cambiar los mapas de calor a marcadores

export default function Index({ counts, coords, natures, graph, filters }: { counts: ReportsCount[]; coords: HeatmapData[]; natures: NaturesCount[]; graph: GraphsData; filters: StatisticsFilters }) {
    return (
        <AppLayout title="Denuncias" page="statistics">
            <AppLayout.Content className="w-full">
                <StatisticsContextProvider filters={filters}>
                    <div className="flex flex-col gap-4 w-full">
                        <CountsStatistics counts={counts} />
                        <HeatmapStatistics coords={coords} natures={natures} />
                        <GraphsStatistics counts={counts} graph={graph} />
                    </div>
                </StatisticsContextProvider>
            </AppLayout.Content>
        </AppLayout>
    );
}