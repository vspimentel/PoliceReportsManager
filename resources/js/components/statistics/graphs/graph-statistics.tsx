import { GraphsContextProvider } from '@/lib/contexts/graphs-context';
import { useStatisticsContext } from '@/lib/hooks/use-statistics-context';
import { getGraphsFilters } from '@/lib/utils/typing-graphs';
import { ReportsCount } from '@/types/modules/statistics/counts';
import { GraphsData } from '@/types/modules/statistics/graphs';
import { PlusCircle } from 'lucide-react';
import Button from '../../ui/button';
import ComparisonGraphs from './comparison-graphs';
import MainGraphs from './main-graphs';

const GraphsStatistics = ({ counts, graph }: { counts: ReportsCount[]; graph: GraphsData }) => {
    const { filters, setFilters } = useStatisticsContext();

    const handleAddGraph = () => {
        setFilters((data) => ({
            ...data,
            graphs: [...(data.graphs || []), getGraphsFilters()],
        }));
    };

    return (
        <div className="bg-primary-500 flex w-full flex-col rounded-xs border">
            <div className="flex w-full items-center justify-between border-b p-3">
                <div className="font-inria text-xl">Estadísticas temporales</div>
                <Button onClick={handleAddGraph} icon={PlusCircle} className="border-primary-700 text-primary-700 border bg-white px-2 py-1">
                    Agregar gráfico
                </Button>
            </div>
            <GraphsContextProvider>
                <MainGraphs counts={counts} graph={graph} />
                {filters.graphs.map((filters) => (
                    <ComparisonGraphs key={filters.id} filters={filters} counts={counts} />
                ))}
            </GraphsContextProvider>
        </div>
    );
};

export default GraphsStatistics;
