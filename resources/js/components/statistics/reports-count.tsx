import { REPORT_TYPES } from "@/lib/constants";
import { Icon } from "../ui/icon";
import type { ReportsCount } from "@/types/modules/statistics/counts";

const ReportsCount = ({ count }: { count: ReportsCount }) => {
    return (
        <div className="w-full bg-white border rounded-xs p-3 h-25 flex flex-col gap-1 justify-center">
            <div className="flex items-center gap-1">
                <Icon iconNode={REPORT_TYPES[count.report_class].icon} className="w-8 h-8 leading-none" />
                <div className="text-3xl">{count.count}</div>
            </div>
            <div className="text-xs">{REPORT_TYPES[count.report_class].plural}</div>
        </div>
    )
}

export default ReportsCount;