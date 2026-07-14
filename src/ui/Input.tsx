import type { InputHTMLAttributes } from 'react';

interface LabeledInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export default function Input({ label, className = '', ...rest }: LabeledInputProps) {
  return (
    <div>
      {label && <label className="text-xs font-bold text-[#A060A0] mb-1.5 block uppercase tracking-wide">{label}</label>}
      <input
        {...rest}
        className={`w-full rounded-2xl border-2 border-[#F0D8E8] bg-white px-4 py-3 text-sm text-[#7B3F6E] outline-none focus:border-[#F8A8C8] transition-all ${className}`}
      />
    </div>
  );
}
