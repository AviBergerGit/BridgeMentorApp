import React from 'react';
import {HandView} from './HandView.jsx';

// Drawn-table positions, clockwise, mapped onto the existing grid-area classes.
const POSITIONS=[['top','north'],['right','east'],['bottom','south'],['left','west']];
const COMPASS=['צפון','מזרח','דרום','מערב']; // clockwise N,E,S,W
const ROLE_LABEL={you:'אתה',partner:'השותף',dummy:'הדומם',declarer:'הכרוז'};
const SUIT={s:'♠',h:'♥',d:'♦',c:'♣'};

export function DefenseDiagram({d,hand}) {
 const own=d.hand||hand;
 const hasDummy=!!(d.dummy||d.dummyRanks);
 const holding=(h,r)=>h?<HandView hand={h} partial/>:<div className="rank-hand" dir="ltr">{r}</div>;
 const block=(dummy)=> !dummy&&d.tableOnly?null:<><h2 className="tv-title">{dummy?'הדומם':d.title||'היד שלך'}</h2>{holding(dummy?d.dummy:own,dummy?d.dummyRanks:d.ranks)}</>;
 const scope=d.scope||(d.ranks?'הסדרה לא צוינה בתרגיל':(own&&Object.keys(own).length===1&&(!d.dummy||Object.keys(d.dummy).length===1)?'בתרגיל מוצגת סדרה אחת בלבד':null));
 // A card already played in the trick, shown on the table next to the seat that
 // played it. Only cards stated in the question are annotated; never guessed.
 // p.g marks a card the question says was played without naming it (e.g.
 // "הכרוז משחק קלף קטן"): a generic, visually distinct chip - never a rank.
 const chip=(p)=><div className="played"><span className={"played-chip"+(p.g?' generic':'')}>{p.s&&<span className={"suit"+((p.s==='h'||p.s==='d')?' red':'')}>{SUIT[p.s]}</span>}{p.g||p.r}</span></div>;
 const addPlayed=(seats,posOf,key)=>{(d.played||[]).forEach(p=>{const pos=posOf(p[key]);if(pos>=0)seats[pos]={...(seats[pos]||{}),played:(seats[pos]&&seats[pos].played)?<div className="played-multi">{seats[pos].played}{chip(p)}</div>:chip(p)};});};

 // Seat assignment. The user is always at the bottom; every other seat rotates
 // around the table so clockwise play order (and relative compass directions)
 // stays correct. Two grounded sources, never invented:
 //  - you + dummySeat: absolute compass directions stated in the question
 //    (explicitly, or derived from a stated direction plus who plays next).
 //  - playOrder: roles clockwise from the leader, when the question fixes the
 //    play sequence but no absolute directions. Labels show roles, not compass.
 // Questions whose seats cannot be derived keep the plain top/bottom layout.
 let seats=null;
 if(d.you&&d.dummySeat){
   const ui=COMPASS.indexOf(d.you);
   // True modulo: (0-3+2)%4 is -1 in JS, which silently dropped North's seat
   // whenever the user was West (d7q4/d7q6 - the missing צפון in Avi's 22/11
   // screenshot).
   const posOf=seat=>((COMPASS.indexOf(seat)-ui+2)%4+4)%4;
   seats={};
   COMPASS.forEach(s=>{seats[posOf(s)]={label:s};});
   seats[posOf(d.you)]={label:d.you,content:block(false)};
   if(hasDummy)seats[posOf(d.dummySeat)]={label:d.dummySeat,content:block(true)};
   // Holdings the question states for the other seats (d7q4/d7q6 name both
   // defenders' clubs): drawn at their compass seat so every direction label
   // anchors to its holding (Avi 22/11: "השאלה והציור לא ברורים" when stated
   // holdings were missing and labels floated). Only holdings the text gives -
   // never invented. unlabeledOthers drops the defenders' direction words (Avi
   // 22/11: "דרום (המילה) גם מיותרת"); הדומם/הכרוז titles still anchor the board.
   if(d.others)for(const[seat,h]of Object.entries(d.others))seats[posOf(seat)]=d.unlabeledOthers?{content:<HandView hand={h} partial/>}:{label:seat,content:<HandView hand={h} partial/>};
   addPlayed(seats,posOf,'seat');
 } else if(d.playOrder){
   const ui=d.playOrder.indexOf('you');
   const posOf=role=>((d.playOrder.indexOf(role)-ui+2)%4+4)%4;
   seats={};
   ['you','partner','dummy','declarer'].forEach(r=>{
     const p=posOf(r);
     if(r==='you')seats[p]={content:block(false)};
     else if(r==='dummy'&&hasDummy)seats[p]={content:block(true)};
     else seats[p]={label:ROLE_LABEL[r]};
   });
   addPlayed(seats,posOf,'role');
 }
 // A compass board whose only content is the player's own hand (no dummy
 // holding, no played card) leaves the direction labels floating around an
 // empty middle with no table to anchor them, and reads as if the seats were
 // jumbled (Avi 22/11, d7q2/d7q3). Fall back to the plain hand view; the
 // directions stay in the question text.
 if(seats&&!hasDummy&&!d.others&&!(d.played&&d.played.length))seats=null;
 const holdingOnly=!!seats&&d.hideEmptyTable&&!(d.played&&d.played.length);
 const sideHand=seats?(seats[1]&&seats[1].content?' hand-east':(seats[3]&&seats[3].content?' hand-west':'')):'';
 // Sparse side holdings spread across the full panel width instead of bunching
 // beside the table (Avi 20/11); a long side hand (5+ cards) keeps the shifted
 // table so it still fits on narrow phones (Avi 18/11).
 const sideHolding=sideHand===' hand-east'?seats[1].content:(sideHand===' hand-west'?seats[3].content:null);
 const sideMax=sideHolding?(d.dummy?Math.max(...['s','h','d','c'].map(k=>((d.dummy[k]||'').length))):(d.dummyRanks?d.dummyRanks.split(/\s+/).length:0)):0;
 const spread=sideHand&&sideMax>0&&sideMax<=4?' spread':'';
 // Symmetric layout (Avi 20/11: "השולחן במרכז", "הכרוז והדומם... מול הדומם";
 // spread to the panel's edges with the table centered, Avi 21/11: "תרווח",
 // "השולחן יהיה באמצע"): a single-line side holding keeps its real seat at the
 // panel's outer edge, the opposite seat at the other edge - declarer opposite
 // dummy. Multi-suit side hands keep the approved full-width spread.
 const sideSuits=sideHolding&&d.dummy?['s','h','d','c'].filter(k=>(d.dummy[k]||'').length).length:0;
 const opp=spread&&((d.dummyRanks&&sideHolding)||sideSuits===1)?' opp':'';
 // A card played from a side seat that shows no hand sits with that seat's
 // label at the outer edge instead of beside the table (Avi 21/11: "תזיז את ה-Q
 // של הכרוז יותר ימינה"), so the table square stays centered - but only when
 // the opposite side of the table is empty; chips on both sides flank the table.
 const sideChip=i=>!!seats&&!bothSides&&(i===1||i===3)&&seats[i]&&!seats[i].content&&seats[i].played&&!(seats[i===1?3:1]&&seats[i===1?3:1].played);
 const gridChip=i=>!!seats&&seats[i]&&seats[i].played&&!sideChip(i);
 // Both side seats hold a hand: the played-card table no longer shares their row (it covered the hands on phone width, Avi 28/11); it sits centred in its own row between the side hands and the player's hand.
 const bothSides=!!seats&&!holdingOnly&&!!((seats[1]&&seats[1].content&&seats[3]&&seats[3].content)||(d.hiddenHands&&((seats[1]&&seats[1].content)||(seats[3]&&seats[3].content))));
 return <div className={'tableview defense-diagram'+(seats?' compass':'')+sideHand+spread+opp+(d.compact?' compact-holding':'')+(d.tightBoard?' tight-board':'')+(holdingOnly?' holding-only':'')+(d.neat?' neat':'')+(bothSides?' both-sides':'')+(bothSides&&d.hiddenHands&&!(seats[1]&&seats[1].content&&seats[3]&&seats[3].content)?' side-beside':'')}>
 {seats?<>{POSITIONS.map(([pos,cl],i)=>{const s=seats[i]||{};const lbl=s.label&&(!d.hiddenHands||s.content)&&<span className="direction">{s.label}</span>;// played chips render beside the table square in the center column (table-row); a label-only top seat groups its label with its chip at the table; a label-only side seat with an empty opposite side takes its chip to the seat (sideChip)
 const topFloat=!holdingOnly&&i===0&&s.label&&!s.content;
 return <div key={pos} className={cl}>{!topFloat&&<div className="seat-main">{lbl}{s.content}{sideChip(i)&&s.played}</div>}</div>;})}{!holdingOnly&&<div className="center"><div className="table-grid"><div/><div className="tg-n">{seats[0]&&seats[0].label&&!seats[0].content&&!d.hiddenHands&&<span className="direction">{seats[0].label}</span>}{seats[0]&&seats[0].played}</div><div/><div className="tg-w">{gridChip(3)&&seats[3].played}</div>{(!d.hideEmptyTable || !!d.played?.length) && <div className="table-square" aria-hidden="true"/>}<div className="tg-e">{gridChip(1)&&seats[1].played}</div><div/><div className="tg-s">{seats[2]&&seats[2].played}</div><div/></div></div>}</>:<>{hasDummy&&block(true)}{!!((d.played&&d.played.length)||d.showTable)&&<div className="plain-trick">{(!d.hideEmptyTable || !!d.played?.length) && <div className="table-square" aria-hidden="true"/>}{(d.played||[]).map((p,i)=><React.Fragment key={i}>{chip(p)}</React.Fragment>)}</div>}{block(false)}</>}
 {/* Avi 21/11: \"אין צורך בשולחן\" - the empty green table square shows only when a played card sits beside it; plain boards with no played card drop the square entirely. */}
 {(scope||d.illustrativeLow)&&<div className="scopenote">{[scope,d.illustrativeLow?'הקלפים הקטנים להמחשה בלבד':null].filter(Boolean).join('; ')}</div>}
 </div>;
}
