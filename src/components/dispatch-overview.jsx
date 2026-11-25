import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Box, Card, CardContent, Grid, LinearProgress, Typography } from "@mui/material";
import { EmojiEventsRounded, LocalShippingRounded, PeopleAltRounded } from "@mui/icons-material";
import { AppContext } from "../context";
import { ConvertUnit, makeRequestsAuto, TSep } from "../functions";
import UserCard from "./usercard";
import TimeDelta from "./timedelta";

function Panel({ title, icon, to, children }) {
    return <Card sx={{ height: "100%" }}>
        <CardContent>
            <Typography component={Link} to={to} variant="h5" sx={{ display: "inline-flex", alignItems: "center", gap: 1, mb: 1 }}>
                {icon}{title}
            </Typography>
            {children}
        </CardContent>
    </Card>;
}

const rowStyle = {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    flexWrap: "wrap", gap: 1, py: 1, "& + &": { borderTop: "1px solid", borderColor: "divider" },
};

export default function DispatchOverview() {
    const { apiPath, curUID, userSettings } = useContext(AppContext);
    const { t: tr } = useTranslation();
    const [sections, setSections] = useState(null);

    useEffect(() => {
        if (!apiPath || curUID === null) return;
        let active = true;
        const now = Math.floor(Date.now() / 1000);
        setSections(null);
        makeRequestsAuto([
            { url: `${apiPath}/member/list?page=1&page_size=5&order_by=join_timestamp&order=desc`, auth: true },
            { url: `${apiPath}/dlog/list?page=1&page_size=5&order=desc`, auth: true },
            { url: `${apiPath}/challenges/list?page=1&page_size=1&start_before=${now}&end_after=${now}`, auth: true },
        ]).then(([members, deliveries, challenges]) => {
            if (active) setSections({ members: members?.list, deliveries: deliveries?.list, challenges: challenges?.list });
        }).catch(() => {
            if (active) setSections({});
        });
        return () => { active = false; };
    }, [apiPath, curUID]);

    if (curUID === null) return null;
    const challenge = sections?.challenges?.[0];
    const progress = challenge?.delivery_count > 0 ? Math.max(0, Math.min(100, 100 * challenge.current_delivery_count / challenge.delivery_count)) : 0;
    const status = list => <Typography variant="body2" color="text.secondary">
        {tr(sections === null ? "loading" : Array.isArray(list) ? "no_data" : "operation_failed")}
    </Typography>;

    return <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid size={12}>
            <Panel title={tr("dispatch_challenge")} icon={<EmojiEventsRounded color="info" />} to="/challenge">
                {challenge ? <>
                    <Box sx={rowStyle}>
                        <Typography variant="body2">{challenge.title}</Typography>
                        <Typography variant="body2" color="text.secondary">
                            {TSep(challenge.current_delivery_count)} / {TSep(challenge.delivery_count)}
                        </Typography>
                    </Box>
                    <LinearProgress aria-label={tr("progress")} variant="determinate" color="info" value={progress} sx={{ height: 7, borderRadius: 1 }} />
                </> : sections?.challenges ? <Typography variant="body2" color="text.secondary">{tr("dispatch_no_challenge")}</Typography> : status(sections?.challenges)}
            </Panel>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
            <Panel title={tr("dispatch_members")} icon={<PeopleAltRounded color="info" />} to="/member">
                {sections?.members?.length ? sections.members.map(member => <Box key={member.uid} sx={rowStyle}>
                    <UserCard user={member} size="32" />
                    {member.activity?.join_timestamp > 0 && <Typography variant="caption" color="text.secondary">
                        <TimeDelta timestamp={member.activity.join_timestamp * 1000} />
                    </Typography>}
                </Box>) : status(sections?.members)}
            </Panel>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
            <Panel title={tr("dispatch_deliveries")} icon={<LocalShippingRounded color="info" />} to="/delivery">
                {sections?.deliveries?.length ? sections.deliveries.map((delivery, index) => <Box key={delivery.dlogid ?? index} sx={rowStyle}>
                    <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{delivery.cargo}</Typography>
                        <Typography variant="caption" color="text.secondary">
                            {delivery.source_city} → {delivery.destination_city} · {ConvertUnit(userSettings.unit, "km", delivery.distance)}
                        </Typography>
                    </Box>
                    {delivery.user && <UserCard user={delivery.user} size="28" />}
                </Box>) : status(sections?.deliveries)}
            </Panel>
        </Grid>
    </Grid>;
}
