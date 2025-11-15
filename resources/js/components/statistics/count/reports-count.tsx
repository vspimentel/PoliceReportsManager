import Icon from '@/components/ui/icon';
import { REPORT_TYPES } from '@/lib/utils/constants';
import { ReportsCount as ReportsCountType } from '@/types/modules/statistics/counts';

const ReportsCount = ({ count }: { count: ReportsCountType }) => {
    return (
        <div className="flex h-25 w-full flex-col justify-center gap-1 rounded-xs border bg-white p-3">
            <div className="flex items-center gap-1">
                <Icon iconNode={REPORT_TYPES[count.report_unit].icon} className="h-8 w-8 leading-none" />
                <div className="text-3xl">{count.count}</div>
            </div>
            <div className="text-xs">{REPORT_TYPES[count.report_unit].plural}</div>
        </div>
    );
};

const Fallback = ({ count }: { count: ReportsCountType }) => {
    return (
        <div className="flex h-25 w-full flex-col items-center justify-center gap-1 rounded-xs border bg-gray-300 p-3">
            <div className="text-xs">{REPORT_TYPES[count.report_unit].plural}</div>
            <div className="text-xs font-semibold">Sin acceso</div>
        </div>
    );
};

ReportsCount.Fallback = Fallback;

export default ReportsCount;
