interface Choice<T> {
  value: T;
  label: string;
  description?: string;
}

/** A group of radio buttons that look like typewriter keys. */
export const ChoicePicker = <T extends string | number>({
  choices,
  disabled,
  legend,
  name,
  onChange,
  value,
}: {
  choices: Choice<T>[];
  disabled?: boolean;
  legend: string;
  name: string;
  onChange: (value: T) => void;
  value?: T;
}) => (
  <fieldset className="tg-choices" disabled={disabled}>
    <legend>{legend}</legend>
    <div className="tg-choice-grid" style={{ gridTemplateColumns: `repeat(${choices.length}, minmax(0, 1fr))` }}>
      {choices.map((choice) => (
        <label key={choice.value} className="tg-choice">
          <input
            type="radio"
            name={name}
            value={choice.value}
            checked={value === choice.value}
            onChange={() => onChange(choice.value)}
          />
          <span className="tg-choice-label">
            <strong>{choice.label}</strong>
            {choice.description && <small>{choice.description}</small>}
          </span>
        </label>
      ))}
    </div>
  </fieldset>
);

export default ChoicePicker;
