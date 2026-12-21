import { useEffect, useId, useRef, useState } from 'react';
import { Check, Moon, SunMedium, SunMoon } from 'lucide-react';
import {
  guardarPreferenciaTema,
  leerPreferenciaTema,
  type PreferenciaTema,
} from '@shared/config/tema';

const options: { id: PreferenciaTema; text: string; Icon: typeof Moon }[] = [
  { id: 'sistema', text: 'Sistema', Icon: SunMoon },
  { id: 'claro', text: 'Claro', Icon: SunMedium },
  { id: 'oscuro', text: 'Oscuro', Icon: Moon },
];

const LABEL = 'Tema de color';

/**
 * Menú de tema del estándar de diseño (estilos en styles/theme-menu.css): botón con el icono del
 * modo actual que abre las tres opciones con icono y texto. Lee y guarda la preferencia él mismo.
 */
export function MenuTema() {
  const [value, setValue] = useState<PreferenciaTema>(leerPreferenciaTema);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const current = options.find(({ id }) => id === value) ?? options[0]!;
  const CurrentIcon = current.Icon;
  const label = `${LABEL}: ${current.text}`;

  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  // Al abrir, el foco va a la opción actual.
  useEffect(() => {
    if (open) panelRef.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
  }, [open]);

  // Clic fuera o Tab fuera cierran el menú; Escape lo cierra y devuelve el foco al botón.
  useEffect(() => {
    const root = rootRef.current;
    if (!open || !root) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    const onFocusOut = (event: FocusEvent) => {
      if (event.relatedTarget instanceof Node && !root.contains(event.relatedTarget)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    root.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      root.removeEventListener('focusout', onFocusOut);
    };
  }, [open]);

  return (
    <div className="theme-menu" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="theme-menu-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={label}
        title={label}
        onClick={() => (open ? close(true) : setOpen(true))}
      >
        <CurrentIcon size={20} aria-hidden="true" />
      </button>
      <div
        ref={panelRef}
        id={panelId}
        className="theme-menu-panel"
        role="group"
        aria-label={LABEL}
        hidden={!open}
      >
        {options.map(({ id, text, Icon }) => (
          <button
            key={id}
            type="button"
            className="theme-menu-option"
            aria-pressed={value === id}
            onClick={() => {
              guardarPreferenciaTema(id);
              setValue(id);
              close(true);
            }}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{text}</span>
            <Check size={16} className="theme-menu-check" aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}
