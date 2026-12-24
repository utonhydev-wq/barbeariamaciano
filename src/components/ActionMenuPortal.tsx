import { MoreVertical } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

export interface ActionMenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  tone?: 'default' | 'gold' | 'emerald' | 'danger';
  disabled?: boolean;
  onSelect: () => void;
}

interface ActionMenuPortalProps {
  items: ActionMenuItem[];
  ariaLabel?: string;
}

interface MenuPosition {
  top: number;
  left: number;
}

export function ActionMenuPortal({
  items,
  ariaLabel = 'Mais ações',
}: ActionMenuPortalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [pos, setPos] = useState<MenuPosition | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const updatePos = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const menuWidth = 224;
    const estimatedHeight = items.length * 44 + 14;

    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const openUpward = spaceBelow < estimatedHeight && rect.top > estimatedHeight;
    const top = openUpward
      ? Math.max(12, rect.top - estimatedHeight - 6)
      : Math.min(window.innerHeight - estimatedHeight - 12, rect.bottom + 6);
    const left = Math.max(12, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12));

    setPos({ top, left });
  }, [items.length]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    updatePos();
  }, [isOpen, updatePos]);

  useEffect(() => {
    if (!isOpen) return;

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      setIsOpen(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    const onScrollOrResize = () => setIsOpen(false);

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown, { passive: true });
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('scroll', onScrollOrResize, true);

    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOrResize, true);
    };
  }, [isOpen]);

  const toneClasses = (tone: ActionMenuItem['tone']) => {
    switch (tone) {
      case 'gold':
        return 'text-[#D4A853] hover:bg-[#D4A853]/12';
      case 'emerald':
        return 'text-emerald-300 hover:bg-emerald-500/12';
      case 'danger':
        return 'text-rose-300 hover:bg-rose-500/12';
      default:
        return 'text-[#F8F5EF] hover:bg-[#221C16]';
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
        className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#D4A853]/[0.16] bg-[#16120E] text-[#A89E90] transition-[transform,border-color,color,background-color] duration-150 hover:border-[#D4A853]/55 hover:bg-[#221C16] hover:text-[#F8F5EF] active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
      >
        <MoreVertical className="h-4 w-4" aria-hidden="true" />
      </button>

      {isOpen &&
        pos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{ top: pos.top, left: pos.left, width: 224 }}
            className="custom-select-popover fixed z-[80] rounded-2xl border border-[#D4A853]/25 bg-[#1B1612] p-1.5 shadow-2xl shadow-black/75"
          >
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  setIsOpen(false);
                  item.onSelect();
                }}
                className={`flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors duration-100 disabled:cursor-not-allowed disabled:opacity-45 ${toneClasses(
                  item.tone
                )}`}
              >
                {item.icon && <span className="shrink-0">{item.icon}</span>}
                <span className="min-w-0 truncate">{item.label}</span>
              </button>
            ))}
          </div>,
          document.body
        )}
    </>
  );
}
