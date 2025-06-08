import { formatDateIO, formatDateTimeIO, formatTimeIO } from "@/lib/utils/common";
import InputLabel from "./input-label"

const DateTimeInput = ({ defaultValue, name, error = false, onChange }: { defaultValue: string, name: string, error?: boolean, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) => {
    const datetime = defaultValue != '' ? new Date(defaultValue) : null;
    const date = datetime ? formatDateIO(datetime) : '';
    const time = datetime ? formatTimeIO(datetime) : '';

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name: nameElement, value } = e.target;
        const newDateTime = new Date(defaultValue);

        if (nameElement === 'date') {
            const [year, month, day] = value.split('-').map(Number);
            newDateTime.setFullYear(year, month - 1, day);
        } else if (nameElement === 'time') {
            const [hours, minutes] = value.split(':').map(Number);
            newDateTime.setHours(hours, minutes);
        }

        const event = {
            target: {
                name: name,
                value: formatDateTimeIO(newDateTime),
            }
        } as React.ChangeEvent<HTMLInputElement>

        onChange(event);
    }

    return (
        <div className="grid w-full grid-cols-5 gap-1">
            <InputLabel.Field
                type="date"
                className="col-span-3"
                name="date"
                error={error}
                defaultValue={date}
                onChange={handleChange}
            />
            <InputLabel.Field
                type="time"
                className="col-span-2"
                name="time"
                error={error}
                defaultValue={time}
                onChange={handleChange}
            />
        </div>
    )
}

export default DateTimeInput;