import { useCallback, useState } from "react";
import Searchbar from "../../ui/searchbar";
import Section from "../../ui/section";
import Table from "../../ui/table";
import { searchRecordsField } from "@/lib/utils/api";
import { Icon } from "../../ui/icon";
import { CircleXIcon } from "lucide-react";
import { formatDateTime } from "@/lib/utils/common";
import { ReportForm, ReportRow } from "@/types/modules/reports/reports";
import { AnyComplementForm } from "@/types/modules/reports/complements";

export default function RelatedReportsForm({ setData, reports = null }: { setData: React.Dispatch<React.SetStateAction<ReportForm<AnyComplementForm>>>, reports?: ReportRow[] | null }) {
    const [relatedReports, setRelatedReports] = useState<ReportRow[]>(reports ?? []);

    const searchFunction = useCallback((prompt: string) => {
        return searchRecordsField(
            prompt,
            ['reports.id', 'report_code', 'event_datetime', 'municipality', 'street', 'nature'],
            ['report_code'],
            'reports'
        );
    }, [])

    const onSelect = useCallback((result: any) => {
        setRelatedReports((prev) => {
            if (prev.some((r) => r.id === result.id)) {
                return prev;
            }
            return [...prev, result];
        });
        setData((prev: ReportForm<AnyComplementForm>) => {
            if (prev.related_reports.includes(result.id)) {
                return prev;
            }
            return {
                ...prev,
                related_reports: [...prev.related_reports, result.id],
            };
        })
    }, []);

    const resultFormatter = useCallback((result: any) => {
        return `${result.report_code} - ${result.nature.toUpperCase()}`;
    }, []);

    const handleRemoveReport = (report: any) => {
        setData((prev: ReportForm<AnyComplementForm>) => ({
            ...prev,
            related_reports: prev.related_reports.filter((r) => r !== report.id),
        }));
        setRelatedReports((prev) => prev.filter((r) => r.id !== report.id));
    }

    return (
        <>
            <Section title="Delitos conexos">
                <div className='grid grid-cols-9'>
                    <Searchbar
                        classname='col-span-4'
                        placeholder='Buscar por código de reporte...'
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
                        {relatedReports.length > 0 ? (relatedReports.map((report, index) => (
                            <Table.Row key={index}>
                                <Table.BodyCell>
                                    <div
                                        className="flex items-center gap-1.5 cursor-pointer hover:underline"
                                        onClick={() => {
                                            handleRemoveReport(report);
                                        }}
                                    >
                                        <Icon iconNode={CircleXIcon} />
                                        <div className="flex flex-1 truncate">{report.report_code}</div>
                                    </div>
                                </Table.BodyCell>
                                <Table.BodyCell>{formatDateTime(report.event_datetime)}</Table.BodyCell>
                                <Table.BodyCell className={'uppercase'}>
                                    {[report.department, report.municipality, report.street].filter(Boolean).join(', ')}
                                </Table.BodyCell>
                                <Table.BodyCell className={'uppercase'}>{report.nature}</Table.BodyCell>
                            </Table.Row>
                        ))) : (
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
    )
}