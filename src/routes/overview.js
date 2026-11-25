import { memo, useEffect, useState, useContext } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AppContext, CacheContext } from "../context";

import { Grid, Table, TableHead, TableRow, TableBody, TableCell, Card, CardContent, Typography } from "@mui/material";
import { PermContactCalendarRounded, LocalShippingRounded, RouteRounded, EuroRounded, AttachMoneyRounded, LocalGasStationRounded, LeaderboardRounded, DirectionsRunRounded, EmojiPeopleRounded } from "@mui/icons-material";

import SimpleBar from "simplebar-react";

import TimeDelta from "../components/timedelta";
import { isDispatchStyle } from "../dispatch-style";
import DispatchOverview from "../components/dispatch-overview";
import ProfileCharts from "../components/profile-charts";
import UserCard from "../components/usercard";
import NotFound from "./404";
import { normalizeAccountID, isMemberID } from "../account-ids";

import { TSep, ConvertUnit, makeRequestsAuto, getTodayUTC, getMonthUTC } from "../functions";

const Overview = () => {
    const { t: tr } = useTranslation();
    const { apiPath, setUsers, curUID, userSettings, webConfig } = useContext(AppContext);
    const dispatch = isDispatchStyle(webConfig);
    const { cache, setCache } = useContext(CacheContext);

    const { userid } = useParams(); // profile display handling
    const publicID = normalizeAccountID(userid);
    const [linkedProfile, setLinkedProfile] = useState(null);
    const [profileMissing, setProfileMissing] = useState(false);
    const profileUser = linkedProfile?.public_user_id === publicID ? linkedProfile : null;
    const [showProfileModal, setShowProfileModal] = useState(0);
    useEffect(() => {
        setProfileMissing(false);
        setLinkedProfile(null);
        setShowProfileModal(0);
        if (!userid || !apiPath) return;
        if (!isMemberID(publicID)) { setProfileMissing(true); return; }
        let current = true;
        // Public profile links must not depend on the signed-in member directory.
        makeRequestsAuto([{ url: `${apiPath}/user/profile?public_user_id=${publicID}`, auth: "prefer" }]).then(([profile]) => {
            if (!current) return;
            if (profile?.uid !== undefined && !profile.error) {
                setUsers(users => ({ ...users, [profile.uid]: { ...users[profile.uid], ...profile } }));
                setLinkedProfile(profile);
            }
            else setProfileMissing(true);
        });
        return () => { current = false; };
    }, [apiPath, userid]);
    useEffect(() => {
        if (profileUser) setShowProfileModal(2);
    }, [userid, profileUser?.uid]);

    const [leaderboard, setLeaderboard] = useState(cache.overview.leaderboard);
    const [recentVisitors, setRecentVisitors] = useState(cache.overview.recentVisitors);
    const [newestMember, setNewestMember] = useState(cache.overview.newestMember);
    const [latestDelivery, setLatestDelivery] = useState(cache.overview.latestDelivery);

    useEffect(() => {
        return () => {
            setCache(cache => ({
                ...cache,
                overview: {
                    leaderboard,
                    recentVisitors,
                    newestMember,
                    latestDelivery,
                },
            }));
        };
    }, [leaderboard, recentVisitors, newestMember, latestDelivery]);

    useEffect(() => {
        if (curUID === null && dispatch) return;
        async function doLoad() {
            window.loading += 1;

            await makeRequestsAuto([{ url: `${apiPath}`, auth: true }]);

            if (!dispatch) {
                const [nmember, ldelivery] = await makeRequestsAuto([
                    { url: `${apiPath}/member/list?page=1&page_size=1&order_by=join_timestamp&order=desc`, auth: true },
                    { url: `${apiPath}/dlog/list?page=1&page_size=1&order=desc`, auth: true },
                ]);
                if (nmember.list !== undefined) {
                    setNewestMember(nmember.list[0]);
                }
                if (ldelivery.list !== undefined) {
                    setLatestDelivery(ldelivery.list[0]);
                }
            }

            const [lboard, rvisitors] = await makeRequestsAuto([
                { url: `${apiPath}/dlog/leaderboard?page=1&page_size=5&after=` + getMonthUTC() / 1000, auth: true },
                { url: `${apiPath}/member/list?page=1&page_size=5&order_by=last_seen&order=desc`, auth: true },
            ]);
            if (lboard.list !== undefined) {
                let newLeaderboard = [];
                for (let i = 0; i < lboard.list.length; i++) {
                    let row = lboard.list[i];
                    newLeaderboard.push({ user: <UserCard user={row.user} />, points: row.points.total, total_points: row.points.total_no_limit, rank: row.points.rank, total_rank: row.points.rank_no_limit });
                }
                setLeaderboard(newLeaderboard);
            }

            if (rvisitors.list !== undefined) {
                let newRecentVisitors = [];
                for (let i = 0; i < rvisitors.list.length; i++) {
                    let row = rvisitors.list[i];
                    newRecentVisitors.push({ user: <UserCard user={row} />, timestamp: row.activity.last_seen });
                }
                setRecentVisitors(newRecentVisitors);
            }

            window.loading -= 1;
        }
        doLoad();
    }, [apiPath, curUID, dispatch]);

    if (userid && profileMissing) return <NotFound />;
    return (
        <>
            {showProfileModal !== 0 && profileUser && (
                <UserCard
                    key={profileUser.uid}
                    user={profileUser}
                    showProfileModal={showProfileModal}
                    onProfileModalClose={() => {
                        setShowProfileModal(0);
                    }}
                />
            )}
            <ProfileCharts extended showLifetime={false} compact={dispatch} />
            {dispatch && <DispatchOverview />}
            <Grid container spacing={2}>
                {curUID !== null && <>
                {!dispatch && newestMember && latestDelivery && (
                    <>
                        <Grid
                            size={{
                                xs: 12,
                                sm: 12,
                                md: 6,
                                lg: 4,
                            }}>
                            <Card>
                                <CardContent>
                                    <div style={{ display: "flex", flexDirection: "row" }}>
                                        <Typography variant="h5" component="div" sx={{ flexGrow: 1, display: "flex", alignItems: "center" }}>
                                            <EmojiPeopleRounded />
                                            &nbsp;&nbsp;{tr("newest_member")}
                                        </Typography>
                                    </div>
                                    <br></br>
                                    <div style={{ display: "flex", flexDirection: "row" }}>
                                        <Typography variant="h6" component="div" sx={{ flexGrow: 1, display: "flex", alignItems: "center" }}>
                                            <UserCard size="40" user={newestMember} />
                                        </Typography>
                                    </div>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid
                            size={{
                                xs: 12,
                                sm: 12,
                                md: 6,
                                lg: 8,
                            }}>
                            <Card>
                                <CardContent>
                                    <div style={{ display: "flex", flexDirection: "row" }}>
                                        <Typography variant="h5" component="div" sx={{ flexGrow: 1, display: "flex", alignItems: "center" }}>
                                            <LocalShippingRounded />
                                            &nbsp;&nbsp;{tr("latest_delivery")}
                                        </Typography>
                                    </div>
                                    <br></br>
                                    <div style={{ display: "flex", flexDirection: "row" }}>
                                        <Typography variant="h6" component="div" sx={{ flexGrow: 1, display: "flex", alignItems: "center" }}>
                                            {latestDelivery.cargo}: {latestDelivery.source_city} {"->"} {latestDelivery.destination_city} ({ConvertUnit(userSettings.unit, "km", latestDelivery.distance)})
                                        </Typography>
                                        <Typography variant="h6" component="div" sx={{ flexGrow: 1, display: "flex", alignItems: "center", maxWidth: "fit-content" }}>
                                            --- <>{tr("by")}</>&nbsp;&nbsp;
                                            <UserCard size="40" user={latestDelivery.user} />
                                        </Typography>
                                    </div>
                                </CardContent>
                            </Card>
                        </Grid>
                    </>
                )}
                        {(dispatch || (newestMember && latestDelivery)) && leaderboard.length !== 0 && recentVisitors.length != 0 && (
                            <>
                                <Grid
                                    size={{
                                        xs: 12,
                                        sm: 12,
                                        md: 6,
                                        lg: 8,
                                    }}>
                                    <Card>
                                        <CardContent>
                                            <div style={{ display: "flex", flexDirection: "row" }}>
                                                <Typography variant="h5" component="div" sx={{ flexGrow: 1, display: "flex", alignItems: "center" }}>
                                                    <LeaderboardRounded />
                                                    &nbsp;&nbsp;{tr("monthly_leaderboard")}
                                                </Typography>
                                            </div>
                                            <SimpleBar style={{ overflowY: "hidden" }}>
                                                <Table>
                                                    <TableHead>
                                                        <TableRow>
                                                            <TableCell>{tr("driver")}</TableCell>
                                                            <TableCell align="right">{tr("points")}</TableCell>
                                                            <TableCell align="left">{tr("rank_1_month")}</TableCell>
                                                            <TableCell align="right">{tr("points")}</TableCell>
                                                            <TableCell align="left">{tr("rank_all_time")}</TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {leaderboard.map((row, idx) => {
                                                            return (
                                                                <TableRow key={`leaderboard-${idx}`}>
                                                                    <TableCell>{row.user}</TableCell>
                                                                    <TableCell align="right">{row.points}</TableCell>
                                                                    <TableCell align="left">#{row.rank}</TableCell>
                                                                    <TableCell align="right">{row.total_points}</TableCell>
                                                                    <TableCell align="left">#{row.total_rank}</TableCell>
                                                                </TableRow>
                                                            );
                                                        })}
                                                    </TableBody>
                                                </Table>
                                            </SimpleBar>
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid
                                    size={{
                                        xs: 12,
                                        sm: 12,
                                        md: 6,
                                        lg: 4,
                                    }}>
                                    <Card>
                                        <CardContent>
                                            <div style={{ display: "flex", flexDirection: "row" }}>
                                                <Typography variant="h5" component="div" sx={{ flexGrow: 1, display: "flex", alignItems: "center" }}>
                                                    <DirectionsRunRounded />
                                                    &nbsp;&nbsp;{tr("recent_visitors")}
                                                </Typography>
                                            </div>
                                            <SimpleBar style={{ overflowY: "hidden" }}>
                                                <Table>
                                                    <TableHead>
                                                        <TableRow>
                                                            <TableCell>{tr("user")}</TableCell>
                                                            <TableCell align="right">{tr("last_seen")}</TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {recentVisitors.map((row, idx) => {
                                                            return (
                                                                <TableRow key={`recent-visitors-${idx}`}>
                                                                    <TableCell>{row.user}</TableCell>
                                                                    <TableCell align="right">
                                                                        <TimeDelta key={`${+new Date()}`} timestamp={row.timestamp * 1000} />
                                                                    </TableCell>
                                                                </TableRow>
                                                            );
                                                        })}
                                                    </TableBody>
                                                </Table>
                                            </SimpleBar>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            </>
                        )}
                </>}
            </Grid>
        </>
    );
};

export default Overview;
