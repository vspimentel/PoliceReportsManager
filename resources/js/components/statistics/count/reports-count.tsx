import Icon from "@/components/ui/icon";
import { REPORT_TYPES } from "@/lib/utils/constants";
import { ReportsCount as ReportsCountType } from "@/types/modules/statistics/counts";

const ReportsCount = ({ count }: { count: ReportsCountType }) => {
    return (
        <div className="w-full bg-white border rounded-xs p-3 h-25 flex flex-col gap-1 justify-center">
            <div className="flex items-center gap-1">
                <Icon iconNode={REPORT_TYPES[count.report_unit].icon} className="w-8 h-8 leading-none" />
                <div className="text-3xl">{count.count}</div>
            </div>
            <div className="text-xs">{REPORT_TYPES[count.report_unit].plural}</div>
        </div>
    )
}

const Fallback = ({ count }: { count: ReportsCountType }) => {
    return (
        <div className="w-full bg-gray-300 border rounded-xs p-3 h-25 flex flex-col gap-1 justify-center items-center">
            <div className="text-xs">{REPORT_TYPES[count.report_unit].plural}</div>
            <div className="text-xs font-semibold">Sin acceso</div>
        </div>
    )
}

ReportsCount.Fallback = Fallback;

export default ReportsCount;