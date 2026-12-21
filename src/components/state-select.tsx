import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectSeparator,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { MALAYSIA_CODE, states } from "@/data/states";

const countryOptions = states.filter((state) => state.value === MALAYSIA_CODE);
const stateOptions = states.filter((state) => state.value !== MALAYSIA_CODE);

type TStateSelectProps = {
    id?: string;
    value: number;
    onChange: (code: number) => void;
    className?: string;
};

export default function StateSelect({
    id,
    value,
    onChange,
    className
}: TStateSelectProps) {
    return (
        <Select
            items={states}
            value={value}
            onValueChange={(code) => onChange(code ?? MALAYSIA_CODE)}
        >
            <SelectTrigger id={id} className={className}>
                <SelectValue />
            </SelectTrigger>
            <SelectContent
                alignItemWithTrigger={false}
                className="max-h-[min(var(--available-height),20rem)]"
            >
                <SelectGroup>
                    <SelectLabel>Country</SelectLabel>
                    {countryOptions.map((state) => (
                        <SelectItem key={state.value} value={state.value}>
                            {state.label}
                        </SelectItem>
                    ))}
                </SelectGroup>
                <SelectSeparator />
                <SelectGroup>
                    <SelectLabel>States</SelectLabel>
                    {stateOptions.map((state) => (
                        <SelectItem key={state.value} value={state.value}>
                            {state.label}
                        </SelectItem>
                    ))}
                </SelectGroup>
            </SelectContent>
        </Select>
    );
}
