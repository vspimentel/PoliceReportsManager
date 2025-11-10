import { useStatisticsContext } from "@/lib/hooks/use-statistics-context";
import { TypeNatures } from "@/types/modules/statistics/heatmap";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import CheckboxLabel from "../../ui/checkbox-label";
import Icon from "@/components/ui/icon";
import { REPORT_TYPES } from "@/lib/utils/constants";

const NatureTree = ({ type, natures }: { type: string; natures: TypeNatures }) => {

    const { setFilters, filters } = useStatisticsContext();

    const [isExpanded, setIsExpanded] = useState<boolean>((filters.heatmap?.natures?.some(n => natures.natures.map(n => n.nature).includes(n))
        || filters.heatmap?.types?.includes(type)) || false);
    const [parentChecked, setParentChecked] = useState<boolean>(filters.heatmap?.types?.includes(type) || false);
    const [childrenChecked, setChildrenChecked] = useState<string[]>(filters.heatmap?.types?.includes(type)
        ? natures.natures.map(n => n.nature)
        : filters.heatmap?.natures || []);

    useEffect(() => {
        setParentChecked(filters.heatmap?.types?.includes(type) || false);
        setChildrenChecked(filters.heatmap?.types?.includes(type)
            ? natures.natures.map(n => n.nature)
            : filters.heatmap?.natures || []);
        setIsExpanded((filters.heatmap?.natures?.some(n => natures.natures.map(n => n.nature).includes(n))
            || filters.heatmap?.types?.includes(type)) || false);
    }, [filters.heatmap]);

    const handleToggle = () => setIsExpanded(!isExpanded)

    const handleParentCheckbox = (checked: boolean, value: string) => {
        setParentChecked(checked);
        setChildrenChecked(checked ? natures.natures.map(n => n.nature) : []);
        setFilters((data) => ({
            ...data,
            heatmap: {
                ...data.heatmap,
                types: checked
                    ? [...data.heatmap?.types || [], value]
                    : (data.heatmap?.types || []).filter(type => type !== value),
                natures: (data.heatmap?.natures || []).filter(nature => !natures.natures.map(n => n.nature).includes(nature))
            }
        }
        ));
    }

    const handleCheckbox = (checked: boolean, value: string) => {
        setChildrenChecked(prev => {
            const checkedNatures = checked ? [...prev, value] : prev.filter(n => n !== value);
            const allChecked = checkedNatures.length === natures.natures.length;
            setParentChecked(allChecked);
            const parentChecked = filters.heatmap?.types?.includes(type);
            setFilters((data) => ({
                ...data,
                heatmap: {
                    ...data.heatmap,
                    types: allChecked
                        ? [...data.heatmap?.types || [], type]
                        : (data.heatmap?.types || []).filter(t => t !== type),
                    natures: allChecked
                        ? (data.heatmap?.natures || []).filter(nature => !natures.natures.map(n => n.nature).includes(nature))
                        : (checked
                            ? [...data.heatmap?.natures || [], value]
                            : (parentChecked
                                ? [...(data.heatmap?.natures || []), ...natures.natures.map(n => n.nature).filter(n => n !== value)]
                                : (data.heatmap?.natures || []).filter(nature => nature !== value)
                            )
                        )
                }
            }));
            return checkedNatures;
        });
    }

    return (
        <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1 hover:bg-gray-50">
                <div className="cursor-pointer select-none" onClick={handleToggle}>
                    {isExpanded ? <Icon iconNode={ChevronDown} /> : <Icon iconNode={ChevronRight} />}
                </div>
                <CheckboxLabel>
                    <CheckboxLabel.Box
                        onChange={(e) => handleParentCheckbox(e.target.checked, type)}
                        value={parentChecked}
                        id={type}
                        className="shrink-0"
                    />
                    <CheckboxLabel.Label htmlFor={type} className="uppercase">{REPORT_TYPES[type].plural} ({natures.count})</CheckboxLabel.Label>
                </CheckboxLabel>
            </div>
            {isExpanded && (
                <div className="ml-11 flex flex-col gap-1">
                    {natures.natures.map((nature, i) => (
                        <CheckboxLabel key={`${type}-${i}`}>
                            <CheckboxLabel.Box
                                onChange={(e) => handleCheckbox(e.target.checked, nature.nature)}
                                value={childrenChecked.includes(nature.nature)}
                                id={`${type}-${i}`}
                                className="shrink-0"
                            />
                            <CheckboxLabel.Label htmlFor={`${type}-${i}`} className="text-nowrap">{nature.nature} ({nature.count})</CheckboxLabel.Label>
                        </CheckboxLabel>
                    ))}
                </div>
            )}
        </div>
    );
};

export default NatureTree;