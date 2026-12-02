import { InputHTMLAttributes } from 'react';

export default function Checkbox({
    className = '',
    ...props
}: InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'rounded border-white/20 bg-black/40 text-primary shadow-sm accent-primary focus:ring-primary ' +
                className
            }
        />
    );
}
