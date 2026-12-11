import type { ArenaBiomeId, ArenaTacticalMap, ArenaTerrainCell } from "./model.ts";
export type ArenaPoint = { x:number; y:number };
type Terrain = { id:ArenaTerrainCell["terrain"]; passable:boolean; movementCost:number };
type TerrainTuple = readonly [ArenaTerrainCell["terrain"],number,boolean?];
const profiles:Record<ArenaBiomeId,readonly TerrainTuple[]> = {
  foret_boreale:[["forest",1.8],["clearing",1],["stream",2.4],["bog",3.8],["rock",2.8],["cliff",9,false]],
  desert_rouge:[["dune",2.2],["sand",3.2],["oasis",1],["canyon",2.5],["plateau",1.4],["cliff",9,false]],
  toundra:[["snow",2.2],["ice",3.4],["crevasse",9,false],["tundra",1.7],["rock",2.6],["ridge",3]],
  marais:[["reed",2.1],["marsh",3.2],["deep_water",9,false],["island",1],["forest",2.2],["path",1]],
  volcan:[["ash",2.3],["basalt",1.4],["lava",9,false],["crack",9,false],["rock",2.4],["plateau",1.2]],
  cite_ruinee:[["street",1],["building",9,false],["rubble",3.2],["tunnel",1.7],["grove",1.5],["wall",9,false]],
  prairie_florale:[["flower",1],["tall_grass",2.1],["pond",9,false],["hedge",2.7],["grove",1.6],["rock",2.4]],
  haute_montagne:[["slope",3.2],["ridge",2.3],["cliff",9,false],["scree",4],["snow",2.4],["valley",1]],
  jungle:[["canopy",2.4],["clearing",1],["marsh",3.5],["vines",3],["deep_water",9,false],["rock",2.2]],
  littoral:[["coast",1],["shallow_water",3.4],["sea",9,false],["cliff",9,false],["rock",2.5],["dune",1.8]],
  canyon:[["canyon_floor",1],["ledge",3],["cliff",9,false],["dry_river",1.8],["cave",2],["scree",4]],
  plaine_salee:[["salt_crust",1],["brine",9,false],["salt_hill",2.8],["mud",3],["dry_island",1.2],["rock",2.2]]
};
const colors:Record<ArenaTerrainCell["terrain"],string>={forest:"#294b32",clearing:"#91a66b",stream:"#477f87",bog:"#536c4d",rock:"#777c70",path:"#a18a62",dune:"#bd965d",sand:"#d0ad72",oasis:"#477e67",canyon:"#926b4b",plateau:"#a98b62",ice:"#80aebb",snow:"#c5d0ca",crevasse:"#314d5b",tundra:"#81918b",marsh:"#536d62",reed:"#8c9a5d",deep_water:"#315e70",island:"#83956a",lava:"#bb5435",ash:"#66584e",basalt:"#565c5a",crack:"#392f2a",ruins:"#8b887a",rubble:"#6d6c61",street:"#9b927c",tunnel:"#494d48",building:"#4b504d",wall:"#62645c",flower:"#9aab70",tall_grass:"#748e54",pond:"#4a7880",hedge:"#526f43",grove:"#526e43",slope:"#8d8a79",ridge:"#a4a08b",cliff:"#555950",scree:"#77756e",valley:"#8b9b77",canopy:"#34553b",vines:"#657d49",coast:"#c0aa7b",shallow_water:"#5b9299",sea:"#28566b",canyon_floor:"#a07852",ledge:"#91724f",dry_river:"#b28a5d",cave:"#4a4741",salt_crust:"#c2c3ad",brine:"#56787c",salt_hill:"#a9a58b",mud:"#786b56",dry_island:"#9a936f"};
function hash(seed:number,x:number,y:number):number{let n=(seed^Math.imul(x+101,374761393)^Math.imul(y+17,668265263))>>>0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;}
function fade(t:number):number{return t*t*(3-2*t);}
function noise(seed:number,x:number,y:number,scale:number):number{const gx=x/scale,gy=y/scale,x0=Math.floor(gx),y0=Math.floor(gy),tx=fade(gx-x0),ty=fade(gy-y0),a=hash(seed,x0,y0),b=hash(seed,x0+1,y0),c=hash(seed,x0,y0+1),d=hash(seed,x0+1,y0+1),top=a+(b-a)*tx,bottom=c+(d-c)*tx;return top+(bottom-top)*ty;}
export function seedFromText(text:string):number{let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
export function createArenaTacticalMap(biomeId:ArenaBiomeId,seed:number,width=32,height=18):ArenaTacticalMap{
  const w=Math.max(20,Math.min(48,Math.floor(width))),h=Math.max(12,Math.min(32,Math.floor(height)));
  const profile:Terrain[]=profiles[biomeId].map(([id,movementCost,passable])=>({id,movementCost,passable:passable!==false}));
  const ranked=Array.from({length:w*h},(_,i)=>{const x=i%w,y=Math.floor(i/w),b=noise(seed,x,y,5.2),m=noise(seed^0x6d2b79f5,x+17,y-11,2.4);return{x,y,score:b*.54+m*.31+hash(seed^0xa5a5a5a5,x,y)*.15,elevation:Math.round(noise(seed^0x51ed270b,x,y,6.4)*100)};}).sort((a,b)=>a.score-b.score||a.y-b.y||a.x-b.x);
  const cells:ArenaTerrainCell[]=Array(w*h);
  ranked.forEach((p,i)=>{const t=profile[Math.min(profile.length-1,Math.floor(i/ranked.length*profile.length))];cells[p.y*w+p.x]={x:p.x,y:p.y,terrain:t.id,elevation:p.elevation,passable:t.passable,movementCost:t.movementCost};});
  return{seed:seed>>>0,width:w,height:h,cells,terrainTypes:Array.from(new Set(cells.map(c=>c.terrain)))};
}
export function getArenaCell(map:ArenaTacticalMap,x:number,y:number):ArenaTerrainCell|undefined{return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<map.width&&y<map.height?map.cells[y*map.width+x]:undefined;}
export function getNearestPassableCell(map:ArenaTacticalMap,x:number,y:number):ArenaPoint{const tx=Math.max(0,Math.min(map.width-1,Math.round(x))),ty=Math.max(0,Math.min(map.height-1,Math.round(y))),a=map.cells.filter(c=>c.passable);if(!a.length)return{x:Math.floor(map.width/2),y:Math.floor(map.height/2)};return a.reduce((best,c)=>Math.abs(c.x-tx)+Math.abs(c.y-ty)<Math.abs(best.x-tx)+Math.abs(best.y-ty)?c:best,a[0]);}
export function getArenaSpawnPositions(map:ArenaTacticalMap,count:number):ArenaPoint[]{const total=Math.max(0,Math.min(48,Math.floor(count))),cx=(map.width-1)/2,cy=(map.height-1)/2,used=new Set<string>(),out:ArenaPoint[]=[];for(let i=0;i<total;i++){const angle=i/Math.max(1,total)*Math.PI*2,tx=cx+Math.cos(angle)*Math.min(7,map.width*.23),ty=cy+Math.sin(angle)*Math.min(4.5,map.height*.25),available=map.cells.filter(c=>c.passable&&!used.has(c.x+":"+c.y));if(!available.length)break;const p=available.reduce((best,c)=>Math.hypot(c.x-tx,c.y-ty)<Math.hypot(best.x-tx,best.y-ty)?c:best,available[0]);used.add(p.x+":"+p.y);out.push({x:p.x,y:p.y});}return out;}
export function moveArenaTribute(
  map: ArenaTacticalMap,
  from: ArenaPoint,
  random: () => number,
  occupied: readonly ArenaPoint[] = [],
  budget = 5
): ArenaPoint {
  const origin = getNearestPassableCell(map, from.x, from.y);
  const blocked = new Set(occupied.map((point) => point.x + ":" + point.y));
  const originKey = origin.x + ":" + origin.y;
  const distances = new Map<string, number>([[originKey, 0]]);
  const frontier: Array<ArenaPoint & { cost: number }> = [{ ...origin, cost: 0 }];
  const candidates: Array<ArenaPoint & { cost: number; score: number }> = [];

  while (frontier.length > 0) {
    frontier.sort((a, b) => a.cost - b.cost);
    const current = frontier.shift()!;
    const currentKey = current.x + ":" + current.y;
    if (current.cost !== distances.get(currentKey)) continue;

    if (current.cost > 0 && !blocked.has(currentKey)) {
      const distance = Math.hypot(current.x - origin.x, current.y - origin.y);
      candidates.push({
        x: current.x,
        y: current.y,
        cost: current.cost,
        score: distance * 1.25 - current.cost * 0.18
      });
    }

    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (dx === 0 && dy === 0) continue;
        const next = getArenaCell(map, current.x + dx, current.y + dy);
        if (!next?.passable) continue;

        const nextKey = next.x + ":" + next.y;
        if (blocked.has(nextKey)) continue;

        // Une diagonale ne peut pas traverser l'angle de deux obstacles.
        if (dx !== 0 && dy !== 0) {
          const horizontal = getArenaCell(map, current.x + dx, current.y);
          const vertical = getArenaCell(map, current.x, current.y + dy);
          if (!horizontal?.passable || !vertical?.passable) continue;
          if (blocked.has(horizontal.x + ":" + horizontal.y) || blocked.has(vertical.x + ":" + vertical.y)) continue;
        }

        const stepCost = next.movementCost * (dx !== 0 && dy !== 0 ? Math.SQRT2 : 1);
        const cost = current.cost + stepCost;
        if (cost > budget || cost >= (distances.get(nextKey) ?? Infinity)) continue;
        distances.set(nextKey, cost);
        frontier.push({ x: next.x, y: next.y, cost });
      }
    }
  }

  if (candidates.length === 0) return origin;
  candidates.sort((a, b) => b.score - a.score || a.cost - b.cost || a.y - b.y || a.x - b.x);
  const options = candidates.slice(0, Math.min(12, candidates.length));
  const roll = Math.max(0, Math.min(0.999999, random()));
  const selected = options[Math.floor(roll * options.length)];
  return selected ? { x: selected.x, y: selected.y } : origin;
}
export function getArenaTerrainColor(id:ArenaTerrainCell["terrain"]):string{return colors[id]??"#536353";}
