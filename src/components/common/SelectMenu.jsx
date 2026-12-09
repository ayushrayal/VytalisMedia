import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

/**
 * Branded single-choice dropdown (replaces the native <select>, whose option
 * list can't be styled). Follows the ARIA "select-only combobox" pattern:
 *
 * - Click / Enter / Space / ↓ opens the list; ↑ ↓ Home End move; Enter or
 *   Space picks; Escape or Tab closes; typing a letter jumps to a match.
 * - Clicking outside closes it. The highlighted option scrolls into view.
 */
export default function SelectMenu({
  id,
  value,
  options,
  placeholder = 'Choose one',
  onChange,
  invalid,
  describedBy,
  labelledBy,
}) {
  const listId = useId();
  const rootRef = useRef(null);
  const listRef = useRef(null);
  const typeahead = useRef({ text: '', timer: 0 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(() => Math.max(options.indexOf(value), 0));

  const openList = () => {
    setActive(Math.max(options.indexOf(value), 0));
    setOpen(true);
  };

  const choose = (index) => {
    onChange(options[index]);
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  useEffect(() => () => window.clearTimeout(typeahead.current.timer), []);

  const onKeyDown = (e) => {
    const last = options.length - 1;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActive((i) => Math.min(i + 1, last));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActive((i) => Math.max(i - 1, 0));
        break;
      case 'Home':
        e.preventDefault();
        setActive(0);
        break;
      case 'End':
        e.preventDefault();
        setActive(last);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        choose(active);
        break;
      case 'Escape':
        e.preventDefault();
        setOpen(false);
        break;
      case 'Tab':
        setOpen(false);
        break;
      default:
        if (e.key.length === 1 && /\S/.test(e.key)) {
          const t = typeahead.current;
          window.clearTimeout(t.timer);
          t.text += e.key.toLowerCase();
          t.timer = window.setTimeout(() => {
            t.text = '';
          }, 600);
          const match = options.findIndex((o) => o.toLowerCase().startsWith(t.text));
          if (match >= 0) setActive(match);
        }
    }
  };

  return (
    <div className={`select-menu${open ? ' is-open' : ''}`} ref={rootRef}>
      <button
        id={id}
        type="button"
        className={`select-menu-trigger${value ? '' : ' is-placeholder'}`}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-labelledby={labelledBy}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
      >
        <span>{value || placeholder}</span>
        <ChevronDown className="select-menu-chevron" aria-hidden="true" />
      </button>

      <ul id={listId} ref={listRef} className="select-menu-list" role="listbox" aria-labelledby={labelledBy} hidden={!open}>
        {options.map((option, index) => {
          const selected = option === value;
          return (
            <li
              key={option}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={selected}
              className={`select-menu-option${index === active ? ' is-active' : ''}${selected ? ' is-selected' : ''}`}
              onPointerEnter={() => setActive(index)}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => choose(index)}
            >
              <span>{option}</span>
              {selected ? <Check aria-hidden="true" /> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
