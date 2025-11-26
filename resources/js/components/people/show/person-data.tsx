import Icon from '@/components/ui/icon';
import ToggleButton from '@/components/ui/toggle-button';
import { calculateAge, cn, formatDate } from '@/lib/utils/common';
import { DB_IMAGE_PATH } from '@/lib/utils/constants';
import { Person } from '@/types/modules/people/people';
import { AnyPivot } from '@/types/modules/people/pivots';
import { AnyComplement } from '@/types/modules/reports/complements';
import { Report } from '@/types/modules/reports/reports';
import { User2Icon } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import Field from '../../ui/field';
import PivotData from './pivots/pivot-data';

const PersonData = ({
    person,
    showMilitaryData = false,
    report,
}: {
    person: Person<AnyPivot>;
    showMilitaryData?: boolean;
    report?: Report<AnyComplement>;
}) => {
    const handleShowSnapshot = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const { value } = e.target;
        setShowSnapshot(value === 'true');
    }, []);

    const [showSnapshot, setShowSnapshot] = useState<boolean>(true);

    const isLastRegister = person.pivot && person.snapshots === person.pivot.snapshot.number;

    const snapshot = useMemo(() => {
        return person.pivot && showSnapshot ? person.pivot.snapshot : null;
    }, [person.pivot, showSnapshot]);

    return (
        <>
            <div className="flex w-full gap-1">
                <div className="border-primary-900 relative flex aspect-square w-52 items-center justify-center overflow-hidden rounded-xs border bg-gray-300">
                    {person.pivot && !isLastRegister && !person.pivot.snapshot.is_anonymous && (
                        <div className="absolute top-3 left-1/2 z-10 w-30 -translate-x-1/2">
                            <ToggleButton type="FILTER" onChange={handleShowSnapshot} defaultSelected={'true'}>
                                <ToggleButton.Option text="Registro" value="true" />
                                <ToggleButton.Option text="Actual" value="false" />
                            </ToggleButton>
                        </div>
                    )}
                    {(snapshot ? snapshot.photo : person.photo) ? (
                        <img src={`${DB_IMAGE_PATH}/${snapshot ? snapshot.photo : person.photo}`} className="h-full w-full object-cover" />
                    ) : (
                        <Icon iconNode={User2Icon} className="h-35 w-35 text-gray-600" strokeWidth={1.5} />
                    )}
                </div>
                <div className="flex flex-1 flex-col gap-2 min-w-0">
                    <Field>
                        <Field.Label className="w-1/4">Nombre</Field.Label>
                        <Field.Value className={cn('w-3/4 truncate uppercase', (snapshot ? snapshot.is_anonymous : person.is_anonymous) && 'text-gray-500')}>
                            {(snapshot ? snapshot.is_anonymous : person.is_anonymous) ? '(ANÓNIMO)' : person.name}
                        </Field.Value>
                    </Field>
                    <div className="grid grid-cols-2 gap-1">
                        <Field>
                            <Field.Label className="w-1/2">Cédula de identidad</Field.Label>
                            <Field.Value
                                className={cn('w-1/2 truncate uppercase', (snapshot ? snapshot.is_anonymous : person.is_anonymous) && 'text-gray-500')}
                            >
                                {(snapshot ? snapshot.is_anonymous : person.is_anonymous) ? '(ANÓNIMO)' : person.ci}
                            </Field.Value>
                        </Field>
                        <Field>
                            <Field.Label className="w-1/2">Sexo</Field.Label>
                            <Field.Value className="w-1/2 uppercase">{snapshot ? snapshot.sex : person.sex}</Field.Value>
                        </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                        <Field>
                            <Field.Label className="w-1/2">Fecha de nac.</Field.Label>
                            <Field.Value className="w-1/2 uppercase">{formatDate(snapshot ? snapshot.birthday : person.birthday)}</Field.Value>
                        </Field>
                        <Field>
                            <Field.Label className="w-1/2">Edad</Field.Label>
                            <Field.Value className="w-1/2 uppercase">
                                {calculateAge(snapshot ? snapshot.birthday : person.birthday, report?.event_datetime)} AÑOS
                            </Field.Value>
                        </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                        <Field>
                            <Field.Label className="w-1/2">Nacionalidad</Field.Label>
                            <Field.Value className="w-1/2 uppercase">{snapshot ? snapshot.nationality : person.nationality}</Field.Value>
                        </Field>
                        <Field>
                            <Field.Label className="w-1/2">Estado Civil</Field.Label>
                            <Field.Value className="w-1/2 uppercase">{snapshot ? snapshot.civil_status : person.civil_status}</Field.Value>
                        </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                        <Field>
                            <Field.Label className="w-1/2">Instrucción</Field.Label>
                            <Field.Value className="w-1/2 uppercase">{snapshot ? snapshot.education : person.education}</Field.Value>
                        </Field>
                        <Field>
                            <Field.Label className="w-1/2">Ocupación</Field.Label>
                            <Field.Value className="w-1/2 uppercase">{snapshot ? snapshot.occupation : person.occupation}</Field.Value>
                        </Field>
                    </div>
                </div>
            </div>
            {report && (
                <div className="flex flex-col gap-2">
                    <PivotData person={person} type={report.report_unit} />
                </div>
            )}
            {showMilitaryData && person.is_military && (
                <>
                    <Field>
                        <Field.Label className="w-full">Datos referentes al cargo militar</Field.Label>
                    </Field>
                    <div className="flex flex-col gap-2">
                        <div className="grid grid-cols-2">
                            <Field>
                                <Field.Label className="w-1/2">Grado jerárquico</Field.Label>
                                <Field.Value className="w-1/2 uppercase">{snapshot ? snapshot.grade : person.grade}</Field.Value>
                            </Field>
                            <Field>
                                <Field.Label className="w-1/2">Fuerza militar</Field.Label>
                                <Field.Value className="w-1/2 uppercase">{snapshot ? snapshot.military_branch : person.military_branch}</Field.Value>
                            </Field>
                        </div>
                        <Field>
                            <Field.Label className="w-1/4">Unidad</Field.Label>
                            <Field.Value className="w-3/4 truncate uppercase">{snapshot ? snapshot.military_unit : person.military_unit}</Field.Value>
                        </Field>
                    </div>
                </>
            )}
        </>
    );
};

export default PersonData;
