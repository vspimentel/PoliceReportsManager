import Icon from '@/components/ui/icon';
import { useReportContext } from '@/lib/hooks/use-report-context';
import { searchRecordsField } from '@/lib/utils/api';
import { formatDateTime } from '@/lib/utils/common';
import { ReportRow } from '@/types/modules/reports/reports';
import { CircleX } from 'lucide-react';
import { useCallback, useState } from 'react';
import Searchbar from '../../ui/searchbar';
import Section from '../../ui/section';
import Table from '../../ui/table';

const RelatedReportsForm = ({ reports }: { reports: ReportRow[] }) => {
    const { setReport } = useReportContext();
    const [relatedReports, setRelatedReports] = useState<ReportRow[]>(reports);

    const searchFunction = useCallback((prompt: string) => {
        return searchRecordsField(
            prompt,
            ['reports.id', 'report_code', 'event_datetime', 'municipality', 'street', 'complements.nature'],
            ['report_code'],
            'reports',
        );
    }, []);

    const onSelect = useCallback((result: any) => {
        setRelatedReports((prev) => {
            if (prev.some((r) => r.id === result.id)) {
                return prev;
            }
            return [...prev, result];
        });
        setReport((prev) => {
            if (prev.related_reports.includes(result.id)) {
                return prev;
            }
            return {
                ...prev,
                related_reports: [...prev.related_reports, result.id],
            };
        });
    }, []);

    const resultFormatter = useCallback((result: any) => {
        return `${result.report_code} - ${result.nature.toUpperCase()}`;
    }, []);

    const handleRemoveReport = (report: any) => {
        setReport((prev) => ({
            ...prev,
            related_reports: prev.related_reports.filter((r) => r !== report.id),
        }));
        setRelatedReports((prev) => prev.filter((r) => r.id !== report.id));
    };

    return (
        <>
            <Section title="Delitos conexos">
                <div className="grid grid-cols-9">
                    <Searchbar
                        classname="col-span-4"
                        placeholder="Buscar por código de reporte..."
                        searchFunction={searchFunction}
                        onSelect={onSelect}
                        resultFormatter={resultFormatter}
                    />
                </div>
                <Table>
                    <Table.Header>
                        <Table.HeaderCell className="w-1/5">Código</Table.HeaderCell>
                        <Table.HeaderCell className="w-1/5">Fecha y hora del hecho</Table.HeaderCell>
                        <Table.HeaderCell className="w-2/5">Lugar del hecho</Table.HeaderCell>
                        <Table.HeaderCell className="w-1/5">Naturaleza del caso</Table.HeaderCell>
                    </Table.Header>
                    <Table.Body>
                        {relatedReports.length > 0 ? (
                            relatedReports.map((report, index) => (
                                <Table.Row key={index}>
                                    <Table.BodyCell>
                                        <div className="flex items-center gap-1.5">
                                            <Icon
                                                iconNode={CircleX}
                                                className="cursor-pointer text-gray-500 hover:text-red-500"
                                                onClick={() => handleRemoveReport(report)}
                                            />
                                            <div className="min-w-0 flex-1 truncate">{report.report_code}</div>
                                        </div>
                                    </Table.BodyCell>
                                    <Table.BodyCell>{formatDateTime(report.event_datetime)}</Table.BodyCell>
                                    <Table.BodyCell
                                        className={'uppercase'}
                                        title={[report.department, report.municipality, report.street].filter(Boolean).join(', ')}
                                    >
                                        {[report.department, report.municipality, report.street].filter(Boolean).join(', ')}
                                    </Table.BodyCell>
                                    <Table.BodyCell className={'uppercase'} title={report.nature}>
                                        {report.nature}
                                    </Table.BodyCell>
                                </Table.Row>
                            ))
                        ) : (
                            <Table.Row>
                                <Table.BodyCell colSpan={4} className="text-center">
                                    No se registraron delitos conexos.
                                </Table.BodyCell>
                            </Table.Row>
                        )}
                    </Table.Body>
                </Table>
            </Section>
        </>
    );
};

export default RelatedReportsForm;
