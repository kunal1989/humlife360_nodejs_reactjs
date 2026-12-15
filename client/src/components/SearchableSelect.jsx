import { useEffect, useMemo, useRef, useState } from 'react';

function SearchableSelect({
  id,
  label,
  options,
  value,
  onChange,
  disabled = false,
  loading = false,
  placeholder = 'Search and select...',
  required = false,
}) {
  const wrapRef = useRef(null);
  const inputRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const selectedOption = useMemo(
    () => options.find((option) => String(option.value) === String(value)),
    [options, value]
  );

  useEffect(() => {
    if (!open) {
      setSearch(selectedOption?.label || '');
    }
  }, [open, selectedOption]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const handleClickOutside = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const filteredOptions = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return options;
    }
    return options.filter((option) => option.label.toLowerCase().includes(query));
  }, [options, search]);

  const handleSelect = (option) => {
    onChange(option.value);
    setSearch(option.label);
    setOpen(false);
  };

  const handleInputChange = (event) => {
    console.log('Previous selected value:', value);
    setSearch(event.target.value);
    if (!open) {
      setOpen(true);
    }
    if (value) { //if value are not empty or undefined or null then clear the previous selected value.
      onChange('');  // it should be there for clearing the previous selected value, if it is not then when you change the value it will not changed previous value will be there.
    }
  };

  const handleInputFocus = () => {
    if (!disabled && !loading) {
      setOpen(true);
    }
  };

  return (
    <label className="bg-field bg-searchable-select" htmlFor={id} ref={wrapRef}>
      <span>{label}</span>
      <div className="bg-searchable-select__control">
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          autoComplete="off"
          value={loading ? 'Loading activities...' : search}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          placeholder={loading ? 'Loading activities...' : placeholder}
          disabled={disabled || loading}
          required={required && !value}
        />
        <button
          type="button"
          className="bg-searchable-select__toggle"
          aria-label={open ? 'Close activity list' : 'Open activity list'}
          disabled={disabled || loading}
          onClick={() => setOpen((prev) => !prev)}
        >
          ▾
        </button>

        {open && !loading && !disabled && (
          <ul className="bg-searchable-select__list" role="listbox">
            {filteredOptions.length === 0 ? (
              <li className="bg-searchable-select__empty">No activities found</li>
            ) : (
              filteredOptions.map((option) => (
                <li key={option.value}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={String(option.value) === String(value)}
                    className={`bg-searchable-select__option ${
                      String(option.value) === String(value) ? 'is-selected' : ''
                    }`}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => handleSelect(option)}
                  >
                    {option.label}
                  </button>
                </li>
              ))
            )}
          </ul>
        )}
      </div>
      {value ? <input type="hidden" name="activityId" value={value} required={required} /> : null}
    </label>
  );
}

export default SearchableSelect;
