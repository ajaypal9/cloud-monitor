import { useState, useEffect, useRef, useCallback } from 'react';
import {
    TextField,
    ListItemText,
    Box,
    Button,
    Typography,
    CircularProgress,
} from '@mui/material';

const API = 'https://api.first.org/data/v1/countries';
const LIMIT = 100;
const DEBOUNCE_MS = 300;
const FETCH_TIMEOUT_MS = 12000;

const parseResponse = (data) => {
    const raw = data?.data || {};
    return Object.entries(raw).map(([code, obj]) => ({
        code,
        country: obj?.country ?? code,
    }));
};

const AutoComplete = ({
    name,
    label = '',
    required = false,
    value: selectedValue = '',
    error = false,
    helperText = '',
    onChange,
}) => {
    const [options, setOptions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [search, setSearch] = useState(selectedValue);
    const [pageOffset, setPageOffset] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [listError, setListError] = useState(null);
    const [moreError, setMoreError] = useState(false);

    const listRef = useRef(null);
    const sentinelRef = useRef(null);
    const abortRef = useRef(null);
    const searchRef = useRef(search);
    searchRef.current = search;

    const observerGuardRef = useRef({ hasMore, loading, loadingMore, optionsCount: 0 });
    observerGuardRef.current = {
        hasMore,
        loading,
        loadingMore,
        optionsCount: options.length,
    };

    useEffect(() => {
        setSearch(selectedValue);
    }, [selectedValue]);

    const fetchCountries = useCallback(async (searchValue, offset, { append } = { append: false }) => {
        if (abortRef.current) {
            abortRef.current.abort();
        }
        const controller = new AbortController();
        abortRef.current = controller;
        const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

        const isFirstPage = offset === 0;
        if (isFirstPage) {
            setLoading(true);
            setListError(null);
            setMoreError(false);
        } else {
            setLoadingMore(true);
            setMoreError(false);
        }

        try {
            const q = encodeURIComponent(searchValue);
            const response = await fetch(`${API}?q=${q}&limit=${LIMIT}&offset=${offset}`, {
                signal: controller.signal,
            });
            clearTimeout(timeoutId);
            if (!response.ok) {
                throw new Error('Request failed');
            }
            const data = await response.json();
            const batch = parseResponse(data);
            const keys = Object.keys(data?.data || {});
            setOptions((prev) => (append ? [...prev, ...batch] : batch));
            setHasMore(keys.length > 0);
            if (isFirstPage) {
                setListError(null);
            }
        } catch (e) {
            clearTimeout(timeoutId);
            if (e.name === 'AbortError') {
                return;
            }
            if (isFirstPage) {
                setHasMore(false);
                setOptions([]);
                setListError('Unable to load results');
            } else {
                setHasMore(false);
                setMoreError(true);
            }
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, []);

    useEffect(() => {
        let t = null;
        if (pageOffset > 0) {
            fetchCountries(searchRef.current, pageOffset, { append: true });
        } else {
            setLoading(true);
            t = setTimeout(() => {
                fetchCountries(search, 0, { append: false });
            }, DEBOUNCE_MS);
        }
        return () => {
            if (t) {
                clearTimeout(t);
                setLoading(false);
            }
        };
    }, [search, pageOffset, fetchCountries]);

    const handleSearchChange = (e) => {
        const v = e.target.value;
        setSearch(v);
        setPageOffset(0);
        setHasMore(true);
    };

    const handleSelect = (option) => {
        onChange({ target: { name, value: option.country } });
        setSearch(option.country);
    };

    const retryList = () => {
        setPageOffset(0);
        setHasMore(true);
        fetchCountries(search, 0, { append: false });
    };

    const retryMore = () => {
        fetchCountries(searchRef.current, pageOffset, { append: true });
    };

    useEffect(() => {
        const root = listRef.current;
        const sentinel = sentinelRef.current;
        if (!root || !sentinel) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const { hasMore: hm, loading: ld, loadingMore: lm, optionsCount } = observerGuardRef.current;
                entries.forEach((entry) => {
                    if (entry.isIntersecting && hm && !ld && !lm && optionsCount > 0) {
                        setPageOffset((prev) => prev + LIMIT);
                    }
                });
            },
            { root, rootMargin: '0px', threshold: 0 },
        );
        observer.observe(sentinel);
        return () => observer.disconnect();
    }, [options.length]);

    const showNoMatches =
        !loading && !listError && options.length === 0 && search.trim() !== '';

    return (
        <Box>
            <TextField
                label={label}
                name={name}
                value={search}
                onChange={handleSearchChange}
                required={required}
                error={error}
                helperText={helperText || undefined}
                fullWidth
                autoComplete="off"
                sx={{
                    '& .MuiOutlinedInput-root': { fontFamily: "'DM Sans', sans-serif" },
                    '& .MuiInputLabel-root': { color: '#8899aa' },
                }}
            />
            <Box
                component="ul"
                ref={listRef}
                role="listbox"
                aria-label="Countries"
                sx={{
                    maxHeight: 220,
                    overflow: 'auto',
                    mt: 1,
                    p: 0,
                    m: 0,
                    listStyle: 'none',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 1,
                    background: 'rgba(0,0,0,0.2)',
                }}
            >
                {loading && options.length === 0 && (
                    <Box component="li" sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
                        <CircularProgress size={24} sx={{ color: '#64b5f6' }} />
                    </Box>
                )}
                {listError && (
                    <Box component="li" sx={{ p: 2 }}>
                        <Typography sx={{ color: '#ff8a80', fontSize: '13px', mb: 1 }}>{listError}</Typography>
                        <Button size="small" variant="outlined" onClick={retryList}>
                            Retry
                        </Button>
                    </Box>
                )}
                {!loading && !listError && showNoMatches && (
                    <Box component="li" sx={{ p: 2 }}>
                        <ListItemText
                            primary="No countries found"
                            sx={{ '& .MuiListItemText-primary': { color: '#8899aa', fontSize: '13px' } }}
                        />
                    </Box>
                )}
                {options.map((option) => (
                    <Box
                        component="li"
                        key={`${option.code}-${option.country}`}
                        role="option"
                        onClick={() => handleSelect(option)}
                        sx={{
                            px: 2,
                            py: 1,
                            cursor: 'pointer',
                            fontSize: '13px',
                            color: '#e0e8f0',
                            fontFamily: "'DM Sans', sans-serif",
                            '&:hover': { background: 'rgba(100,181,246,0.12)' },
                        }}
                    >
                        {option.country}
                    </Box>
                ))}
                {loadingMore && (
                    <Box component="li" sx={{ py: 1, display: 'flex', justifyContent: 'center' }}>
                        <CircularProgress size={20} sx={{ color: '#64b5f6' }} />
                    </Box>
                )}
                {moreError && !loadingMore && (
                    <Box component="li" sx={{ px: 2, py: 1, textAlign: 'center' }}>
                        <Typography sx={{ color: '#ff8a80', fontSize: '12px', mb: 0.5 }}>
                            Unable to load more
                        </Typography>
                        <Button size="small" onClick={retryMore}>
                            Retry
                        </Button>
                    </Box>
                )}
                <Box
                    component="li"
                    ref={sentinelRef}
                    aria-hidden
                    sx={{ height: 1, p: 0, m: 0, listStyle: 'none', overflow: 'hidden' }}
                />
            </Box>
        </Box>
    );
};

export default AutoComplete;
