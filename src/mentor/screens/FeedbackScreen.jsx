import React from 'react';
import { Bid } from '../components/Bid.jsx';
import { TokenText, colorSuits } from '../components/TokenText.jsx';

export default function FeedbackScreen({ c }) {
  const { setScreen, order, pos, fb, backList, setSumTid, curName, q, isPlay, next } = c;
  return (
      <>
        <div className="header"><div className="navbar"><span className="back" onClick={backList}>→</span><h1 className="tname">{colorSuits(curName)}</h1><span className="counter">שאלה {pos + 1} מתוך {order.length}</span></div></div>
        <div className="content scroll">
          <div className={fb.ok ? "banner-ok" : "banner-bad"}>{fb.ok ? "נכון! ✔" : "לא נכון ✖"}</div>
          <div className="card">
            <div className="ansrow"><span>{isPlay ? "המהלך שלך:" : "ההכרזה שלך:"}</span> {isPlay ? <TokenText t={fb.bid}/> : <Bid b={fb.bid}/>}</div>
            {!fb.ok && <div className="ansrow"><span>התשובה הנכונה:</span> {isPlay ? <TokenText t={q.answer}/> : <Bid b={q.answer}/>}</div>}
            <h2>הסבר</h2>
            <div className="expl">{isPlay ? <><TokenText t={q.answer}/> · <TokenText t={q.expl}/></> : <><Bid b={q.answer}/> · <TokenText t={q.expl}/></>}</div>
          </div>
          <button className="primary" onClick={next}>{pos + 1 >= order.length ? "סיום הסיבוב" : "שאלה הבאה"}</button>
          <button className="secondary" onClick={() => { setSumTid(q.topic); setScreen("summary"); }}>תקציר הנושא</button>
        </div>
      </>
  );
}
