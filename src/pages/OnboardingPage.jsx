import { Box, Typography, Stepper, Step, StepLabel } from '@mui/material';
import { useState, useMemo, useCallback } from 'react';
import CustomForm from '../components/shared/Form';
import { dashboardConfig } from '../config/dashboardConfig';

const steps = dashboardConfig.onboardingForm.steps;

const OnboardingPage = ({ onSnackbar, onComplete }) => {
    const [step, setStep] = useState(0);
    const [globalFormValues, setGlobalFormValues] = useState({});
    const [submitLoading, setSubmitLoading] = useState(false);
    const [submitError, setSubmitError] = useState(false);

    const currentStepConfig = useMemo(() => steps[step], [step]);

    const handlePrevious = () => {
        setStep((s) => Math.max(0, s - 1));
        setSubmitError(false);
    };

    const handleStepNext = useCallback((values) => {
        setGlobalFormValues((prev) => ({ ...prev, ...values }));
        setStep((s) => s + 1);
    }, []);

    const mockSubmit = useCallback(async () => {
        setSubmitLoading(true);
        setSubmitError(false);
        try {
            await new Promise((resolve, reject) => {
                setTimeout(() => {
                    if (Math.random() < 0.25) {
                        reject(new Error('Submission failed'));
                    } else {
                        resolve();
                    }
                }, 900);
            });
            onSnackbar?.('Onboarding saved successfully.', 'success');
            setGlobalFormValues({});
            setStep(0);
            onComplete?.();
        } catch {
            setSubmitError(true);
            onSnackbar?.('Submission failed. You can try again.', 'error');
        } finally {
            setSubmitLoading(false);
        }
    }, [onSnackbar, onComplete]);

    return (
        <Box sx={{ maxWidth: 560 }}>
            <Typography
                variant="h5"
                sx={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontWeight: 600,
                    color: '#e0e8f0',
                    mb: 2,
                }}
            >
                Onboarding
            </Typography>
            <Stepper
                activeStep={step}
                alternativeLabel
                sx={{
                    mb: 3,
                    '& .MuiStepLabel-label': {
                        fontFamily: "'DM Sans', sans-serif",
                        fontSize: '12px',
                        color: '#667788',
                    },
                    '& .MuiStepLabel-label.Mui-active': { color: '#64b5f6' },
                    '& .MuiStepLabel-label.Mui-completed': { color: '#81c784' },
                    '& .MuiStepIcon-root': { color: '#445566' },
                    '& .MuiStepIcon-root.Mui-active': { color: '#64b5f6' },
                    '& .MuiStepIcon-root.Mui-completed': { color: '#66bb6a' },
                }}
            >
                {steps.map((s) => (
                    <Step key={s.id}>
                        <StepLabel>{s.label}</StepLabel>
                    </Step>
                ))}
            </Stepper>
            <CustomForm
                stepConfig={currentStepConfig}
                initialValues={globalFormValues}
                stepIndex={step}
                onStepNext={handleStepNext}
                onBack={handlePrevious}
                onFinalSubmit={mockSubmit}
                submitLoading={submitLoading}
                submitError={submitError}
                onRetrySubmit={mockSubmit}
            />
        </Box>
    );
};

export default OnboardingPage;
