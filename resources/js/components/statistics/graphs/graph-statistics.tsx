import { PlusCircle } from "lucide-react";
import Button from "../../ui/button";
import { useStatisticsContext } from "@/lib/hooks/use-statistics-context";
import { getGraphsFilters } from "@/lib/utils/typing-graphs";
import { ReportsCount } from "@/types/modules/statistics/counts";
import MainGraphs from "./main-graphs";
import { GraphsData } from "@/types/modules/statistics/graphs";
import { GraphsContextProvider } from "@/lib/contexts/graphs-context";
import ComparisonGraphs from "./comparison-graphs";

const GraphsStatistics = ({ counts, graph }: { counts: ReportsCount[], graph: GraphsData }) => {

    const { filters, setFilters } = useStatisticsContext();

    const handleAddGraph = () => {
        setFilters((data) => ({
            ...data,
            graphs: [...(data.graphs || []), getGraphsFilters()]
        }));
    }

    return (
        <div className="w-full border rounded-xs bg-primary-500 flex flex-col">
            <div className="w-full flex justify-between p-3 items-center border-b">
                <div className="font-inria text-xl">Estadísticas temporales</div>
                <Button onClick={handleAddGraph} icon={PlusCircle} className="border border-primary-700 text-primary-700 px-2 py-1 bg-white">Agregar gráfico</Button>
            </div>
            <GraphsContextProvider>
                <MainGraphs counts={counts} graph={graph} />
                {filters.graphs?.map((filters) => (
                    <ComparisonGraphs key={filters.id} filters={filters} counts={counts} />
                ))}
            </GraphsContextProvider>
        </div>
    )
}

export default GraphsStatistics;