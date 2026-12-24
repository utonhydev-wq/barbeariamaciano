import { Check, ChevronDown } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { createPortal } from 'react-dom';

export interface CustomSelectOption {
  value: string;
  label: string;
  sublabel?: string;
}

interface CustomSelectProps {
  id?: string;
  label?: string;
  value: string;
  options: CustomSelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

interface PanelPosition {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  maxHeight: number;
  openUpward: boolean;
}

export function CustomSelect({
  id,
  label,
  value,
  options,
  onChange,
  placeholder = 'Selecione uma opção',
  disabled = false,
  ariaLabel,
  className = '',
}: CustomSelectProps) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listboxId = `${triggerId}-listbox`;

  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const [panelPos, setPanelPos] = useState<PanelPosition | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const selectedIndex = options.findIndex((opt) => opt.value === value);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : null;

  const computePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const gap = 6;
    const viewportPad = 12;
    const spaceBelow = window.innerHeight - rect.bottom - viewportPad;
    const spaceAbove = rect.top - viewportPad;

    // Open downward whenever spaceBelow >= 200 or spaceBelow >= spaceAbove
    const openUpward = !(spaceBelow >= 200 || spaceBelow >= spaceAbove);
    const availableSpace = openUpward ? spaceAbove - gap : spaceBelow - gap;
    const maxHeight = Math.min(240, Math.max(120, Math.floor(availableSpace)));

    const width = Math.min(rect.width, window.innerWidth - viewportPad * 2);
    const left = Math.max(
      viewportPad,
      Math.min(rect.left, window.innerWidth - width - viewportPad)
    );

    if (openUpward) {
      setPanelPos({
        bottom: Math.max(viewportPad, window.innerHeight - rect.top + gap),
        left,
        width,
        maxHeight,
        openUpward: true,
      });
    } else {
      setPanelPos({
        top: Math.max(viewportPad, rect.bottom + gap),
        left,
        width,
        maxHeight,
        openUpward: false,
      });
    }
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return;
    computePosition();
  }, [isOpen, computePosition]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (
        triggerRef.current?.contains(target) ||
        panelRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    const handleExternalScroll = (event: Event) => {
      const target = event.target as Node | null;
      // Allow scrolling inside the dropdown list itself; close if modal/window scrolls
      if (target && panelRef.current?.contains(target)) {
        return;
      }
      setIsOpen(false);
    };

    const handleResize = () => {
      setIsOpen(false);
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    window.addEventListener('keydown', handleEscape, true);
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleExternalScroll, true);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('keydown', handleEscape, true);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleExternalScroll, true);
    };
  }, [isOpen]);

  const openMenu = () => {
    if (disabled || options.length === 0) return;
    setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setIsOpen(true);
  };

  const selectByIndex = (idx: number) => {
    const opt = options[idx];
    if (!opt) return;
    onChange(opt.value);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openMenu();
      }
      return;
    }

    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        break;
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex((prev) => (prev + 1) % options.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex((prev) => (prev <= 0 ? options.length - 1 : prev - 1));
        break;
      case 'Home':
        e.preventDefault();
        setHighlightedIndex(0);
        break;
      case 'End':
        e.preventDefault();
        setHighlightedIndex(options.length - 1);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (highlightedIndex >= 0) {
          selectByIndex(highlightedIndex);
        }
        break;
      case 'Tab':
        setIsOpen(false);
        break;
    }
  };

  const panelStyle: CSSProperties | undefined = panelPos
    ? {
        top: panelPos.top,
        bottom: panelPos.bottom,
        left: panelPos.left,
        width: panelPos.width,
        maxHeight: panelPos.maxHeight,
      }
    : undefined;

  return (
    <div className={`min-w-0 ${className}`}>
      {label && (
        <label
          htmlFor={triggerId}
          className="mb-1.5 block text-xs font-medium text-[#A89E90]"
        >
          {label}
        </label>
      )}
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-label={ariaLabel ?? label}
        disabled={disabled}
        onClick={() => (isOpen ? setIsOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={`flex min-h-[44px] w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-xl border bg-[#120F0C] px-3.5 py-2.5 text-left text-base sm:text-sm text-[#F8F5EF] transition-colors duration-150 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
          isOpen
            ? 'border-[#C99E44]'
            : 'border-white/[0.12] hover:border-[#C99E44]/50 focus-visible:border-[#C99E44]'
        }`}
      >
        <span className="min-w-0 truncate tabular-nums">
          {selectedOption ? (
            <span className="text-[#F8F5EF]">{selectedOption.label}</span>
          ) : (
            <span className="text-[#A89E90]/70">{placeholder}</span>
          )}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-[#C99E44] transition-transform duration-150 ${
            isOpen ? 'rotate-180' : 'rotate-0'
          }`}
        />
      </button>

      {isOpen &&
        panelPos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={panelRef}
            id={listboxId}
            role="listbox"
            data-direction={panelPos.openUpward ? 'up' : 'down'}
            aria-label={ariaLabel ?? label ?? 'Opções'}
            style={panelStyle}
            className="custom-select-popover fixed z-[80] overflow-y-auto overscroll-contain rounded-2xl border border-[#C99E44]/20 bg-[#1B1612] p-1.5 shadow-2xl shadow-black/80"
          >
            <div className="space-y-0.5">
              {options.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isHighlighted = idx === highlightedIndex;

                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onClick={() => selectByIndex(idx)}
                    className={`flex min-h-[44px] sm:min-h-[40px] w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-sm transition-colors duration-100 ${
                      isSelected
                        ? 'bg-[#C99E44]/15 font-semibold text-[#E0B866]'
                        : isHighlighted
                          ? 'bg-[#251E18] text-[#F8F5EF]'
                          : 'text-[#F8F5EF]/90 hover:bg-[#251E18]'
                    }`}
                  >
                    <span className="min-w-0 flex-1 truncate tabular-nums">
                      <span>{opt.label}</span>
                      {opt.sublabel && (
                        <span className="ml-2 text-xs font-normal text-[#A89E90]">
                          {opt.sublabel}
                        </span>
                      )}
                    </span>
                    {isSelected && (
                      <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-[#E0B866]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
