import { DB_IMAGE_PATH } from '@/lib/constants';
import { AnyPivot, Person } from '@/types/modules/people/people';
import { User2Icon } from 'lucide-react';
import { Icon } from '../ui/icon';

export default function Picture({ person }: { person: Person<AnyPivot> }) {
    return (
        <div className="border-primary-900 flex aspect-square w-52 items-center justify-center rounded-xs border bg-gray-300">
            {person.photo ? (
                <img src={`${DB_IMAGE_PATH}/${person.photo}`} className="h-full w-full object-cover" />
            ) : (
                <Icon iconNode={User2Icon} className="h-35 w-35 text-gray-600" strokeWidth={1.5} />
            )}
        </div>
    );
}
