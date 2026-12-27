import React, {useState} from 'react';
import ModernSelect from './ModernSelect';

// Adapter for existing select fields, including FormData and controlled values.
export default function FormSelect({children, value, defaultValue, onChange, name, disabled, id, 'aria-label': label}) {
    const options = React.Children.toArray(children).map(child => {
        const text = React.Children.toArray(child.props.children).join('');
        return {value: String(child.props.value ?? text), label: text, disabled: child.props.disabled};
    });
    const [local, setLocal] = useState(() => String(defaultValue ?? options.find(o => !o.disabled)?.value ?? ''));
    const selected = String(value ?? local);
    return <div className="mh-form-select" id={id}>
        {name && <input type="hidden" name={name} value={selected} disabled={disabled}/>}
        <ModernSelect value={selected} options={options} disabled={disabled} label={label || name || 'Choose an option'} onChange={next => {
            setLocal(next);
            onChange?.({target:{value:next,name},currentTarget:{value:next,name}});
        }}/>
    </div>;
}
