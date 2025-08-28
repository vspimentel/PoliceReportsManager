import { Icon } from '@/components/ui/icon';
import Pagination from '@/components/ui/pagination';
import Table from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { calculateAge, formatDate, showToast } from '@/lib/utils/common';
import { PersonFilters, PersonResponse } from '@/types/modules/people/people';
import { Link, router, useForm } from '@inertiajs/react';
import { File, User2Icon } from 'lucide-react';
import { useEffect } from 'react';
import { ToastContainer } from 'react-toastify';

export default function Index({ people, filters, success }: { people: PersonResponse, filters: PersonFilters, success: string | null }) {
    useEffect(() => {
        if (success) {
            showToast(success, 'success');
        }
    }, [success]);

    const { data, setData } = useForm({
        page: filters.page || 1,
        sortBy: filters.sortBy || 'name',
        order: filters.order || 'asc',
    });

    useEffect(() => {
        router.get(route('people.index'), data, {
            preserveState: true,
            preserveScroll: true,
        });
    }, [data]);

    return (
        <AppLayout title="Perfiles" page="people">
            <AppLayout.Sidebar>
                <div className="text text-lg">Búsqueda</div>

            </AppLayout.Sidebar>
            <AppLayout.Content>
                <div className="flex flex-col gap-4">
                    <div className="flex justify-between">
                        <div className="font-inria text-3xl">Lista de perfiles</div>
                    </div>
                    <Table>
                        <Table.Header filters={data} setFilters={setData}>
                            <Table.HeaderCell className="w-3/12" sortable={true} columnName={'name'}>Nombre - CI/Pasaporte</Table.HeaderCell>
                            <Table.HeaderCell className="w-1/10" sortable={true} columnName={'birthday'}>Edad</Table.HeaderCell>
                            <Table.HeaderCell className="w-1/10" sortable={true} columnName={'sex'}>Sexo</Table.HeaderCell>
                            <Table.HeaderCell className="w-1/10" sortable={true} columnName={'nationality'}>Nacionalidad</Table.HeaderCell>
                            <Table.HeaderCell className="w-1/10" sortable={true} columnName={'occupation'}>Ocupación</Table.HeaderCell>
                            <Table.HeaderCell className="w-1/10" sortable={true} columnName={'reports'}>Denuncias</Table.HeaderCell>
                        </Table.Header>
                        <Table.Body>
                            {people.data.map((person, index) => (
                                <Table.Row key={index}>
                                    <Table.BodyCell>
                                        <Link href="#" className='flex items-center gap-2 group'>
                                            <div className='w-13 aspect-square border border-primary-900 flex items-center justify-center bg-gray-300'>
                                                <Icon iconNode={User2Icon} className="h-9 w-9 text-gray-600" strokeWidth={1.5} />
                                            </div>
                                            <div className='flex flex-1 flex-col min-w-0'>
                                                <div className='text-sm uppercase w-full truncate text-primary-700 group-hover:underline'>{person.name}</div>
                                                <div className='text-xs uppercase w-full truncate text-gray-500 group-hover:underline'>CI: {person.ci}</div>
                                            </div>
                                        </Link>
                                    </Table.BodyCell>
                                    <Table.BodyCell>
                                        <div className='flex flex-col'>
                                            <div className='text-sm'>{person.birthday ? `${calculateAge(person.birthday)} años` : 'N/A'} </div>
                                            <div className='text-xs text-gray-500'>{person.birthday ? formatDate(person.birthday) : 'INDETERMINADO'}</div>
                                        </div>
                                    </Table.BodyCell>
                                    <Table.BodyCell>
                                        <div className='flex flex-col'>
                                            <div className='text-sm'>{person.sex ?? 'N/A'}</div>
                                            <div className='text-xs text-gray-500'>{person.civil_status ?? 'N/A'}</div>
                                        </div>
                                    </Table.BodyCell>
                                    <Table.BodyCell>{person.nationality ?? 'N/A'}</Table.BodyCell>
                                    <Table.BodyCell>{person.occupation ?? 'N/A'}</Table.BodyCell>
                                    <Table.BodyCell>
                                        <div className='flex flex-col'>
                                            <div className='text-xs text-gray-500'>Presente en:</div>
                                            <div className='flex items-center gap-1.5 text-sm tracking-wide'>
                                                <Icon iconNode={File} />
                                                <div style={{ wordSpacing: '-1px' }}>{person.reports} denuncia</div>
                                            </div>
                                        </div>
                                    </Table.BodyCell>
                                </Table.Row>))}
                        </Table.Body>
                    </Table>
                    <Pagination data={people} />
                </div>
                <ToastContainer />
            </AppLayout.Content>
        </AppLayout>
    );
}
