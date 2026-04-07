import { Box, Typography, Button, CircularProgress, Alert } from '@mui/material';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { getFieldError, dashboardConfig } from '../../config/dashboardConfig';
import RenderField from './RenderField';

const CustomForm = ({
    stepConfig,
    initialValues = {},
    stepIndex = 0,
    onStepNext = () => {},
    onBack = () => {},
    onFinalSubmit = () => {},
    submitLoading = false,
    submitError = false,
    onRetrySubmit = () => {},
}) => {
    const isReview = stepConfig?.type === 'review';

    const [formValues, setFormValues] = useState({});
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (stepConfig?.type === 'review') return;
        const f = stepConfig?.fields || [];
        const next = {};
        f.forEach((field) => {
            next[field.id] = initialValues[field.id] ?? '';
        });
        setFormValues(next);
        setErrors({});
    }, [stepIndex, stepConfig?.id, stepConfig?.type, initialValues]);

    const summaryRows = useMemo(() => {
        return dashboardConfig.onboardingForm.steps.flatMap((s) => s.fields || []);
    }, []);

    const handleChange = useCallback((e) => {
        const { name, value } = e.target;
        setFormValues((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: '' }));
    }, []);

    const validateCurrentStep = useCallback(() => {
        const nextErrors = {};
        let valid = true;
        (stepConfig?.fields || []).forEach((field) => {
            const err = getFieldError(formValues[field.id], field);
            if (err) {
                nextErrors[field.id] = err;
                valid = false;
            }
        });
        setErrors(nextErrors);
        return valid;
    }, [stepConfig?.fields, formValues]);

    const handleNext = (e) => {
        e.preventDefault();
        if (!validateCurrentStep()) return;
        onStepNext({ ...formValues });
    };

    const handleFinal = (e) => {
        e.preventDefault();
        onFinalSubmit();
    };

    if (isReview) {
        return (
            <Box component="form" onSubmit={handleFinal} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Typography sx={{ fontFamily: "'DM Sans', sans-serif", color: '#aabbcc', fontSize: '14px' }}>
                    Review your information before submitting.
                </Typography>
                <Box
                    sx={{
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: 2,
                        p: 2,
                        background: 'rgba(255,255,255,0.02)',
                    }}
                >
                    {summaryRows.map((field) => (
                        <Box
                            key={field.id}
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                gap: 2,
                                py: 1,
                                borderBottom: '1px solid rgba(255,255,255,0.06)',
                                '&:last-child': { borderBottom: 'none' },
                            }}
                        >
                            <Typography sx={{ color: '#8899aa', fontSize: '13px' }}>{field.label}</Typography>
                            <Typography sx={{ color: '#e0e8f0', fontSize: '13px', textAlign: 'right' }}>
                                {initialValues[field.id] ?? '—'}
                            </Typography>
                        </Box>
                    ))}
                </Box>
                {submitError && (
                    <Alert
                        severity="error"
                        action={
                            <Button color="inherit" size="small" onClick={onRetrySubmit} disabled={submitLoading}>
                                Retry
                            </Button>
                        }
                        sx={{ alignItems: 'center' }}
                    >
                        Something went wrong. Please try again.
                    </Alert>
                )}
                <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                    <Button
                        type="submit"
                        variant="contained"
                        disabled={submitLoading}
                        sx={{
                            fontFamily: "'DM Sans', sans-serif",
                            textTransform: 'none',
                            minWidth: 140,
                        }}
                    >
                        {submitLoading ? <CircularProgress size={22} color="inherit" /> : 'Submit'}
                    </Button>
                    <Button
                        type="button"
                        variant="outlined"
                        onClick={onBack}
                        disabled={submitLoading}
                        sx={{ fontFamily: "'DM Sans', sans-serif", textTransform: 'none' }}
                    >
                        Back
                    </Button>
                </Box>
            </Box>
        );
    }

    return (
        <Box
            component="form"
            onSubmit={handleNext}
            sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
        >
            {(stepConfig?.fields || []).map((field) => (
                <RenderField
                    key={field.id}
                    field={field}
                    value={formValues[field.id]}
                    error={Boolean(errors[field.id])}
                    helperText={errors[field.id] || ''}
                    onChange={handleChange}
                />
            ))}
            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mt: 1 }}>
                <Button
                    type="submit"
                    variant="contained"
                    sx={{ fontFamily: "'DM Sans', sans-serif", textTransform: 'none', minWidth: 120 }}
                >
                    Next
                </Button>
                {stepIndex > 0 && (
                    <Button
                        type="button"
                        variant="outlined"
                        onClick={onBack}
                        sx={{ fontFamily: "'DM Sans', sans-serif", textTransform: 'none' }}
                    >
                        Back
                    </Button>
                )}
            </Box>
        </Box>
    );
};

export default CustomForm;
