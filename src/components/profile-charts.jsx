import { useContext, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Box, Card, CardContent, Grid, Typography } from "@mui/material";
import { RouteRounded, LocalGasStationRounded, EuroRounded, AttachMoneyRounded, LocalShippingRounded, PermContactCalendarRounded } from "@mui/icons-material";
import { AppContext } from "../context";
import { makeRequestsAuto, ConvertUnit, TSep } from "../functions";
import StatCard from "./statcard";
import { profileChartWindow, profileChartSeries } from "./profile-chart-data";
import ChartRange from "./chart-range";
import { dispatchIconStyle } from "../dispatch-style";
import { isDeepBlueStyle } from "../ui-styles";
import { deepBlueBadgeStyle, deepBlueNumberStyle } from "../deepblue-style";

export default function ProfileCharts({ userid, extended = false, showLifetime = true, compact = false, days: selectedDays, onDaysChange, windowOverride }) {
    const { apiPath, userSettings, webConfig } = useContext(AppContext);
    const deepblue = isDeepBlueStyle(webConfig);
    const { t: tr } = useTranslation();
    const [localDays, setLocalDays] = useState(30);
    const days = selectedDays === undefined ? localDays : selectedDays;
    const setDays = onDaysChange || setLocalDays;
    const [series, setSeries] = useState(null);
    const [error, setError] = useState(false);
    useEffect(() => {
        let current = true;
        setSeries(null); setError(false);
        const params = new URLSearchParams({ ...(windowOverride || profileChartWindow(days)), sum_up: false });
        if (userid !== undefined && userid !== null && userid !== -1000) params.set("userid", userid);
        makeRequestsAuto([{ url: `${apiPath}/dlog/statistics/chart?${params}`, auth: "prefer" }]).then(([data]) => {
            if (!current) return;
            setError(!Array.isArray(data));
            if (Array.isArray(data)) setSeries(profileChartSeries(data));
        }).catch(() => { if (current) setError(true); });
        return () => { current = false; };
    }, [apiPath, userid, days, windowOverride?.before, windowOverride?.ranges, windowOverride?.interval]);
    const cards = [
        ...(extended ? [["drivers", "chart_new_drivers", <PermContactCalendarRounded />, TSep], ["jobs", "jobs", <LocalShippingRounded />, TSep]] : []),
        ["distance", "distance", <RouteRounded />, value => ConvertUnit(userSettings.unit, "km", value)],
        ["fuel", "fuel", <LocalGasStationRounded />, value => ConvertUnit(userSettings.unit, "l", value)],
        ["euro", "profit_ets2", <EuroRounded />, value => `€${TSep(value)}`],
        ["dollar", "profit_ats", <AttachMoneyRounded />, value => `$${TSep(value)}`],
    ];
    const compactCards = cards.filter(([key]) => ["jobs", "distance", "euro", "dollar"].includes(key) &&
        (key !== "dollar" || series?.activity.dollar));
    return <Box sx={{ mb: 2 }}>
        <ChartRange days={days} onChange={setDays} />
        {!series && <Typography>{tr(error ? "operation_failed" : "loading")}</Typography>}
        {series && compact && <Grid container spacing={2}>
            {compactCards.map(([key, label, icon, format]) => <Grid key={key} size={{ xs: 12, sm: 6, lg: 12 / compactCards.length }}>
                <Card sx={{ height: "100%" }}>
                    <CardContent sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
                        <Box sx={{ minWidth: 0 }}>
                            <Typography variant="body2" color="text.secondary">{tr(label)}</Typography>
                            <Typography component="p" sx={{ fontSize: "1.45rem", fontWeight: 700, overflowWrap: "anywhere", fontVariantNumeric: "tabular-nums", ...(deepblue ? deepBlueNumberStyle : {}) }}>
                                {format(series[key].reduce((sum, value) => sum + (value ?? 0), 0))}
                            </Typography>
                        </Box>
                        <Box sx={{ display: "grid", placeItems: "center", p: 1, borderRadius: 2, ...(deepblue ? deepBlueBadgeStyle : dispatchIconStyle) }}>{icon}</Box>
                    </CardContent>
                </Card>
            </Grid>)}
        </Grid>}
        {series && <Box component={compact ? "details" : "div"} sx={compact ? { mt: 1.5 } : undefined}>
            {compact && <Typography component="summary" variant="body2" sx={{ cursor: "pointer", color: "info.main", mb: 1 }}>{tr("dispatch_show_charts")}</Typography>}
            <Grid container spacing={2}>{cards.map(([key, label, icon, format]) => <Grid key={key} size={{ xs: 12, sm: 6, lg: extended ? 4 : 6 }}>
            <StatCard icon={icon} title={tr(label)} inputs={series[key]} latest={format(series[key].reduce((sum, v) => sum + (v ?? 0), 0))}
                originalInputs={series[key].map(value => value === null ? "-*-*-" : format(value))} xAxis={series.axis}
                emptyText={key === "drivers" ? tr("chart_no_new_drivers") : series.activity[key === "euro" || key === "dollar" ? key : "all"] ? undefined : tr("profile_no_activity")} color={compact ? dispatchIconStyle.color : key === "fuel" ? "#e39a20" : key === "distance" || key === "jobs" ? "#2196f3" : "#2eaa78"} size="small" height="100px" />
        </Grid>)}</Grid></Box>}
        {showLifetime && <Typography variant="subtitle2" sx={{ mt: 2 }}>{tr("profile_lifetime_stats")}</Typography>}
    </Box>;
}
