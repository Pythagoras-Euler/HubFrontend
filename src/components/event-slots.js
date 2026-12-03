import { useCallback, useContext, useEffect, useState } from 'react';
import { Alert, Box, Button, Stack, TextField, Typography } from '@mui/material';
import { AppContext } from '../context';
import { customAxios as axios, getAuthToken } from '../functions';

export default function EventSlots({ eventid }) {
    const { apiPath, curUID } = useContext(AppContext);
    const [state, setState] = useState(null);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [name, setName] = useState('');
    const [reason, setReason] = useState('');
    const [total, setTotal] = useState(9);
    const headers = () => curUID !== null ? { Authorization: `Bearer ${getAuthToken()}` } : {};
    const accept = useCallback(data => setState(old => !old || data.version >= old.version ? data : old), []);
    const load = useCallback(async () => {
        const resp = await axios({ url: `${apiPath}/events/${eventid}/slots`, headers: curUID !== null ? { Authorization: `Bearer ${getAuthToken()}` } : {} });
        if (resp.data.error || typeof resp.data.version !== 'number') throw new Error(resp.data.error || 'Slot service unavailable');
        return resp.data;
    }, [apiPath, eventid, curUID]);
    useEffect(() => {
        let active = true;
        setState(null); setError('');
        const reload = async () => { try { const data = await load(); if (active) { accept(data); setError(''); } } catch { if (active) setError('Unable to refresh slots / 无法刷新席位，请重试'); } };
        reload();
        const timer = setInterval(reload, 30000);
        return () => { active = false; clearInterval(timer); };
    }, [load, accept]);
    const mutate = async (action, slot) => {
        setBusy(true); setError('');
        try {
            const resp = await axios({ url: `${apiPath}/events/${eventid}/slots`, method: 'POST', headers: headers(), data: {
                action, slot, vtc_name: name, reason, total_slots: Number(total), expected_version: state.version, request_id: crypto.randomUUID(),
            } });
            if (resp.data.error || typeof resp.data.version !== 'number') throw new Error(resp.data.error || 'Request failed');
            accept(resp.data);
        } catch (e) {
            setError(String(e.response?.data?.detail || e.message || 'Request failed') + ' · Refresh before retrying / 请刷新确认结果后再操作');
            try { accept(await load()); } catch { /* keep last observed state */ }
        } finally { setBusy(false); }
    };
    return <Box sx={{ mt: 2 }}>
        <Typography variant="h6">Slot Booking / 席位预订</Typography>
        {error && <Alert severity="warning">{error}</Alert>}
        <Button disabled={busy} onClick={() => load().then(accept).then(() => setError('')).catch(() => setError('Refresh failed / 刷新失败'))}>Refresh / 刷新</Button>
        {state && <>
            {state.discord_url && <Button href={state.discord_url} target="_blank" rel="noreferrer">Open Discord panel / Discord 席位面板</Button>}
            <Typography variant="body2">{state.open ? 'Open / 开放预订' : 'Closed / 暂未开放'} · v{state.version}</Typography>
            {curUID !== null && <TextField size="small" label="VTC name / 车队名称" value={name} onChange={e => setName(e.target.value)} inputProps={{ maxLength: 100 }} />}
            {state.can_manage && <Stack direction="row" spacing={1} sx={{ my: 1 }}>
                <TextField size="small" type="number" label="Slots / 席位数" value={total} onChange={e => setTotal(e.target.value)} inputProps={{ min: 1, max: 25 }} />
                <Button disabled={busy || !!error} onClick={() => mutate('configure')}>Open / 配置并开放</Button>
                <Button disabled={busy || !!error} onClick={() => mutate('close')}>Close / 关闭预订</Button>
            </Stack>}
            {state.can_manage && <TextField size="small" label="Rejection reason / 拒绝原因" value={reason} onChange={e => setReason(e.target.value)} inputProps={{ maxLength: 500 }} />}
            {Array.from({ length: state.total_slots }, (_, index) => index + 1).map(slot => {
                const booking = state.bookings.find(b => b.slot === slot);
                return <Stack key={slot} direction="row" spacing={1} alignItems="center" sx={{ my: 1, flexWrap: 'wrap' }}>
                    <Typography>Slot {slot}: {booking ? booking.status === 'pending' ? 'Pending / 待审核' : 'Approved / 已批准' : 'Available / 空闲'} {booking?.vtc_name || ''}</Typography>
                    {!booking && state.open && curUID !== null && <Button disabled={busy || !!error || !name.trim()} onClick={() => mutate('book', slot)}>Book / 申请</Button>}
                    {booking?.mine && <Button disabled={busy || !!error} onClick={() => mutate('cancel', slot)}>Cancel / 取消</Button>}
                    {booking?.status === 'pending' && state.can_manage && <>
                        <Button disabled={busy || !!error} onClick={() => mutate('approve', slot)}>Approve / 批准</Button>
                        <Button disabled={busy || !!error || !reason.trim()} onClick={() => mutate('reject', slot)}>Reject / 拒绝</Button>
                    </>}
                </Stack>;
            })}
            {curUID === null && <Typography>Sign in and link Discord to book / 登录并绑定 Discord 后可预订</Typography>}
        </>}
    </Box>;
}
