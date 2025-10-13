import CountsStatistics from "@/components/statistics/counts";
import AppLayout from "@/layouts/app-layout";
import { StatisticsContextProvider } from "@/lib/contexts/statistics-context";
import { ReportsCount } from "@/types/modules/statistics/counts";
import { StatisticsFilters } from "@/types/modules/statistics/general";

export default function Index({ counts, filters }: { counts: ReportsCount[]; filters: StatisticsFilters }) {
    return (
        <AppLayout title="Denuncias" page="statistics">
            <AppLayout.Content className="w-full">
                <StatisticsContextProvider filters={filters}>
                    <div className="flex flex-col gap-4 w-full">
                        <CountsStatistics counts={counts} />
                    </div>
                </StatisticsContextProvider>
            </AppLayout.Content>
        </AppLayout>
    );
}