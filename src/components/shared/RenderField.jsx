import { TextField } from '@mui/material';
import AutoComplete from './AutoComplete';

const RenderField = ({ field, value, error, helperText, onChange }) => {
    const { type, label, required, id } = field;

    const common = {
        name: id,
        label,
        required,
        value: value ?? '',
        error,
        helperText: helperText || undefined,
        onChange,
        fullWidth: true,
        sx: {
            '& .MuiOutlinedInput-root': {
                fontFamily: "'DM Sans', sans-serif",
            },
            '& .MuiInputLabel-root': { color: '#8899aa' },
        },
    };

    switch (type) {
        case 'text':
            return <TextField {...common} />;
        case 'email':
            return <TextField {...common} type="email" autoComplete="email" />;
        case 'autocomplete-async':
            return (
                <AutoComplete
                    name={id}
                    label={label}
                    required={required}
                    value={value ?? ''}
                    error={error}
                    helperText={helperText}
                    onChange={onChange}
                />
            );
        default:
            return null;
    }
};

export default RenderField;
