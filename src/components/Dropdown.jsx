import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export function Dropdown({
  value,
  onChange,
  options,
  placeholder = 'Select...',
  icon: Icon,
  className = '',
  buttonClassName = '',
  align = 'right',
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleKey(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const selected = options.find((o) => o.value === value);

  return (
    <div ref={ref} className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`h-[38px] px-3.5 rounded-xl bg-white border text-[12.5px] font-semibold flex items-center justify-between gap-2.5 transition-all shadow-sm whitespace-nowrap ${
          open
            ? 'border-[#00A6A6] ring-2 ring-[#00A6A6]/15 text-[#0F172A]'
            : 'border-[#E2E8F0] hover:border-[#CBD5E1] text-[#334155]'
        } ${buttonClassName}`}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2 min-w-0">
          {Icon && <Icon className="w-3.5 h-3.5 text-[#00A6A6] shrink-0" />}
          <span className="truncate">{selected ? selected.label : placeholder}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#64748B] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-[#00A6A6]' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={`absolute z-50 mt-1.5 min-w-[190px] w-max max-w-[280px] rounded-xl bg-white border border-[#E2E8F0] shadow-[0_12px_32px_rgba(15,23,42,0.12)] py-1.5 overflow-hidden ${
            align === 'left' ? 'left-0' : 'right-0'
          }`}
        >
          <div className="max-h-[260px] overflow-y-auto">
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full px-3.5 py-2 text-left text-[12.5px] flex items-center justify-between gap-3 transition-colors ${
                    isSelected
                      ? 'bg-[#E6F7F7] text-[#0B5A56] font-semibold'
                      : 'text-[#334155] hover:bg-[#F8FAFC] font-medium'
                  }`}
                >
                  <span className="flex flex-col min-w-0">
                    <span className="truncate">{opt.label}</span>
                    {opt.sub && (
                      <span className="text-[10.5px] text-[#64748B] font-normal truncate">
                        {opt.sub}
                      </span>
                    )}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#00A6A6] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
