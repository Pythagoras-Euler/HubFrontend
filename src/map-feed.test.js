import { describe, it, expect } from "vitest";
import { mapFeedPoints } from "./map-feed";

describe("ETS2Map player responses", () => {
    const player = {X:-123, Y:456, MpId:12345, PlayerId:7, Name:"Driver"};
    it("renders dictionaries keyed by player ID as well as arrays", () => {
        const points = mapFeedPoints({Data:{7:player}}, ["12345"]);
        expect(points).toEqual(mapFeedPoints({Data:[player]}, [12345]));
        expect(points).toEqual([{x:-123,y:456,color:"#f39621",info:player}]);
    });
    it("keeps nonmembers and valid zero coordinates while excluding corrupt positions", () => {
        const points = mapFeedPoints({Data:[player,{...player,X:0,Y:"0"},null,{},
            {...player,X:null},{...player,Y:Infinity},{...player,X:"bad"}]});
        expect(points.map(p=>[p.x,p.y,p.color])).toEqual([[-123,456,"#158CFB"],[0,0,"#158CFB"]]);
    });
    it("distinguishes a valid empty view from a failed or invalid feed", () => {
        expect(mapFeedPoints({Data:{}})).toEqual([]);
        expect(mapFeedPoints({Data:[]})).toEqual([]);
        for (const payload of [null,{}, {error:"Unavailable"},{Data:null},{Data:"Unavailable"}]) {
            expect(()=>mapFeedPoints(payload)).toThrow("Invalid map feed");
        }
    });
});
