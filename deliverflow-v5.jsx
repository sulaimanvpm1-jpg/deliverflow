import React from "react";
import { useState, useEffect, useRef, useCallback } from "react";

/* BUILD: 2026-04-29-002 */
/* 
   DeliverFlow v5.6 - Settings, server sign-in, vehicles, daily vehicle choice, true last location. v5.4 - POS payment with authentication code; blue design + Kuwait-time sky + live clock, 3D tiles (Dec 2026). Previous version: deliverflow-v3.jsx
   Admin: Upload PDF -> Parse Orders -> Assign Driver
   Driver: Arrive at Warehouse -> Scan/Confirm Orders -> Deliver
 */

// ============================================================
// SECTION 1: GLOBAL STYLES & CONSTANTS
// Lines: PULSE_CSS, FONT, color palette CSS variables
// ============================================================
const PULSE_CSS = `@keyframes pulse { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(1.5);opacity:0.7} } @keyframes spin { to { transform:rotate(360deg); } }`;
// System fonts — SF Pro on iOS/Mac, Google Sans on Android, Segoe UI on Windows
const FONT = `
  :root { font-synthesis: none; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
  * { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif; }
`;

/*  Drivers  */
// ============================================================
// SECTION 2: CONFIGURATION DATA
// Lines: DRIVERS, STORE_ADMINS, AMTEL_VEHICLES, STORES, KUWAIT_AREAS
// ============================================================
const DRIVERS = [
  { id:"asif",      name:"Asif",      avatar:"AS", phone:"+96555001001", status:"active",   vehicleType:"Car",  vehicleNo:"KWT 12345", licenseNo:"DL-2021-001", nationality:"Indian",    joinDate:"2023-01-15", daftarExpiry:"2026-08-01" },
  { id:"jasir",     name:"Jasir",     avatar:"JA", phone:"+96555001002", status:"active",   vehicleType:"Van",  vehicleNo:"KWT 67890", licenseNo:"DL-2020-042", nationality:"Pakistani", joinDate:"2022-06-10", daftarExpiry:"2026-11-15" },
  { id:"prathyush", name:"Prathyush", avatar:"PR", phone:"+96555001003", status:"active",   vehicleType:"Bike", vehicleNo:"KWT 11223", licenseNo:"DL-2022-018", nationality:"Indian",    joinDate:"2024-03-01", daftarExpiry:"2025-12-31" },
  { id:"iqbal",     name:"Iqbal",     avatar:"IQ", phone:"+96555001004", status:"active",   vehicleType:"Car",  vehicleNo:"KWT 44556", licenseNo:"DL-2019-077", nationality:"Pakistani", joinDate:"2021-09-20", daftarExpiry:"2027-03-10" },
];


const STORE_ADMINS = [
  { id:"trikart",  name:"Trikart Admin",  avatar:"TK", store:"Trikart Online",  password:"" },
  { id:"webstore", name:"Webstore Admin", avatar:"WS", store:"Webstore Online", password:"" },
  { id:"restore",  name:"ReStore Admin",  avatar:"RS", store:"ReStore Online",  password:"" },
  { id:"gadgetpro", name:"GadgetPro Admin", avatar:"GP", store:"GadgetPro Online", password:"" },
];

const AMTEL_VEHICLES = [
  { brand:"Toyota",  model:"Corolla",  plate:"12190", color:"White", type:"Car" },
  { brand:"Nissan",  model:"Sunny",    plate:"26862", color:"White", type:"Car" },
  { brand:"Nissan",  model:"Sunny",    plate:"42041", color:"Brown", type:"Car" },
  { brand:"Toyota",  model:"Ace Lite", plate:"88698", color:"White", type:"Van" },
  { brand:"Nissan",  model:"Sunny",    plate:"90066", color:"White", type:"Car" },
  { brand:"Renault", model:"Doker",    plate:"98208", color:"White", type:"Van" },
];


/*  Pre-parsed orders from the uploaded PDF (Asif's real data)  */
const PDF_SAMPLE_ORDERS = [
  // ReStore Online
  { invoiceNo:"1163294", onlineOrderNo:"", customer:"ishbilia customer",    phone:"56534882",     address:"ishbilia, h-62",                                                store:"ReStore Online",  total:9.90,  paymentType:"Cash",           status:"pending", driverId:null, scanned:false, date:"21/3/2026" },
  { invoiceNo:"1163295", onlineOrderNo:"", customer:"West Abdullah customer",phone:"53331787",     address:"west abdullah al mubarak, b-5, st-509, h-1",                   store:"ReStore Online",  total:9.90,  paymentType:"Cash",           status:"pending", driverId:null, scanned:false, date:"21/3/2026" },
  { invoiceNo:"1163296", onlineOrderNo:"", customer:"Sheril Quiapo",         phone:"639163883129", address:"Sulaibikhat, 4 street 112, floor 1, flat 7, build 89",          store:"ReStore Online",  total:12.90, paymentType:"Cash",           status:"pending", driverId:null, scanned:false, date:"21/3/2026" },
  // Trikart Online
  { invoiceNo:"1163258", onlineOrderNo:"75283",  customer:"Muna Salem",         phone:"+96566981955", address:"Block 2 street 204 building 241, Saad Al Abdullah City, Al Jahra", store:"Trikart Online",  total:44.90, paymentType:"Cash",           status:"pending", driverId:null, scanned:false, date:"20/3/2026" },
  { invoiceNo:"1163270", onlineOrderNo:"75322",  customer:"Bezel Sanchez",      phone:"+96567761300", address:"block 7 st.50 House 44 Sabah Al Nasser, Farwaniya",            store:"Trikart Online",  total:9.90,  paymentType:"Cash",           status:"pending", driverId:null, scanned:false, date:"21/3/2026" },
  { invoiceNo:"1163280", onlineOrderNo:"75347",  customer:"Sandeep KG",         phone:"+96599824464", address:"Building 1082, Floor 2, Room 6, Street 200, Block 2, Jleeb Al Shyoukh", store:"Trikart Online", total:7.90, paymentType:"Cash",  status:"pending", driverId:null, scanned:false, date:"21/3/2026" },
  { invoiceNo:"1163304", onlineOrderNo:"75360",  customer:"Dimuth Gayan",       phone:"50792337",     address:"Blok 3 Road 1 Staret 4, Firdous, Al Ahmadi",                  store:"Trikart Online",  total:9.80,  paymentType:"Cash",           status:"pending", driverId:null, scanned:false, date:"21/3/2026" },
  { invoiceNo:"1163306", onlineOrderNo:"75372",  customer:"Hamad Alhajri",      phone:"+96596693118", address:"43, Qairawan, Al Asimah",                                     store:"Trikart Online",  total:275.29,paymentType:"Deema",          status:"pending", driverId:null, scanned:false, date:"21/3/2026" },
  { invoiceNo:"1163327", onlineOrderNo:"3662",   customer:"Salman Aldaihani",   phone:"+96541093265", address:"منطقة الفردوس قطعة5 جادة9 منزل3, Farwaniya",                 store:"Trikart Online",  total:34.90, paymentType:"KNET",           status:"pending", driverId:null, scanned:false, date:"21/3/2026" },
  { invoiceNo:"1163334", onlineOrderNo:"75394",  customer:"Hamed Aleid",        phone:"+96550411114", address:"Block 6 st 621 house 499, South Abdullah Mubarak, Farwaniya", store:"Trikart Online",  total:15.00, paymentType:"VISA/Mastercard", status:"pending", driverId:null, scanned:false, date:"21/3/2026" },
  // Webstore Online
  { invoiceNo:"1163036", onlineOrderNo:"462565", customer:"Webstore Customer 1",phone:"50462565",     address:"KHAITHAN, B4, S86, CGC MEN HOSTAL",                           store:"Webstore Online", total:15.00, paymentType:"Cash",           status:"pending", driverId:null, scanned:false, date:"17/3/2026" },
  { invoiceNo:"1163142", onlineOrderNo:"26675",  customer:"Eman Nasser",        phone:"+96598000368", address:"ishbelya block4 street410 house28, Farwaniya",                store:"Webstore Online", total:7.00,  paymentType:"Tabby",          status:"pending", driverId:null, scanned:false, date:"18/3/2026" },
  { invoiceNo:"1163182", onlineOrderNo:"26688",  customer:"Muneer",             phone:"+96597556848", address:"Sabah Al Nasser, B1, Jamiya Kabeer, Haya Restaurant",         store:"Webstore Online", total:10.00, paymentType:"Cash",           status:"pending", driverId:null, scanned:false, date:"19/3/2026" },
  { invoiceNo:"1163192", onlineOrderNo:"26632",  customer:"Ayoun",              phone:"50710137",     address:"B1, S9, H282 - EXCHANGE ZERO AMOUNT",                         store:"Webstore Online", total:8.00,  paymentType:"Exchange",       status:"pending", driverId:null, scanned:false, date:"19/3/2026" },
  { invoiceNo:"1163195", onlineOrderNo:"26700",  customer:"Sadish",             phone:"+96560349863", address:"Ferdous, B9, S10, Ferdous, Al Ahmadi",                        store:"Webstore Online", total:9.90,  paymentType:"Cash",           status:"pending", driverId:null, scanned:false, date:"19/3/2026" },
  { invoiceNo:"1163199", onlineOrderNo:"26696",  customer:"Jothish",            phone:"+96566941944", address:"Amghara Industrial, B2, Al Jahra",                            store:"Webstore Online", total:10.00, paymentType:"Cash",           status:"pending", driverId:null, scanned:false, date:"19/3/2026" },
  { invoiceNo:"1163279", onlineOrderNo:"26721",  customer:"Fatima Almutwaa",    phone:"+96566515665", address:"Old Jahra block 1 street 1 house 22, Jahra",                  store:"Webstore Online", total:26.90, paymentType:"Tap/KNET",       status:"pending", driverId:null, scanned:false, date:"21/3/2026" },
  { invoiceNo:"1163308", onlineOrderNo:"26738",  customer:"Amith Kumar",        phone:"+96599631623", address:"Abbasiya, B4, S11, Bldng 7, Jleeb Al-Shuyoukh",              store:"Webstore Online", total:10.00, paymentType:"Cash",           status:"pending", driverId:null, scanned:false, date:"21/3/2026" },
  { invoiceNo:"1163309", onlineOrderNo:"26737",  customer:"Faras Raz",          phone:"+96567074725", address:"Amghara, Next Gate No 4 Main St, Al Jahra",                   store:"Webstore Online", total:24.90, paymentType:"Cash",           status:"pending", driverId:null, scanned:false, date:"21/3/2026" },
  { invoiceNo:"1163311", onlineOrderNo:"26733",  customer:"Vijay Raghavan",     phone:"+96565068433", address:"Sulaibiya, B8, Sulaibiya",                                    store:"Webstore Online", total:10.00, paymentType:"Cash",           status:"pending", driverId:null, scanned:false, date:"21/3/2026" },
  { invoiceNo:"1163312", onlineOrderNo:"26734",  customer:"Anvar",              phone:"+96566140898", address:"Abbasiya, B4, S13, Nour Al Aqsa Bldng, Jleeb Al-Shuyoukh",   store:"Webstore Online", total:12.90, paymentType:"Cash",           status:"pending", driverId:null, scanned:false, date:"21/3/2026" },
  { invoiceNo:"1163314", onlineOrderNo:"26735",  customer:"Anurag Thapa",       phone:"+97797087708", address:"Jaber Al Ahmed, B5, S500, H22",                               store:"Webstore Online", total:9.90,  paymentType:"Cash",           status:"pending", driverId:null, scanned:false, date:"21/3/2026" },
  { invoiceNo:"1163316", onlineOrderNo:"26731",  customer:"Remya P",            phone:"+91996141214", address:"Sabah Al Nasser, B6, S201",                                   store:"Webstore Online", total:14.90, paymentType:"Cash",           status:"pending", driverId:null, scanned:false, date:"21/3/2026" },
  { invoiceNo:"1163320", onlineOrderNo:"26741",  customer:"Ajmeer Khan",        phone:"+96565130378", address:"Naseem, B1, S31, H4",                                         store:"Webstore Online", total:10.00, paymentType:"Cash",           status:"pending", driverId:null, scanned:false, date:"21/3/2026" },
  { invoiceNo:"1163321", onlineOrderNo:"26742",  customer:"Hussan Kutty",       phone:"+96566346357", address:"Abbasiya, B4, S18, Near High Land Hotel",                     store:"Webstore Online", total:10.00, paymentType:"Cash",           status:"pending", driverId:null, scanned:false, date:"21/3/2026" },
  { invoiceNo:"1163325", onlineOrderNo:"26747",  customer:"A Obaid",            phone:"+96565952621", address:"Old Jahra block 5 street 1 line 1 avenue 9, House 108",       store:"Webstore Online", total:40.90, paymentType:"Tabby",          status:"pending", driverId:null, scanned:false, date:"21/3/2026" },
];

/*  Brand-accurate payment colors  */
// Payment Badge config — solid filled style (matching design photo)
// ============================================================
// SECTION 3: PAYMENT SYSTEM
// Lines: PAYMENT_CFG, PAYMENT_COLORS, PaymentBadge component
// ============================================================
const PAYMENT_CFG = {
  "Cash":           { color:"#fff",     bg:"#0B7A54",  border:"#0B7A54",  label:"Cash"         },
  "COD":            { color:"#fff",     bg:"#0B7A54",  border:"#0B7A54",  label:"Cash"         },
  "KNET":           { color:"#fff",     bg:"#1B3A8C",  border:"#1B3A8C",  label:"K NET"        },
  "VISA/Mastercard":{ color:"#fff",     bg:"#1E2D6B",  border:"#1E2D6B",  label:"VISA / MC"    },
  "Tabby":          { color:"#1A1A1A",  bg:"#0B7A54",  border:"#0B7A54",  label:"Tabby"        },
  "Taly":           { color:"#fff",     bg:"#1A1F2E",  border:"#2D6FD4",  label:"Taly"         },
  "Deema":          { color:"#fff",     bg:"#C0596A",  border:"#C0596A",  label:"Deema"        },
  "GoCollect":      { color:"#fff",     bg:"#E8003D",  border:"#E8003D",  label:"GoCollect"    },
  "POS":            { color:"#fff",     bg:"#0F6E84",  border:"#0F6E84",  label:"POS"          },
  "Trikart Link":   { color:"#fff",     bg:"#6366F1",  border:"#6366F1",  label:"🔗 Trikart"   },
  "WAMD":           { color:"#F5C518",  bg:"#1B2B4B",  border:"#F5C518",  label:"WAMD"         },
  "Tap/KNET":       { color:"#fff",     bg:"#1B3A8C",  border:"#1B3A8C",  label:"Tap / KNET"   },
  "Exchange":       { color:"#fff",     bg:"#5B6270",  border:"#5B6270",  label:"🔄 Exchange"  },
  "Link Payment":   { color:"#fff",     bg:"#6366F1",  border:"#6366F1",  label:"🔗 Link"      },
  "Tabby (Link)":   { color:"#1A1A1A",  bg:"#0B7A54",  border:"#0B7A54",  label:"Tabby"        },
  "Tamara":         { color:"#fff",     bg:"#9333EA",  border:"#9333EA",  label:"Tamara"       },
  "Pre-Paid":       { color:"#fff",     bg:"#0B7A54",  border:"#0B7A54",  label:"Pre-Paid"     },
};
// Fallback colour map (used where only a hex colour is needed)
const PAYMENT_COLORS = Object.fromEntries(Object.entries(PAYMENT_CFG).map(e => [e[0],e[1].bg]));

/*  Payment Badge component — solid filled pills  */
const PaymentBadge = ({ payType, small }) => {
  // Exact match first, then fuzzy fallback for DB variants
  let cfg = PAYMENT_CFG[payType];
  if (!cfg && payType) {
    const l = payType.toLowerCase();
    if (l.includes("taly"))        cfg = PAYMENT_CFG["Taly"];
    else if (l.includes("cash") || l.includes("basic") || l.includes("cod")) cfg = PAYMENT_CFG["Cash"];
    else if (l.includes("knet") || l.includes("k net")) cfg = PAYMENT_CFG["KNET"];
    else if (l.includes("tabby"))  cfg = PAYMENT_CFG["Tabby"];
    else if (l.includes("deema"))  cfg = PAYMENT_CFG["Deema"];
    else if (l.includes("wamd"))   cfg = PAYMENT_CFG["WAMD"];
    else if (l.includes("visa") || l.includes("mastercard")) cfg = PAYMENT_CFG["VISA/Mastercard"];
    else if (l.includes("exchange")) cfg = PAYMENT_CFG["Exchange"];
    else if (l.includes("collect")) cfg = PAYMENT_CFG["GoCollect"];
    else if (l.includes("trikart")) cfg = PAYMENT_CFG["Trikart Link"];
    else if (l.includes("tamara")) cfg = PAYMENT_CFG["Tamara"];
  }
  if (!cfg) cfg = { color:"#fff", bg:"rgba(17,19,23,.195)", border:"rgba(17,19,23,.35)", label: payType || "—" };
  const fs = small ? 10 : 11;
  const px = small ? "3px 9px" : "4px 12px";
  return (
    <span style={{
      background: cfg.bg,
      color: cfg.color,
      border: "1.5px solid " + cfg.border,
      borderRadius: 20,
      padding: px,
      fontSize: fs,
      fontWeight: 700,
      fontFamily: "-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',sans-serif",
      whiteSpace: "nowrap",
      letterSpacing: (payType||"").includes("KNET") ? 0.5 : 0,
      display: "inline-block",
    }}>
      {cfg.label}
    </span>
  );
};

// ============================================================
// SECTION 4: SOUND EFFECTS & SHARED UTILITIES
// Lines: playSound, uid, detectArea, STATUS_CFG, Badge, Pill, Toast
// ============================================================
/*  Sound effects (Web Audio API - no external files)  */
// Persistent audio context - created on first user gesture
var _audioCtx = null;
function getAudioCtx() {
  if (!_audioCtx) {
    try { _audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e) {}
  }
  if (_audioCtx && _audioCtx.state === "suspended") {
    _audioCtx.resume().catch(function(){});
  }
  return _audioCtx;
}
// Wake up audio context on any user interaction
document.addEventListener("click", function() { getAudioCtx(); }, { once: false, passive: true });
document.addEventListener("touchstart", function() { getAudioCtx(); }, { once: false, passive: true });

function playSound(sndType) {
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (sndType === "success") {
      // Two-tone ascending chime:  order found / collected
      [[660, 0, 0.12], [880, 0.13, 0.18], [1100, 0.26, 0.22]].forEach(function(note) {
        var freq = note[0], delay = note[1], dur = note[2];
        const o = ctx.createOscillator(); const g = ctx.createGain();
        o.connect(g); g.connect(ctx.destination);
        o.type = "sine"; o.frequency.value = freq;
        g.gain.setValueAtTime(0, now + delay);
        g.gain.linearRampToValueAtTime(0.28, now + delay + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
        o.start(now + delay); o.stop(now + delay + dur + 0.05);
      });
    } else if (sndType === "collect") {
      // Satisfying double-beep: 📦 confirmed collection
      [[523, 0, 0.1], [784, 0.12, 0.18]].forEach(function(note) {
        var freq = note[0], delay = note[1], dur = note[2];
        const o = ctx.createOscillator(); const g = ctx.createGain();
        o.connect(g); g.connect(ctx.destination);
        o.type = "triangle"; o.frequency.value = freq;
        g.gain.setValueAtTime(0, now + delay);
        g.gain.linearRampToValueAtTime(0.35, now + delay + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
        o.start(now + delay); o.stop(now + delay + dur + 0.05);
      });
    } else if (sndType === "error") {
      // Low descending buzz:  wrong driver / not found
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.type = "sawtooth"; o.frequency.setValueAtTime(300, now);
      o.frequency.linearRampToValueAtTime(150, now + 0.25);
      g.gain.setValueAtTime(0.3, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      o.start(now); o.stop(now + 0.3);
    } else if (sndType === "bulk") {
      // Rising sweep:  bulk collect all
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.type = "sine"; o.frequency.setValueAtTime(440, now);
      o.frequency.exponentialRampToValueAtTime(1320, now + 0.4);
      g.gain.setValueAtTime(0.25, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      o.start(now); o.stop(now + 0.5);
    } else if (sndType === "notify") {
      // Admin notification chime - gentle two-tone
      [[880, 0, 0.12],[1100, 0.15, 0.15]].forEach(function(note) {
        var freq = note[0], delay = note[1], dur = note[2];
        const o = ctx.createOscillator(); const g = ctx.createGain();
        o.connect(g); g.connect(ctx.destination);
        o.type = "sine"; o.frequency.value = freq;
        g.gain.setValueAtTime(0, now+delay);
        g.gain.linearRampToValueAtTime(0.2, now+delay+0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now+delay+dur);
        o.start(now+delay); o.stop(now+delay+dur+0.05);
      });
    } else if (sndType === "help") {
      // Urgent SOS-style alert: 3 rapid high-low pulses
      [[1200,0,0.08],[600,0.1,0.08],[1200,0.2,0.08],[600,0.3,0.08],[1200,0.4,0.12]].forEach(function(note) {
        var freq=note[0], delay=note[1], dur=note[2];
        const o = ctx.createOscillator(); const g = ctx.createGain();
        o.connect(g); g.connect(ctx.destination);
        o.type = "square"; o.frequency.value = freq;
        g.gain.setValueAtTime(0, now+delay);
        g.gain.linearRampToValueAtTime(0.3, now+delay+0.01);
        g.gain.exponentialRampToValueAtTime(0.001, now+delay+dur);
        o.start(now+delay); o.stop(now+delay+dur+0.02);
      });
    }
  } catch(e) { /* Audio not supported */ }
}
// Payment types that require NO cash collection from driver
const NO_COLLECT_PAYMENTS = ["Exchange","Tabby","Taly","Deema","KNET","VISA/Mastercard","Tap/KNET"];
const isExchange = p => p === "Exchange";
// v5.4: POS (card machine) payments. The 6-character AUTH CODE from the merchant copy is kept
// inside the order note as "POS Auth: 164679", so no database change is needed.
const DF_POS_RE = /(^|\| )POS Auth: ([A-Z0-9]{6})(?= \||$)/;
function dfCleanAuth(v) { return String(v || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6); }
function dfPosAuth(o) {
  if (!o || o.paymentType !== "POS") return "";
  var m = DF_POS_RE.exec(o.note || "");
  return m ? m[2] : "";
}
function dfNoteWithoutAuth(note) { return String(note || "").replace(DF_POS_RE, "").replace(/^ \| /, ""); }
function dfNoteWithAuth(note, code) {
  var rest = dfNoteWithoutAuth(note);
  return "POS Auth: " + code + (rest ? " | " + rest : "");
}
// v5.4: the extra amount is read back from the note, because only the note is stored in the database.
const DF_EXTRA_RE = /(?:^|\| )Extra collected: KD (\d+(?:\.\d+)?)(?= \||$)/;
function dfExtraFromNote(note) { var m = DF_EXTRA_RE.exec(note || ""); return m ? Number(m[1]) : 0; }
function dfNoteWithoutExtra(note) { return String(note || "").replace(DF_EXTRA_RE, "").trim(); }
// v5.4: one place that decides where the money of an order belongs, used by every report.
// A split order ("Split: Cash KD 5.000 + GoCollect KD 10.000") is divided between cash and its link;
// the link part is the rest of the order total, so the parts always add up to the total.
const DF_PAY_KEYS = ["cash","knet","visa","pos","deema","tabby","taly","gocollect","trikart","wamd","other"];
function dfPayKey(p) {
  var l = String(p || "").toLowerCase();
  if (l === "cash" || l === "cod") return "cash";
  if (l === "pos") return "pos";
  if (l.includes("knet")) return "knet";
  if (l.includes("visa") || l.includes("mastercard")) return "visa";
  if (l.includes("deema")) return "deema";
  if (l.includes("tabby")) return "tabby";
  if (l.includes("taly")) return "taly";
  if (l.includes("gocollect")) return "gocollect";
  if (l.includes("trikart")) return "trikart";
  if (l.includes("wamd")) return "wamd";
  return "other";
}
function dfPaySums(list) {
  var out = { total:0 };
  DF_PAY_KEYS.forEach(function(k) { out[k] = 0; });
  list.forEach(function(o) {
    var total = Number(o.total) || 0;
    var m = /^Split: Cash KD ([\d.]+) \+ (.+?) KD [\d.-]+$/.exec(o.paymentType || "");
    out.total += total;
    if (m) {
      var cash = Math.min(Number(m[1]) || 0, total);
      out.cash += cash;
      out[dfPayKey(m[2])] += total - cash;
    } else out[dfPayKey(o.paymentType)] += total;
  });
  return out;
}
const STORES = ["All Stores","ReStore Online","Trikart Online","Webstore Online","GadgetPro Online"];
const KUWAIT_AREAS = [
  ["south abdullah mubarak","Abdullah Al-Mubarak"],
  ["north west sulaibikhat","North West Sulaibikhat"],
  ["sulaibiya agricultural","Sulaibiya Agricultural Area"],
  ["saad al abdullah city","Saad Al Abdullah"],
  ["abdullah al-mubarak","Abdullah Al-Mubarak"],
  ["abdullah al mubarak","Abdullah Al-Mubarak"],
  ["south doha qairawan","South Doha / Qairawan"],
  ["shuwaikh industrial","Shuwaikh Industrial Area"],
  ["abdullah al salem","Abdulla Al-Salem"],
  ["nahda sulaibikhat","Nahda / East Sulaibikhat"],
  ["ardiya industrial","Ardiya Industrial Area"],
  ["jleeb al-shuyoukh","Jleeb Al-Shuyoukh"],
  ["jleeb al shuyoukh","Jleeb Al-Shuyoukh"],
  ["mubarak al-kabeer","Mubarak Al-Kabeer"],
  ["mubarak al kabeer","Mubarak Al-Kabeer"],
  ["abdulla al-salem","Abdulla Al-Salem"],
  ["abdulla al salem","Abdulla Al-Salem"],
  ["airport district","Airport District"],
  ["east sulaibikhat","Nahda / East Sulaibikhat"],
  ["jahra industrial","Jahra Industrial Area"],
  ["jawaher al wafra","Jawaher Al Wafra"],
  ["jleeb al shyoukh","Jleeb Al-Shuyoukh"],
  ["saad al-abdullah","Saad Al Abdullah"],
  ["saad al abdullah","Saad Al Abdullah"],
  ["abdulla mubarak","Abdullah Al-Mubarak"],
  ["abu al hasaniya","Abu Al Hasaniya"],
  ["ardiya herafiya","Ardiya Herafiya"],
  ["sabah al-nasser","Sabah Al-Nasser"],
  ["sabah al nasser","Sabah Al-Nasser"],
  ["fahad al-ahmad","Fahad Al-Ahmad"],
  ["fahad al ahmad","Fahad Al-Ahmad"],
  ["maidan hawalli","Maidan Hawalli"],
  ["maidan hawally","Maidan Hawalli"],
  ["jaber al-ahmad","Jaber Al-Ahmad"],
  ["jaber al ahmad","Jaber Al-Ahmad"],
  ["mubarak kabeer","Mubarak Al-Kabeer"],
  ["sabah al-ahmad","Sabah Al-Ahmad"],
  ["sabah al ahmad","Sabah Al-Ahmad"],
  ["sabah al-salem","Sabah Al Salem"],
  ["sabah al salem","Sabah Al Salem"],
  ["south sabahiya","South Sabahiya"],
  ["abdullah port","Abdullah Port"],
  ["saad abdullah","Saad Al Abdullah"],
  ["shuwaikh port","Shuwaikh Port"],
  ["abu hasaniya","Abu Al Hasaniya"],
  ["ali as-salim","Ali As-Salim"],
  ["ali as salim","Ali As-Salim"],
  ["ali al salim","Ali As-Salim"],
  ["bnaid al-qar","Bnaid Al-Qar"],
  ["bnaid al qar","Bnaid Al-Qar"],
  ["jaber al-ali","Jaber Al-Ali"],
  ["jaber al ali","Jaber Al-Ali"],
  ["abu futaira","Abu Futaira"],
  ["jaber ahmed","Jaber Al-Ahmad"],
  ["new khairan","New Khairan City"],
  ["south surra","South Surra"],
  ["sulaibikhat","Sulaibikhat"],
  ["kuwait city","Kuwait City"],
  ["abu halifa","Abu Halifa"],
  ["south doha","South Doha / Qairawan"],
  ["rumaithiya","Rumaithiya"],
  ["old jahra","Jahra"],
  ["doha port","Doha Port"],
  ["farwaniya","Farwaniya"],
  ["new wafra","New Wafra"],
  ["nuwaiseeb","Nuwaiseeb"],
  ["sulaibiya","Sulaibiya"],
  ["adailiya","Adailiya"],
  ["ashbelya","Ashbelya"],
  ["ashbilya","Ashbelya"],
  ["isbiliya","Ashbelya"],
  ["ishbilya","Ashbelya"],
  ["ishbilia","Ashbelya"],
  ["ishbelya","Ashbelya"],
  ["fahaheel","Fahaheel"],
  ["funaitis","Funaitis"],
  ["khaithan","Khaitan"],
  ["khaldiya","Khaldiya"],
  ["mansriya","Mansriya"],
  ["qairawan","Qairawan"],
  ["sabahiya","Sabahiya"],
  ["shuwaikh","Shuwaikh"],
  ["andalus","Andalus"],
  ["amghara","Amghara"],
  ["isbilya","Ashbelya"],
  ["isbelya","Ashbelya"],
  ["bneidar","Bneidar"],
  ["dhajeej","Dhajeej"],
  ["firdous","Firdous"],
  ["ferdous","Firdous"],
  ["granada","Granada (Kuwait)"],
  ["hawally","Hawally"],
  ["hawalli","Hawally"],
  ["jabriya","Jabriya"],
  ["khairan","Khairan"],
  ["khaitan","Khaitan"],
  ["mahbula","Mahbula"],
  ["mishref","Mishref"],
  ["mishrif","Mishref"],
  ["nasseem","Nasseem"],
  ["omariya","Omariya"],
  ["qadsiya","Qadsiya"],
  ["qurtuba","Qurtuba"],
  ["salmiya","Salmiya"],
  ["shamiya","Shamiya"],
  ["shuaiba","Shuaiba (North & South)"],
  ["shuhada","Shuhada"],
  ["yarmouk","Yarmouk"],
  ["abdali","Abdali"],
  ["ahmadi","Ahmadi"],
  ["qurain","Qurain"],
  ["qusour","Qusour"],
  ["riggae","Riggae"],
  ["ardiya","Ardiya"],
  ["egaila","Egaila"],
  ["fintas","Fintas"],
  ["hadiya","Hadiya"],
  ["hittin","Hittin"],
  ["jileia","Jileia"],
  ["kaifan","Kaifan"],
  ["mangaf","Mangaf"],
  ["mirgab","Mirgab"],
  ["misila","Misila"],
  ["nahdha","Nahdha"],
  ["naseem","Nasseem"],
  ["rabiya","Rabiya"],
  ["al rai","Rai"],
  ["sabhan","Sabhan"],
  ["siddiq","Siddiq"],
  ["sikrab","Sikrab"],
  ["jahra","Jahra"],
  ["bayan","Bayan"],
  ["daher","Daher"],
  ["daiya","Daiya"],
  ["dasma","Dasma"],
  ["faiha","Faiha"],
  ["jibla","Jibla"],
  ["jleeb","Jleeb Al-Shuyoukh"],
  ["kabad","Kabad"],
  ["miqwa","Miqwa"],
  ["naeem","Naeem"],
  ["nuzha","Nuzha"],
  ["oyoun","Oyoun"],
  [" rai ","Rai"],
  ["rawda","Rawda"],
  ["rehab","Rehab"],
  ["rihab","Rihab"],
  ["riqqa","Riqqa"],
  ["salam","Salam"],
  ["salmi","Salmi"],
  ["salwa","Salwa"],
  ["shaab","Shaab"],
  ["sharq","Sharq"],
  ["surra","Surra"],
  ["taima","Taima"],
  ["wafra","Wafra"],
  ["zahra","Zahra"],
  ["adan","Adan"],
  ["bida","Bida"],
  ["doha","Doha"],
  ["qasr","Qasr"],
  ["waha","Waha"],
  ["zoor","Zoor"]
];

function detectArea(address) {
  if (!address) return null;
  var addr = address.toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
  for (var i = 0; i < KUWAIT_AREAS.length; i++) {
    if (addr.indexOf(KUWAIT_AREAS[i][0]) !== -1) return KUWAIT_AREAS[i][1];
  }
  return null;
}

const STATUS_CFG = {
  pending:   { label:"Pending",   color:"#7A4F00", bg:"#FFF1D6",  icon:"" },
  collected: { label:"Collected", color:"#0D6A6B", bg:"#DDF3F2",   icon:"📦" },
  delivered: { label:"Delivered", color:"#136C3A", bg:"#DDF5E7",  icon:"" },
  cancelled: { label:"Cancelled", color:"#A3261B", bg:"#FDE2E0",   icon:"" },
  postponed: { label:"Postponed", color:"#5B3CC4", bg:"#ECE6FD",  icon:"" },
};

const fmt = n => "KD " + Number(n).toFixed(3);
function uid() {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return crypto.randomUUID().replace(/-/g,"").slice(0,16).toUpperCase();
    }
  } catch(e) {}
  // Fallback: combine multiple Math.random calls for more entropy
  return (Math.random().toString(36).slice(2,7) + Math.random().toString(36).slice(2,7)).toUpperCase();
}

/*  Shared UI  */
const Badge = ({ status }) => {
  const c = STATUS_CFG[status] || STATUS_CFG.pending;
  return <span style={{ background:c.bg, color:c.color, borderRadius:999, padding:"5px 10px", fontSize:11, fontWeight:700, fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", whiteSpace:"nowrap" }}>{c.icon} {c.label}</span>;
};
const Pill = ({ label, active, onClick, count }) => (
  <button onClick={onClick} style={{ background:active?"#111317":"#FFFFFF", color:active?"#FFFFFF":"#3A404B", border:"none", borderRadius:999, padding:"8px 14px", fontSize:12, fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:active?600:400, cursor:"pointer", whiteSpace:"nowrap", display:"flex", alignItems:"center", gap:5 }}>
    {label}{count!==undefined&&<span style={{background:active?"rgba(255,255,255,.18)":"#F1F3F6",borderRadius:10,padding:"1px 6px",fontSize:10}}>{count}</span>}
  </button>
);
const Toast = ({ msg, toastKind="info" }) => {
  const c2 = { info:"rgba(8,115,154,.9)", success:"rgba(11,122,84,.9)", warn:"rgba(168,100,0,.9)", error:"rgba(209,47,47,.9)" }[toastKind] || "rgba(8,115,154,.9)";
  return <div style={{ position:"fixed", top:16, left:"50%", transform:"translateX(-50%)", background:c2, borderRadius:30, padding:"10px 20px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:13, zIndex:400, whiteSpace:"nowrap", boxShadow:"0 8px 32px rgba(17,19,23,.14)", animation:"fadeIn .3s" }}>{msg}</div>;
};

// ============================================================
// SECTION 5: PDF PARSER
// Lines: parseSAPDeliveryText, PDFUploadPanel
// Fix PDF issues here — tryExtractOO, normDate, tokenizer
// ============================================================
/*  PDF Upload & Parse (uses Anthropic API)  */
/*  Local SAP PDF text parser (no external API calls)  */
function parseSAPDeliveryText(rawText) {
  // This parser handles SAP "Bill wise details" report where pdf.js
  // extracts text with "---" separating fields on each line.
  // 
  // Format observed:
  // "Bill wise details --- From D/M/YYYY To D/M/YYYY"
  // "COMPANY NAME"
  // "Grand Hyper Building - Floor 6 --- Block 7 - ..."
  // "Delivery Boy : Jasir"
  // "Date --- --- Invoice No --- --- Invoice Total --- Open Amount ..."
  // "ReStore Online --- Customer : --- [invoiceNo] --- [date] --- [total] --- [total] --- [customer] --- [address...] --- [phone] --- [payment]"
  // OR orders may appear on separate lines after store header

  // Normalize: split on newlines, also split tokens by " --- "
  const rawLines = rawText.split("\n").map(l => l.trim()).filter(Boolean);

  let driverName = "";
  let company = "";

  // Extract driver name and company
  for (let i = 0; i < rawLines.length; i++) {
    const l = rawLines[i];
    const dm = l.match(/Delivery\s+(?:Boy|Man|Driver)\s*[:\-]\s*(.+)/i);
    if (dm) driverName = dm[1].replace(/---.*/, "").trim();
    if (!company && (l.includes("TELECOM") || l.includes("TRADING") || l.includes("LLC") || l.includes("W.L.L") || l.includes("CO."))) {
      company = l.replace(/---.*/, "").trim();
    }
  }

  // Flatten all tokens: split on --- or --, then also split compound SAP row tokens
  // like '6/4/2026 1164441 12.90 12.90 6/4/2026 2' which pdf.js concatenates
  // when multiple table cells share the same Y-coordinate line.
  const tokens = [];
  for (let i = 0; i < rawLines.length; i++) {
    const cleanLine = rawLines[i].replace(/\x0c/g, '').trim();
    if (!cleanLine) continue;
    const parts = cleanLine.split(/\s+---+\s+|\s+--\s+/);
    for (let j = 0; j < parts.length; j++) {
      const t = parts[j].trim();
      if (!t) continue;
      // Split compound SAP row tokens that contain an invoice no + date + amount on one line
      if (/\b\d{7}\b/.test(t) && /\b\d+\.\d{2,3}\b/.test(t) && /\b\d{1,2}\/\d{1,2}\/\d{4}\b/.test(t)) {
        t.split(/\s+/).forEach(function(piece){ if (piece) tokens.push(piece); });
      } else {
        tokens.push(t);
      }
    }
  }

  const dateRe    = /^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4}$/;
  const invoiceRe = /^\d{7}$/;  // SAP invoice numbers are exactly 7 digits (e.g. 1163470)
  const amountRe  = /^\d+\.\d{2,3}$/;
  // OO detection handled inline in parser loop

  // DEBUG: log all tokens to console
  // debug logs removed for production

  function detectPayment(s) {
    const l = (s || "").toLowerCase();
    if (l.includes("knet") || l.includes("k-net") || l.includes("k net") || l === "/knet") return "KNET";
    if (l.includes("tabby") || l === "/tb")   return "Tabby";
    if (l.includes("deema") || l === "/dm")   return "Deema";
    if (l.includes("tamara"))                  return "Tamara";
    if (l.includes("taly") || l === "/taly")  return "Taly";
    if (l.includes("visa") || l.includes("mastercard") || l === "/vmc") return "VISA/Mastercard";
    if (l.includes("exchange") || l === "ex" || l === "/ex") return "Exchange";
    if (l.includes("tap"))                     return "Tap/KNET";
    if (l.includes("wamd") || l === "/wamd")  return "WAMD";
    if (l.includes("gocollect") || l.includes("go collect")) return "GoCollect";
    if (l.includes("cash") || l.includes("basic") || l.includes("cod") || l === "/js") return "Cash";
    return null;
  }

  const orders = [];
  let currentStore = "";
  let i = 0;

  // Extract OO number from a token — returns {num, payHint} or null
  function extractOO(tok) {
    const m = tok && tok.match(/^(\d{4,6})([/\w]*)?$/);
    if (!m) return null;
    const dateRe2 = /^\d{1,2}[/\-]\d{1,2}[/\-]\d{4}$/;
    const amtRe2  = /^\d+\.\d{2,3}$/;
    if (dateRe2.test(tok) || amtRe2.test(tok)) return null;
    const ooNum  = m[1];
    const ooRest = tok.slice(ooNum.length).toLowerCase();
    let payHint = null;
    if (/\/tb\b|tabby/.test(ooRest))                payHint = "Tabby";
    else if (/\/dm\b|deema/.test(ooRest))           payHint = "Deema";
    else if (/\/ex\b/.test(ooRest))                 payHint = "Exchange";
    else if (/\/js\b/.test(ooRest))                 payHint = "Cash";
    else if (/\/knet\b|knet/.test(ooRest))          payHint = "KNET";
    else if (/\/vmc\b|visa|mastercard/.test(ooRest)) payHint = "VISA/Mastercard";
    else if (/\/taly\b|taly/.test(ooRest))          payHint = "Taly";
    else if (/\/wamd\b|wamd/.test(ooRest))          payHint = "WAMD";
    if (ooNum.length === 6 && payHint === null) return null; // phone fragment
    return { num: ooNum, payHint };
  }


  // Try-extract OO — returns {num, payHint} or null
  // For ReStore/GadgetPro: OO IS the last 6 digits of the mobile number (6-digit, no suffix)
  // For other stores: reject 6-digit with no suffix (= phone fragment leaked into OO column)
  function tryExtractOO(candidate, store) {
    if (!candidate) return null;
    const s = candidate.trim();
    const m = s.match(/^(\d{4,6})([/\w]*)?$/);
    if (!m) return null;
    const ooNum  = m[1];
    const ooRest = s.slice(ooNum.length).toLowerCase();
    let payHint = null;
    if (/\/tb\b|tabby/.test(ooRest))                payHint = "Tabby";
    else if (/\/dm\b|deema/.test(ooRest))           payHint = "Deema";
    else if (/\/ex\b/.test(ooRest))                 payHint = "Exchange";
    else if (/\/js\b/.test(ooRest))                 payHint = "Cash";
    else if (/\/knet\b|knet/.test(ooRest))          payHint = "KNET";
    else if (/\/vmc\b|visa|mastercard/.test(ooRest)) payHint = "VISA/Mastercard";
    else if (/\/taly\b|taly/.test(ooRest))          payHint = "Taly";
    else if (/\/wamd\b|wamd/.test(ooRest))          payHint = "WAMD";
    // ReStore & GadgetPro: their OO numbers ARE 6-digit (last 6 of mobile) — accept them
    const isRestoreOrGadget = /restore|gadgetpro/i.test(store || "");
    if (isRestoreOrGadget && ooNum.length === 6 && payHint === null) {
      return { num: ooNum, payHint: null };
    }
    // Trikart: order numbers passed 99999 in Dec 2026 and are now 6-digit (100728…).
    // Its phones are printed as "T: +965…", so a bare 6-digit token is the real OO.
    if (/trikart/i.test(store || "") && ooNum.length === 6 && payHint === null) {
      return { num: ooNum, payHint: null };
    }
    // Other stores: reject bare 6-digit = phone fragment (468710, 636836 etc.)
    if (ooNum.length === 6 && payHint === null) return null;
    return { num: ooNum, payHint };
  }

  // Skip header tokens until we find "Customer :" which marks store sections
  let pendingOO = ""; // OO that appeared between page header and next invoice
  while (i < tokens.length) {
    const t = tokens[i];

    // Store header: "ReStore Online" followed by "Customer :" or just detect known store names
    if (/^(?:ReStore|Trikart|Webstore|GadgetPro|Re\s*Store)/i.test(t)) {
      currentStore = t;
      i++;
      continue;
    }
    // "Customer :" token - store name was the token before
    if (/^Customer\s*:?\s*$/i.test(t)) {
      i++;
      continue;
    }
    // Detect store from "Customer : StoreName" pattern in raw lines
    const storeMatch = t.match(/(?:Customer|BP\s*Name)\s*[:\-]\s*(.+)/i);
    if (storeMatch && storeMatch[1].trim()) {
      currentStore = storeMatch[1].trim();
      i++;
      continue;
    }

    // Orphaned OO token — appears between page header and the next invoice
    // This is the OO for the PREVIOUS order (last order on the previous page)
    const orphanOO = tryExtractOO(t, currentStore);
    if (orphanOO && orders.length > 0 && !orders[orders.length - 1].onlineOrderNo) {
      orders[orders.length - 1].onlineOrderNo = orphanOO.num;
      if (orphanOO.payHint && orders[orders.length - 1].paymentType === "Cash") {
        orders[orders.length - 1].paymentType = orphanOO.payHint;
      }
      i++;
      continue;
    }

    // Order start: invoice number (7 digits)
    if (invoiceRe.test(t)) {
      const invoiceNo = t;
      i++;

      let date          = "";
      let onlineOrderNo = "";
      let total         = 0;
      let paymentType   = "Cash";
      const addrTokens  = [];

      // ── CONFIRMED REAL TOKEN ORDER (from pdf.js debug) ──
      // Each SAP table row: invoice, OO, amount, amount, date, overdue, payment, customer, address...
      // Amounts have LEADING SPACES: " 12.90" not "12.90"
      // OO is ALWAYS the token immediately after invoice (index 0 of orderTokens)
      // EXCEPT for ReStore orders which have no OO (phone fragment like "468710" in that slot)

      // Collect all tokens until next invoice/store
      // Skip footer/header junk but DON'T stop — the OO for last-on-page orders
      // appears AFTER the page header on the next page, before the next invoice
      var orderTokens = [];
      let orderGuard = 0;
      while (i < tokens.length && orderGuard < 120) {
        orderGuard++;
        const tok = tokens[i];
        if (invoiceRe.test(tok) && tok !== invoiceNo) break;
        if (/^Customer\s*:?\s*$/i.test(tok)) break;
        if (/^(?:ReStore|Trikart|Webstore|GadgetPro)/i.test(tok)) break;
        // Skip all footer and page-header junk
        if (/^(?:Page|Printed|SAP|Business|One|▐|Bill wise)/i.test(tok)) { i++; continue; }
        if (/^(?:Printed by|Printed on|Printed by:)/i.test(tok)) { i++; continue; }
        if (/^\x0c/.test(tok)) { i++; continue; }
        if (/^\s*\d{1,2}:\d{2}/.test(tok)) { i++; continue; }  // timestamps
        if (/^(?:Invoice No|Invoice Total|Online Order No|Open Amount|Due On|Overdue days|Payment Terms|Date)$/i.test(tok)) { i++; continue; }
        if (/^\d+\/\d+$/.test(tok) && !/[a-z]/i.test(tok)) { i++; continue; }  // page numbers like 1/3
        orderTokens.push(tok);
        i++;
      }

      // Debug: log orderTokens for every order

      // Find OO by scanning BACKWARDS from end (skip dates/amounts/phone numbers)
      // then fall back to checking first token (page-break case)
      var ooFoundIdx = -1;
      for (var bi = orderTokens.length - 1; bi >= 0; bi--) {
        const bt = orderTokens[bi].trim();
        // Skip: dates, amounts with decimals, large phone numbers (8+ digits), page numbers
        if (dateRe.test(bt)) continue;
        if (/^\d+\.\d+$/.test(bt)) continue;
        if (/^\d{7,}$/.test(bt)) continue;        // 7+ digit = invoice or phone
        if (/^\d{1,3}$/.test(bt)) continue;        // 1-3 digit = overdue days
        if (/^\d+\/\d+$/.test(bt) && !/[a-z]/i.test(bt)) continue; // page numbers
        // Phone/WhatsApp orders: SAP puts the last 6 digits of the customer's
        // phone in the OO column. Accept a bare 6-digit token for any store when
        // it really is the tail of a phone number printed on this same order.
        if (/^\d{6}$/.test(bt) && orderTokens.some(function(pt, pk) {
              if (pk === bi) return false;
              var d = pt.replace(/\D/g, "");
              return d.length >= 8 && d.length <= 15 && d.slice(-6) === bt;
            })) {
          ooFoundIdx = bi; onlineOrderNo = bt; break;
        }
        // If it matches OO format, extract it
        const r = tryExtractOO(bt, currentStore);
        if (r) { ooFoundIdx = bi; onlineOrderNo = r.num; if (r.payHint) paymentType = r.payHint; break; }
        // If it's clearly address/name text, stop looking backwards
        if (/[a-zA-Z]{3,}/.test(bt) && !/^[\d/]+$/.test(bt)) break;
      }
      if (ooFoundIdx >= 0) {
        orderTokens.splice(ooFoundIdx, 1);
      } else {
        // Backwards scan stopped at address text before reaching OO.
        // For page-break orders, OO is always orderTokens[0] (right after invoice).
        const firstResult = tryExtractOO(orderTokens[0], currentStore);
        if (firstResult) {
          onlineOrderNo = firstResult.num;
          if (firstResult.payHint) paymentType = firstResult.payHint;
          orderTokens.shift();
        } else {
          // Page-break case 2: the OO sits right after the payment term ("- KNET -"),
          // but the customer name/address was pushed onto the next page after it.
          for (var pi = 1; pi < orderTokens.length; pi++) {
            if (!/^-\s*.+\s*-$/.test(orderTokens[pi - 1].trim())) continue;
            const pr = tryExtractOO(orderTokens[pi].trim(), currentStore);
            if (pr) {
              onlineOrderNo = pr.num;
              if (pr.payHint) paymentType = pr.payHint;
              orderTokens.splice(pi, 1);
              break;
            }
          }
        }
      }

      // Process remaining tokens — amounts have leading spaces so trim first
      const SKIP_RE = /^(?:Page|Printed|SAP|Business|One|Fahaheel|AMTEL|TELECOM|GENEAL|TRADING|Grand|Hyper|Office|Kuwait|FA|JA|KU|AH|HA|Invoice No|Invoice Total|Online Order No|Open Amount|Due On|Overdue days|Payment Terms|Date|▐)$/i;
      // v5.3: payment comes from SAP's own Payment Terms column ("- Cash Basic -",
      // "Knet Payment Gateway"), never from words in the address ("Al muzaini exchange").
      const isPayTerm = function(x) { return /^-\s*\S.*\s-$/.test(x) || /^\S+\s+Payment\s+Gateway$/i.test(x); };
      const hasPayTerm = orderTokens.some(function(x) { return isPayTerm(x.trim()); });
      const isZeroAmount = !orderTokens.some(function(x) { return amountRe.test(x.trim()) && parseFloat(x) > 0; });
      for (let j = 0; j < orderTokens.length; j++) {
        const tok = orderTokens[j].trim(); // TRIM leading spaces (amounts have them)
        if (!tok) continue;
        if (SKIP_RE.test(tok)) continue;
        if (/^\d{1,2}:\d{2}/.test(tok)) continue;
        if (/^\d+\/\d+$/.test(tok) && !/[a-z]/i.test(tok)) continue;
        if (dateRe.test(tok)) { if (!date) date = tok; continue; }
        if (amountRe.test(tok)) { if (!total) total = parseFloat(tok); continue; }
        if (/^\d{1,3}$/.test(tok)) continue;
        let dp = detectPayment(tok);
        // Address text only counts when the sheet has no payment term, or for a zero-amount exchange
        if (dp && hasPayTerm && !isPayTerm(tok) && !(dp === "Exchange" && isZeroAmount)) dp = null;
        if (dp) { if (paymentType === "Cash") paymentType = dp; continue; }
        addrTokens.push(tok);
      }

      // Parse address tokens: first is customer name, then address parts, phone last
      // Safety filter: remove header/footer junk tokens
      const JUNK_RE = /^(?:Invoice No|Invoice Total|Online Order No|Open Amount|Due On|Overdue days|Payment Terms|Date|Invoice|No|Total|Amount|Due|Overdue|Payment|Terms|Online|Order|Open|Name|Location|Delivery|Boy|Man|Area|Page|Printed|SAP|Business|One|Fahaheel|AMTEL|TELECOM|KU|FA|JA|AH|HA)$/i;
      const cleanAddrTokens = addrTokens.filter(function(t) {
        if (!t) return false;
        if (JUNK_RE.test(t)) return false;
        if (/Printed|SAP Business|Business One|Page:/i.test(t)) return false;
        if (/^\d{1,2}:\d{2}/.test(t)) return false;
        if (/^\d+\/\d+$/.test(t)) return false;
        if (/^[:\/\s.\-]*$/.test(t)) return false;  // stray ":" "/" from page footer
        return true;
      });
      let customer = cleanAddrTokens[0] || "Unknown";
      let phone = "";
      const addrParts = [];
      for (let ai = 1; ai < cleanAddrTokens.length; ai++) {
        const at = cleanAddrTokens[ai];
        const _atPhone = at.replace(/^T\s*:\s*/i, '').trim();
        if (/^[+\d][\d\s\-()]{6,}$/.test(_atPhone.replace(/\s/g, ""))) {
          if (!phone) phone = _atPhone;
        } else {
          addrParts.push(at);
        }
      }
      // Clean prefixes from customer and address
      const cleanCustomer = customer
        .replace(/^(?:Address|Name|Customer|T)\s*:/i, "").trim() || "Unknown";
      const cleanAddress = addrParts
        .map(a => a.replace(/^(?:Address|Location|Block|Street|Building|Floor|Area|City)\s*:/i, "").trim())
        .filter(function(a){ return a && !/^[A-Z]{2}$/.test(a); })
        .join(", ");

      if (invoiceNo && (total > 0 || paymentType === "Exchange")) {
        // If customer name is purely numeric and no OO yet, it's likely the OO number
        var finalCustomer = cleanCustomer || "Unknown";
        var finalOO = onlineOrderNo;
        var finalPhone = phone;
        var finalAddress = cleanAddress;
        var compactCust = finalCustomer.replace(/[\s\-()]/g, "");
        if (/^\+?\d{7,15}$/.test(compactCust)) {
          // Name line is really the customer's phone number (phone/WhatsApp orders)
          if (!finalPhone) finalPhone = finalCustomer;
          finalCustomer = "Unknown";
          // Next line is the name unless it is an area or has digits (B 3, S 21…)
          var nextTok = (addrParts[0] || "").trim();
          if (nextTok && !/\d/.test(nextTok) && !detectArea(nextTok) && nextTok.length <= 40) {
            finalCustomer = nextTok;
            finalAddress = addrParts.slice(1)
              .map(a => a.replace(/^(?:Address|Location|Block|Street|Building|Floor|Area|City)\s*:/i, "").trim())
              .filter(function(a){ return a && !/^[A-Z]{2}$/.test(a); })
              .join(", ");
          }
        } else if (/^\d{4,6}$/.test(compactCust) && !finalOO) {
          finalOO = compactCust;
          finalCustomer = "Unknown";
        }
        orders.push({
          invoiceNo, onlineOrderNo: finalOO, date,
          store: currentStore || "Unknown Store",
          customer: finalCustomer,
          address: finalAddress, phone: finalPhone, total, paymentType,
          status: "pending", driverId: null, scanned: false
        });
      }
      continue;
    }

    i++;
  }

  return { driverName, company, orders };
}


function PDFUploadPanel({ onOrdersParsed }) {
  const [file, setFile]       = useState(null);
  const [parsing, setParsing] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError]     = useState("");
  const fileRef = useRef();

  async function handleFile(f) {
    if (!f || f.type !== "application/pdf") { setError("Please upload a PDF file."); return; }
    setFile(f); setError(""); setParsing(true); setProgress("Reading PDF...");
    try {
      // Use pdf.js from CDN to extract text locally - no API call needed
      const arrayBuffer = await f.arrayBuffer();
      setProgress("Extracting text...");

      // Dynamically load pdf.js
      if (!window.pdfjsLib) {
        await new Promise((res, rej) => {
          const s = document.createElement("script");
          s.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
          s.onload = res; s.onerror = rej;
          document.head.appendChild(s);
        });
        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
          "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      }

      const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      let fullText = "";

      for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const tc   = await page.getTextContent();
        // Join items with \n so each text element is its own line
        const pageText = tc.items.map(it => it.str).join("\n");
        fullText += pageText + "\n";
      }

      const lineCount = fullText.split("\n").filter(Boolean).length;

      setProgress("Parsing " + lineCount + " lines... please wait");

      // Run parser in next tick so UI can update progress text first
      await new Promise(function(res) { setTimeout(res, 50); });

      let result;
      try {
        result = parseSAPDeliveryText(fullText);
      } catch(parseErr) {
        throw new Error("Parser error: " + parseErr.message);
      }

      if (result.orders.length === 0) {
        const previewLines = fullText.split("\n").filter(Boolean).slice(0, 50).join("\n---\n");
        setError("Parsed " + lineCount + " lines but found 0 orders.\n\nFirst 50 lines of extracted text:\n\n" + previewLines);
        setParsing(false);
        return;
      }

setProgress("Found " + result.orders.length + " orders for " + (result.driverName || "driver") + "!");
      setTimeout(() => {
        onOrdersParsed(result.orders, result.driverName || "", result.company || "");
      }, 600);
    } catch (e) {
      console.error(e);
      const previewLines = fullText.split("\n").filter(Boolean).slice(0, 60).join("\n");
      setError("Could not parse PDF. Raw text preview (first 60 lines):\n\n" + previewLines);
    } finally {
      setParsing(false);
    }
  }

  return (
    <div>

      <input ref={fileRef} type="file" accept="application/pdf" style={{ display:"none" }} onChange={e => handleFile(e.target.files[0])} />

      <div onClick={() => !parsing && fileRef.current.click()}
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }}
        role="button" tabIndex={0} onKeyDown={e => { if ((e.key === "Enter" || e.key === " ") && !parsing) fileRef.current.click(); }}
        style={{ background:"linear-gradient(135deg,#3B68F0,#2546C4)", borderRadius:16, padding:"12px 14px", textAlign:"left", cursor:parsing?"not-allowed":"pointer", border:"none", boxShadow:"0 6px 16px rgba(47,91,234,.22)", minHeight:44 }}>
        {parsing ? (
          <div>
            <div style={{ fontSize:32, marginBottom:10, animation:"spin 1s linear infinite", display:"inline-block" }}></div>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#FFFFFF", fontSize:14 }}>{progress}</div>
          </div>
        ) : file ? (
          <div>
            <div style={{ fontSize:32, marginBottom:8 }}></div>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#FFFFFF", fontSize:14, fontWeight:700 }}>{file.name}</div>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(255,255,255,.85)", fontSize:12, marginTop:4 }}>{progress || "Tap to upload a different file"}</div>
          </div>
        ) : (
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              <span style={{ width:40, height:40, borderRadius:12, background:"rgba(255,255,255,.18)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}><DFIcon name="upload" size={21} color="#FFFFFF" /></span>
              <div style={{ minWidth:0, flex:1 }}>
                <div style={{ fontFamily:DF_F, color:"#FFFFFF", fontSize:14, fontWeight:700 }}>Upload SAP delivery PDF</div>
                <div style={{ fontFamily:DF_F, color:"rgba(255,255,255,.82)", fontSize:11.5, marginTop:2, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>Bill-wise details report · tap or drop</div>
              </div>
              <span style={{ transform:"rotate(-90deg)", display:"flex" }}><DFIcon name="chev" size={18} color="rgba(255,255,255,.85)" /></span>
            </div>
          </div>
        )}
      </div>

      {error && <div style={{ background:"rgba(168,100,0,.1)", border:"1px solid rgba(168,100,0,.3)", borderRadius:10, padding:"10px 12px", marginTop:10, fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#A86400", fontSize:13 }}> {error}</div>}


      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

// ============================================================
// SECTION 6: ADMIN — UPLOAD & ASSIGN
// Lines: LabelScanner, ManualOrderForm, AdminUploadTab
// Fix order assignment issues here
// ============================================================
/*  Admin: Upload & Assign  */




// ── API Key helpers — stored in localStorage, never in code ──────────────────
function getApiKey() {
  try { return localStorage.getItem("df_anthropic_key") || ""; } catch(e) { return ""; }
}
function saveApiKey(key) {
  try { localStorage.setItem("df_anthropic_key", key.trim()); } catch(e) {}
}

// ── Label Scanner — shared by Admin & Driver manual order forms ──────────────
// v5.2.1: square action tile (icon over label) used on the driver Delivery screen
function DF_TILE_BTN(bg, fg) {
  return { display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:5, width:"100%", height:64, borderRadius:16, border:"none", background:bg, color:fg, fontFamily:DF_F, fontSize:12, fontWeight:700, cursor:"pointer", whiteSpace:"nowrap", padding:"0 6px", boxShadow:bg === "#FFFFFF" ? "0 1px 2px rgba(20,40,90,.05)" : "none" };
}
function LabelScanner({ onExtracted, onError, tile }) {
  const [scanning, setScanning] = useState(false);
  const inputRef = React.useRef(null);

  function handleFile(e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;

    var token = dfToken();
    if (token) { // v5.6: the key stays on the server
      e.target.value = "";
      setScanning(true);
      dfPicture(file, 1600).then(function(pic) {
        if (!pic) throw new Error("That photo could not be read. Please enter details manually.");
        return fetch(SUPABASE_URL + "/functions/v1/label-scan", { method:"POST", headers:{ "Content-Type":"application/json", "apikey":SUPABASE_ANON, "Authorization":"Bearer " + SUPABASE_ANON },
          body:JSON.stringify({ token:token, type:"image/jpeg", image:pic.split(",")[1] }) });
      }).then(function(res) {
        return res.json().catch(function() { return {}; }).then(function(d) {
          if (!res.ok) throw new Error(d.error || "Label scanning is not set up yet. Please enter details manually.");
          var got; try { got = JSON.parse(String(d.text || "").replace(/```json|```/g, "").trim()); } catch (x) {}
          if (!got) throw new Error("Could not read label. Please enter details manually.");
          setScanning(false); onExtracted(got);
        });
      }).catch(function(err) { setScanning(false); onError && onError(err instanceof TypeError ? "No internet connection. Please enter details manually." : err.message); });
      return;
    }
    var apiKey = getApiKey();
    if (!apiKey) {
      onError && onError("Label scanning is not set up yet. Please enter details manually.");
      e.target.value = "";
      return;
    }

    setScanning(true);
    var reader = new FileReader();
    reader.onload = function(ev) {
      var base64 = ev.target.result.split(",")[1];
      var mediaType = file.type || "image/jpeg";
      fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-haiku-4-5-20251001",
          max_tokens: 500,
          messages: [{
            role: "user",
            content: [
              { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
              { type: "text", text: "Extract order details from this delivery label image. Return ONLY a JSON object with these exact keys (use empty string if not found):\n{\n  \"store\": \"\",\n  \"invoiceNo\": \"\",\n  \"onlineOrderNo\": \"\",\n  \"customer\": \"\",\n  \"address\": \"\",\n  \"phone\": \"\",\n  \"total\": \"\",\n  \"paymentType\": \"\"\n}\nFor store: match to one of 'Trikart Online', 'Webstore Online', 'ReStore Online', 'GadgetPro Online', or use the label's store name.\nFor paymentType: map 'Cash Basic' or 'Cash' to 'Cash', 'KNET' to 'KNET', etc.\nFor total: extract the numeric amount only (e.g. '19.900').\nFor invoiceNo: the barcode number printed below the barcode on the label.\nReturn only the raw JSON, no markdown, no explanation." }
            ]
          }]
        })
      })
      .then(function(res) {
        if (!res.ok) {
          return res.text().then(function(t) {
            var msg = t;
            try { msg = JSON.parse(t).error && JSON.parse(t).error.message || t; } catch(e2) {}
            throw new Error(res.status === 401 ? "Label scanning needs a new key. Please enter details manually." : "API error " + res.status + ": " + msg);
          });
        }
        return res.json();
      })
      .then(function(data) {
        setScanning(false);
        var text = (data.content && data.content[0] && data.content[0].text) || "";
        if (!text) { onError && onError("Could not read label. Please enter details manually."); return; }
        try {
          var clean = text.replace(/```json|```/g, "").trim();
          var parsed = JSON.parse(clean);
          onExtracted(parsed);
        } catch(ex) {
          onError && onError("Could not read label. Please enter details manually.");
        }
      })
      .catch(function(err) {
        setScanning(false);
        console.warn("LabelScanner error:", err);
        onError && onError(err.message || "Scan failed. Please enter details manually.");
      });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  return (
    <>
      <input ref={inputRef} type="file" accept="image/*" capture="environment"
        onChange={handleFile}
        style={{ display:"none" }} />
      <button
        onClick={function(){ if (!scanning) inputRef.current && inputRef.current.click(); }}
        style={tile ? DF_TILE_BTN("#EEF2FD", scanning ? "#6B7280" : "#2546C4") : {
          display:"flex", alignItems:"center", justifyContent:"center", gap:6,
          background:"#EEF2FD",
          border:"none",
          borderRadius:14, padding:"0 12px", height:44, width:"100%",
          color: scanning ? "#6B7280" : "#2546C4",
          fontFamily:DF_F, fontSize:13, fontWeight:700,
          cursor: scanning ? "default" : "pointer",
          whiteSpace:"nowrap", flexShrink:0,
          transition:"opacity .2s",
        }}>
        {scanning
          ? <><span style={{ fontSize:14, animation:"pulse 1s ease-in-out infinite" }}>⏳</span> Reading…</>
          : <><DFIcon name="scan" size={tile ? 20 : 18} color="#2546C4" />{tile ? "Scan label" : " Scan label"}</>}
      </button>
    </>
  );
}

function ManualOrderForm({ onAdd, driverList }) {
  const [show, setShow]     = useState(false);
  const [store, setStore]   = useState("Webstore Online");
  const [invoiceNo, setInv] = useState("");
  const [ooNo, setOoNo]     = useState("");
  const [customer, setCust] = useState("");
  const [address, setAddr]  = useState("");
  const [phone, setPhone]   = useState("");
  const [total, setTotal]   = useState("");
  const [pay, setPay]       = useState("Cash");
  const [driver, setDriver] = useState("");
  const [err, setErr]         = useState("");
  const [area, setArea]       = useState("");
  const [areaSearch, setAreaSearch] = useState("");
  const [showAreaDrop, setShowAreaDrop] = useState(false);
  const [customStoreName, setCustomStoreName] = useState("");
  const [scanMsg, setScanMsg] = useState("");

  function fillFromScan(fields) {
    if (!show) setShow(true);
    setScanMsg("");
    if (fields.store) {
      var knownStores = ["Trikart Online","Webstore Online","ReStore Online","GadgetPro Online"];
      if (knownStores.includes(fields.store)) { setStore(fields.store); }
      else { setStore("Other"); setCustomStoreName(fields.store); }
    }
    if (fields.invoiceNo)     setInv(fields.invoiceNo);
    if (fields.onlineOrderNo) setOoNo(fields.onlineOrderNo);
    if (fields.customer)      setCust(fields.customer);
    if (fields.address)       setAddr(fields.address);
    if (fields.phone)         setPhone(fields.phone);
    if (fields.total)         setTotal(String(fields.total));
    if (fields.paymentType) {
      var knownPays = ["Cash","KNET","Deema","Tabby","Taly","VISA/Mastercard","Tap/KNET","GoCollect","Exchange"];
      if (knownPays.includes(fields.paymentType)) setPay(fields.paymentType);
    }
    setScanMsg("✅ Label scanned — please review and confirm details below.");
  }
  const MANUAL_PAYS = ["Cash","KNET","Deema","Tabby","Taly","VISA/Mastercard","Tap/KNET","GoCollect","Exchange"];
  const ALL_AREAS = ['Abdali', 'Abdulla Al-Salem', 'Abdullah Al-Mubarak', 'Abdullah Port', 'Abu Al Hasaniya', 'Abu Futaira', 'Abu Halifa', 'Adailiya', 'Adan', 'Ahmadi', 'Airport District', 'Ali As-Salim', 'Amghara', 'Andalus', 'Ardiya', 'Ardiya Herafiya', 'Ardiya Industrial Area', 'Ashbelya', 'Bayan', 'Bida', 'Bnaid Al-Qar', 'Bneidar', 'Daher', 'Daiya', 'Dasma', 'Dhajeej', 'Doha', 'Doha Port', 'Egaila', 'Fahad Al-Ahmad', 'Fahaheel', 'Faiha', 'Farwaniya', 'Fintas', 'Firdous', 'Funaitis', 'Granada (Kuwait)', 'Hadiya', 'Hawally', 'Hittin', 'Jaber Al-Ahmad', 'Jaber Al-Ali', 'Jabriya', 'Jahra', 'Jahra Industrial Area', 'Jawaher Al Wafra', 'Jibla', 'Jileia', 'Jleeb Al-Shuyoukh', 'Kabad', 'Kaifan', 'Khairan', 'Khaitan', 'Khaldiya', 'Kuwait City', 'Mahbula', 'Maidan Hawalli', 'Mangaf', 'Mansriya', 'Miqwa', 'Mirgab', 'Mishref', 'Misila', 'Mubarak Al-Kabeer', 'Naeem', 'Nahda / East Sulaibikhat', 'Nahdha', 'Nasseem', 'New Khairan City', 'New Wafra', 'North West Sulaibikhat', 'Nuwaiseeb', 'Nuzha', 'Omariya', 'Oyoun', 'Qadsiya', 'Qairawan', 'Qasr', 'Qurain', 'Qurtuba', 'Qusour', 'Rabiya', 'Rai', 'Rawda', 'Rehab', 'Riggae', 'Rihab', 'Riqqa', 'Rumaithiya', 'Saad Al Abdullah', 'Sabah Al Salem', 'Sabah Al-Ahmad', 'Sabah Al-Nasser', 'Sabahiya', 'Sabhan', 'Salam', 'Salmi', 'Salmiya', 'Salwa', 'Shaab', 'Shamiya', 'Sharq', 'Shuaiba (North & South)', 'Shuhada', 'Shuwaikh', 'Shuwaikh Industrial Area', 'Shuwaikh Port', 'Siddiq', 'Sikrab', 'South Doha / Qairawan', 'South Sabahiya', 'South Surra', 'Sulaibikhat', 'Sulaibiya', 'Sulaibiya Agricultural Area', 'Surra', 'Taima', 'Wafra', 'Waha', 'Yarmouk', 'Zahra', 'Zoor'];

  function submit() {
    if (!invoiceNo.trim()) { setErr("Invoice number required"); return; }
    if (!ooNo.trim()) { setErr("Online Order No is required"); return; }
    if (!total || isNaN(total) || Number(total) <= 0) { setErr("Valid amount required"); return; }
    if (!driver) { setErr("Select a driver"); return; }
    setErr("");
    var finalStore = store === "Other" ? (customStoreName.trim() || "Other Store") : store;
    var fullAddress = address.trim() + (area ? ", " + area : "");
    onAdd({
      id: uid(),
      invoiceNo: invoiceNo.trim(),
      onlineOrderNo: ooNo.trim(),
      customer: customer.trim() || "Unknown",
      address: fullAddress,
      phone: phone.trim(),
      total: Number(total),
      paymentType: pay,
      originalPaymentType: "",
      store: finalStore, status: "pending",
      driverId: driver,
      scanned: false,
      date: (function(){ var d=new Date(); return d.getDate()+"/"+(d.getMonth()+1)+"/"+d.getFullYear(); })(),
      assignedDate: (function(){ var d=new Date(); return d.getDate()+"/"+(d.getMonth()+1)+"/"+d.getFullYear(); })(),
      note: "Manual entry",
    });
    // Reset
    setInv(""); setOoNo(""); setCust(""); setAddr(""); setPhone(""); setTotal(""); setPay("Cash"); setArea(""); setAreaSearch(""); setCustomStoreName(""); setScanMsg("");
    setShow(false);
  }

  if (!show) return (
    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginTop:8 }}>
      <button onClick={function(){ setShow(true); }}
        style={{ background:"#111317", border:"none", borderRadius:14, padding:"0 12px", height:44, color:"#FFFFFF", fontFamily:DF_F, fontSize:13, fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:7, whiteSpace:"nowrap" }}>
        <DFIcon name="plus" size={17} color="#FFFFFF" /> Manual order
      </button>
      <LabelScanner
        onExtracted={function(fields){ fillFromScan(fields); }}
        onError={function(msg){ setScanMsg("⚠️ " + msg); setShow(true); }}
      />
    </div>
  );

  return (
    <div style={{ background:"#FFFFFF", border:"1px solid rgba(47,91,234,.3)", borderRadius:20, padding:16, marginBottom:14, boxSizing:"border-box", width:"100%", overflow:"hidden" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:10, marginBottom:12 }}>
        <div style={{ fontFamily:DF_F, color:"#2546C4", fontSize:16, fontWeight:800, minWidth:0 }}>Manual Order Entry</div>
        <button aria-label="Close" onClick={function(){ setShow(false); setErr(""); setScanMsg(""); }} style={{ width:36, height:36, borderRadius:"50%", border:"none", background:"#F2F4F7", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", flexShrink:0, padding:0 }}><DFIcon name="close" size={16} color="#4A505C" /></button>
      </div>
      <div style={{ marginBottom:14 }}>
        <LabelScanner
          onExtracted={fillFromScan}
          onError={function(msg){ setScanMsg("⚠️ " + msg); }}
        />
      </div>
      {scanMsg && (
        <div style={{ background: scanMsg.startsWith("✅") ? "rgba(11,122,84,.1)" : "rgba(209,47,47,.1)", border:"1px solid " + (scanMsg.startsWith("✅") ? "rgba(11,122,84,.3)" : "rgba(209,47,47,.3)"), borderRadius:10, padding:"8px 12px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12, color: scanMsg.startsWith("✅") ? "#0B7A54" : "#D12F2F", marginBottom:12 }}>
          {scanMsg}
        </div>
      )}

      {/* Store */}
      <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, marginBottom:6 }}>STORE</div>
      <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:8 }}>
        {["Trikart Online","Webstore Online","ReStore Online","GadgetPro Online","Other"].map(function(s){
          return <button key={s} onClick={function(){ setStore(s); if(s!=="Other") setCustomStoreName(""); }}
            style={{ background:store===s?"rgba(8,115,154,.15)":"rgba(17,19,23,.066)", border:store===s?"1.5px solid #08739A":"1px solid rgba(17,19,23,.11)", borderRadius:20, padding:"5px 12px", color:store===s?"#08739A":"rgba(17,19,23,.9)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12, cursor:"pointer" }}>{s}</button>;
        })}
      </div>
      {store === "Other" && (
        <div style={{ marginBottom:12 }}>
          <input type="text" value={customStoreName} onChange={function(e){ setCustomStoreName(e.target.value); }}
            placeholder="Enter store name..."
            style={{ width:"100%", boxSizing:"border-box", background:"rgba(17,19,23,.077)", border:"1px solid rgba(8,115,154,.3)", borderRadius:10, padding:"9px 12px", color:"#08739A", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, outline:"none" }} />
        </div>
      )}

      {/* Driver */}
      <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, marginBottom:6 }}>ASSIGN TO DRIVER</div>
      <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:12 }}>
        {driverList.map(function(d){
          return <button key={d.id} onClick={function(){ setDriver(d.id); }}
            style={{ background:driver===d.id?"rgba(8,115,154,.15)":"rgba(17,19,23,.066)", border:driver===d.id?"1.5px solid #08739A":"1px solid rgba(17,19,23,.11)", borderRadius:20, padding:"5px 12px", color:driver===d.id?"#08739A":"rgba(17,19,23,.9)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12, cursor:"pointer" }}>{d.name}</button>;
        })}
      </div>

      {/* Fields */}
      {[
        ["Invoice No *", invoiceNo, setInv, "text", "e.g. 1163999"],
        ["Online Order No *", ooNo, setOoNo, "text", "e.g. 26999 or 75999"],
        ["Customer Name", customer, setCust, "text", "Customer name"],
        ["Address", address, setAddr, "text", "Delivery address"],
      ].map(function(f){
        return (
          <div key={f[0]} style={{ marginBottom:10 }}>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, marginBottom:4 }}>{f[0].toUpperCase()}</div>
            <input type={f[3]} value={f[1]} onChange={function(e){ f[2](e.target.value); }} placeholder={f[4]}
              style={{ width:"100%", boxSizing:"border-box", background:"rgba(17,19,23,.077)", border:"1px solid rgba(17,19,23,.156)", borderRadius:10, padding:"10px 12px", color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, outline:"none" }} />
          </div>
        );
      })}

      {/* Area selector — after address */}
      <div style={{ marginBottom:10 }}>
        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, marginBottom:4 }}>AREA (KUWAIT)</div>
        <input type="text" value={areaSearch}
          onChange={function(e){ setAreaSearch(e.target.value); setArea(""); }}
          placeholder="Type to search area..."
          style={{ width:"100%", boxSizing:"border-box", background:"rgba(17,19,23,.077)", border:"1px solid rgba(17,19,23,.156)", borderRadius:area?"10px 10px 0 0":"10", padding:"10px 12px", color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, outline:"none", borderBottom:areaSearch&&!area?"none":"1px solid rgba(17,19,23,.156)" }} />
        {area ? (
          <div style={{ background:"rgba(8,115,154,.1)", border:"1px solid rgba(8,115,154,.3)", borderRadius:10, padding:"8px 12px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#08739A", fontSize:13, fontWeight:600 }}>{area}</span>
            <button onClick={function(){ setArea(""); setAreaSearch(""); }} style={{ background:"none", border:"none", color:"rgba(17,19,23,.65)", cursor:"pointer", fontSize:14 }}>✕</button>
          </div>
        ) : areaSearch ? (
          <div style={{ background:"#FFFFFF", border:"1px solid rgba(17,19,23,.156)", borderRadius:"0 0 10px 10px", maxHeight:160, overflowY:"auto" }}>
            {ALL_AREAS.filter(function(a){ return a.toLowerCase().includes(areaSearch.toLowerCase()); }).slice(0,20).map(function(a){
              return <div key={a} onClick={function(){ setArea(a); setAreaSearch(a); }}
                style={{ padding:"8px 12px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.9)", fontSize:12, cursor:"pointer", borderBottom:"1px solid rgba(17,19,23,.055)" }}>{a}</div>;
            })}
          </div>
        ) : null}
      </div>

      {/* Phone + Amount — after area */}
      {[
        ["Phone", phone, setPhone, "tel", "+965 XXXX XXXX"],
        ["Amount (KD) *", total, setTotal, "number", "0.000"],
      ].map(function(f){
        return (
          <div key={f[0]} style={{ marginBottom:10 }}>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, marginBottom:4 }}>{f[0].toUpperCase()}</div>
            <input type={f[3]} value={f[1]} onChange={function(e){ f[2](e.target.value); }} placeholder={f[4]}
              style={{ width:"100%", boxSizing:"border-box", background:"rgba(17,19,23,.077)", border:"1px solid rgba(17,19,23,.156)", borderRadius:10, padding:"10px 12px", color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, outline:"none" }} />
          </div>
        );
      })}

      {/* Payment */}
      <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, marginBottom:8 }}>PAYMENT TYPE</div>
      <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:14 }}>
        {MANUAL_PAYS.map(function(p){
          return <button key={p} onClick={function(){ setPay(p); }}
            style={{ background:pay===p?"rgba(11,122,84,.15)":"rgba(17,19,23,.066)", border:pay===p?"1.5px solid #0B7A54":"1px solid rgba(17,19,23,.11)", borderRadius:20, padding:"5px 12px", color:pay===p?"#0B7A54":"rgba(17,19,23,.9)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12, cursor:"pointer" }}>{p}</button>;
        })}
      </div>

      {err && <div style={{ color:"#D12F2F", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12, marginBottom:8 }}>{err}</div>}

      <button onClick={submit}
        style={{ width:"100%", background:"#2F5BEA", border:"none", borderRadius:12, padding:"13px", color:"#fff", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:14, fontWeight:700, cursor:"pointer" }}>
        Add Order
      </button>
    </div>
  );
}

// ============================================================
// SECTION 6B: SUPABASE DB MANAGER
// Count panel + Search/Delete + Clear/Wipe controls
// Admin only — appears at bottom of Upload tab
// ============================================================
function SupabaseDBManager({ onOrdersRefresh }) {
  const [counts, setCounts]         = useState(null);
  const [loading, setLoading]       = useState(false);
  const [searchQ, setSearchQ]       = useState("");
  const [searching, setSearching]   = useState(false);
  const [results, setResults]       = useState(null);
  const [confirm, setConfirm]       = useState(null); // { type, label, action }
  const [msg, setMsg]               = useState("");
  const [open, setOpen]             = useState(false);

  var todayStr = (function(){ var d=new Date(); return d.getDate()+"/"+(d.getMonth()+1)+"/"+d.getFullYear(); })();

  function showMsg(m, isErr) {
    setMsg((isErr ? "⚠️ " : "✅ ") + m);
    setTimeout(function(){ setMsg(""); }, 3000);
  }

  function fetchCounts() {
    setLoading(true);
    var sb = getSupabase && getSupabase();
    if (!sb) { setLoading(false); return; }
    sb.from("orders").select("driver_id, assigned_date, status").then(function(res) {
      setLoading(false);
      if (!res || res.error || !res.data) return;
      var data = res.data;
      var byDriver = {};
      DRIVERS.forEach(function(d) { byDriver[d.id] = { today: 0, total: 0 }; });
      data.forEach(function(r) {
        if (!byDriver[r.driver_id]) byDriver[r.driver_id] = { today: 0, total: 0 };
        byDriver[r.driver_id].total++;
        if ((r.assigned_date||"").indexOf(todayStr) !== -1 || r.assigned_date === todayStr) byDriver[r.driver_id].today++;
      });
      setCounts({ byDriver, grandTotal: data.length, todayTotal: data.filter(function(r){ return (r.assigned_date||"") === todayStr; }).length });
    }, function(){ setLoading(false); });
  }

  function doSearch() {
    if (!searchQ.trim()) return;
    setSearching(true);
    setResults(null);
    var sb = getSupabase && getSupabase();
    if (!sb) { setSearching(false); return; }
    var q = searchQ.trim();

    // Search directly in Supabase using server-side ilike filter
    // This avoids the 1000-row client limit
    var cols = ["invoice_no", "online_order_no", "customer", "phone", "driver_id", "store"];
    var orFilter = cols.map(function(col) { return col + ".ilike.%" + q + "%"; }).join(",");

    sb.from("orders")
      .select("id, invoice_no, online_order_no, driver_id, customer, phone, assigned_date, status, total, store")
      .or(orFilter)
      .limit(50)
      .then(function(res) {
        setSearching(false);
        if (!res || res.error) {
          // Fallback: if or() fails, try exact match on invoice_no
          sb.from("orders")
            .select("id, invoice_no, online_order_no, driver_id, customer, phone, assigned_date, status, total, store")
            .ilike("invoice_no", "%" + q + "%")
            .limit(50)
            .then(function(res2) {
              setResults(res2 && res2.data ? res2.data : []);
            }, function() { setResults([]); });
          return;
        }
        setResults(res.data || []);
      }, function() { setSearching(false); setResults([]); });
  }

  function deleteOrder(id, label) {
    var sb = getSupabase && getSupabase();
    if (!sb) return;
    sb.from("orders").delete().eq("id", id).then(function(res) {
      if (res && res.error) { showMsg("Delete failed: " + res.error.message, true); return; }
      showMsg("Deleted: " + label);
      setResults(function(prev) { return prev ? prev.filter(function(r){ return r.id !== id; }) : prev; });
      fetchCounts();
    }, function(){ showMsg("Delete failed", true); });
  }

  function clearDriver(driverId, driverName) {
    var sb = getSupabase && getSupabase();
    if (!sb) return;
    sb.from("orders").delete().eq("driver_id", driverId).eq("assigned_date", todayStr).eq("status", "pending")
      .then(function(res) {
        if (res && res.error) { showMsg("Clear failed: " + res.error.message, true); return; }
        showMsg("Cleared today's pending orders for " + driverName);
            if (onOrdersRefresh) onOrdersRefresh();
    fetchCounts();
      }, function(){ showMsg("Clear failed", true); });
  }

  function wipeDriver(driverId, driverName) {
    var sb = getSupabase && getSupabase();
    if (!sb) return;
    sb.from("orders").delete().eq("driver_id", driverId).then(function(res) {
      if (res && res.error) { showMsg("Wipe failed: " + res.error.message, true); return; }
      showMsg("Wiped ALL orders for " + driverName);
      fetchCounts();
    }, function(){ showMsg("Wipe failed", true); });
  }

  function clearAllToday() {
    var sb = getSupabase && getSupabase();
    if (!sb) return;
    sb.from("orders").delete().eq("assigned_date", todayStr).eq("status", "pending")
      .then(function(res) {
        if (res && res.error) { showMsg("Clear failed: " + res.error.message, true); return; }
        showMsg("Cleared all today's pending orders");
            if (onOrdersRefresh) onOrdersRefresh();
    fetchCounts();
      }, function(){ showMsg("Clear failed", true); });
  }

  function wipeAll() {
    var sb = getSupabase && getSupabase();
    if (!sb) return;
    sb.from("orders").delete().neq("id", "__never__").then(function(res) {
      if (res && res.error) { showMsg("Wipe failed: " + res.error.message, true); return; }
      showMsg("Wiped ALL orders from database");
      if (onOrdersRefresh) onOrdersRefresh();
      setCounts(null);
      fetchCounts();
    }, function(){ showMsg("Wipe failed", true); });
  }

  var BTN = function(props) {
    return (
      <button onClick={props.onClick} style={{
        background: props.danger ? "rgba(209,47,47,.12)" : "rgba(17,19,23,.066)",
        border: "1px solid " + (props.danger ? "rgba(209,47,47,.3)" : "rgba(17,19,23,.11)"),
        borderRadius: 8, padding: props.small ? "4px 10px" : "6px 12px",
        color: props.danger ? "#D12F2F" : "rgba(17,19,23,.9)",
        fontFamily: "-apple-system,BlinkMacSystemFont,'SF Pro Display','Segoe UI',sans-serif",
        fontSize: props.small ? 11 : 12, fontWeight: 600, cursor: "pointer", whiteSpace:"nowrap",
      }}>{props.children}</button>
    );
  };

  return (
    <div style={{ marginTop:20, borderRadius:22, background:"#FFFFFF", overflow:"hidden" }}>
      {/* Header */}
      <button onClick={function(){ setOpen(function(p){return !p;}); if (!open) fetchCounts(); }}
        style={{ width:"100%", background:"#FFFFFF", border:"none", padding:"16px", display:"flex", justifyContent:"space-between", alignItems:"center", cursor:"pointer" }}>
        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:14, fontWeight:700 }}>
          Database tools <span style={{ fontWeight:500, color:"#4A505C", fontSize:12 }}>· Supabase</span>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          {counts && <div style={{ background:"rgba(47,91,234,.15)", color:"#2F5BEA", fontSize:11, fontWeight:700, padding:"2px 8px", borderRadius:20 }}>{counts.grandTotal} orders</div>}
          <div style={{ color:"rgba(17,19,23,.65)", fontSize:14 }}>{open ? "▲" : "▼"}</div>
        </div>
      </button>

      {open && (
        <div style={{ background:"#FFFFFF", padding:"14px 16px" }}>

          {/* Status message */}
          {msg && <div style={{ background: msg.startsWith("✅") ? "rgba(21,128,61,.1)" : "rgba(209,47,47,.1)", border:"1px solid " + (msg.startsWith("✅") ? "rgba(21,128,61,.3)" : "rgba(209,47,47,.3)"), borderRadius:8, padding:"8px 12px", marginBottom:12, fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color: msg.startsWith("✅") ? "#15803D" : "#D12F2F", fontSize:12 }}>{msg}</div>}

          {/* Confirm dialog */}
          {confirm && (
            <div style={{ background:"rgba(209,47,47,.08)", border:"1px solid rgba(209,47,47,.3)", borderRadius:10, padding:"12px 14px", marginBottom:12 }}>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:13, marginBottom:10 }}>{confirm.label}</div>
              <div style={{ display:"flex", gap:8 }}>
                <button onClick={function(){ confirm.action(); setConfirm(null); }}
                  style={{ background:"#D12F2F", border:"none", borderRadius:8, padding:"7px 16px", color:"#fff", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12, fontWeight:700, cursor:"pointer" }}>
                  Yes, Delete
                </button>
                <button onClick={function(){ setConfirm(null); }}
                  style={{ background:"rgba(17,19,23,.088)", border:"none", borderRadius:8, padding:"7px 16px", color:"rgba(17,19,23,.9)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12, cursor:"pointer" }}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Count panel */}
          <div style={{ marginBottom:16 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.9)", fontSize:12, fontWeight:600 }}>ORDER COUNTS</div>
              <button onClick={fetchCounts} style={{ background:"none", border:"none", color:"#08739A", fontSize:12, cursor:"pointer", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" }}>
                {loading ? "Loading..." : "↻ Refresh"}
              </button>
            </div>

            {counts ? (
              <div>
                {/* Per-driver rows */}
                {DRIVERS.map(function(d) {
                  var c = counts.byDriver[d.id] || { today:0, total:0 };
                  return (
                    <div key={d.id} style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 0", borderBottom:"1px solid rgba(17,19,23,.055)" }}>
                      <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:13, fontWeight:600, width:90 }}>{d.name}</div>
                      <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:12, flex:1 }}>
                        Today: <span style={{ color:"#08739A", fontWeight:700 }}>{c.today}</span>
                        {"  "}Total: <span style={{ color:"#2F5BEA", fontWeight:700 }}>{c.total}</span>
                      </div>
                      <BTN small onClick={function(){ setConfirm({ label:"Clear today's pending orders for " + d.name + "? (" + c.today + " orders)", action:function(){ clearDriver(d.id, d.name); } }); }}>Clear</BTN>
                      <BTN small danger onClick={function(){ setConfirm({ label:"⚠️ WIPE ALL " + c.total + " orders for " + d.name + "? This cannot be undone.", action:function(){ wipeDriver(d.id, d.name); } }); }}>Wipe</BTN>
                    </div>
                  );
                })}

                {/* Totals row */}
                <div style={{ display:"flex", alignItems:"center", gap:8, padding:"10px 0" }}>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.8)", fontSize:12, fontWeight:700, width:90 }}>ALL</div>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:12, flex:1 }}>
                    Today: <span style={{ color:"#08739A", fontWeight:700 }}>{counts.todayTotal}</span>
                    {"  "}Total: <span style={{ color:"#2F5BEA", fontWeight:700 }}>{counts.grandTotal}</span>
                  </div>
                  <BTN small onClick={function(){ setConfirm({ label:"Clear ALL today's pending orders for all drivers? (" + counts.todayTotal + " orders)", action:clearAllToday }); }}>Clear All</BTN>
                  <BTN small danger onClick={function(){ setConfirm({ label:"⚠️ WIPE ALL " + counts.grandTotal + " orders from database? Civil ID records are safe. This cannot be undone.", action:wipeAll }); }}>Wipe All</BTN>
                </div>
              </div>
            ) : (
              <button onClick={fetchCounts} style={{ width:"100%", background:"#FFFFFF", border:"1px dashed rgba(17,19,23,.156)", borderRadius:10, padding:"12px", color:"rgba(17,19,23,.65)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, cursor:"pointer" }}>
                Tap to load order counts from Supabase
              </button>
            )}
          </div>

          {/* Search & Delete */}
          <div>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.9)", fontSize:12, fontWeight:600, marginBottom:10 }}>SEARCH & DELETE SPECIFIC ORDER</div>
            <div style={{ display:"flex", gap:8, marginBottom:10 }}>
              <input
                value={searchQ} onChange={function(e){ setSearchQ(e.target.value); }}
                onKeyDown={function(e){ if(e.key==="Enter") doSearch(); }}
                placeholder="Invoice no / customer / phone / driver..."
                style={{ flex:1, background:"rgba(17,19,23,.066)", border:"1px solid rgba(17,19,23,.156)", borderRadius:10, padding:"9px 12px", color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, outline:"none" }}
              />
              <button onClick={doSearch} style={{ background:"#2F5BEA", border:"none", borderRadius:10, padding:"9px 16px", color:"#fff", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, fontWeight:700, cursor:"pointer" }}>
                {searching ? "..." : "Search"}
              </button>
            </div>

            {results !== null && (
              <div>
                {results.length === 0 ? (
                  <div style={{ textAlign:"center", padding:"16px 0", color:"rgba(17,19,23,.5)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13 }}>No results found</div>
                ) : (
                  <div>
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.5)", fontSize:11, marginBottom:8 }}>{results.length} result{results.length!==1?"s":""} (max 50)</div>
                    {results.map(function(r) {
                      var drvName = (DRIVERS.find(function(d){ return d.id===r.driver_id; })||{}).name || r.driver_id;
                      var statusColor = { pending:"#A86400", delivered:"#15803D", cancelled:"#D12F2F", postponed:"#6D45D9", collected:"#08739A" }[r.status] || "#fff";
                      return (
                        <div key={r.id} style={{ display:"flex", alignItems:"center", gap:8, padding:"9px 10px", background:"#FFFFFF", borderRadius:8, marginBottom:6, border:"1px solid rgba(17,19,23,.066)" }}>
                          <div style={{ flex:1, minWidth:0 }}>
                            <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
                              <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:12, fontWeight:700 }}>{r.invoice_no}</span>
                              {r.online_order_no && <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#08739A", fontSize:11 }}>OO#{r.online_order_no}</span>}
                              <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.8)", fontSize:11 }}>{drvName}</span>
                              <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11 }}>{r.assigned_date||"—"}</span>
                              <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:statusColor, fontSize:11, fontWeight:600 }}>{r.status}</span>
                            </div>
                            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.5)", fontSize:11, marginTop:2, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{r.customer||"—"}  {r.store||""}</div>
                          </div>
                          <button onClick={function(){ setConfirm({ label:"Delete " + r.invoice_no + " (" + drvName + ", " + r.status + ")?", action:function(){ deleteOrder(r.id, r.invoice_no); } }); }}
                            style={{ background:"rgba(209,47,47,.12)", border:"1px solid rgba(209,47,47,.25)", borderRadius:8, padding:"6px 10px", color:"#D12F2F", fontSize:13, cursor:"pointer", flexShrink:0 }}>
                            🗑
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Desktop layout removed (Dec 2026, v5.1): computers show the same phone-width layout as phones
function useIsDesktop() {
  return false;
}
function dfGrid(isDesktop) {
  return isDesktop ? { display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(360px, 1fr))", columnGap:14, alignItems:"start" } : undefined;
}
// ============================================================
// v5.0 REDESIGN UI KIT (Dec 2026): shared pieces for the new layout
// Pure presentation: no data logic lives here.
// ============================================================
var DF_F = "Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif";
var DF_H = "'Space Grotesk',Inter,-apple-system,BlinkMacSystemFont,sans-serif";
var DF_HERO_BG = "linear-gradient(180deg,#C9D8EE 0%,#DEE7F4 60%,#F2F4F7 100%)";
var DF_UI_CSS = "@keyframes dfCardIn{from{transform:translateY(10px)}to{transform:translateY(0)}}@keyframes dfMenuIn{from{transform:translateY(-6px) scale(.97)}to{transform:translateY(0) scale(1)}}@keyframes dfLive{0%,100%{opacity:1}50%{opacity:.35}}.df-card{animation:dfCardIn .4s ease-out both}.df-menu{animation:dfMenuIn .18s ease-out both;transform-origin:top left}.df-live{animation:dfLive 1.4s ease-in-out infinite}.df-noscroll::-webkit-scrollbar{display:none}.df-noscroll{scrollbar-width:none}.df-alert-grid{display:grid;gap:10px;grid-template-columns:minmax(0,1fr)}.df-up-grid{display:grid;gap:16px;grid-template-columns:minmax(0,1fr)}@media (prefers-reduced-motion: reduce){.df-card,.df-menu,.df-live{animation:none}}";

function DFLogo({ size }) {
  var s = size || 30;
  return (
    <svg width={s} height={s} viewBox="0 0 200 200" aria-hidden="true">
      <rect width="200" height="200" rx="48" fill="#2F5BEA"/>
      <polygon points="100,42 154,73 100,104 46,73" fill="#fff"/>
      <polygon points="46,73 100,104 100,162 46,131" fill="#fff" fillOpacity=".6"/>
      <polygon points="154,73 100,104 100,162 154,131" fill="#fff" fillOpacity=".35"/>
    </svg>
  );
}

var DF_ICONS = {
  warehouse: <g><path d="M3 10 12 4l9 6v10H3z"/><path d="M8 20v-6h8v6"/></g>,
  truck:     <g><path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></g>,
  chart:     <path d="M5 20V10M12 20V4M19 20v-7"/>,
  card:      <g><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/></g>,
  lock:      <g><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></g>,
  user:      <g><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></g>,
  upload:    <path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>,
  box:       <g><path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="M4 7l8 4 8-4M12 11v10"/></g>,
  bell:      <g><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/></g>,
  pin:       <g><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></g>,
  search:    <g><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></g>,
  scan:      <path d="M4 8V5h3M20 8V5h-3M4 16v3h3M20 16v3h-3M8 9v6M11 9v6M14 9v6M17 9v6"/>,
  phone:     <path d="M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>,
  chat:      <path d="M4 20l1.4-4A8 8 0 1 1 8 18.6z"/>,
  help:      <g><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/></g>,
  transfer:  <path d="M4 8h13l-3-3M20 16H7l3 3"/>,
  chev:      <path d="M6 9l6 6 6-6"/>,
  broom:     <g><path d="M19 3 11.5 10.5"/><path d="M10 9.5l4.5 4.5-2 2.5c-1.6 2-4.6 3.6-8.5 3.5.2-3.6 1.6-6.7 3.5-8.5z"/><path d="M6.5 16.5 9 14M8.5 19 11 16.5"/></g>,
  selectbox: <g><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8 12.5l3 3 5-6"/></g>,
  cash:      <g><rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.8v4.4M17.5 9.8v4.4"/></g>,
  link:      <g><path d="M10 14a4 4 0 0 0 5.7 0l2.8-2.8a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-2.8 2.8a4 4 0 0 0 5.7 5.7l1-1"/></g>,
  split:     <g><rect x="2.5" y="5" width="12" height="8" rx="1.6"/><circle cx="8.5" cy="9" r="1.7"/><path d="M13.5 17.5a2.6 2.6 0 0 0 3.7 0l2.3-2.3a2.6 2.6 0 0 0-3.7-3.7l-.7.7"/><path d="M11.5 19.6"/></g>,
  pos:       <g><rect x="6" y="3" width="12" height="18" rx="2.2"/><path d="M9 7h6v3H9z"/><path d="M9.2 13.6h.01M12 13.6h.01M14.8 13.6h.01M9.2 17h.01M12 17h.01M14.8 17h.01"/></g>,
  prepaid:   <g><circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.7 2.7L16 9.6"/></g>,
  fuel:      <g><path d="M5 20V5.5A1.5 1.5 0 0 1 6.5 4h6A1.5 1.5 0 0 1 14 5.5V20"/><path d="M4 20h11M7.5 8h4"/><path d="M14 9h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8.5L18.5 6"/></g>,
  parking:   <g><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M10 16.5V7.5h3a2.6 2.6 0 0 1 0 5.2h-3"/></g>,
  toll:      <g><path d="M8.5 3 5 21M15.5 3 19 21"/><path d="M12 4v3M12 10.5v3M12 17v3"/></g>,
  carwash:   <g><path d="M8 4c2 3 3 4.6 3 6.2a3 3 0 0 1-6 0C5 8.6 6 7 8 4z"/><path d="M16.5 9c1.8 2.6 2.7 4 2.7 5.5a2.7 2.7 0 0 1-5.4 0c0-1.5.9-2.9 2.7-5.5z"/></g>,
  wrench:    <path d="M14.5 6.5a4 4 0 0 0-5.3 5.1L4 16.8 7.2 20l5.2-5.2a4 4 0 0 0 5.1-5.3l-2.5 2.5-2.6-.6-.6-2.6z"/>,
  receipt:   <g><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></g>,
  globe:     <g><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.5 3.8 5.4 3.8 8.5s-1.2 6-3.8 8.5c-2.6-2.5-3.8-5.4-3.8-8.5s1.2-6 3.8-8.5z"/></g>,
  calendar:  <g><rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></g>,
  hash:      <path d="M9.5 4 8 20M16 4l-1.5 16M4.5 9h16M3.5 15h16"/>,
  doc:       <g><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/></g>,
  alert:     <g><path d="M12 4 21 19.5H3z"/><path d="M12 10v4.5M12 17.3v.2"/></g>,
  bike:      <g><circle cx="6" cy="16.5" r="3.5"/><circle cx="18" cy="16.5" r="3.5"/><path d="M6 16.5 10 9h5l3 7.5M10 9 8.5 6H7M13 9l2-3h2.5"/></g>,
  inbox:     <g><path d="M4 13l2.5-7.5h11L20 13v6H4z"/><path d="M4 13h4.5l1 2.5h5l1-2.5H20"/></g>,
  send:      <g><path d="M21 3 10.5 13.5"/><path d="M21 3l-6.5 18-4-7.5L3 9.5z"/></g>,
  trophy:    <g><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7"/></g>,
  logout:    <g><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 16l-4-4 4-4M6 12h10"/></g>,
  edit:      <g><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></g>,
  plus:      <path d="M12 5v14M5 12h14"/>,
  close:     <path d="M6 6l12 12M18 6 6 18"/>,
  route:     <g><circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/></g>,
  id:        <g><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.6-1.5 1.7-2 3-2s2.4.5 3 2M14 10h4M14 13h3"/></g>,
  car:       <g><path d="M5 16l1.5-5a2 2 0 0 1 2-1.5h7a2 2 0 0 1 2 1.5L19 16"/><rect x="3" y="15" width="18" height="4" rx="1.5"/><circle cx="7.5" cy="19" r="1.5"/><circle cx="16.5" cy="19" r="1.5"/></g>,
  history:   <g><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.6"/><path d="M4 4v4.6h4.6M12 8v4l3 2"/></g>,
  more:      <g><circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/></g>,
  check:     <path d="M5 12.5l4.5 4.5L19 7"/>,
  settings:  <g><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></g>
};

function DFIcon({ name, size, color, width }) {
  var s = size || 20;
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth={width || 2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ color: color || "currentColor", flexShrink:0, display:"block" }}>
      {DF_ICONS[name] || null}
    </svg>
  );
}

// Status chip colours from the redesign
var DF_CHIP = {
  collected: { label:"On the way", bg:"#DDF3F2", fg:"#0D6A6B" },
  pending:   { label:"Pending",    bg:"#FFF1D6", fg:"#7A4F00" },
  delivered: { label:"Delivered",  bg:"#DDF5E7", fg:"#136C3A" },
  postponed: { label:"Postponed",  bg:"#ECE6FD", fg:"#5B3CC4" },
  cancelled: { label:"Cancelled",  bg:"#FDE2E0", fg:"#A3261B" }
};
function dfChipKey(order, adminView) {
  if (!order) return "pending";
  if (order.status === "pending" && order.scanned) return "collected";
  return DF_CHIP[order.status] ? order.status : "pending";
}
function DFChip({ k, label, small }) {
  var c = DF_CHIP[k] || DF_CHIP.pending;
  return <span style={{ flexShrink:0, fontFamily:DF_F, fontSize:11, fontWeight:700, padding:small?"3px 8px":"5px 10px", borderRadius:999, background:c.bg, color:c.fg, whiteSpace:"nowrap" }}>{label || c.label}</span>;
}
function DFTag({ children, tone }) {
  var tones = { grey:["#F1F3F6","#3A404B"], blue:["#2F5BEA","#FFFFFF"], amber:["#FFF1D6","#7A4F00"], teal:["#DDF3F2","#0D6A6B"] };
  var t = tones[tone || "grey"];
  return <span style={{ fontFamily:DF_F, fontSize:12, fontWeight:tone==="blue"?700:600, padding:"4px 9px", borderRadius:8, background:t[0], color:t[1], whiteSpace:"nowrap" }}>{children}</span>;
}

// Top bar: logo + name on the left, anything on the right
function DFTopBar({ sub, live, right }) {
  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:10 }}>
      <div style={{ display:"flex", alignItems:"center", gap:8, minWidth:0 }}>
        <DFLogo size={30} />
        <div style={{ minWidth:0 }}>
          <div style={{ fontFamily:DF_H, fontSize:20, fontWeight:700, color:"var(--df-brand, #2546C4)", lineHeight:1.05 }}>DeliverFlow</div>
          {sub && (
            <div style={{ fontFamily:DF_F, fontSize:11, color:"var(--df-sub, #3A404B)", display:"flex", alignItems:"center", gap:5, marginTop:3, whiteSpace:"nowrap" }}>
              {sub}
              {live === "live" && <span className="df-live" style={{ width:7, height:7, borderRadius:"50%", background:"#1E9E5A" }} />}
              {live === "live" && <span style={{ color:"var(--df-live, #136C3A)", fontWeight:600 }}>Live</span>}
              {live === "sync" && <span style={{ color:"var(--df-warn, #7A4F00)", fontWeight:600 }}>Syncing…</span>}
            </div>
          )}
        </div>
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:6, flexShrink:0 }}>{right}</div>
    </div>
  );
}

// v5.1 SKY: the top area's background follows the time of day in Kuwait
var DF_SKY_CSS = "@keyframes dfHCloud{from{transform:translateX(-220px)}to{transform:translateX(110vw)}}@keyframes dfSpin{to{transform:rotate(360deg)}}@keyframes dfTwinkle{0%,100%{opacity:.2}50%{opacity:1}}@keyframes dfBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}@keyframes dfGlow{0%,100%{opacity:.45}50%{opacity:.85}}.df-hcloud{position:absolute;left:0;animation-name:dfHCloud;animation-timing-function:linear;animation-iteration-count:infinite;will-change:transform}.df-rays{transform-box:fill-box;transform-origin:center;animation:dfSpin 40s linear infinite}.df-star{animation:dfTwinkle 3s ease-in-out infinite}.df-bob{animation:dfBob 7s ease-in-out infinite}.df-glow{animation:dfGlow 5s ease-in-out infinite}@media (prefers-reduced-motion: reduce){.df-hcloud,.df-rays,.df-star,.df-bob,.df-glow{animation:none}}";
var DF_SKY = {
  dawn:      { label:"Dawn",      bg:"linear-gradient(180deg,#AEB2E6 0%,#D9B7D6 38%,#F7CDC2 70%,#F2F4F7 100%)", dark:false, body:"sun",  pos:{ right:"16%", top:82, size:46 }, sun:"#FFD58A", glow:"#FFC9A0", rays:false, cloud:"#FBE4EC", cloudOp:.8,  stars:.45 },
  morning:   { label:"Morning",   bg:"linear-gradient(180deg,#A9D0F8 0%,#CFE3FA 40%,#FCEBC9 75%,#F2F4F7 100%)", dark:false, body:"sun",  pos:{ right:"24%", top:66, size:50 }, sun:"#FFC83A", glow:"#FFE08A", rays:true,  cloud:"#FFFFFF", cloudOp:.9,  stars:0 },
  midday:    { label:"Midday",    bg:"linear-gradient(180deg,#8EC2F6 0%,#B9DAFA 45%,#DDEDFC 78%,#F2F4F7 100%)", dark:false, body:"sun",  pos:{ right:"32%", top:58, size:54 }, sun:"#FFD43B", glow:"#FFF1A6", rays:true,  cloud:"#FFFFFF", cloudOp:.95, stars:0 },
  afternoon: { label:"Afternoon", bg:"linear-gradient(180deg,#A6CBF2 0%,#D4E4F6 42%,#FADFC0 76%,#F2F4F7 100%)", dark:false, body:"sun",  pos:{ right:"13%", top:68, size:50 }, sun:"#FFB938", glow:"#FFD59A", rays:true,  cloud:"#FFF7EC", cloudOp:.9,  stars:0 },
  sunset:    { label:"Sunset",    bg:"linear-gradient(180deg,#C7A1D6 0%,#EFA2B2 35%,#F9C09A 68%,#F2F4F7 100%)", dark:false, body:"sun",  pos:{ right:"10%", top:78, size:60 }, sun:"#FF9A3D", glow:"#FFB27A", rays:false, cloud:"#FFD6C8", cloudOp:.75, stars:0 },
  night:     { label:"Night",     bg:"linear-gradient(180deg,#0E1A3F 0%,#1B2B5E 58%,#3A4B86 86%,#F2F4F7 100%)", dark:true,  body:"moon", pos:{ right:"20%", top:62, size:40 }, sun:"#F6F1D5", glow:"#AFC0FF", rays:false, cloud:"#8794CC", cloudOp:.35, stars:1 },
};
var DF_SKY_INK_DAY   = { "--df-ink":"#111317", "--df-ink2":"#4A505C", "--df-brand":"#2546C4", "--df-sub":"#3A404B", "--df-live":"#136C3A", "--df-warn":"#7A4F00" };
var DF_SKY_INK_NIGHT = { "--df-ink":"#FFFFFF", "--df-ink2":"rgba(255,255,255,.8)", "--df-brand":"#CFDAFF", "--df-sub":"rgba(255,255,255,.82)", "--df-live":"#86E3AC", "--df-warn":"#FFD27A" };
function dfKuwaitClock(d) {
  d = d || new Date();
  try {
    var parts = new Intl.DateTimeFormat("en-GB", { timeZone:"Asia/Kuwait", hour:"2-digit", minute:"2-digit", hourCycle:"h23" }).formatToParts(d);
    var h = Number(parts.find(function(p){ return p.type === "hour"; }).value) % 24;
    var m = Number(parts.find(function(p){ return p.type === "minute"; }).value);
    return { h:h, m:m };
  } catch(e) {
    var k = new Date(d.getTime() + (d.getTimezoneOffset() + 180) * 60000); // Kuwait is UTC+3 all year
    return { h:k.getHours(), m:k.getMinutes() };
  }
}
function dfSkyPhase(h, m) {
  var t = h + m / 60;
  if (t < 4.75)  return "night";
  if (t < 6.25)  return "dawn";
  if (t < 11)    return "morning";
  if (t < 14.5)  return "midday";
  if (t < 17)    return "afternoon";
  if (t < 18.5)  return "sunset";
  return "night";
}
function dfClockLabel(h, m) {
  var ap = h < 12 ? "AM" : "PM";
  var hh = h % 12 === 0 ? 12 : h % 12;
  return hh + ":" + (m < 10 ? "0" : "") + m + " " + ap;
}
// Current phase, re-checked every 30 seconds
function useDFSkyPhase(force) {
  const [p, setP] = useState(function(){ var c = dfKuwaitClock(); return dfSkyPhase(c.h, c.m); });
  useEffect(function(){
    if (force) return;
    var t = setInterval(function(){ var c = dfKuwaitClock(); setP(dfSkyPhase(c.h, c.m)); }, 30000);
    return function(){ clearInterval(t); };
  }, [force]);
  return force || p;
}
function DFCloudShape({ w, fill }) {
  return (
    <svg width={w} height={w * .45} viewBox="0 0 100 45" aria-hidden="true" style={{ display:"block" }}>
      <ellipse cx="50" cy="32" rx="46" ry="12" fill={fill} />
      <circle cx="34" cy="24" r="15" fill={fill} />
      <circle cx="58" cy="18" r="18" fill={fill} />
      <circle cx="76" cy="27" r="11" fill={fill} />
    </svg>
  );
}
var DF_STARS = [[6,14,0],[14,38,1.2],[22,10,2.1],[31,30,.6],[40,16,1.7],[47,44,2.6],[55,8,.3],[63,26,1.4],[71,12,2.2],[79,40,.9],[86,20,1.9],[93,9,.5],[10,56,2.4],[37,58,1.1],[68,54,.2],[89,60,1.6]];
function DFSkyScene({ phase }) {
  var S = DF_SKY[phase] || DF_SKY.midday;
  const idRef = useRef("dfm" + Math.random().toString(36).slice(2, 8));
  var sz = S.pos.size;
  var clouds = [
    { top:"12%", w:120, dur:110, delay:20 },
    { top:"34%", w:86,  dur:150, delay:95 },
    { top:"6%",  w:64,  dur:180, delay:150 },
    { top:"52%", w:140, dur:130, delay:60 },
  ];
  return (
    <div aria-hidden="true" style={{ position:"absolute", inset:0, overflow:"hidden", pointerEvents:"none", zIndex:0 }}>
      <style>{DF_SKY_CSS}</style>
      {S.stars > 0 && DF_STARS.map(function(st, i){
        return <span key={i} className="df-star" style={{ position:"absolute", left:st[0] + "%", top:st[1] + "%", width:i % 4 === 0 ? 3 : 2, height:i % 4 === 0 ? 3 : 2, borderRadius:"50%", background:"#FFFFFF", opacity:S.stars, animationDelay:st[2] + "s", boxShadow:"0 0 4px rgba(255,255,255,.8)" }} />;
      })}
      <div className="df-bob" style={{ position:"absolute", right:S.pos.right, top:S.pos.top, width:sz, height:sz }}>
        <div className="df-glow" style={{ position:"absolute", inset:-sz * .55, borderRadius:"50%", background:"radial-gradient(circle," + S.glow + " 0%," + S.glow + "00 70%)" }} />
        {S.rays && (
          <svg className="df-rays" width={sz * 1.9} height={sz * 1.9} viewBox="0 0 100 100" style={{ position:"absolute", left:-sz * .45, top:-sz * .45 }}>
            {[0,1,2,3,4,5,6,7,8,9,10,11].map(function(i){
              var a = i * Math.PI / 6;
              return <line key={i} x1={50 + Math.cos(a) * 32} y1={50 + Math.sin(a) * 32} x2={50 + Math.cos(a) * 44} y2={50 + Math.sin(a) * 44} stroke={S.sun} strokeWidth="3.2" strokeLinecap="round" opacity=".75" />;
            })}
          </svg>
        )}
        <svg width={sz} height={sz} viewBox="0 0 100 100" style={{ position:"absolute", left:0, top:0 }}>
          {S.body === "moon" ? (
            <React.Fragment>
              <defs>
                <mask id={idRef.current}>
                  <rect x="0" y="0" width="100" height="100" fill="#fff" />
                  <circle cx="66" cy="36" r="40" fill="#000" />
                </mask>
              </defs>
              <circle cx="50" cy="50" r="46" fill={S.sun} mask={"url(#" + idRef.current + ")"} />
            </React.Fragment>
          ) : (
            <circle cx="50" cy="50" r="46" fill={S.sun} />
          )}
        </svg>
      </div>
      {clouds.map(function(c, i){
        return (
          <div key={i} className="df-hcloud" style={{ top:c.top, opacity:S.cloudOp * (i === 2 ? .7 : 1), animationDuration:c.dur + "s", animationDelay:"-" + c.delay + "s" }}>
            <DFCloudShape w={c.w} fill={S.cloud} />
          </div>
        );
      })}
    </div>
  );
}

// v5.2: live Kuwait date + time chip for the top bar
function dfKuwaitNow() {
  var d = new Date();
  try {
    return {
      time: new Intl.DateTimeFormat("en-US", { timeZone:"Asia/Kuwait", hour:"numeric", minute:"2-digit", second:"2-digit", hour12:true }).format(d),
      date: new Intl.DateTimeFormat("en-GB", { timeZone:"Asia/Kuwait", weekday:"short", day:"numeric", month:"short" }).format(d)
    };
  } catch (e) {
    var k = new Date(d.getTime() + (d.getTimezoneOffset() + 180) * 60000);
    var h = k.getHours(), m = k.getMinutes(), s2 = k.getSeconds();
    var DN = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], MN = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    return { time: ((h % 12) || 12) + ":" + String(m).padStart(2, "0") + ":" + String(s2).padStart(2, "0") + (h < 12 ? " AM" : " PM"), date: DN[k.getDay()] + " " + k.getDate() + " " + MN[k.getMonth()] };
  }
}
function DFLiveClock() {
  const [now, setNow] = useState(dfKuwaitNow);
  useEffect(function() {
    var t = setInterval(function() { setNow(dfKuwaitNow()); }, 1000);
    return function() { clearInterval(t); };
  }, []);
  return (
    <div aria-label={"Kuwait time " + now.time + ", " + now.date} style={{ height:40, padding:"0 4px 0 2px", display:"flex", flexDirection:"column", justifyContent:"center", alignItems:"flex-end", flexShrink:0 }}>
      <div style={{ fontFamily:DF_F, fontSize:14, fontWeight:700, color:"var(--df-ink, #111317)", lineHeight:1.1, fontVariantNumeric:"tabular-nums", whiteSpace:"nowrap" }}>{now.time}</div>
      <div style={{ fontFamily:DF_F, fontSize:10.5, fontWeight:500, color:"var(--df-ink2, #4A505C)", lineHeight:1.25, whiteSpace:"nowrap" }}>{now.date}</div>
    </div>
  );
}

// v5.2.3: glossy 3D icon tile (replaces emoji)
var DF_3D_TONES = {
  amber:["#FFCB66","#E08600","rgba(224,134,0,.35)"], purple:["#C9A2FF","#8B3FE8","rgba(139,63,232,.32)"],
  teal:["#4FD8DA","#0B8E91","rgba(11,142,145,.32)"], green:["#63DE9C","#159A55","rgba(21,154,85,.32)"],
  blue:["#7A9DFF","#2F5BEA","rgba(47,91,234,.32)"], red:["#FF8E82","#D12F2F","rgba(209,47,47,.32)"],
  slate:["#A3AEC2","#5B6678","rgba(91,102,120,.3)"], orange:["#FFAA70","#E5602A","rgba(229,96,42,.32)"],
  sky:["#74CCFF","#1F8FE0","rgba(31,143,224,.32)"], wa:["#4BE38A","#128C7E","rgba(18,140,126,.32)"]
};
var DF_3D_DEFAULT = { cash:"amber", link:"purple", split:"teal", pos:"blue", prepaid:"green", fuel:"orange", parking:"blue", toll:"slate", carwash:"sky",
  wrench:"purple", receipt:"slate", user:"blue", phone:"green", globe:"teal", calendar:"orange", hash:"purple", id:"blue", doc:"amber",
  alert:"red", box:"amber", car:"blue", truck:"blue", bike:"blue", inbox:"slate", chat:"wa", send:"wa", trophy:"amber", check:"green", plus:"amber", card:"teal" };
function DF3DIcon({ name, size, tone }) {
  var P = DF_3D_TONES[tone || DF_3D_DEFAULT[name] || "blue"];
  var sz = size || 32, r = Math.round(sz * 0.3);
  return (
    <span aria-hidden="true" style={{ width:sz, height:sz, borderRadius:r, flexShrink:0, display:"inline-flex", alignItems:"center", justifyContent:"center", position:"relative", verticalAlign:"middle",
      background:"linear-gradient(145deg," + P[0] + " 0%," + P[1] + " 100%)",
      boxShadow:"inset 0 1.5px 0 rgba(255,255,255,.55), inset 0 -2.5px 5px rgba(0,0,0,.12), 0 4px 10px " + P[2] }}>
      <span style={{ position:"absolute", left:"12%", right:"12%", top:"6%", height:"44%", borderRadius:Math.round(r * 0.8), background:"linear-gradient(180deg,rgba(255,255,255,.5),rgba(255,255,255,0))" }} />
      <span style={{ position:"relative", display:"flex", filter:"drop-shadow(0 1px 1px rgba(0,0,0,.25))" }}><DFIcon name={name} size={Math.round(sz * 0.56)} color="#FFFFFF" width={2.2} /></span>
    </span>
  );
}
function dfExpIcon(t) { return t === "Fuel" ? "fuel" : t === "Parking" ? "parking" : t === "Toll" ? "toll" : t === "Car Wash" ? "carwash" : t === "Maintenance" ? "wrench" : "receipt"; }

// v5.2: 3D parcel-box icons for the summary tiles (badge: stack, clock, truck, check, alert)
var _df3dN = 0;
function DF3DBox({ badge, size }) {
  var sz = size || 30;
  var id = React.useMemo(function(){ _df3dN += 1; return "df3d" + _df3dN; }, []);
  var B = {
    clock: { c1:"#FFC24D", c2:"#E08A00", g:<g stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none"><path d="M48 39v6l4 2.5"/></g> },
    truck: { c1:"#3FC6C8", c2:"#0D8A8C", g:<g fill="#fff"><path d="M41 41h9v7h-9zM50 43.5h3.5l2.5 2.6V48H50z"/><circle cx="44" cy="49.3" r="1.9"/><circle cx="52.6" cy="49.3" r="1.9"/></g> },
    check: { c1:"#4CD38A", c2:"#178A4C", g:<path d="M43 45.5l3.6 3.6 7-7.4" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none"/> },
    alert: { c1:"#FF7A6E", c2:"#C9291B", g:<g fill="#fff"><rect x="46.6" y="38.5" width="2.8" height="8" rx="1.4"/><circle cx="48" cy="50.2" r="1.7"/></g> }
  }[badge];
  function box(dx, dy, sc) {
    return (
      <g transform={"translate(" + dx + " " + dy + ") scale(" + sc + ")"}>
        <path d="M32 6 56 18 32 30 8 18z" fill={"url(#" + id + "t)"}/>
        <path d="M8 18 32 30v28L8 46z" fill={"url(#" + id + "l)"}/>
        <path d="M56 18 32 30v28l24-12z" fill={"url(#" + id + "r)"}/>
        <path d="M20 12 44 24v8l-6 3v-8L14 15z" fill="#F7DDB0" opacity=".95"/>
        <path d="M44 24v8l-6 3v-8z" fill="#D9AE6E"/>
        <path d="M32 30v28" stroke="#8A5524" strokeOpacity=".35" strokeWidth="1"/>
      </g>
    );
  }
  return (
    <svg width={sz} height={sz} viewBox="0 0 64 64" aria-hidden="true" style={{ display:"block", flexShrink:0, filter:"drop-shadow(0 3px 4px rgba(90,55,20,.22))" }}>
      <defs>
        <linearGradient id={id + "t"} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F1C98C"/><stop offset="1" stopColor="#DFAE6C"/></linearGradient>
        <linearGradient id={id + "l"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D69A58"/><stop offset="1" stopColor="#B97A3C"/></linearGradient>
        <linearGradient id={id + "r"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B47534"/><stop offset="1" stopColor="#925B26"/></linearGradient>
        {B && <linearGradient id={id + "b"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={B.c1}/><stop offset="1" stopColor={B.c2}/></linearGradient>}
      </defs>
      {badge === "stack" ? <g>{box(-6, 10, 0.78)}{box(20, 13, 0.7)}{box(7, -3, 0.72)}</g> : box(0, 0, 1)}
      {B && <g transform="translate(48 46) scale(1.32) translate(-48 -46)"><circle cx="48" cy="46" r="12.5" fill="#fff"/><circle cx="48" cy="46" r="10.5" fill={"url(#" + id + "b)"}/>{badge === "clock" && <circle cx="48" cy="46" r="6.2" fill="none" stroke="#fff" strokeWidth="2.2"/>}{B.g}</g>}
    </svg>
  );
}
// v5.2: summary tile with a 3D icon
function DFStatTile({ icon, label, value, color, compact }) {
  return (
    <div style={{ background:"#FFFFFF", borderRadius:compact ? 14 : 16, padding:compact ? "8px 7px 7px" : "9px 7px 8px", minWidth:0, boxShadow:"0 1px 2px rgba(20,40,90,.04)" }}>
      <div style={{ display:"flex", alignItems:"center", gap:5 }}>
        <DF3DBox badge={icon} size={compact ? 30 : 34} />
        <div style={{ fontFamily:DF_H, fontSize:compact ? 18 : 21, fontWeight:700, color:color, lineHeight:1.1, minWidth:0, overflow:"hidden", textOverflow:"ellipsis" }}>{value}</div>
      </div>
      <div style={{ fontFamily:DF_F, fontSize:10.5, color:"#4A505C", marginTop:4, letterSpacing:"-0.1px", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{label}</div>
    </div>
  );
}

function DFRoundButton({ icon, label, onClick, dark, tone, size }) {
  var bs = size || 44;
  var bg = dark ? "#111317" : (tone === "amber" ? "#FFF1D6" : "#FFFFFF");
  var fg = dark ? "#FFFFFF" : (tone === "amber" ? "#7A4F00" : "#111317");
  return (
    <button aria-label={label} title={label} onClick={onClick}
      style={{ width:bs, height:bs, borderRadius:"50%", border:"none", background:bg, display:"flex", alignItems:"center", justifyContent:"center", boxShadow:dark?"none":"0 2px 8px rgba(20,40,90,.08)", cursor:"pointer", flexShrink:0 }}>
      <DFIcon name={icon} size={bs >= 44 ? 20 : 19} color={fg} />
    </button>
  );
}

function DFPillButton({ children, onClick, dark, tone }) {
  var fg = dark ? "#FFFFFF" : (tone === "amber" ? "#7A4F00" : "#111317");
  return (
    <button onClick={onClick}
      style={{ height:40, padding:"0 14px", borderRadius:999, border:"none", background:dark?"#111317":"#FFFFFF", color:fg, fontFamily:DF_F, fontSize:12, fontWeight:600, cursor:"pointer", whiteSpace:"nowrap" }}>
      {children}
    </button>
  );
}

// Gradient page top. Children sit below the top bar.
var DF_SKY_TAIL = 150;
function DFHero({ topBar, children, title, kicker, skyPhase, tail }) {
  var phase = useDFSkyPhase(skyPhase);
  var S = DF_SKY[phase] || DF_SKY.midday;
  var vars = S.dark ? DF_SKY_INK_NIGHT : DF_SKY_INK_DAY;
  return (
    <div data-sky={phase} style={Object.assign({ position:"relative", flexShrink:0 }, vars)}>
      {/* v5.2.1: the sky colour runs on below the top area and fades into the page */}
      <div aria-hidden="true" style={{ position:"absolute", left:0, right:0, top:0, bottom:tail ? -DF_SKY_TAIL : 0, background:S.bg, transition:"background 1.2s ease", zIndex:-1, pointerEvents:"none" }} />
      <DFSkyScene phase={phase} />
      <div style={{ position:"relative", zIndex:1, padding:"calc(env(safe-area-inset-top, 0px) + 16px) 16px 14px", display:"flex", flexDirection:"column", gap:14 }}>
        {topBar}
        {/* v5.2.1: open band of sky between the top bar and the first card */}
        <div aria-hidden="true" style={{ height:30, flexShrink:0 }} />
        {(title || kicker) && (
          <div>
            {kicker && <div style={{ fontFamily:DF_F, fontSize:13, color:"var(--df-ink2, #4A505C)" }}>{kicker}</div>}
            {title && <div style={{ fontFamily:DF_H, fontSize:24, fontWeight:700, color:"var(--df-ink, #111317)", lineHeight:1.2 }}>{title}</div>}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

// Search field in the redesign's pill style
function DFSearch({ value, onChange, placeholder }) {
  return (
    <div style={{ flex:1, display:"flex", alignItems:"center", gap:8, background:"rgba(255,255,255,.88)", borderRadius:999, height:48, padding:"0 8px 0 16px", minWidth:0 }}>
      <DFIcon name="search" size={16} color="#4A505C" />
      <input type="search" value={value} onChange={function(e){ onChange(e.target.value); }} placeholder={placeholder}
        style={{ flex:1, minWidth:0, border:"none", outline:"none", background:"transparent", fontFamily:DF_F, fontSize:16, color:"#111317", height:44 }} />
      {value ? (
        <button aria-label="Clear search" onClick={function(){ onChange(""); }}
          style={{ width:36, height:36, borderRadius:"50%", border:"none", background:"#EEF1F5", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
          <DFIcon name="close" size={14} color="#3A404B" />
        </button>
      ) : null}
    </div>
  );
}

// Row of dropdown boxes (Date / Store / Payment …). items: [{ key, title, value, options:[{ label, value, count, date }], onPick }]
function DFDropdowns({ items }) {
  const [open, setOpen] = useState(null);
  var n = items.length;
  var openIdx = -1;
  items.forEach(function(it, i){ if (it.key === open) openIdx = i; });
  var openItem = openIdx >= 0 ? items[openIdx] : null;
  var menuPos = openIdx <= 0 ? { left:0 } : (openIdx === n - 1 ? { right:0 } : { left:"calc(" + (openIdx * 100 / n) + "% - 20px)" });
  return (
    <div style={{ display:"flex", gap:8, position:"relative" }}>
      {open && <div onClick={function(){ setOpen(null); }} style={{ position:"fixed", inset:0, zIndex:40 }} />}
      {items.map(function(it) {
        var isOpen = open === it.key;
        return (
          <button key={it.key} onClick={function(){ setOpen(isOpen ? null : it.key); }} aria-expanded={isOpen}
            style={{ flex:1, minWidth:0, height:48, borderRadius:16, border:"1px solid " + (isOpen ? "#2F5BEA" : "#D6DBE2"), background:"#FFFFFF", display:"flex", alignItems:"center", gap:6, padding:"0 10px", textAlign:"left", cursor:"pointer", position:"relative", zIndex:isOpen?41:"auto" }}>
            <span style={{ display:"flex", flexDirection:"column", minWidth:0, flex:1 }}>
              <span style={{ fontFamily:DF_F, fontSize:10, fontWeight:600, color:"#5B6270", textTransform:"uppercase", letterSpacing:".4px" }}>{it.title}</span>
              <span style={{ fontFamily:DF_F, fontSize:13, fontWeight:700, color:"#111317", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{it.value}</span>
            </span>
            <span style={{ transform:"rotate(" + (isOpen ? 180 : 0) + "deg)", transition:"transform .2s" }}><DFIcon name="chev" size={14} color="#111317" width={2.4} /></span>
          </button>
        );
      })}
      {openItem && (
        <div className="df-menu" role="listbox"
          style={Object.assign({ position:"absolute", top:54, width:220, maxWidth:"100%", maxHeight:320, overflowY:"auto", zIndex:42, background:"#FFFFFF", borderRadius:18, padding:6, boxShadow:"0 16px 40px rgba(20,40,90,.18)", display:"flex", flexDirection:"column" }, menuPos)}>
          {openItem.options.map(function(o, i) {
            if (o.date) {
              return (
                <label key={"d" + i} style={{ minHeight:44, borderRadius:12, display:"flex", alignItems:"center", justifyContent:"space-between", gap:8, padding:"0 12px", fontFamily:DF_F, fontSize:14, fontWeight:500, color:"#111317" }}>
                  {o.label}
                  <input type="date" onChange={function(e){ if (e.target.value) { openItem.onPick(e.target.value, o); setOpen(null); } }}
                    style={{ fontFamily:DF_F, fontSize:14, border:"1px solid #D6DBE2", borderRadius:10, padding:"6px 8px", colorScheme:"light", maxWidth:140 }} />
                </label>
              );
            }
            var sel = o.label === openItem.value;
            return (
              <button key={String(o.value) + i} role="option" aria-selected={sel} onClick={function(){ openItem.onPick(o.value, o); setOpen(null); }}
                style={{ minHeight:44, border:"none", borderRadius:12, background:sel?"#EEF2FD":"transparent", display:"flex", alignItems:"center", justifyContent:"space-between", gap:8, padding:"0 12px", fontFamily:DF_F, fontSize:14, fontWeight:sel?700:500, color:"#111317", cursor:"pointer", textAlign:"left" }}>
                <span>{o.label}{o.count !== undefined && <span style={{ color:"#5B6270", fontWeight:500 }}> · {o.count}</span>}</span>
                {sel && <span style={{ fontFamily:DF_F, fontSize:12, fontWeight:600, color:"#2546C4" }}>Selected</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Status tabs: black pill when active
function DFTabs({ tabs, active, onPick }) {
  return (
    <div className="df-noscroll" style={{ display:"flex", gap:6, overflowX:"auto", padding:"2px 0 4px" }}>
      {tabs.map(function(t) {
        var on = t.id === active;
        return (
          <button key={t.id} onClick={function(){ onPick(t.id); }}
            style={{ flexShrink:0, height:36, padding:t.count !== undefined ? "0 6px 0 13px" : "0 13px", borderRadius:999, border:"none", background:on?"#111317":"#FFFFFF", color:on?"#FFFFFF":"#3A404B", fontFamily:DF_F, fontSize:12.5, fontWeight:600, cursor:"pointer", whiteSpace:"nowrap", display:"flex", alignItems:"center", gap:6 }}>
            {t.label}{t.count !== undefined && <span style={{ minWidth:22, height:22, padding:"0 6px", borderRadius:999, background:on?"rgba(255,255,255,.18)":"#F2F4F7", color:on?"#FFFFFF":"#111317", fontSize:11, fontWeight:700, display:"inline-flex", alignItems:"center", justifyContent:"center", boxSizing:"border-box" }}>{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

// Floating dark bottom bar. items: [{ id, label, icon, badge }]
function DFFloatNav({ items, active, onPick, activeLabel }) {
  return (
    <nav aria-label="Main" style={{ position:"absolute", left:0, right:0, bottom:"calc(env(safe-area-inset-bottom, 0px) + 14px)", display:"flex", justifyContent:"center", padding:items.length > 5 ? "0 10px" : "0 16px", pointerEvents:"none", zIndex:30 }}>
      <div style={{ width:"100%", minWidth:0, maxWidth:560, height:64, borderRadius:999, background:"#111317", display:"flex", alignItems:"center", justifyContent:"space-between", boxSizing:"border-box", padding:items.length > 5 ? "0 7px" : "0 8px", boxShadow:"0 10px 30px rgba(17,19,23,.25)", pointerEvents:"auto", gap:2 }}>
        {items.map(function(it) {
          var on = it.id === active;
          var badge = it.badge > 0 ? (
            <span style={{ position:"absolute", top:4, right:on?2:4, minWidth:16, height:16, borderRadius:8, background:it.badgeTone==="blue"?"#2F5BEA":"#E5484D", color:"#fff", fontFamily:DF_F, fontSize:10, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center", padding:"0 4px", border:"2px solid #111317" }}>{it.badge > 99 ? "99+" : it.badge}</span>
          ) : null;
          if (on) {
            return (
              <button key={it.id} onClick={function(){ onPick(it.id); }} aria-current="page"
                style={{ position:"relative", height:48, borderRadius:999, border:"none", background:"#FFFFFF", display:"flex", alignItems:"center", gap:6, padding:items.length > 5 ? "0 11px" : "0 14px", color:"#111317", fontFamily:DF_F, fontSize:13, fontWeight:700, cursor:"pointer", flex:"0 1 auto", minWidth:44, whiteSpace:"nowrap" }}>
                <span style={{ display:"flex", flexShrink:0 }}><DFIcon name={it.icon} size={18} color="#2F5BEA" /></span><span style={{ overflow:"hidden", textOverflow:"ellipsis" }}>{(on && activeLabel) || it.label}</span>{badge}
              </button>
            );
          }
          return (
            <button key={it.id} onClick={function(){ onPick(it.id); }} aria-label={it.label} title={it.label}
              style={{ position:"relative", flex:"1 1 0", minWidth:32, maxWidth:48, padding:0, height:48, borderRadius:24, border:"none", background:"transparent", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
              <DFIcon name={it.icon} size={20} color="#A9AEB8" />{badge}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

// Date choices shared by driver + admin: Today, Yesterday, each date that has orders, pick a date
function dfParseDMY(d) {
  var p = String(d || "").split("/");
  if (p.length !== 3) return null;
  var dt = new Date(parseInt(p[2]), parseInt(p[1]) - 1, parseInt(p[0]));
  return isNaN(dt.getTime()) ? null : dt;
}
function dfDateLabel(ds) {
  var today = new Date().toDateString();
  var yest = new Date(Date.now() - 86400000).toDateString();
  if (!ds || ds === today) return "Today";
  if (ds === yest) return "Yesterday";
  if (ds === "all7") return "Last 7 days";
  var dt = new Date(ds);
  if (isNaN(dt.getTime())) return "Today";
  return dt.getDate() + " " + ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][dt.getDay()] + " " + ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][dt.getMonth()];
}
function dfDateOptions(orders, withWeek) {
  var counts = {};
  (orders || []).forEach(function(o) {
    var dt = dfParseDMY(o.assignedDate || o.date || "");
    if (dt) { var k = dt.toDateString(); counts[k] = (counts[k] || 0) + 1; }
  });
  var today = new Date().toDateString();
  var yest = new Date(Date.now() - 86400000).toDateString();
  var opts = [{ label:"Today", value:null, count:counts[today] || 0 }, { label:"Yesterday", value:yest, count:counts[yest] || 0 }];
  if (withWeek) opts.push({ label:"Last 7 days", value:"all7" });
  Object.keys(counts).sort(function(a, b){ return new Date(b) - new Date(a); }).forEach(function(k) {
    if (k === today || k === yest) return;
    opts.push({ label:dfDateLabel(k), value:k, count:counts[k] });
  });
  opts.push({ label:"Pick date", date:true });
  return opts;
}
function dfDateFromInput(v) { return new Date(v + "T12:00:00").toDateString(); }

function AdminUploadTab({ allOrders, onOrdersParsed, onAssignDriver, onStatusUpdate, onOrdersRefresh }) {
  const [parsed, setParsed] = useState(null);
  const [assignTo, setAssignTo] = useState("");
  const [toast, setToast] = useState(null);
  const [selectAll, setSelectAll] = useState(true);
  const [selected, setSelected] = useState(new Set());

  function showToast(msg) {
    setToast({ msg, ttype:"success" });
    setTimeout(function() { setToast(null); }, 3000);
  }

  function handleParsed(orders, driverName, company) {
    const matched = DRIVERS.find(function(d) { return d.name.toLowerCase() === (driverName || "").toLowerCase(); });
    setAssignTo(matched ? matched.id : "");
    setParsed({ orders, driverName, company });
    const idxSet = new Set();
    for (let i = 0; i < orders.length; i++) idxSet.add(i);
    setSelected(idxSet);
    setSelectAll(true);
  }

  function handleAssign() {
    if (!assignTo || !parsed) return;
    const toAssign = parsed.orders.filter(function(_, i) { return selected.has(i); });
    onOrdersParsed(toAssign, assignTo);
    const driverName = DRIVERS.find(function(d) { return d.id === assignTo; });
    showToast("Assigned " + toAssign.length + " orders to " + (driverName ? driverName.name : "Driver") + "!");
    setParsed(null);
    setSelected(new Set());
  }

  function toggleSelect(i) {
    setSelected(function(prev) {
      const n = new Set(prev);
      if (n.has(i)) { n.delete(i); } else { n.add(i); }
      return n;
    });
  }

  const pendingOrders = allOrders.filter(function(o) { return o.status === "pending" && !o.scanned; });
  const collectedOrders = allOrders.filter(function(o) { return o.scanned || o.status === "collected"; });

  return (
    <div style={{ flex:1, overflowY:"auto", padding:"0 16px 80px" }}>
      {toast && <Toast msg={toast.msg} toastKind={toast.ttype} />}


      <div style={{ background:"#FFFFFF", borderRadius:22, padding:12, marginBottom:14 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", margin:"0 2px 10px" }}>
        <span style={{ fontFamily:DF_H, fontSize:16, fontWeight:700, color:"#111317" }}>Add orders</span>
        <span style={{ fontFamily:DF_F, fontSize:11, color:"#4A505C" }}>SAP PDF · manual · label</span>
      </div>
      {!parsed && <PDFUploadPanel onOrdersParsed={handleParsed} />}
      <ManualOrderForm driverList={DRIVERS.filter(function(d){ return d.status==="active"; })} onAdd={function(order){
        // Manual orders always insert fresh — bypass merge logic by using addOrders directly
        // with a flag that forces fresh insert even if invoice exists
        order._forceInsert = true;
        onOrdersParsed([order], order.driverId);
      }} />
      </div>

      {!parsed ? (
        <>
        <div className="df-up-grid">
          {(function(){
            var _todayStr = new Date().toDateString();
            function _isToday(o) {
              var _p = String(o.assignedDate || o.date || "").split("/");
              if (_p.length !== 3) return false;
              return new Date(parseInt(_p[2]), parseInt(_p[1])-1, parseInt(_p[0])).toDateString() === _todayStr;
            }
            var _rows = DRIVERS.map(function(d) {
              var dOrders = allOrders.filter(function(o){ return o.driverId === d.id && _isToday(o); });
              var c = { total:dOrders.length, delivered:0, postponed:0, cancelled:0, onway:0, tocollect:0 };
              dOrders.forEach(function(o){
                if (o.status === "delivered") c.delivered++;
                else if (o.status === "postponed") c.postponed++;
                else if (o.status === "cancelled") c.cancelled++;
                else if (o.scanned) c.onway++;
                else c.tocollect++;
              });
              return { d:d, c:c };
            }).filter(function(r){ return r.c.total > 0; });
            var T = { total:0, delivered:0, onway:0, issues:0, tocollect:0 };
            _rows.forEach(function(r){ T.total += r.c.total; T.delivered += r.c.delivered; T.onway += r.c.onway; T.issues += r.c.postponed + r.c.cancelled; T.tocollect += r.c.tocollect; });
            var SEG = [["delivered","#1E9E5A"],["onway","#14A3A5"],["postponed","#7C5CE0"],["cancelled","#D64535"]];
            return (
              <div style={{ minWidth:0 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", margin:"4px 2px 10px" }}>
                  <span style={{ fontFamily:DF_H, fontSize:18, fontWeight:700, color:"#111317" }}>Today&apos;s drivers</span>
                  <span style={{ fontFamily:DF_F, fontSize:12, color:"#4A505C" }}>{T.total} orders · {T.total ? Math.round(T.delivered * 100 / T.total) : 0}% delivered</span>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(4,minmax(0,1fr))", gap:8, marginBottom:10 }}>
                  {[["Orders",T.total,"#111317","stack"],["To collect",T.tocollect,DF_CHIP.pending.fg,"clock"],["On the way",T.onway,DF_CHIP.collected.fg,"truck"],["Delivered",T.delivered,DF_CHIP.delivered.fg,"check"]].map(function(k){
                    return <DFStatTile key={k[0]} icon={k[3]} label={k[0]} value={k[1]} color={k[2]} />;
                  })}
                </div>
                {_rows.length === 0 && (
                  <div style={{ background:"#FFFFFF", borderRadius:22, padding:"28px 16px", textAlign:"center", fontFamily:DF_F, fontSize:14, color:"#4A505C" }}>
                    No orders assigned today yet. Upload a PDF to start.
                  </div>
                )}
                {_rows.map(function(r){
                  var c = r.c, d = r.d;
                  var done = c.delivered + c.postponed + c.cancelled;
                  var pct = c.total ? Math.round(c.delivered * 100 / c.total) : 0;
                  return (
                    <div key={d.id} className="df-card" style={{ background:"#FFFFFF", borderRadius:22, padding:16, marginBottom:10, boxShadow:"0 1px 3px rgba(20,40,90,.06)" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                        <div style={{ width:44, height:44, borderRadius:"50%", background:"#E4EBFD", color:"#2546C4", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:DF_F, fontWeight:700, fontSize:14, flexShrink:0 }}>
                          {String(d.name || "?").slice(0,2).toUpperCase()}
                        </div>
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ fontFamily:DF_F, fontSize:15, fontWeight:700, color:"#111317" }}>{d.name}</div>
                          <div style={{ fontFamily:DF_F, fontSize:12, color:"#4A505C" }}>{c.total} orders · {done}/{c.total} updated</div>
                        </div>
                        <div style={{ textAlign:"right" }}>
                          <div style={{ fontFamily:DF_H, fontSize:22, fontWeight:700, color:"#111317", lineHeight:1 }}>{pct}%</div>
                          <div style={{ fontFamily:DF_F, fontSize:11, color:"#4A505C" }}>delivered</div>
                        </div>
                      </div>
                      <div role="img" aria-label={c.delivered + " delivered, " + c.onway + " on the way, " + c.postponed + " postponed, " + c.cancelled + " cancelled, " + c.tocollect + " to collect"}
                        style={{ display:"flex", gap:2, height:8, borderRadius:999, overflow:"hidden", background:"#E1E5EA", margin:"12px 0 10px" }}>
                        {SEG.map(function(s){ return c[s[0]] > 0 ? <div key={s[0]} style={{ width:(c[s[0]] * 100 / c.total) + "%", background:s[1] }} /> : null; })}
                      </div>
                      <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                        {c.tocollect > 0 && <DFChip k="pending" label={"To collect " + c.tocollect} small />}
                        <DFChip k="collected" label={"On the way " + c.onway} small />
                        <DFChip k="delivered" label={"Delivered " + c.delivered} small />
                        {c.postponed > 0 && <DFChip k="postponed" label={"Postponed " + c.postponed} small />}
                        {c.cancelled > 0 && <DFChip k="cancelled" label={"Cancelled " + c.cancelled} small />}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>
        </>
      ) : (
        <div>
          <div style={{ background:"rgba(8,115,154,.08)", border:"1px solid rgba(8,115,154,.3)", borderRadius:16, padding:16, marginBottom:16 }}>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#08739A", fontSize:15, fontWeight:700 }}>Orders Extracted: {parsed.orders.length}</div>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.8)", fontSize:13, marginTop:2 }}>
              {parsed.company} &nbsp; Suggested: <strong style={{ color:"#111317" }}>{parsed.driverName}</strong>
            </div>
            <div style={{ display:"flex", gap:12, marginTop:10 }}>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#0B7A54", fontSize:12 }}>New: {parsed.fresh ? parsed.fresh.length : parsed.orders.length}</div>
              {parsed.dupes && parsed.dupes.length > 0 && (
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#A86400", fontSize:12, fontWeight:600 }}>Duplicates: {parsed.dupes.length}</div>
              )}
            </div>
          </div>

          {parsed.dupes && parsed.dupes.length > 0 && (
            <div style={{ background:"rgba(168,100,0,.08)", border:"1px solid rgba(168,100,0,.3)", borderRadius:14, padding:"12px 14px", marginBottom:14 }}>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#A86400", fontSize:13, fontWeight:700, marginBottom:6 }}>
                {parsed.dupes.length} Duplicate Order{parsed.dupes.length > 1 ? "s" : ""} Found
              </div>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.8)", fontSize:12, marginBottom:10, lineHeight:1.5 }}>
                These invoices already exist. They are unchecked by default. You can include them if needed.
              </div>
              <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                {parsed.dupes.map(function(o) {
                  return (
                    <span key={o.invoiceNo} style={{ background:"rgba(168,100,0,.15)", border:"1px solid rgba(168,100,0,.3)", borderRadius:20, padding:"3px 10px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#A86400", fontSize:11 }}>
                      #{o.invoiceNo} - {o.customer}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {["ReStore Online","Trikart Online","Webstore Online"].map(function(s) {
            const so = parsed.orders.filter(function(o) { return o.store === s; });
            if (!so.length) return null;
            return (
              <div key={s} style={{ background:"#FFFFFF", borderRadius:10, padding:"8px 12px", marginBottom:6, display:"flex", justifyContent:"space-between" }}>
                <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.9)", fontSize:13 }}>{s}</span>
                <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#2F5BEA", fontSize:13, fontWeight:700 }}>{so.length} orders</span>
              </div>
            );
          })}

          <div style={{ marginTop:16, marginBottom:12 }}>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.8)", fontSize:12, marginBottom:8 }}>ASSIGN TO DRIVER</div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
              {DRIVERS.filter(function(d) { return d.status !== "inactive"; }).map(function(d) {
                return (
                  <button key={d.id} onClick={function() { setAssignTo(d.id); }} style={{ display:"flex", alignItems:"center", gap:8, background:assignTo===d.id?"rgba(8,115,154,.15)":"rgba(17,19,23,.055)", border:assignTo===d.id?"1.5px solid #08739A":"1px solid rgba(17,19,23,.11)", borderRadius:12, padding:"10px 14px", cursor:"pointer" }}>
                    <div style={{ width:30, height:30, borderRadius:"50%", background:"#2F5BEA", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:11, fontWeight:800, color:"#fff" }}>{d.avatar}</div>
                    <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:assignTo===d.id?"#08739A":"#111317", fontSize:13, fontWeight:600 }}>{d.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.8)", fontSize:12 }}>{selected.size} of {parsed.orders.length} selected</div>
            <button onClick={function() {
              if (selectAll) {
                setSelected(new Set());
              } else {
                const s = new Set();
                for (let i = 0; i < parsed.orders.length; i++) s.add(i);
                setSelected(s);
              }
              setSelectAll(function(v) { return !v; });
            }} style={{ background:"none", border:"none", color:"#08739A", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12, cursor:"pointer" }}>
              {selectAll ? "Deselect All" : "Select All"}
            </button>
          </div>

          <div style={{ maxHeight:280, overflowY:"auto", marginBottom:14 }}>
            {parsed.orders.map(function(o, i) {
              var isDupe = parsed.dupes && parsed.dupes.find(function(d) { return d.invoiceNo === o.invoiceNo; });
              return (
                <div key={i} onClick={function() { toggleSelect(i); }}
                  style={{ display:"flex", alignItems:"center", gap:10, opacity: isDupe && !selected.has(i) ? 0.6 : 1, background:selected.has(i)?"rgba(8,115,154,.07)":"rgba(17,19,23,.033)", border:selected.has(i)?"1px solid rgba(8,115,154,.2)":"1px solid rgba(17,19,23,.066)", borderRadius:12, padding:"10px 12px", marginBottom:6, cursor:"pointer" }}>
                  <div style={{ width:20, height:20, borderRadius:6, background:selected.has(i)?"#08739A":"rgba(17,19,23,.11)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, flexShrink:0 }}>
                    {selected.has(i) ? "v" : ""}
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:13, fontWeight:500 }}>{o.customer}</div>
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11 }}>#{o.invoiceNo} · {o.store}</div>
                    {o.onlineOrderNo ? <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#08739A", fontSize:10, fontWeight:700 }}>Online Order: {o.onlineOrderNo}</div> : null}
                  </div>
                  <div style={{ textAlign:"right", flexShrink:0 }}>
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#2F5BEA", fontSize:13, fontWeight:700 }}>{fmt(o.total)}</div>
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:10 }}><PaymentBadge payType={o.paymentType} small /></div>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ display:"flex", gap:10 }}>
            <button onClick={function() { setParsed(null); setSelected(new Set()); }} style={{ flex:1, background:"rgba(17,19,23,.077)", border:"none", borderRadius:12, padding:14, color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", cursor:"pointer" }}>Back</button>
            <button onClick={handleAssign} disabled={!assignTo || selected.size===0}
              style={{ flex:2, background:assignTo&&selected.size>0?"#111317":"rgba(17,19,23,.11)", border:"none", borderRadius:12, padding:14, color:"#fff", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:700, fontSize:14, cursor:assignTo?"pointer":"default" }}>
              Assign {selected.size} Orders
            </button>
          </div>
        </div>
      )}

      {/* Supabase DB Manager */}
      <SupabaseDBManager onOrdersRefresh={onOrdersRefresh} />
    </div>
  );
}

// ============================================================
// SECTION 7: ADMIN — ORDERS TAB
// Lines: AdminOrdersTab, AdminOrderCard, EditOrderModal
// Fix admin order display/edit issues here
// ============================================================
/*  Admin: All Orders View  */
function AdminOrdersTab({ orders, onStatusUpdate, onRemoveOrder, onEditOrder, allOrders, selectedDate, onSetSelectedDate, topBar, presence }) {
  const [driverFilter, setDriverFilter] = useState("all");
  const isDesktop = useIsDesktop();
  const [storeFilter, setStoreFilter]   = useState("All Stores");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(new Set());
  const [selectMode, setSelectMode] = useState(false);

  function toggleSelect(id) {
    setSelected(function(prev) { var n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  }
  function removeSelected() {
    if (!window.confirm("Remove " + selected.size + " selected orders?")) return;
    selected.forEach(function(id) { onRemoveOrder && onRemoveOrder(id); });
    setSelected(new Set()); setSelectMode(false);
  }

  const filtered = orders.filter(o =>
    (driverFilter === "all" || o.driverId === driverFilter) &&
    (storeFilter === "All Stores" || o.store === storeFilter) &&
    (statusFilter === "all" || (statusFilter === "collected" ? (o.scanned && o.status === "pending") : o.status === statusFilter)) &&
    (o.customer?.toLowerCase().includes(search.toLowerCase()) || o.invoiceNo?.includes(search) || o.onlineOrderNo?.includes(search))
  );

  const _base = orders.filter(o =>
    (driverFilter === "all" || o.driverId === driverFilter) &&
    (storeFilter === "All Stores" || o.store === storeFilter) &&
    (o.customer?.toLowerCase().includes(search.toLowerCase()) || o.invoiceNo?.includes(search) || o.onlineOrderNo?.includes(search))
  );
  const totalKD = filtered.reduce((a, o) => a + Number(o.total), 0);
  var _cnt = function(k) { return _base.filter(function(o){ return k === "collected" ? (o.scanned && o.status === "pending") : o.status === k; }).length; };
  var _drv = DRIVERS.filter(function(d){ return d.id === driverFilter; })[0];
  var _kpis = [
    { label:"Total",     value:_base.length,                         color:"#111317", icon:"stack" },
    { label:"Pending",   value:_cnt("pending"),                      color:"#7A4F00", icon:"clock" },
    { label:"Delivered", value:_cnt("delivered"),                    color:"#136C3A", icon:"check" },
    { label:"Issues",    value:_cnt("postponed") + _cnt("cancelled"), color:"#A3261B", icon:"alert" },
  ];

  return (
    <div style={{ display:"flex", flexDirection:"column" }}>
      <DFHero topBar={topBar} tail>
        <DFSearch value={search} onChange={setSearch} placeholder="Search invoice, OO, customer…" />
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,minmax(0,1fr))", gap:6 }}>
          {_kpis.map(function(k){
            return (
              <DFStatTile key={k.label} compact icon={k.icon} label={k.label} value={k.value} color={k.color} />
            );
          })}
        </div>
        <DFDropdowns items={[
          { key:"date", title:"Date", value:dfDateLabel(selectedDate), options:dfDateOptions(allOrders, true),
            onPick:function(v, o){ if (onSetSelectedDate) onSetSelectedDate(o && o.date ? dfDateFromInput(v) : v); } },
          { key:"store", title:"Store", value:storeFilter === "All Stores" ? "All stores" : String(storeFilter).replace(" Online", ""),
            options:STORES.map(function(s){ return { label:s === "All Stores" ? "All stores" : String(s).replace(" Online", ""), value:s }; }),
            onPick:setStoreFilter },
          { key:"driver", title:"Driver", value:_drv ? _drv.name : "All drivers",
            options:[{ label:"All drivers", value:"all" }].concat(DRIVERS.map(function(d){ return { label:d.name, value:d.id, count:orders.filter(function(o){ return o.driverId === d.id; }).length }; })),
            onPick:setDriverFilter }
        ]} />
      </DFHero>

      <div style={{ padding:"0 16px 120px" }}>
      <DFTabs active={statusFilter} onPick={setStatusFilter} tabs={[
        { id:"all",       label:"All",       count:_base.length },
        { id:"pending",   label:"Pending",   count:_cnt("pending") },
        { id:"collected", label:"Collected", count:_cnt("collected") },
        { id:"delivered", label:"Delivered", count:_cnt("delivered") },
        { id:"postponed", label:"Postponed", count:_cnt("postponed") },
        { id:"cancelled", label:"Cancelled", count:_cnt("cancelled") },
      ]} />

      {/* v5.2: one toolbar row: order count + total on the left, select / remove on the right */}
      <div style={{ display:"flex", alignItems:"center", gap:8, background:"#FFFFFF", borderRadius:16, padding:"8px 8px 8px 14px", margin:"6px 0 10px", minHeight:44 }}>
        <div style={{ flex:1, minWidth:0, display:"flex", alignItems:"baseline", gap:8, whiteSpace:"nowrap", overflow:"hidden" }}>
          {selectMode
            ? <span style={{ fontFamily:DF_F, fontSize:13, fontWeight:700, color:"#A3261B" }}>{selected.size} selected</span>
            : <><span style={{ fontFamily:DF_F, fontSize:13, fontWeight:700, color:"#111317" }}>{filtered.length} orders</span><span style={{ fontFamily:DF_F, fontSize:12, color:"#4A505C", overflow:"hidden", textOverflow:"ellipsis" }}>{fmt(totalKD)}</span></>}
        </div>
        {!selectMode ? (
          <button onClick={function(){ setSelectMode(true); setSelected(new Set()); }}
            style={{ display:"flex", alignItems:"center", gap:6, background:"#FDE2E0", border:"none", borderRadius:12, height:32, padding:"0 12px", color:"#A3261B", fontFamily:DF_F, fontSize:12, fontWeight:700, cursor:"pointer", flexShrink:0 }}>
            <DFIcon name="selectbox" size={15} color="#A3261B" /> Select
          </button>
        ) : (
          <>
            <button onClick={function(){ setSelected(new Set(filtered.map(function(o){ return o.id||o.invoiceNo; }))); }}
              style={{ background:"#F2F4F7", border:"none", borderRadius:12, height:32, padding:"0 10px", color:"#111317", fontFamily:DF_F, fontSize:12, fontWeight:600, cursor:"pointer", flexShrink:0 }}>
              All
            </button>
            {selected.size > 0 && (
              <button onClick={removeSelected}
                style={{ background:"#D12F2F", border:"none", borderRadius:12, height:32, padding:"0 12px", color:"#FFFFFF", fontFamily:DF_F, fontSize:12, fontWeight:700, cursor:"pointer", flexShrink:0 }}>
              Remove ({selected.size})
              </button>
            )}
            <button onClick={function(){ setSelectMode(false); setSelected(new Set()); }}
              aria-label="Cancel selection" style={{ background:"#F2F4F7", border:"none", borderRadius:12, width:32, height:32, padding:0, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", flexShrink:0 }}>
              <DFIcon name="close" size={15} color="#4A505C" />
            </button>
          </>
        )}
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign:"center", color:"rgba(17,19,23,.5)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", padding:40 }}>No orders found</div>
      ) : <div style={dfGrid(isDesktop)}>{filtered.map(function(o, i) {
        var oid = o.id||o.invoiceNo;
        var isChk = selected.has(oid);
        return (
          <div key={o.id||i} style={{ position:"relative" }}
            onClick={function(){ if(selectMode){ toggleSelect(oid); } }}>
            {selectMode && (
              <div style={{ position:"absolute", top:12, right:12, zIndex:10, width:20, height:20, borderRadius:5, border:"2px solid "+(isChk?"#D12F2F":"rgba(17,19,23,.5)"), background:isChk?"#D12F2F":"transparent", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
                {isChk && <span style={{ color:"#111317", fontSize:12, fontWeight:700 }}>✓</span>}
              </div>
            )}
            <AdminOrderCard order={o} onStatusUpdate={onStatusUpdate} onEditOrder={onEditOrder} />
          </div>
        );
      })}</div>}
      </div>
    </div>
  );
}

function AdminOrderCard({ order, onStatusUpdate, onEditOrder }) {
  const [exp, setExp] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const driver = DRIVERS.find(d => d.id === order.driverId);
  var _area = detectArea(order.address);
  return (
    <div className="df-card" style={{ background:"#FFFFFF", borderRadius:18, marginBottom:8, overflow:"hidden", boxShadow:"0 1px 3px rgba(20,40,90,.06)", border:"1px solid " + (exp ? "#D6DBE2" : "transparent") }}>
      <div onClick={() => setExp(e => !e)} aria-expanded={exp} style={{ padding:"12px 14px", cursor:"pointer", display:"flex", flexDirection:"column", gap:6 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:8 }}>
          <div style={{ fontFamily:DF_F, fontSize:14, fontWeight:700, color:"#111317", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{order.customer}</div>
          <DFChip k={dfChipKey(order)} label={dfChipKey(order) === "collected" ? "Collected" : null} small />
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:6, fontFamily:DF_F, fontSize:12, color:"#5B6270", flexWrap:"wrap" }}>
          <span>#{order.invoiceNo}</span>
          {order.onlineOrderNo ? <span style={{ fontWeight:700, padding:"2px 8px", borderRadius:7, background:"#2F5BEA", color:"#FFFFFF" }}>OO {String(order.onlineOrderNo)}</span> : null}
          <span>{String(order.store || "").replace(" Online", "")}</span>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:6 }}>
          <span style={{ fontFamily:DF_F, fontSize:15, fontWeight:700, color:"#111317" }}>{fmt(order.total)}</span>
          {order.paymentType && <span style={{ fontFamily:DF_F, fontSize:11, fontWeight:600, padding:"3px 8px", borderRadius:7, background:"#F1F3F6", color:"#3A404B" }}>{order.paymentType}</span>}
          <span style={{ marginLeft:"auto", fontFamily:DF_F, fontSize:12, color:"#4A505C" }}>{driver ? driver.name : ""}</span>
        </div>
      </div>
      {exp && (
        <div style={{ padding:"0 14px 14px", display:"flex", flexDirection:"column", gap:8 }}>
          <div style={{ background:"#F2F4F7", borderRadius:14, padding:"10px 12px", display:"flex", flexDirection:"column", gap:4, fontFamily:DF_F, fontSize:13, color:"#111317" }}>
            <div style={{ display:"flex", gap:8, alignItems:"flex-start" }}>
              <span style={{ marginTop:2 }}><DFIcon name="pin" size={15} color="#2546C4" /></span>
              <span>{_area ? <b style={{ fontWeight:600 }}>{_area} · </b> : null}{order.address || "No address"}</span>
            </div>
            <div style={{ color:"#4A505C" }}>{order.phone || "No phone"}</div>
            {order.note && <div style={{ color:"#5B3CC4", fontSize:12 }}>Note: {order.note}</div>}
          </div>
          <button onClick={function(e){ e.stopPropagation(); setEditOpen(true); }}
            style={{ height:44, borderRadius:999, border:"1px solid #D6DBE2", background:"#FFFFFF", color:"#111317", fontFamily:DF_F, fontSize:13, fontWeight:600, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}>
            <DFIcon name="edit" size={16} color="#2F5BEA" />Edit order details
          </button>
        </div>
      )}
      {editOpen && (
        <EditOrderModal
          order={order}
          onSave={function(id, fields){ if (onEditOrder) onEditOrder(id, fields); }}
          onClose={function(){ setEditOpen(false); }}
        />
      )}
    </div>
  );
}

// ============================================================
// SECTION 8: TRANSFER SYSTEM
// Lines: TransferModal
// Fix transfer request/approval issues here
// ============================================================
/*  Transfer Request Modal  */
function TransferModal({ order, fromDriverId, onRequestTransfer, onClose }) {
  const [toDriver, setToDriver] = useState("");
  const [reason, setReason]     = useState("");
  const [sent, setSent]         = useState(false);

  const ownerDriver = DRIVERS.find(d => d.id === order.driverId);
  const otherDrivers = DRIVERS.filter(d => d.id !== fromDriverId && d.status !== "inactive");

  function submit() {
    if (!toDriver) return;
    onRequestTransfer(order, fromDriverId, toDriver, reason);
    setSent(true);
  }

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(17,19,23,.55)", zIndex:300, display:"flex", alignItems:"flex-end" }}>
      <div style={{ width:"100%", maxWidth:560, margin:"0 auto", background:"#FFFFFF", borderRadius:"24px 24px 0 0", padding:24 }}>
        {sent ? (
          <div style={{ textAlign:"center", padding:"20px 0" }}>
            <div style={{ fontSize:48, marginBottom:12 }}></div>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#0B7A54", fontSize:18, fontWeight:700 }}>Transfer Requested!</div>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.8)", fontSize:13, marginTop:8 }}>
              Admin has been notified. Awaiting approval.
            </div>
            <button onClick={onClose} style={{ marginTop:20, background:"rgba(17,19,23,.088)", border:"none", borderRadius:12, padding:"12px 32px", color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", cursor:"pointer" }}>Close</button>
          </div>
        ) : (
          <>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:4 }}>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:17, fontWeight:700 }}> Transfer Order</div>
              <button onClick={onClose} style={{ background:"rgba(17,19,23,.088)", border:"none", borderRadius:20, padding:"5px 12px", color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12, cursor:"pointer" }}>x</button>
            </div>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:12, marginBottom:16 }}>
              This order belongs to <span style={{ color:"#2F5BEA", fontWeight:600 }}>{ownerDriver?.name}</span>. Request admin to transfer it.
            </div>

            {/* Order preview */}
            <div style={{ background:"rgba(47,91,234,.07)", border:"1px solid rgba(47,91,234,.2)", borderRadius:14, padding:"12px 14px", marginBottom:16 }}>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:14, fontWeight:700 }}>{order.customer}</div>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:12, marginTop:2 }}>#{order.invoiceNo}   {order.store}   {fmt(order.total)}</div>
            </div>

            {/* Transfer type */}
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.725)", fontSize:12, marginBottom:8 }}>TRANSFER TO</div>
            <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:14 }}>
              {/* Option: take myself */}
              <button onClick={() => setToDriver(fromDriverId)} style={{ display:"flex", alignItems:"center", gap:10, background:toDriver===fromDriverId?"rgba(8,115,154,.12)":"rgba(17,19,23,.055)", border:toDriver===fromDriverId?"1.5px solid #08739A":"1px solid rgba(17,19,23,.11)", borderRadius:12, padding:"11px 14px", cursor:"pointer" }}>
                <div style={{ width:32, height:32, borderRadius:"50%", background:"#111317", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:800, color:"#fff", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" }}>ME</div>
                <div style={{ textAlign:"left" }}>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:toDriver===fromDriverId?"#08739A":"#111317", fontSize:13, fontWeight:600 }}>Take to me ({DRIVERS.find(d=>d.id===fromDriverId)?.name})</div>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:11 }}>Request to take this order from {ownerDriver?.name}</div>
                </div>
              </button>
              {/* Other drivers */}
              {otherDrivers.filter(d => d.id !== order.driverId).map(d => (
                <button key={d.id} onClick={() => setToDriver(d.id)} style={{ display:"flex", alignItems:"center", gap:10, background:toDriver===d.id?"rgba(109,69,217,.12)":"rgba(17,19,23,.055)", border:toDriver===d.id?"1.5px solid #6D45D9":"1px solid rgba(17,19,23,.11)", borderRadius:12, padding:"11px 14px", cursor:"pointer" }}>
                  <div style={{ width:32, height:32, borderRadius:"50%", background:"#2F5BEA", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:800, color:"#fff", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" }}>{d.avatar}</div>
                  <div style={{ textAlign:"left" }}>
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:toDriver===d.id?"#6D45D9":"#111317", fontSize:13, fontWeight:600 }}>Transfer to {d.name}</div>
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:11 }}>Send to {d.name}&apos;s order list</div>
                  </div>
                </button>
              ))}
            </div>

            <textarea value={reason} onChange={e => setReason(e.target.value)} placeholder="Reason for transfer (optional)..."
              style={{ width:"100%", background:"rgba(17,19,23,.055)", border:"1px solid rgba(17,19,23,.11)", borderRadius:12, padding:12, color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, resize:"none", height:60, boxSizing:"border-box", outline:"none", marginBottom:14 }} />

            <div style={{ display:"flex", gap:10 }}>
              <button onClick={onClose} style={{ flex:1, background:"rgba(17,19,23,.077)", border:"none", borderRadius:12, padding:13, color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", cursor:"pointer" }}>Cancel</button>
              <button onClick={submit} disabled={!toDriver} style={{ flex:2, background:toDriver?"#2F5BEA":"rgba(17,19,23,.11)", border:"none", borderRadius:12, padding:13, color:"#fff", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:700, cursor:toDriver?"pointer":"default" }}>
                Send Transfer Request ->
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ============================================================
// SECTION 9: DRIVER — WAREHOUSE TAB
// Lines: DriverWarehouseTab, DriverOrderRow
// Fix warehouse/scan issues here — myOrders date filter at ~line 1647
// ============================================================
/*  Driver: Warehouse Collection Screen  */
function DriverWarehouseTab({ orders, driverId, onScan, onRequestTransfer, onOpenTransfer, onRemoveOrder, onRefresh }) {
  const [scanInput, setScanInput]       = useState("");
  const isDesktop = useIsDesktop();
  const [scanResult, setScanResult]     = useState(null);
  const [wrongDriver, setWrongDriver]   = useState(null);
  const [scanError, setScanError]       = useState("");
  const [scanning, setScanning]         = useState(false);
  const [tab, setTab]                   = useState("scan");
  const [bulkSelected, setBulkSelected] = useState(new Set());
  const [removeMode, setRemoveMode]     = useState(false);
  const [refreshing, setRefreshing]     = useState(false);

  // Auto-refresh every 10s when no orders assigned yet
  // Use orders.length (available before myOrders) — hooks must come before non-hook code
  const _myOrderCount = orders.filter(function(o) { return o.driverId === driverId; }).length;
  useEffect(function() {
    if (_myOrderCount > 0 || !onRefresh) return;
    var t = setInterval(function() { onRefresh(function(){}); }, 10000);
    return function() { clearInterval(t); };
  }, [_myOrderCount]);

  const _today = new Date().toDateString();
  const _allMine = orders.filter(o => o.driverId === driverId);

  function _normDate(d) {
    if (!d) return "";
    if (/^[A-Z][a-z]{2} [A-Z][a-z]{2}/.test(d)) return d;
    var p = d.split("/");
    if (p.length === 3) { var dt = new Date(parseInt(p[2]), parseInt(p[1])-1, parseInt(p[0])); if (!isNaN(dt.getTime())) return dt.toDateString(); }
    var iso = d.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (iso) { var dt2 = new Date(parseInt(iso[1]), parseInt(iso[2])-1, parseInt(iso[3])); if (!isNaN(dt2.getTime())) return dt2.toDateString(); }
    var dt3 = new Date(d); if (!isNaN(dt3.getTime())) return dt3.toDateString();
    return "";
  }

  const myOrders = (function() {
    var todayFiltered = _allMine.filter(function(o) {
      var d = o.assignedDate || o.date || "";
      if (!d) return true;
      var norm = _normDate(d);
      return !norm || norm === _today;
    });
    return todayFiltered; // v5.3: never fall back to older days
  })();

  const allOrders = orders;
  const unscanned = myOrders.filter(o => !o.scanned && o.status === "pending");
  const scanned   = myOrders.filter(o => o.scanned);

  function doScan(val) {
    const q = val.trim();
    if (!q) return;
    setScanResult(null); setWrongDriver(null); setScanError("");

    // 1. Check MY orders first
    const mine = myOrders.find(o =>
      o.invoiceNo === q || o.onlineOrderNo === q ||
      o.invoiceNo?.includes(q) || o.onlineOrderNo?.includes(q)
    );
    if (mine) {
      if (mine.scanned) { setScanError("Already collected: #" + mine.invoiceNo); playSound("error"); return; }
      playSound("success");
      setScanResult(mine); return;
    }

    // 2. Check if it belongs to another driver
    const otherOrder = allOrders.find(o =>
      o.driverId !== driverId && (
        o.invoiceNo === q || o.onlineOrderNo === q ||
        o.invoiceNo?.includes(q) || o.onlineOrderNo?.includes(q)
      )
    );
    if (otherOrder) {
      playSound("error");
      setWrongDriver(otherOrder); return;
    }

    // 3. Not found at all
    playSound("error");
    setScanError("Order \"" + q + "\" not found in the system.");
  }

  function simulateScan() {
    setScanning(true);
    setTimeout(() => {
      if (unscanned.length > 0) {
        const o = unscanned[0];
        setScanInput(o.invoiceNo);
        doScan(o.invoiceNo);
      } else {
        // Simulate scanning another driver's order for demo
        const others = orders.filter(o => o.driverId !== driverId && !o.scanned);
        if (others.length > 0) {
          setScanInput(others[0].invoiceNo);
          doScan(others[0].invoiceNo);
        } else {
          setScanError("All orders collected!");
        }
      }
      setScanning(false);
    }, 1200);
  }

  function confirmScan() {
    if (!scanResult) return;
    playSound("collect");
    onScan(scanResult.id || scanResult.invoiceNo);
    setScanResult(null); setScanInput(""); setScanError("");
  }

  return (
    <div style={{ flex:1, overflowY:"auto", padding:"0 16px 80px" }}>

      {/* Progress bar */}
      <div style={{ background:"#FFFFFF", borderRadius:20, padding:16, marginBottom:14, boxShadow:"0 2px 10px rgba(20,40,90,.06)" }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
          <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:13, fontWeight:600 }}>Collection Progress</span>
          <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#08739A", fontSize:14, fontWeight:700 }}>{scanned.length}/{myOrders.length}</span>
        </div>
        <div style={{ background:"rgba(17,19,23,.088)", borderRadius:30, height:8, overflow:"hidden" }}>
          <div style={{ height:"100%", width:(myOrders.length>0?scanned.length/myOrders.length*100:0) + "%", background:"#2F5BEA", borderRadius:30, transition:"width .6s ease" }} />
        </div>
        <div style={{ display:"flex", gap:12, marginTop:10 }}>
          <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#08739A", fontSize:12 }}> {scanned.length} collected</span>
          <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#A86400", fontSize:12 }}> {unscanned.length} remaining</span>
        </div>
      </div>

      {/* Tab toggle */}
      <div style={{ display:"flex", gap:6, marginBottom:14, overflowX:"auto", paddingBottom:2 }}>
        <Pill label="Scan order"    active={tab==="scan"} onClick={() => setTab("scan")} />
        <Pill label={"My orders · " + myOrders.length} active={tab==="list"} onClick={() => setTab("list")} />
        <Pill label={"To collect · " + unscanned.length} active={tab==="pending"} onClick={() => setTab("pending")} count={undefined} />
      </div>

      {tab === "scan" && (
        <>
          {/* Camera Scan Button - opens real camera for barcode */}
          <div style={{ background:"#FFFFFF", borderRadius:"22px 22px 0 0", padding:"12px 12px 10px" }}>
            <button onClick={function() {
                if (!window.BarcodeDetector) {
                  setScanError("Camera barcode not supported on iOS/Safari. Type the invoice number in the box below.");
                  return;
                }
                setScanning(true); document.getElementById("barcode-cam-input").click();
              }}
              style={{ width:"100%", background:"linear-gradient(135deg,#3B68F0,#2546C4)", borderRadius:16, minHeight:64, padding:"12px 14px", display:"flex", alignItems:"center", gap:12, cursor:"pointer", border:"none", textAlign:"left", boxShadow:"0 6px 16px rgba(47,91,234,.22)" }}>
              <span style={{ width:42, height:42, borderRadius:12, background:"rgba(255,255,255,.18)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}><DFIcon name="scan" size={22} color="#FFFFFF" /></span>
              <span style={{ flex:1, minWidth:0 }}>
                <span style={{ display:"block", fontFamily:DF_F, color:"#FFFFFF", fontSize:15, fontWeight:700 }}>{scanning ? "Opening camera…" : "Tap to scan barcode"}</span>
                <span style={{ display:"block", fontFamily:DF_F, color:"rgba(255,255,255,.82)", fontSize:11.5, marginTop:2 }}>Opens phone camera</span>
              </span>
              <span style={{ transform:"rotate(-90deg)", display:"flex" }}><DFIcon name="chev" size={18} color="rgba(255,255,255,.85)" /></span>
            </button>
            {/* Hidden file input for camera capture */}
            <input id="barcode-cam-input" type="file" accept="image/*" capture="environment"
              style={{ display:"none" }}
              onChange={function(e) {
                setScanning(false);
                var file = e.target.files && e.target.files[0];
                if (!file) return;
                var img = new Image();
                img.onload = function() {
                  var canvas = document.createElement("canvas");
                  canvas.width = img.width; canvas.height = img.height;
                  canvas.getContext("2d").drawImage(img, 0, 0);
                  if (window.BarcodeDetector) {
                    var bd = new BarcodeDetector({ formats:["code_128","ean_13","ean_8","code_39","qr_code","upc_a","upc_e","itf"] });
                    bd.detect(canvas).then(function(barcodes) {
                      if (barcodes && barcodes.length > 0) {
                        var val = barcodes[0].rawValue;
                        setScanInput(val);
                        doScan(val);
                      } else {
                        setScanError("No barcode detected. Try the manual input below.");
                      }
                    }).catch(function() { setScanError("Barcode scan failed. Use manual input."); });
                  } else {
                    setScanError("Camera barcode scan not available on this browser. Please type the invoice number below, or use a Bluetooth barcode scanner.");
                  }
                };
                img.src = URL.createObjectURL(file);
                e.target.value = "";
              }} />
          </div>

          {/* Manual input - auto-focused for physical barcode scanners */}
          <div style={{ display:"flex", alignItems:"center", gap:8, background:"#FFFFFF", padding:"0 12px" }}>
            <span style={{ flex:1, display:"flex", alignItems:"center", gap:8, background:"#F2F4F7", borderRadius:14, padding:"0 12px", height:46, minWidth:0 }}>
            <DFIcon name="search" size={17} color="#7A808C" />
            <input id="scan-manual-input" value={scanInput}
              onChange={function(e) { setScanInput(e.target.value); }}
              onKeyDown={function(e) { if (e.key === "Enter") { doScan(scanInput); } }}
              placeholder="Type invoice number"
              style={{ flex:1, minWidth:0, background:"transparent", border:"none", padding:0, height:44, color:"#111317", fontFamily:DF_F, fontSize:16, outline:"none" }} />
            </span>
            <button onClick={function() { doScan(scanInput); }} style={{ background:"#111317", border:"none", borderRadius:14, height:46, padding:"0 20px", color:"#FFFFFF", fontFamily:DF_F, fontSize:14, fontWeight:700, cursor:"pointer", flexShrink:0 }}>Go</button>
          </div>
          <div style={{ background:"#FFFFFF", borderRadius:"0 0 22px 22px", padding:"8px 14px 12px", marginBottom:14, fontFamily:DF_F, color:"#7A808C", fontSize:11, textAlign:"center" }}>
            Using a barcode scanner? Just scan, it types into the box.
          </div>

          {/* Generic error */}
          {scanError && (
            <div style={{ background:"rgba(209,47,47,.1)", border:"1px solid rgba(209,47,47,.3)", borderRadius:12, padding:"12px 14px", marginBottom:12, display:"flex", alignItems:"center", gap:10 }}>
              <span style={{ fontSize:20 }}></span>
              <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#D12F2F", fontSize:13 }}>{scanError}</span>
            </div>
          )}

          {/*  WRONG DRIVER ALERT  */}
          {wrongDriver && (
            <div style={{ background:"rgba(209,47,47,.08)", border:"1.5px solid rgba(209,47,47,.4)", borderRadius:16, padding:16, marginBottom:12 }}>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
                <div style={{ width:36, height:36, borderRadius:10, background:"rgba(209,47,47,.2)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}></div>
                <div>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#D12F2F", fontSize:14, fontWeight:700 }}>Not in your order list!</div>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:12 }}>
                    This order belongs to <span style={{ color:"#2F5BEA", fontWeight:600 }}>{DRIVERS.find(d=>d.id===wrongDriver.driverId)?.name || "another driver"}</span>
                  </div>
                </div>
              </div>
              <div style={{ background:"rgba(17,19,23,.07)", borderRadius:10, padding:"10px 12px", marginBottom:12 }}>
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:13, fontWeight:500 }}>{wrongDriver.customer}</div>
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, marginTop:2 }}>#{wrongDriver.invoiceNo}   {wrongDriver.store}   {fmt(wrongDriver.total)}</div>
              </div>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.725)", fontSize:12, marginBottom:8 }}>Do you want to request a transfer?</div>
              <div style={{ display:"flex", gap:8 }}>
                <button onClick={() => { setWrongDriver(null); setScanInput(""); }}
                  style={{ flex:1, background:"rgba(17,19,23,.077)", border:"none", borderRadius:10, padding:"10px", color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, cursor:"pointer" }}>
                  Dismiss
                </button>
                <button onClick={() => { onOpenTransfer(wrongDriver); setWrongDriver(null); setScanInput(""); setScanError(""); }}
                  style={{ flex:2, background:"#2F5BEA", border:"none", borderRadius:10, padding:"10px", color:"#fff", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:700, fontSize:13, cursor:"pointer" }}>
                   Request Transfer
                </button>
              </div>
            </div>
          )}

          {/*  MY ORDER FOUND  */}
          {scanResult && (
            <div style={{ background:"rgba(8,115,154,.08)", border:"1px solid rgba(8,115,154,.35)", borderRadius:16, padding:16, marginBottom:10 }}>
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:8 }}>
                <span style={{ fontSize:18 }}></span>
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#08739A", fontSize:14, fontWeight:700 }}>Your Order - Ready to Collect</div>
              </div>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:15, fontWeight:700 }}>{scanResult.customer}</div>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.8)", fontSize:13, marginTop:2 }}>Invoice #{scanResult.invoiceNo}{scanResult.onlineOrderNo ? "   OO: " + (scanResult.onlineOrderNo) : ""}</div>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.8)", fontSize:13 }}> {scanResult.store}</div>
              <div style={{ display:"flex", gap:10, marginTop:8, alignItems:"center" }}>
                <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#2F5BEA", fontSize:16, fontWeight:800 }}>{fmt(scanResult.total)}</span>
                <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12 }}><PaymentBadge payType={scanResult.paymentType} /></span>
              </div>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.8)", fontSize:12, marginTop:6 }}> {scanResult.address}</div>
              <button onClick={confirmScan} style={{ width:"100%", marginTop:12, background:"#111317", border:"none", borderRadius:12, padding:14, color:"#fff", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:700, fontSize:14, cursor:"pointer" }}>
                 Confirm Collection
              </button>
            </div>
          )}

          {/* Collected list */}
          {scanned.length > 0 && (
            <>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8, marginTop:8 }}>
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#0B7A54", fontSize:13, fontWeight:700 }}>Collected ({scanned.length})</div>
                {!removeMode ? (
                  <button onClick={function(){ setRemoveMode(true); }}
                    style={{ background:"rgba(209,47,47,.1)", border:"1px solid rgba(209,47,47,.25)", borderRadius:8, padding:"3px 12px", color:"#D12F2F", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:11, cursor:"pointer" }}>
                    Select
                  </button>
                ) : (
                  <div style={{ display:"flex", gap:6 }}>
                    <button onClick={function(){ setBulkSelected(new Set(scanned.map(function(o){ return o.id||o.invoiceNo; }))); }}
                      style={{ background:"rgba(17,19,23,.077)", border:"none", borderRadius:8, padding:"3px 10px", color:"rgba(17,19,23,.8)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:11, cursor:"pointer" }}>
                      All
                    </button>
                    {bulkSelected.size > 0 && (
                      <button onClick={function(){
                        if(!window.confirm("Remove "+bulkSelected.size+" orders?")) return;
                        scanned.filter(function(o){ return bulkSelected.has(o.id||o.invoiceNo); }).forEach(function(o){ onRemoveOrder && onRemoveOrder(o.id||o.invoiceNo); });
                        setBulkSelected(new Set()); setRemoveMode(false);
                      }} style={{ background:"rgba(209,47,47,.2)", border:"1px solid rgba(209,47,47,.4)", borderRadius:8, padding:"3px 10px", color:"#D12F2F", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:11, fontWeight:600, cursor:"pointer" }}>
                        Remove ({bulkSelected.size})
                      </button>
                    )}
                    <button onClick={function(){ setRemoveMode(false); setBulkSelected(new Set()); }}
                      style={{ background:"none", border:"none", borderRadius:8, padding:"3px 8px", color:"rgba(17,19,23,.575)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:11, cursor:"pointer" }}>
                      Cancel
                    </button>
                  </div>
                )}
              </div>
              <div style={dfGrid(isDesktop)}>{scanned.map(function(o, i) {
                var oid = o.id||o.invoiceNo;
                var isChecked = removeMode && bulkSelected.has(oid);
                return (
                  <div key={i}
                    onClick={function(){ if(removeMode) { setBulkSelected(function(prev){ var n=new Set(prev); n.has(oid)?n.delete(oid):n.add(oid); return n; }); } }}
                    style={{ background:isChecked?"rgba(209,47,47,.1)":"rgba(11,122,84,.06)", border:"1px solid "+(isChecked?"rgba(209,47,47,.3)":"rgba(11,122,84,.2)"), borderRadius:12, padding:"10px 14px", marginBottom:6, display:"flex", justifyContent:"space-between", alignItems:"center", cursor:removeMode?"pointer":"default" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      {removeMode && (
                        <div style={{ width:18, height:18, borderRadius:4, border:"1.5px solid "+(isChecked?"#D12F2F":"rgba(17,19,23,.425)"), background:isChecked?"#D12F2F":"transparent", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                          {isChecked && <span style={{ color:"#111317", fontSize:11, fontWeight:700 }}>✓</span>}
                        </div>
                      )}
                      <div>
                        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:13, fontWeight:500 }}>{o.customer}</div>
                        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:11 }}>#{o.invoiceNo} · {o.store}</div>
                        {o.onlineOrderNo ? <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#08739A", fontSize:10, fontWeight:700 }}>Online Order: {o.onlineOrderNo}</div> : null}
                      </div>
                    </div>
                    <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:4 }}>
                      <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#0B7A54", fontSize:12, fontWeight:700 }}>{fmt(o.total)}</div>
                      {!removeMode && (
                        <button onClick={function(e){ e.stopPropagation(); if(window.confirm("Remove this order?")) onRemoveOrder && onRemoveOrder(oid); }}
                          style={{ background:"rgba(209,47,47,.12)", border:"1px solid rgba(209,47,47,.25)", borderRadius:6, padding:"2px 8px", color:"#D12F2F", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:10, cursor:"pointer" }}>
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}</div>
            </>
          )}
        </>
      )}

      {tab === "list" && (
        <>
          {myOrders.length === 0 ? (
            <div style={{ textAlign:"center", padding:40 }}>
              <div style={{ color:"rgba(17,19,23,.5)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:14, marginBottom:16 }}>
                No orders assigned yet.<br/>Please wait for admin to upload.
              </div>
              <div style={{ color:"rgba(17,19,23,.35)", fontSize:11, marginBottom:16, fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" }}>
                v2026-05-02 · Driver: {driverId} · All: {orders.length} · Mine: {_allMine.length} · Today: {(function(){ var t=_allMine.filter(function(o){var d=o.assignedDate||o.date||"";if(!d)return true;var p=d.split("/");if(p.length===3){var dt=new Date(parseInt(p[2]),parseInt(p[1])-1,parseInt(p[0]));return dt.toDateString()===new Date().toDateString();}return false;}).length; return t; })()}
              </div>
              <button onClick={function(){
                if (refreshing || !onRefresh) return;
                setRefreshing(true);
                onRefresh(function(){ setRefreshing(false); });
              }} style={{ background:"rgba(8,115,154,.1)", border:"1px solid rgba(8,115,154,.3)", borderRadius:12, padding:"10px 20px", color:"#08739A", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:700, fontSize:13, cursor:"pointer" }}>
                {refreshing ? "⟳ Syncing..." : "⟳ Sync Now"}
              </button>
              <div style={{ color:"rgba(17,19,23,.35)", fontSize:11, marginTop:10, fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" }}>
                Auto-checking every 10 seconds...
              </div>
            </div>
          ) : (
            <>
              {/*  Select All / Bulk Collect bar  */}
              {unscanned.length > 0 && (
                <div style={{ background:"rgba(8,115,154,.07)", border:"1px solid rgba(8,115,154,.2)", borderRadius:14, padding:"12px 14px", marginBottom:12, display:"flex", alignItems:"center", gap:10 }}>
                  <button
                    onClick={() => {
                      if (unscanned.every(o => bulkSelected.has(o.id||o.invoiceNo))) {
                        setBulkSelected(new Set());
                      } else {
                        setBulkSelected(new Set(unscanned.map(o => o.id||o.invoiceNo)));
                      }
                    }}
                    style={{ width:22, height:22, borderRadius:6, background: unscanned.every(o=>bulkSelected.has(o.id||o.invoiceNo))?"#08739A":"rgba(17,19,23,.11)", border:"1.5px solid rgba(8,115,154,.5)", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", flexShrink:0, fontSize:13, color:"#F2F4F7" }}>
                    {unscanned.every(o=>bulkSelected.has(o.id||o.invoiceNo)) ? "v" : ""}
                  </button>
                  <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.9)", fontSize:13, flex:1 }}>
                    {bulkSelected.size > 0 ? (bulkSelected.size) + " selected" : "Select all to bulk collect"}
                  </span>
                  {bulkSelected.size > 0 && (
                    <button onClick={() => {
                      playSound("bulk"); bulkSelected.forEach(id => onScan(id));
                      setBulkSelected(new Set());
                    }}
                      style={{ background:"#111317", border:"none", borderRadius:10, padding:"7px 14px", color:"#fff", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:700, fontSize:12, cursor:"pointer", whiteSpace:"nowrap" }}>
                       Collect {bulkSelected.size}
                    </button>
                  )}
                </div>
              )}
              {scanned.length > 0 && unscanned.length === 0 && (
                <div style={{ background:"rgba(11,122,84,.08)", border:"1px solid rgba(11,122,84,.25)", borderRadius:12, padding:"10px 14px", marginBottom:12, textAlign:"center" }}>
                  <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#0B7A54", fontSize:13 }}> All orders collected! Head out for delivery.</span>
                </div>
              )}
              {myOrders.map((o) => (
                <DriverOrderRow
                  key={o.id||o.invoiceNo}
                  order={o}
                  onTransfer={() => onOpenTransfer(o)}
                  selected={bulkSelected.has(o.id||o.invoiceNo)}
                  onToggleSelect={function() {
                    if (o.scanned) return;
                    setBulkSelected(function(prev) {
                      const n = new Set(prev);
                      if (n.has(o.id||o.invoiceNo)) { n.delete(o.id||o.invoiceNo); } else { n.add(o.id||o.invoiceNo); }
                      return n;
                    });
                  }}
                />
              ))}
            </>
          )}
        </>
      )}
      {tab === "pending" && (
        <div>
          {unscanned.length === 0 ? (
            <div style={{ textAlign:"center", padding:40 }}>
              <div style={{ fontSize:40, marginBottom:10 }}></div>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#0B7A54", fontSize:16, fontWeight:700 }}>All Collected!</div>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:13, marginTop:6 }}>You have collected all assigned orders.</div>
            </div>
          ) : (
            <>
              <div style={{ background:"rgba(168,100,0,.08)", border:"1px solid rgba(168,100,0,.2)", borderRadius:14, padding:"12px 14px", marginBottom:12, display:"flex", alignItems:"center", gap:10 }}>
                <span style={{ fontSize:18 }}></span>
                <div style={{ flex:1 }}>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#A86400", fontSize:13, fontWeight:700 }}>{unscanned.length} orders not yet collected</div>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:12 }}>These orders are waiting at the warehouse</div>
                </div>
              </div>
              {/* Bulk collect all pending */}
              <button onClick={() => { playSound("bulk"); unscanned.forEach(o => onScan(o.id||o.invoiceNo)); }}
                style={{ width:"100%", background:"#2F5BEA", border:"none", borderRadius:12, padding:"13px", color:"#fff", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:700, fontSize:14, cursor:"pointer", marginBottom:14 }}>
                 Collect All {unscanned.length} Pending Orders
              </button>
              {unscanned.map((o) => (
                <div key={o.id||o.invoiceNo} style={{ background:"rgba(168,100,0,.06)", border:"1px solid rgba(168,100,0,.2)", borderRadius:12, padding:"12px 14px", marginBottom:8, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:13, fontWeight:600 }}>{o.customer}</div>
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:11 }}>#{o.invoiceNo}{o.onlineOrderNo?" · Online Order: "+o.onlineOrderNo:""} · {o.store}</div>
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:11 }}> {o.address?.slice(0,40)}{o.address?.length>40?"...":""}</div>
                  </div>
                  <div style={{ textAlign:"right", flexShrink:0, marginLeft:8 }}>
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#2F5BEA", fontSize:13, fontWeight:700 }}>{fmt(o.total)}</div>
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:10, marginTop:2 }}><PaymentBadge payType={o.paymentType} small /></div>
                    <button onClick={() => { playSound('collect'); onScan(o.id||o.invoiceNo); }}
                      style={{ marginTop:6, background:"rgba(8,115,154,.15)", border:"1px solid rgba(8,115,154,.3)", borderRadius:8, padding:"4px 10px", color:"#08739A", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:700, fontSize:11, cursor:"pointer" }}>
                      Collect
                    </button>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}
      <style>{"@keyframes scanLine{0%,100%{transform:translateY(-20px)}50%{transform:translateY(20px)}}"}</style>
    </div>
  );
}

function DriverOrderRow({ order, onTransfer, selected, onToggleSelect }) {
  const [exp, setExp] = useState(false);
  const rawPhone = (order.phone || "").replace(/\D/g, "");
  const waPhone  = dfIntlPhone(order.phone);
  const callPhone = (order.phone || "").trim();
  const callHref = "tel:+" + waPhone.slice(0,15);
  const isCOD    = order.paymentType === "Cash" || order.paymentType === "COD";
  const codPart  = isCOD ? " Please have *" + fmt(order.total) + "* ready for cash payment." : "";
  const waMsg    = encodeURIComponent("Dear Customer,\n\nYour order from *" + order.store + "* is out for delivery soon." + codPart + "\n\nThank you!");
  const waHref   = "https://wa.me/" + waPhone + "?text=" + waMsg;

  return (
    <div style={{ background:order.scanned?"rgba(11,122,84,.06)":selected?"rgba(8,115,154,.07)":"rgba(17,19,23,.044)", border:"1px solid " + (order.scanned?"rgba(11,122,84,.2)":selected?"rgba(8,115,154,.3)":"rgba(17,19,23,.077)"), borderRadius:12, marginBottom:7, overflow:"hidden" }}>
      <div style={{ padding:"11px 14px", display:"flex", alignItems:"center", gap:10 }}>
        {!order.scanned ? (
          <button onClick={function(e) { e.stopPropagation(); if (onToggleSelect) onToggleSelect(); }}
            style={{ width:22, height:22, borderRadius:6, background:selected?"#08739A":"rgba(17,19,23,.088)", border:"1.5px solid " + (selected?"#08739A":"rgba(17,19,23,.35)"), display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", flexShrink:0, fontSize:12, color:"#F2F4F7" }}>
            {selected ? "v" : ""}
          </button>
        ) : (
          <span style={{ width:22, height:22, display:"flex", alignItems:"center", justifyContent:"center", color:"#0B7A54", fontSize:16, flexShrink:0 }}>v</span>
        )}
        <div onClick={function() { setExp(function(e) { return !e; }); }} style={{ flex:1, minWidth:0, cursor:"pointer" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:13, fontWeight:600 }}>{order.customer}</div>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:11 }}>
                {"#" + order.invoiceNo + "   " + order.store}
              </div>
              {order.onlineOrderNo ? (
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#2F5BEA", fontSize:11, fontWeight:600 }}>
                  {"Online Order: " + order.onlineOrderNo}
                </div>
              ) : null}
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:6, flexShrink:0 }}>
              <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#2F5BEA", fontSize:13, fontWeight:700 }}>{fmt(order.total)}</span>
              {(order.extraAmount > 0) && <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#2546C4", fontSize:11, fontWeight:700 }}>{"+"+fmt(order.extraAmount)}</span>}
              <span style={{ color:"rgba(17,19,23,.5)", fontSize:11 }}>{exp ? "^" : "v"}</span>
            </div>
          </div>
        </div>
      </div>
      {exp && (
        <div style={{ borderTop:"1px solid rgba(17,19,23,.066)", padding:"12px 14px", background:"rgba(17,19,23,.063)" }}>
          {order.onlineOrderNo ? (
            <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:6 }}>
              <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:11 }}>Online Order No:</span>
              <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#08739A", fontSize:12, fontWeight:700 }}>{order.onlineOrderNo}</span>
            </div>
          ) : null}
          <div style={{ display:"flex", alignItems:"center", flexWrap:"wrap", gap:6, marginBottom:6  }}>{(function(){ var _a = detectArea(order.address); return _a ? <span style={{ background:"rgba(8,115,154,.12)", border:"1px solid rgba(8,115,154,.25)", borderRadius:20, padding:"1px 9px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#08739A", fontSize:10, fontWeight:700, marginRight:6 }}>{_a}</span> : null; })()}<span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.8)", fontSize:12  }}>{order.address}</span></div>
          <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.8)", fontSize:12, marginBottom:8 }}>{"📞 " + order.phone}</div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:10 }}>
            <button onClick={function(e){e.preventDefault();window.location.href=callHref;}} style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:7, background:"rgba(11,122,84,.12)", border:"1px solid rgba(11,122,84,.3)", borderRadius:10, padding:"10px 8px", textDecoration:"none" }}>
              <span style={{ fontSize:16 }}></span>
              <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#0B7A54", fontSize:12, fontWeight:700 }}>Call</span>
            </button>
            <a href={dfWaChatUrl(waPhone) || "#"} target="_blank" rel="noopener noreferrer" onClick={function(e){ dfOpenWaChat(e, waPhone); }} style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:7, background:"rgba(37,211,102,.12)", border:"1px solid rgba(37,211,102,.35)", borderRadius:10, padding:"10px 8px", textDecoration:"none", boxSizing:"border-box" }}>
              <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#25D366", fontSize:12, fontWeight:700 }}>WA Call</span>
            </a>
          </div>
          <div style={{ background:"rgba(37,211,102,.07)", border:"1px solid rgba(37,211,102,.2)", borderRadius:10, padding:"10px 12px", marginBottom:10 }}>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:10, marginBottom:6, textTransform:"uppercase", letterSpacing:.5 }}>Out-for-Delivery Notification</div>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.9)", fontSize:11, lineHeight:1.6, marginBottom:8 }}>
              Dear Customer, your order from <span style={{ color:"#25D366", fontWeight:600 }}>{order.store}</span> is out for delivery.
              {isCOD && <span style={{ color:"#A86400", fontWeight:600 }}> Please have <span style={{ color:"#111317" }}>{fmt(order.total)}</span> ready for cash payment.</span>}
            </div>
            <button onClick={function(){window.open(waHref,"_blank");}} style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:7, width:"100%", background:"linear-gradient(135deg,#25D366,#128C7E)", borderRadius:10, padding:"11px", textDecoration:"none" }}>
              <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:13, fontWeight:700 }}>Notify - Out for Delivery</span>
            </button>
          </div>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
            <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:11 }}><PaymentBadge payType={order.paymentType} small /></span>
            {order.onlineOrderNo && <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11 }}>{"Online Order: " + order.onlineOrderNo}</span>}
          </div>
          {!order.scanned && onTransfer && (
            <button onClick={function(e) { e.stopPropagation(); onTransfer(order); }}
              style={{ width:"100%", marginTop:10, background:"rgba(47,91,234,.1)", border:"1px solid rgba(47,91,234,.3)", borderRadius:10, padding:"9px", color:"#2F5BEA", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:700, fontSize:12, cursor:"pointer" }}>
              Request Transfer to Another Driver
            </button>
          )}
        </div>
      )}
    </div>
  );
}


// ============================================================
// SECTION 10: DRIVER — MANUAL ORDER ENTRY
// Lines: DriverManualOrderForm
// Fix driver manual order issues here
// ============================================================
function DriverManualOrderForm({ driverId, onAdd, extra }) {
  const [show, setShow]   = useState(false);
  const [store, setStore] = useState("Webstore Online");
  const [invoiceNo, setInv] = useState("");
  const [ooNo, setOoNo]   = useState("");
  const [customer, setCust] = useState("");
  const [address, setAddr]  = useState("");
  const [phone, setPhone]   = useState("");
  const [total, setTotal]   = useState("");
  const [pay, setPay]       = useState("Cash");
  const [err, setErr]       = useState("");
  const [scanMsg, setScanMsg] = useState("");

  const [area, setArea]         = useState("");
  const [areaSearch, setAreaSearch] = useState("");
  const [showAreaDrop, setShowAreaDrop] = useState(false);
  const [customStoreName, setCustomStoreName] = useState("");
  const PAYS = ["Cash","KNET","Deema","Tabby","Taly","VISA/Mastercard","Tap/KNET","Exchange"];
  const ALL_AREAS = ['Abdali', 'Abdulla Al-Salem', 'Abdullah Al-Mubarak', 'Abdullah Port', 'Abu Al Hasaniya', 'Abu Futaira', 'Abu Halifa', 'Adailiya', 'Adan', 'Ahmadi', 'Airport District', 'Ali As-Salim', 'Amghara', 'Andalus', 'Ardiya', 'Ardiya Herafiya', 'Ardiya Industrial Area', 'Ashbelya', 'Bayan', 'Bida', 'Bnaid Al-Qar', 'Bneidar', 'Daher', 'Daiya', 'Dasma', 'Dhajeej', 'Doha', 'Doha Port', 'Egaila', 'Fahad Al-Ahmad', 'Fahaheel', 'Faiha', 'Farwaniya', 'Fintas', 'Firdous', 'Funaitis', 'Granada (Kuwait)', 'Hadiya', 'Hawally', 'Hittin', 'Jaber Al-Ahmad', 'Jaber Al-Ali', 'Jabriya', 'Jahra', 'Jahra Industrial Area', 'Jawaher Al Wafra', 'Jibla', 'Jileia', 'Jleeb Al-Shuyoukh', 'Kabad', 'Kaifan', 'Khairan', 'Khaitan', 'Khaldiya', 'Kuwait City', 'Mahbula', 'Maidan Hawalli', 'Mangaf', 'Mansriya', 'Miqwa', 'Mirgab', 'Mishref', 'Misila', 'Mubarak Al-Kabeer', 'Naeem', 'Nahda / East Sulaibikhat', 'Nahdha', 'Nasseem', 'New Khairan City', 'New Wafra', 'North West Sulaibikhat', 'Nuwaiseeb', 'Nuzha', 'Omariya', 'Oyoun', 'Qadsiya', 'Qairawan', 'Qasr', 'Qurain', 'Qurtuba', 'Qusour', 'Rabiya', 'Rai', 'Rawda', 'Rehab', 'Riggae', 'Rihab', 'Riqqa', 'Rumaithiya', 'Saad Al Abdullah', 'Sabah Al Salem', 'Sabah Al-Ahmad', 'Sabah Al-Nasser', 'Sabahiya', 'Sabhan', 'Salam', 'Salmi', 'Salmiya', 'Salwa', 'Shaab', 'Shamiya', 'Sharq', 'Shuaiba (North & South)', 'Shuhada', 'Shuwaikh', 'Shuwaikh Industrial Area', 'Shuwaikh Port', 'Siddiq', 'Sikrab', 'South Doha / Qairawan', 'South Sabahiya', 'South Surra', 'Sulaibikhat', 'Sulaibiya', 'Sulaibiya Agricultural Area', 'Surra', 'Taima', 'Wafra', 'Waha', 'Yarmouk', 'Zahra', 'Zoor'];

  function fillFromScan(fields) {
    if (!show) setShow(true);
    setScanMsg("");
    if (fields.store) {
      var knownStores = ["Trikart Online","Webstore Online","ReStore Online","GadgetPro Online"];
      if (knownStores.includes(fields.store)) { setStore(fields.store); }
      else { setStore("Other"); setCustomStoreName(fields.store); }
    }
    if (fields.invoiceNo)     setInv(fields.invoiceNo);
    if (fields.onlineOrderNo) setOoNo(fields.onlineOrderNo);
    if (fields.customer)      setCust(fields.customer);
    if (fields.address)       setAddr(fields.address);
    if (fields.phone)         setPhone(fields.phone);
    if (fields.total)         setTotal(String(fields.total));
    if (fields.paymentType) {
      var knownPays = ["Cash","KNET","Deema","Tabby","Taly","VISA/Mastercard","Tap/KNET","Exchange"];
      if (knownPays.includes(fields.paymentType)) setPay(fields.paymentType);
    }
    setScanMsg("✅ Label scanned — please review and confirm details below.");
  }

  function submit() {
    if (!invoiceNo.trim()) { setErr("Invoice number required"); return; }
    if (!ooNo.trim()) { setErr("Online Order No is required"); return; }
    if (!total || isNaN(total) || Number(total) <= 0) { setErr("Valid amount required"); return; }
    setErr("");
    var finalStore = store === "Other" ? (customStoreName.trim() || "Other Store") : store;
    var fullAddress = address.trim() + (area ? ", " + area : "");
    if (onAdd) onAdd([{
      id: uid(),
      invoiceNo: invoiceNo.trim(),
      onlineOrderNo: ooNo.trim(),
      customer: customer.trim() || "Unknown",
      address: fullAddress,
      phone: phone.trim(),
      total: Number(total),
      paymentType: pay,
      originalPaymentType: "",
      store: finalStore, status: "pending",
      driverId,
      scanned: true,
      date: (function(){ var d=new Date(); return d.getDate()+"/"+(d.getMonth()+1)+"/"+d.getFullYear(); })(),
      assignedDate: (function(){ var d=new Date(); return d.getDate()+"/"+(d.getMonth()+1)+"/"+d.getFullYear(); })(),
      note: "Manual entry by driver",
    }]);
    setInv(""); setOoNo(""); setCust(""); setAddr(""); setPhone(""); setTotal(""); setPay("Cash"); setArea(""); setAreaSearch(""); setCustomStoreName(""); setScanMsg("");
    setShow(false);
  }

  if (!show) return (
    <div style={{ display:"grid", gridTemplateColumns:extra ? "repeat(3,minmax(0,1fr))" : "repeat(2,minmax(0,1fr))", gap:8, marginBottom:12 }}>
      <button onClick={function(){ setShow(true); }} style={DF_TILE_BTN("#111317", "#FFFFFF")}>
        <DFIcon name="plus" size={20} color="#FFFFFF" />Manual order
      </button>
      <LabelScanner tile
        onExtracted={function(fields){ fillFromScan(fields); }}
        onError={function(msg){ setScanMsg("⚠️ " + msg); setShow(true); }}
      />
      {extra}
    </div>
  );

  return (
    <div style={{ background:"#FFFFFF", border:"1px solid rgba(47,91,234,.3)", borderRadius:20, padding:16, marginBottom:12, boxSizing:"border-box", width:"100%", overflow:"hidden" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:10, marginBottom:12 }}>
        <div style={{ fontFamily:DF_F, color:"#2546C4", fontSize:16, fontWeight:800, minWidth:0 }}>Add Manual Order</div>
        <button aria-label="Close" onClick={function(){ setShow(false); setErr(""); setScanMsg(""); }} style={{ width:36, height:36, borderRadius:"50%", border:"none", background:"#F2F4F7", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", flexShrink:0, padding:0 }}><DFIcon name="close" size={16} color="#4A505C" /></button>
      </div>
      <div style={{ marginBottom:14 }}>
        <LabelScanner
          onExtracted={fillFromScan}
          onError={function(msg){ setScanMsg("⚠️ " + msg); }}
        />
      </div>
      {scanMsg && (
        <div style={{ background: scanMsg.startsWith("✅") ? "rgba(11,122,84,.1)" : "rgba(209,47,47,.1)", border:"1px solid " + (scanMsg.startsWith("✅") ? "rgba(11,122,84,.3)" : "rgba(209,47,47,.3)"), borderRadius:10, padding:"8px 12px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12, color: scanMsg.startsWith("✅") ? "#0B7A54" : "#D12F2F", marginBottom:10 }}>
          {scanMsg}
        </div>
      )}

      {/* Store */}
      <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, marginBottom:6 }}>STORE</div>
      <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:8 }}>
        {["Trikart Online","Webstore Online","ReStore Online","GadgetPro Online","Other"].map(function(s){
          return <button key={s} onClick={function(){ setStore(s); if(s!=="Other") setCustomStoreName(""); }}
            style={{ background:store===s?"rgba(8,115,154,.15)":"rgba(17,19,23,.066)", border:store===s?"1.5px solid #08739A":"1px solid rgba(17,19,23,.11)", borderRadius:20, padding:"5px 10px", color:store===s?"#08739A":"rgba(17,19,23,.8)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:11, cursor:"pointer" }}>{s}</button>;
        })}
      </div>
      {store === "Other" && (
        <div style={{ marginBottom:12 }}>
          <input type="text" value={customStoreName} onChange={function(e){ setCustomStoreName(e.target.value); }}
            placeholder="Enter store name..."
            style={{ width:"100%", boxSizing:"border-box", background:"rgba(17,19,23,.077)", border:"1px solid rgba(8,115,154,.3)", borderRadius:10, padding:"9px 12px", color:"#08739A", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, outline:"none" }} />
        </div>
      )}

      {/* Fields */}
      {[
        ["Invoice No *", invoiceNo, setInv, "text", "e.g. 1163999"],
        ["OO No. *", ooNo, setOoNo, "text", "Online Order No"],
        ["Customer", customer, setCust, "text", "Customer name"],
        ["Address", address, setAddr, "text", "Delivery address"],
      ].map(function(f){
        return (
          <div key={f[0]} style={{ marginBottom:8 }}>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:10, marginBottom:3 }}>{f[0].toUpperCase()}</div>
            <input type={f[3]} value={f[1]} onChange={function(e){ f[2](e.target.value); }} placeholder={f[4]}
              style={{ width:"100%", boxSizing:"border-box", background:"rgba(17,19,23,.077)", border:"1px solid rgba(17,19,23,.11)", borderRadius:10, padding:"9px 12px", color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, outline:"none" }} />
          </div>
        );
      })}

      {/* Area selector — right after address */}
      <div style={{ marginBottom:8 }}>
        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:10, marginBottom:3 }}>AREA (KUWAIT)</div>
        <input type="text" value={areaSearch}
          onChange={function(e){ setAreaSearch(e.target.value); setArea(""); }}
          placeholder="Type to search area..."
          style={{ width:"100%", boxSizing:"border-box", background:"rgba(17,19,23,.077)", border:"1px solid rgba(17,19,23,.11)", borderRadius:area||!areaSearch?"10px":"10px 10px 0 0", padding:"9px 12px", color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, outline:"none" }} />
        {area ? (
          <div style={{ background:"rgba(8,115,154,.1)", border:"1px solid rgba(8,115,154,.3)", borderRadius:10, padding:"7px 12px", display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:4 }}>
            <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#08739A", fontSize:12, fontWeight:600 }}>{area}</span>
            <button onClick={function(){ setArea(""); setAreaSearch(""); }} style={{ background:"none", border:"none", color:"rgba(17,19,23,.65)", cursor:"pointer", fontSize:14 }}>✕</button>
          </div>
        ) : areaSearch ? (
          <div style={{ background:"#FFFFFF", border:"1px solid rgba(17,19,23,.156)", borderTop:"none", borderRadius:"0 0 10px 10px", maxHeight:150, overflowY:"auto" }}>
            {ALL_AREAS.filter(function(a){ return a.toLowerCase().includes(areaSearch.toLowerCase()); }).slice(0,15).map(function(a){
              return <div key={a} onClick={function(){ setArea(a); setAreaSearch(a); }}
                style={{ padding:"7px 12px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.9)", fontSize:12, cursor:"pointer", borderBottom:"1px solid rgba(17,19,23,.055)" }}>{a}</div>;
            })}
          </div>
        ) : null}
      </div>

      {/* Phone + Amount after area */}
      {[
        ["Phone", phone, setPhone, "tel", "+965 XXXX XXXX"],
        ["Amount KD *", total, setTotal, "number", "0.000"],
      ].map(function(f){
        return (
          <div key={f[0]} style={{ marginBottom:8 }}>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:10, marginBottom:3 }}>{f[0].toUpperCase()}</div>
            <input type={f[3]} value={f[1]} onChange={function(e){ f[2](e.target.value); }} placeholder={f[4]}
              style={{ width:"100%", boxSizing:"border-box", background:"rgba(17,19,23,.077)", border:"1px solid rgba(17,19,23,.11)", borderRadius:10, padding:"9px 12px", color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, outline:"none" }} />
          </div>
        );
      })}

      {/* Payment */}
      <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:10, marginBottom:6, marginTop:4 }}>PAYMENT</div>
      <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:12 }}>
        {PAYS.map(function(p){
          return <button key={p} onClick={function(){ setPay(p); }}
            style={{ background:pay===p?"rgba(11,122,84,.15)":"rgba(17,19,23,.066)", border:pay===p?"1.5px solid #0B7A54":"1px solid rgba(17,19,23,.11)", borderRadius:20, padding:"4px 10px", color:pay===p?"#0B7A54":"rgba(17,19,23,.8)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:11, cursor:"pointer" }}>{p}</button>;
        })}
      </div>

      {err && <div style={{ color:"#D12F2F", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12, marginBottom:8 }}>{err}</div>}
      <button onClick={submit}
        style={{ width:"100%", background:"#2F5BEA", border:"none", borderRadius:12, padding:"12px", color:"#fff", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, fontWeight:700, cursor:"pointer" }}>
        Add to My Orders
      </button>
    </div>
  );
}

// ============================================================
// SECTION 11: DRIVER — DELIVERY TAB
// Lines: DriverDeliveryTab, DeliveryOrderCard, OTP system
// Fix delivery/OTP/status issues here — myOrders filter at ~line 2392
// ============================================================
function DriverDeliveryTab({ orders, driverId, driverName, onStatusUpdate, onOpenTransfer, onRequestHelp, orderTags, onSetTag, onAddOrder, onEditOrder, selectedDate, onSetSelectedDate, topBar, onGoScan }) {
  const [statusModal, setStatusModal] = useState(null);
  const isDesktop = useIsDesktop();
  const [filter,      setFilter]      = useState("collected");
  const [storeFilter, setStoreFilter] = useState("all");
  const [payFilter,   setPayFilter]   = useState("all");
  const [toast,       setToast]       = useState(null);
  const _seqKey = "df_route_seq_" + driverId;
  const [orderSeq,    setOrderSeq]    = useState(function(){ try { return JSON.parse(localStorage.getItem("df_route_seq_" + driverId)) || {}; } catch(e){ return {}; } });
  const [rearranging, setRearranging] = useState(false);
  const [touchOrder,  setTouchOrder]  = useState([]);  // invoiceNos in tap order
  const [searchQ,     setSearchQ]     = useState("");

  // Persist orderSeq to localStorage whenever it changes
  useEffect(function() {
    try { localStorage.setItem("df_route_seq_" + driverId, JSON.stringify(orderSeq)); } catch(e){}
  }, [orderSeq]);

  function showToast(msg) { setToast({ msg, ttype:"success" }); setTimeout(function() { setToast(null); }, 3000); }

  const _allMine = orders.filter(function(o) { return o.driverId === driverId; });

  function _nd(d) {
    if (!d) return "";
    if (/^[A-Z][a-z]{2} [A-Z][a-z]{2}/.test(d)) return d;
    var p = d.split("/");
    if (p.length===3){var dt=new Date(parseInt(p[2]),parseInt(p[1])-1,parseInt(p[0]));if(!isNaN(dt.getTime()))return dt.toDateString();}
    var iso=d.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if(iso){var dt2=new Date(parseInt(iso[1]),parseInt(iso[2])-1,parseInt(iso[3]));if(!isNaN(dt2.getTime()))return dt2.toDateString();}
    var dt3=new Date(d);if(!isNaN(dt3.getTime()))return dt3.toDateString();
    return "";
  }

  const _todayDS = new Date().toDateString();
  const myOrders = (function() {
    var target = selectedDate || _todayDS;
    var todayFiltered = _allMine.filter(function(o) {
      var d = o.assignedDate || o.date || "";
      if (!d) return true;
      var norm = _nd(d);
      return !norm || norm === target;
    });
    return todayFiltered; // v5.3: never fall back to older days
  })();
  const myStores   = ["all"].concat(Array.from(new Set(myOrders.map(function(o) { return o.store; }).filter(Boolean))));
  const myPayments = ["all"].concat(Array.from(new Set(myOrders.map(function(o) { return o.paymentType; }).filter(function(p) { return p && p !== "Exchange"; }))));

  const filtered = myOrders.filter(function(o) {
    const statusOk = filter === "all" || o.status === filter || (filter === "collected" && o.scanned && o.status === "pending");
    const storeOk  = storeFilter === "all" || o.store === storeFilter;
    const payOk    = payFilter   === "all" || o.paymentType === payFilter;
    const sq = searchQ.trim().toLowerCase();
    const searchOk = !sq || o.customer?.toLowerCase().includes(sq) || o.invoiceNo?.includes(sq) ||
      o.onlineOrderNo?.includes(sq) || o.address?.toLowerCase().includes(sq) || o.phone?.includes(sq);
    return statusOk && storeOk && payOk && searchOk;
  });

  const counts = {
    collected: myOrders.filter(function(o) { return o.scanned && o.status === "pending"; }).length,
    delivered: myOrders.filter(function(o) { return o.status === "delivered"; }).length,
    postponed: myOrders.filter(function(o) { return o.status === "postponed"; }).length,
    cancelled: myOrders.filter(function(o) { return o.status === "cancelled"; }).length,
  };

  var _cashToCollect = myOrders.filter(function(o){ return o.scanned && o.status === "pending" && (o.paymentType === "Cash" || o.paymentType === "COD") && !isExchange(o.paymentType); }).reduce(function(a, o){ return a + Number(o.total || 0); }, 0);
  var _firstName = String(driverName || "").split(" ")[0];
  var _isToday = !selectedDate || selectedDate === _todayDS;
  var _storeLabel = storeFilter === "all" ? "All stores" : String(storeFilter).replace(" Online", "");
  var _payLabel = payFilter === "all" ? "All" : payFilter;

  return (
    <div style={{ display:"flex", flexDirection:"column", position:"relative" }}>
      {statusModal && (
        <StatusUpdateModal order={statusModal} driverName={driverName} onUpdate={function(id, status, note, newPaymentType, newTotal, extraAmount) {
          onStatusUpdate(id, status, note, newPaymentType, newTotal, extraAmount);
          const payMsg = newPaymentType ? "   Payment -> " + newPaymentType : "";
          const extraMsg = extraAmount > 0 ? "   +KD " + Number(extraAmount).toFixed(3) + " extra" : "";
          showToast((STATUS_CFG[status] ? STATUS_CFG[status].icon + " " : "") + status + payMsg + extraMsg);
          if (status !== "delivered") setStatusModal(null); // for delivered, Civil ID step closes
        }} onClose={function() { setStatusModal(null); }} />
      )}
      {toast && <Toast msg={toast.msg} toastKind={toast.ttype} />}

      <DFHero topBar={topBar} tail>
        <div style={{ display:"flex", gap:8 }}>
          <DFSearch value={searchQ} onChange={setSearchQ} placeholder="Search name, invoice, OO…" />
          {onGoScan && <DFRoundButton icon="scan" label="Scan at warehouse" onClick={onGoScan} dark />}
        </div>
        <div>
          <div style={{ fontFamily:DF_H, fontSize:18, fontWeight:700, color:"var(--df-ink, #111317)", lineHeight:1.25, letterSpacing:"-0.2px", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
            Hi {_firstName}, {counts.collected} {counts.collected === 1 ? "delivery" : "deliveries"} left {_isToday ? "today" : "on " + dfDateLabel(selectedDate)}
          </div>
          <div style={{ fontFamily:DF_F, fontSize:13, color:"var(--df-ink2, #4A505C)", marginTop:4 }}>{counts.delivered} delivered · {fmt(_cashToCollect)} cash to collect</div>
        </div>
        <DFDropdowns items={[
          { key:"date", title:"Date", value:dfDateLabel(selectedDate), options:dfDateOptions(_allMine),
            onPick:function(v, o){ if (onSetSelectedDate) onSetSelectedDate(o && o.date ? dfDateFromInput(v) : v); } },
          { key:"store", title:"Store", value:_storeLabel,
            options:myStores.map(function(s){ return { label:s === "all" ? "All stores" : String(s).replace(" Online", ""), value:s, count:s === "all" ? undefined : myOrders.filter(function(o){ return o.store === s; }).length }; }),
            onPick:setStoreFilter },
          { key:"pay", title:"Payment", value:_payLabel,
            options:myPayments.map(function(p){ return { label:p === "all" ? "All" : p, value:p }; }),
            onPick:setPayFilter }
        ]} />
      </DFHero>

      <div style={{ padding:"0 16px 120px" }}>
      <DFTabs active={filter} onPick={setFilter} tabs={[
        { id:"collected", label:"To deliver", count:counts.collected },
        { id:"delivered", label:"Delivered",  count:counts.delivered },
        { id:"postponed", label:"Postponed",  count:counts.postponed },
        { id:"cancelled", label:"Cancelled",  count:counts.cancelled },
        { id:"all",       label:"All",        count:myOrders.length }
      ]} />

      {(storeFilter !== "all" || payFilter !== "all") && (
        <div style={{ background:"#FFFFFF", borderRadius:14, padding:"8px 8px 8px 14px", margin:"6px 0 4px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <span style={{ fontFamily:DF_F, color:"#4A505C", fontSize:13 }}>Showing {filtered.length} of {myOrders.length} orders</span>
          <button onClick={function() { setStoreFilter("all"); setPayFilter("all"); }} style={{ height:36, padding:"0 12px", borderRadius:999, border:"none", background:"#EEF2FD", color:"#2546C4", fontFamily:DF_F, fontSize:12, fontWeight:600, cursor:"pointer" }}>Clear filters</button>
        </div>
      )}

      <div style={{ height:8 }} />
      {/* Manual Order Entry for driver */}
      <DriverManualOrderForm driverId={driverId} onAdd={onAddOrder}
        extra={filtered.length > 1 && !rearranging ? (
          <button onClick={function(){ setRearranging(true); setTouchOrder([]); }} style={DF_TILE_BTN("#FFFFFF", "#111317")}>
            <DFIcon name="route" size={20} color="#111317" />Rearrange route
          </button>
        ) : null} />

      {/* Rearrange toolbar */}
      {filtered.length > 1 && (
        <div style={{ marginBottom:10 }}>
          {!rearranging ? (
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
<span />
              {Object.keys(orderSeq).length > 0 && (
                <button onClick={function(){ setOrderSeq({}); try{ localStorage.removeItem("df_route_seq_" + driverId); }catch(e){} }}
                  style={{ background:"none", border:"none", color:"rgba(17,19,23,.425)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:11, cursor:"pointer" }}>Reset order</button>
              )}
            </div>
          ) : (
            <div>
              <div style={{ display:"flex", gap:8, marginBottom:8 }}>
                <div style={{ flex:1, background:"rgba(124,58,237,.1)", border:"1px solid rgba(124,58,237,.25)", borderRadius:10, padding:"8px 12px" }}>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#6D45D9", fontSize:12, fontWeight:700 }}>Tap orders in delivery order</div>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:11, marginTop:2 }}>
                    {touchOrder.length === 0 ? "Tap first order → second order → ..." : touchOrder.length + " of " + filtered.length + " tapped"}
                  </div>
                </div>
                <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                  <button onClick={function(){
                    if (touchOrder.length === 0) return;
                    var newSeq = {};
                    touchOrder.forEach(function(id, idx){ newSeq[id] = idx; });
                    // Any un-tapped orders go after
                    var idx2 = touchOrder.length;
                    filtered.forEach(function(o){
                      var oid = o.invoiceNo||o.id;
                      if (newSeq[oid] === undefined) { newSeq[oid] = idx2++; }
                    });
                    setOrderSeq(newSeq);
                    setTouchOrder([]);
                    setRearranging(false);
                  }} style={{ background:"#111317", border:"none", borderRadius:10, padding:"7px 14px", color:"#fff", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12, fontWeight:700, cursor:"pointer" }}>
                    Done
                  </button>
                  <button onClick={function(){ setRearranging(false); setTouchOrder([]); }}
                    style={{ background:"rgba(17,19,23,.077)", border:"none", borderRadius:10, padding:"7px 10px", color:"rgba(17,19,23,.65)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:11, cursor:"pointer" }}>
                    Cancel
                  </button>
                </div>
              </div>
              {touchOrder.length > 0 && (
                <button onClick={function(){ setTouchOrder([]); }}
                  style={{ background:"none", border:"none", color:"rgba(17,19,23,.35)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:11, cursor:"pointer" }}>
                  ↺ Start over
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <div style={{ textAlign:"center", color:"rgba(17,19,23,.5)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", padding:40 }}>
          {filter === "collected" ? "No collected orders yet - scan at warehouse first!" : "No orders match the filters"}
        </div>
      ) : (function() {
        var sorted = filtered.slice().sort(function(a, b) {
          var aKey = a.invoiceNo || a.id;
          var bKey = b.invoiceNo || b.id;
          var sa = orderSeq[aKey] !== undefined ? orderSeq[aKey] : 9999;
          var sb = orderSeq[bKey] !== undefined ? orderSeq[bKey] : 9999;
          if (sa !== sb) return sa - sb;
          return 0;
        });
        return <div style={dfGrid(isDesktop)}>{sorted.map(function(o, i) {
          var oid = o.invoiceNo||o.id;
          var area = detectArea(o.address);
          if (rearranging) {
            var tapIdx = touchOrder.indexOf(oid);
            var isTapped = tapIdx !== -1;
            return (
              <div key={oid}
                onClick={function(){
                  if (isTapped) {
                    // Un-tap: remove from touchOrder
                    setTouchOrder(function(prev){ return prev.filter(function(x){ return x !== oid; }); });
                  } else {
                    // Tap: add to end of touchOrder
                    setTouchOrder(function(prev){ return [...prev, oid]; });
                  }
                }}
                style={{ display:"flex", alignItems:"center", gap:10, background:isTapped?"rgba(8,115,154,.08)":"rgba(17,19,23,.044)", border:"1.5px solid "+(isTapped?"rgba(8,115,154,.4)":"rgba(17,19,23,.088)"), borderRadius:14, padding:"12px 14px", marginBottom:8, cursor:"pointer", userSelect:"none" }}>
                <div style={{ width:36, height:36, borderRadius:10, background:isTapped?"rgba(8,115,154,.2)":"rgba(17,19,23,.066)", border:"1.5px solid "+(isTapped?"#08739A":"rgba(17,19,23,.195)"), display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                  {isTapped ? (
                    <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#08739A", fontSize:16, fontWeight:900 }}>{tapIdx+1}</span>
                  ) : (
                    <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.35)", fontSize:11 }}>tap</span>
                  )}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:isTapped?"#111317":"rgba(17,19,23,.9)", fontSize:13, fontWeight:700 }}>{o.customer}</div>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.5)", fontSize:11 }}>#{o.invoiceNo} · {o.store}{o.onlineOrderNo?" · Online Order: "+o.onlineOrderNo:""}</div>
                  <div style={{ display:"flex", gap:6, marginTop:3, flexWrap:"wrap" }}>
                    <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#2F5BEA", fontSize:12, fontWeight:700 }}>{fmt(o.total)}</span>
                    {area && <span style={{ background:"rgba(8,115,154,.12)", border:"1px solid rgba(8,115,154,.2)", borderRadius:20, padding:"1px 8px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#08739A", fontSize:10, fontWeight:700 }}>{area}</span>}
                    {orderTags && orderTags[o.invoiceNo] && <span style={{ background:"rgba(168,100,0,.15)", borderRadius:20, padding:"1px 8px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#A86400", fontSize:10, fontWeight:700 }}>{orderTags[o.invoiceNo]}</span>}
                  </div>
                </div>
                {isTapped && <span style={{ color:"rgba(17,19,23,.35)", fontSize:16 }}>✓</span>}
              </div>
            );
          }
          return (
            <div key={oid}>
              <OrderCardErrorBoundary>
                <DeliveryOrderCard order={o} onUpdate={function() { setStatusModal(o); }} onOpenTransfer={onOpenTransfer} onRequestHelp={onRequestHelp} orderTags={orderTags} onSetTag={onSetTag} onEditOrder={onEditOrder} />
              </OrderCardErrorBoundary>
            </div>
          );
        })}</div>;
      })()}
    </div>
    </div>
  );
}


function TagButton({ invoiceNo, orderTags, onSetTag }) {
  const [editing, setEditing] = React.useState(false);
  const [val, setVal] = React.useState("");
  const currentTag = orderTags && orderTags[invoiceNo];
  const PRESET_TAGS = ["Pickup", "Urgent", "Fragile", "Call First", "Return", "Exchange"];
  if (!editing) {
    return (
      <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:8 }}>
        {currentTag ? (
          <span style={{ background:"rgba(168,100,0,.15)", border:"1px solid rgba(168,100,0,.35)", borderRadius:20, padding:"3px 12px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#A86400", fontSize:12, fontWeight:700 }}>
            {currentTag}
          </span>
        ) : null}
        <button onClick={function(){ setVal(currentTag||""); setEditing(true); }}
          style={{ background:"rgba(17,19,23,.066)", border:"1px solid rgba(17,19,23,.156)", borderRadius:20, padding:"3px 12px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.8)", fontSize:11, cursor:"pointer" }}>
          {currentTag ? "Edit Tag" : "+ Add Tag"}
        </button>
        {currentTag && (
          <button onClick={function(){ if(onSetTag) onSetTag(invoiceNo, null); }}
            style={{ background:"none", border:"none", color:"rgba(17,19,23,.5)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:11, cursor:"pointer" }}>Remove</button>
        )}
      </div>
    );
  }
  return (
    <div style={{ background:"rgba(168,100,0,.06)", border:"1px solid rgba(168,100,0,.2)", borderRadius:12, padding:"12px 14px", marginBottom:8 }}>
      <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#A86400", fontSize:12, fontWeight:700, marginBottom:8 }}>Tag this order</div>
      <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginBottom:10 }}>
        {PRESET_TAGS.map(function(t) {
          return (
            <button key={t} onClick={function(){ if(onSetTag) onSetTag(invoiceNo, t); setEditing(false); }}
              style={{ background: currentTag===t?"rgba(168,100,0,.25)":"rgba(17,19,23,.066)", border:"1px solid "+(currentTag===t?"rgba(168,100,0,.5)":"rgba(17,19,23,.11)"), borderRadius:20, padding:"4px 12px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:currentTag===t?"#A86400":"rgba(17,19,23,.9)", fontSize:12, cursor:"pointer" }}>
              {t}
            </button>
          );
        })}
      </div>
      <div style={{ display:"flex", gap:8 }}>
        <input value={val} onChange={function(e){ setVal(e.target.value); }} placeholder="Custom tag name..."
          style={{ flex:1, background:"rgba(17,19,23,.077)", border:"1px solid rgba(17,19,23,.195)", borderRadius:10, padding:"8px 12px", color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, outline:"none" }} />
        <button onClick={function(){ if(val.trim() && onSetTag) onSetTag(invoiceNo, val.trim()); setEditing(false); }}
          style={{ background:"rgba(168,100,0,.2)", border:"1px solid rgba(168,100,0,.4)", borderRadius:10, padding:"8px 14px", color:"#A86400", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12, fontWeight:700, cursor:"pointer" }}>
          Set
        </button>
        <button onClick={function(){ setEditing(false); }}
          style={{ background:"rgba(17,19,23,.055)", border:"none", borderRadius:10, padding:"8px 10px", color:"rgba(17,19,23,.65)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12, cursor:"pointer" }}>
          Cancel
        </button>
      </div>
    </div>
  );
}

function EditOrderModal({ order, onSave, onClose }) {
  const [oo,         setOo]         = useState(order.onlineOrderNo || "");
  const [name,       setName]       = useState(order.customer || "");
  const [addr,       setAddr]       = useState(order.address || "");
  const [phone,      setPhone]      = useState(order.phone || "");
  const [payType,    setPayType]    = useState(order.paymentType || "Cash");
  const [amount,     setAmount]     = useState(order.total !== undefined && order.total !== null ? String(order.total) : "");
  const [amountErr,  setAmountErr]  = useState("");
  const [authCode,   setAuthCode]   = useState(dfPosAuth(order)); // v5.4
  const [authErr,    setAuthErr]    = useState("");
  const [area,       setArea]       = useState("");
  const [areaSearch, setAreaSearch] = useState("");
  const [showAreaDrop, setShowAreaDrop] = useState(false);

  const ALL_AREAS = ['Abdali','Abdulla Al-Salem','Abdullah Al-Mubarak','Abu Al Hasaniya','Abu Halifa','Adailiya','Adan','Ahmadi','Airport District','Ali As-Salim','Amghara','Andalus','Ardiya','Ardiya Industrial Area','Ashbelya','Bayan','Bnaid Al-Qar','Dasma','Dhajeej','Doha','Egaila','Fahad Al-Ahmad','Fahaheel','Faiha','Farwaniya','Fintas','Firdous','Granada (Kuwait)','Hadiya','Hawally','Hittin','Jaber Al-Ahmad','Jaber Al-Ali','Jabriya','Jahra','Jleeb Al-Shuyoukh','Kaifan','Khairan','Khaitan','Khaldiya','Kuwait City','Mahbula','Mangaf','Mansriya','Mishref','Mubarak Al-Kabeer','Naeem','Nasseem','North West Sulaibikhat','Nuzha','Qairawan','Qasr','Qurain','Qurtuba','Rabiya','Rawda','Riggae','Rumaithiya','Saad Al Abdullah','Sabah Al Salem','Sabah Al-Ahmad','Sabah Al-Nasser','Sabahiya','Sabhan','Salam','Salmiya','Salwa','Shaab','Shamiya','Sharq','Shuhada','Shuwaikh','Siddiq','Sulaibikhat','Sulaibiya','Surra','Waha','Yarmouk','Zahra'];
  const filteredAreas = ALL_AREAS.filter(function(a) { return a.toLowerCase().includes(areaSearch.toLowerCase()); });

  // Payment options: all known payment types + the order's current one (if non-standard)
  // v5.4: POS is chosen when the order is delivered, so it is only offered here to correct a delivered order
  var payOptions = Object.keys(PAYMENT_CFG).filter(function(p) { return p !== "POS" || order.status === "delivered" || order.paymentType === "POS"; });
  if (order.paymentType && payOptions.indexOf(order.paymentType) === -1) payOptions = [order.paymentType].concat(payOptions);

  function save() {
    if (!name.trim()) return;
    var amtStr = String(amount).trim();
    var amtNum = Number(amtStr);
    if (amtStr === "" || isNaN(amtNum) || amtNum < 0) { setAmountErr("Enter a valid amount (0 or more)"); return; }
    if (payType === "POS" && authCode.length !== 6) { setAuthErr("Enter the 6-character authentication code"); return; }
    var fullAddress = addr.trim() + (area ? ", " + area : "");
    var fields = {
      onlineOrderNo: oo.trim(),
      customer:      name.trim(),
      address:       fullAddress,
      phone:         phone.trim(),
    };
    // Only include payment/amount when actually changed, so nothing else is affected
    if (payType && payType !== order.paymentType) fields.paymentType = payType;
    if (amtNum !== Number(order.total)) fields.total = amtNum;
    if (payType === "POS") {
      if (authCode !== dfPosAuth(order)) fields.note = dfNoteWithAuth(order.note, authCode);
    } else if (order.paymentType === "POS") {
      fields.note = dfNoteWithoutAuth(order.note);
    }
    onSave(order.id || order.invoiceNo, fields);
    onClose();
  }

  const inputStyle = { width:"100%", boxSizing:"border-box", background:"rgba(17,19,23,.077)", border:"1px solid rgba(8,115,154,.25)", borderRadius:12, padding:"12px 14px", color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:14, outline:"none" };
  const labelStyle = { fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.725)", fontSize:11, marginBottom:5, textTransform:"uppercase", letterSpacing:.5, display:"block" };

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(17,19,23,.55)", zIndex:9100, display:"flex", alignItems:"flex-end" }} onClick={onClose}>
      <div style={{ width:"100%", maxWidth:560, margin:"0 auto", background:"#FFFFFF", borderRadius:"24px 24px 0 0", padding:"24px 20px 32px", maxHeight:"90dvh", overflowY:"auto" }} onClick={function(e){ e.stopPropagation(); }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:4 }}>
          <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:17, fontWeight:700 }}>✏️ Edit Order Details</div>
          <button onClick={onClose} style={{ background:"rgba(17,19,23,.088)", border:"none", borderRadius:20, padding:"5px 12px", color:"rgba(17,19,23,.9)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12, cursor:"pointer" }}>✕</button>
        </div>
        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:12, marginBottom:20 }}>
          #{order.invoiceNo} · {order.store}
        </div>

        {[
          ["Online Order No", oo,    setOo,    "text", "e.g. 75869 or 26941"],
          ["Customer Name",   name,  setName,  "text", "Customer full name"],
          ["Address",         addr,  setAddr,  "text", "Street / building / block"],
          ["Mobile Number",   phone, setPhone, "tel",  "+965 XXXX XXXX"],
        ].map(function(row) {
          var label=row[0], val=row[1], setter=row[2], type=row[3], ph=row[4];
          return (
            <div key={label} style={{ marginBottom:14 }}>
              <label style={labelStyle}>{label}</label>
              <input type={type} value={val} onChange={function(e){ setter(e.target.value); }}
                placeholder={ph} style={inputStyle} />
            </div>
          );
        })}

        {/* Payment method + amount */}
        <div style={{ display:"flex", gap:10, marginBottom:14 }}>
          <div style={{ flex:3 }}>
            <label style={labelStyle}>Payment Method</label>
            <select value={payType} onChange={function(e){ setPayType(e.target.value); }}
              style={Object.assign({}, inputStyle, { appearance:"none", WebkitAppearance:"none", cursor:"pointer" })}>
              {payOptions.map(function(p) {
                return <option key={p} value={p} style={{ background:"#FFFFFF", color:"#111317" }}>{p}</option>;
              })}
            </select>
          </div>
          <div style={{ flex:2 }}>
            <label style={labelStyle}>Amount (KD)</label>
            <input type="number" inputMode="decimal" step="0.001" min="0" value={amount}
              onChange={function(e){ setAmount(e.target.value); setAmountErr(""); }}
              placeholder="0.000" style={Object.assign({}, inputStyle, amountErr ? { borderColor:"#D12F2F" } : {})} />
          </div>
        </div>
        {amountErr && (
          <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#D12F2F", fontSize:12, marginTop:-8, marginBottom:12 }}>{amountErr}</div>
        )}

        {payType === "POS" && (
          <div style={{ marginBottom:14 }}>
            <label htmlFor="df-edit-auth" style={labelStyle}>POS authentication code</label>
            <input id="df-edit-auth" type="text" value={authCode} onChange={function(e){ setAuthCode(dfCleanAuth(e.target.value)); setAuthErr(""); }}
              placeholder="e.g. 164679" autoComplete="off" autoCapitalize="characters" spellCheck={false}
              style={Object.assign({}, inputStyle, { fontWeight:700, letterSpacing:3 }, authErr ? { borderColor:"#D12F2F" } : {})} />
            {authErr && <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#D12F2F", fontSize:12, marginTop:5 }}>{authErr}</div>}
          </div>
        )}

        {/* Area picker */}
        <div style={{ marginBottom:14, position:"relative" }}>
          <label style={labelStyle}>Area</label>
          <input
            type="text"
            value={area || areaSearch}
            onChange={function(e){ setAreaSearch(e.target.value); setArea(""); setShowAreaDrop(true); }}
            onFocus={function(){ setShowAreaDrop(true); }}
            placeholder="Search area..."
            style={inputStyle}
          />
          {showAreaDrop && areaSearch && filteredAreas.length > 0 && (
            <div style={{ position:"absolute", top:"100%", left:0, right:0, background:"#FFFFFF", border:"1px solid rgba(8,115,154,.25)", borderRadius:12, maxHeight:180, overflowY:"auto", zIndex:100, marginTop:4 }}>
              {filteredAreas.slice(0,10).map(function(a) {
                return (
                  <div key={a} onClick={function(){ setArea(a); setAreaSearch(a); setShowAreaDrop(false); }}
                    style={{ padding:"10px 14px", color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, cursor:"pointer", borderBottom:"1px solid rgba(17,19,23,.055)" }}>
                    {a}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div style={{ display:"flex", gap:10, marginTop:8 }}>
          <button onClick={onClose} style={{ flex:1, background:"rgba(17,19,23,.077)", border:"none", borderRadius:12, padding:13, color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", cursor:"pointer" }}>
            Cancel
          </button>
          <button onClick={save} style={{ flex:2, background:"linear-gradient(135deg,#2F5BEA,#2546C4)", border:"none", borderRadius:12, padding:13, color:"#fff", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:700, fontSize:14, cursor:"pointer" }}>
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}


// Error boundary to catch crashes in order cards
class OrderCardErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(e) { return { error: e }; }
  render() {
    if (this.state.error) {
      return (
        <div style={{ background:"rgba(209,47,47,.1)", border:"1px solid rgba(209,47,47,.3)", borderRadius:12, padding:"12px 14px", marginBottom:8 }}>
          <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#D12F2F", fontSize:12, fontWeight:700, marginBottom:4 }}>Order card error</div>
          <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11 }}>{String(this.state.error.message||this.state.error)}</div>
        </div>
      );
    }
    return this.props.children;
  }
}

function DeliveryOrderCard({ order, onUpdate, onOpenTransfer, onRequestHelp, orderTags, onSetTag, onEditOrder }) {
  const [exp,        setExp]        = useState(false);
  const [helpOpen,   setHelpOpen]   = useState(false);
  const [editOpen,   setEditOpen]   = useState(false);
  const [editingOO,  setEditingOO]  = useState(false);
  const [ooVal,      setOoVal]      = useState(order.onlineOrderNo || "");
  const [otpSent,    setOtpSent]    = useState(false);
  const [otpInput,   setOtpInput]   = useState("");
  const [otpErr,     setOtpErr]     = useState("");
  const [otpSkipped, setOtpSkipped] = useState(false);

  // Generate or retrieve OTP for this order (stored in localStorage)
  const otpKey = "df_otp_" + (order.invoiceNo || order.id);
  function getOrCreateOTP() {
    var stored = null;
    try { stored = sessionStorage.getItem(otpKey); } catch(e){}
    if (stored) return stored;
    var code;
    try {
      var arr = new Uint16Array(1);
      crypto.getRandomValues(arr);
      code = String(1000 + (arr[0] % 9000));
    } catch(e) {
      code = String(Math.floor(1000 + Math.random() * 9000));
    }
    try { sessionStorage.setItem(otpKey, code); } catch(e){}
    return code;
  }
  function clearOTP() { try { sessionStorage.removeItem(otpKey); } catch(e){} }

  const isActive    = order.scanned && order.status === "pending";
  const isCancelled = order.status === "cancelled";
  const isPostponed = order.status === "postponed";
  const isDelivered = order.status === "delivered";
  const isExchangeOrder = isExchange(order.paymentType) || isExchange(order.originalPaymentType);
  const isCOD = (order.paymentType === "Cash" || order.paymentType === "COD") && !isExchangeOrder;
  const rawPhone = (order.phone || "").replace(/\D/g, "");
  const waPhone  = dfIntlPhone(order.phone);
  const callPhone = (order.phone || "").trim();
  const codPart  = isCOD ? " Please have *" + fmt(order.total) + "* ready for cash payment." : "";
  const waMsg    = encodeURIComponent("Dear Customer,\n\nYour order from *" + order.store + "* is out for delivery soon." + codPart + "\n\nThank you!");
  const waHref   = "https://wa.me/" + waPhone + "?text=" + waMsg;
  const callHref = "tel:+" + waPhone.slice(0,15);
  var borderColor = "rgba(17,19,23,.077)";
  if (isActive) borderColor = "rgba(8,115,154,.2)";
  else if (isCancelled) borderColor = "rgba(209,47,47,.2)";
  else if (isPostponed) borderColor = "rgba(109,69,217,.2)";
  else if (isDelivered) borderColor = "rgba(11,122,84,.2)";
  var bgColor = "rgba(17,19,23,.044)";
  if (isCancelled) bgColor = "rgba(209,47,47,.03)";
  else if (isPostponed) bgColor = "rgba(109,69,217,.03)";
  else if (isDelivered) bgColor = "rgba(11,122,84,.03)";

  function sendOTP() {
    var code = getOrCreateOTP();
    var otpMsg = encodeURIComponent(
      "Dear Customer,\n\nYour delivery OTP for *" + order.store + "* order #" + order.invoiceNo + " is:\n\n*" + code + "*\n\nPlease share this code with the delivery driver upon receiving your order.\n\nThank you!"
    );
    var url = "https://wa.me/" + waPhone + "?text=" + otpMsg;
    window.open(url, "_blank");
    setOtpSent(true);
    setOtpErr("");
  }

  function verifyOTP() {
    var code = getOrCreateOTP();
    if (otpInput.trim() === code) {
      clearOTP();
      setOtpErr("");
      onUpdate();
    } else {
      setOtpErr("Incorrect code. Ask the customer for the 4-digit code sent to their WhatsApp.");
      setOtpInput("");
    }
  }

  function skipOTP() {
    clearOTP();
    setOtpSkipped(true);
    onUpdate();
  }

  function saveOO() { setEditingOO(false); if (ooVal.trim() && onEditOrder) onEditOrder(order.id || order.invoiceNo, { onlineOrderNo:ooVal.trim() }); }
  function renderOOSection() {
    if (editingOO) {
      return (
        <span style={{ display:"inline-flex", alignItems:"center", gap:4 }} onClick={function(e){ e.stopPropagation(); }}>
          <input autoFocus type="text" value={ooVal} onChange={function(e){ setOoVal(e.target.value); }}
            onKeyDown={function(e){
              if (e.key === "Enter") saveOO();
              if (e.key === "Escape") { setEditingOO(false); setOoVal(order.onlineOrderNo || ""); }
            }}
            placeholder="Online order no"
            style={{ width:120, height:30, background:"#EEF2FD", border:"1px solid #2F5BEA", borderRadius:8, padding:"0 8px", color:"#111317", fontFamily:DF_F, fontSize:16, outline:"none" }} />
          <button aria-label="Save online order number" onClick={function(e){ e.stopPropagation(); saveOO(); }}
            style={{ width:32, height:30, background:"#2F5BEA", border:"none", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
            <DFIcon name="check" size={16} color="#FFFFFF" width={3} />
          </button>
        </span>
      );
    }
    if (order.onlineOrderNo) return <DFTag tone="blue">OO {order.onlineOrderNo}</DFTag>;
    return (
      <button onClick={function(e){ e.stopPropagation(); setEditingOO(true); }}
        style={{ fontFamily:DF_F, fontSize:12, fontWeight:600, padding:"3px 9px", borderRadius:8, border:"1px dashed #9AA3B2", background:"transparent", color:"#4A505C", cursor:"pointer" }}>
        + Online order
      </button>
    );
  }

  var _chipKey = dfChipKey(order);
  var _area = detectArea(order.address);
  var _collectedOn = !!order.scanned || order.status !== "pending";
  var _endColor = isDelivered ? "#1E9E5A" : isCancelled ? "#C7372A" : isPostponed ? "#6D4FD8" : "#D6DBE2";
  var _endLabel = isCancelled ? "Cancelled" : isPostponed ? "Postponed" : "Delivered";
  var _done = isDelivered || isCancelled || isPostponed;
  var _tile = { height:56, border:"none", borderRadius:16, background:"#F2F4F7", color:"#111317", fontFamily:DF_F, fontSize:11, fontWeight:600, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:4, cursor:"pointer", padding:0 };
  var _canTransfer = onOpenTransfer && !isDelivered;

  return (
    <div className="df-card" style={{ background:"#FFFFFF", borderRadius:22, marginBottom:10, boxShadow:"0 1px 3px rgba(20,40,90,.06)", overflow:"hidden", border:"1px solid " + (exp ? "#D6DBE2" : "transparent") }}>
      <div onClick={function() { setExp(function(v) { return !v; }); }} aria-expanded={exp}
        style={{ padding:14, display:"flex", flexDirection:"column", gap:10, cursor:"pointer" }}>
        <div style={{ display:"flex", alignItems:"flex-start", gap:10 }}>
          <div style={{ width:40, height:40, borderRadius:12, background:"#EEF2F8", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
            <DFIcon name="box" size={20} color="#111317" width={1.8} />
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontFamily:DF_F, fontSize:15, fontWeight:700, color:"#111317", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{order.customer}</div>
            <div style={{ fontFamily:DF_F, fontSize:12, color:"#5B6270" }}>#{order.invoiceNo} · {String(order.store || "").replace(" Online", "")}</div>
          </div>
          <DFChip k={_chipKey} />
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:6, flexWrap:"wrap" }}>
          {renderOOSection()}
          {order.paymentType && <DFTag>{order.paymentType}</DFTag>}
          {isExchangeOrder && order.paymentType !== "Exchange" && <DFTag>Exchange</DFTag>}
          {_area && <DFTag>{_area}</DFTag>}
          {orderTags && orderTags[order.invoiceNo] && <DFTag tone="amber">{orderTags[order.invoiceNo]}</DFTag>}
          <span style={{ marginLeft:"auto", fontFamily:DF_F, fontSize:16, fontWeight:700, color:"#111317", whiteSpace:"nowrap" }}>{fmt(order.total)}</span>
        </div>
        {order.extraAmount > 0 && (
          <div style={{ fontFamily:DF_F, fontSize:12, fontWeight:600, color:"#2546C4" }}>+{fmt(order.extraAmount)} extra collected</div>
        )}
      </div>

      {exp && (
        <div style={{ padding:"0 14px 14px", display:"flex", flexDirection:"column", gap:10 }}>
          <div style={{ background:"#F2F4F7", borderRadius:16, padding:"12px 14px", display:"flex", flexDirection:"column", gap:6 }}>
            <div style={{ display:"flex", gap:8, alignItems:"flex-start", color:"#111317", fontFamily:DF_F, fontSize:13, lineHeight:1.45 }}>
              <span style={{ marginTop:2 }}><DFIcon name="pin" size={16} color="#2546C4" /></span>
              <span>{order.address || "No address"}</span>
            </div>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap", fontFamily:DF_F, fontSize:13, color:"#4A505C" }}>
              <span>{order.phone || "No phone"}</span><span>·</span>
              <span style={{ color:"#7A4F00", fontWeight:600 }}>{fmt(order.total)} {order.paymentType || ""}</span>
            </div>
          </div>

          {isExchangeOrder && (
            <div style={{ background:"#F1F3F6", borderRadius:14, padding:"10px 14px", fontFamily:DF_F, color:"#3A404B", fontSize:13, fontWeight:600 }}>Exchange order: no cash to collect.</div>
          )}

          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,minmax(0,1fr))", gap:8 }}>
            <button style={_tile} onClick={function(e){ e.preventDefault(); window.location.href = callHref; }}>
              <DFIcon name="phone" size={18} color="#136C3A" />Call
            </button>
            <a href={dfWaChatUrl(waPhone) || "#"} target="_blank" rel="noopener noreferrer" style={Object.assign({}, _tile, { textDecoration:"none", boxSizing:"border-box" })} onClick={function(e){ dfOpenWaChat(e, waPhone); }}>
              <DFIcon name="chat" size={18} color="#136C3A" />WA Call
            </a>
            <button style={Object.assign({}, _tile, helpOpen ? { background:"#FDE2E0" } : null)} onClick={function(){ setHelpOpen(function(v){ return !v; }); }} aria-expanded={helpOpen}>
              <DFIcon name="help" size={18} color="#C7372A" />Help
            </button>
            {_canTransfer ? (
              <button style={_tile} onClick={function(){ onOpenTransfer(order); }}>
                <DFIcon name="transfer" size={18} color="#2F5BEA" />Transfer
              </button>
            ) : (
              <button style={_tile} onClick={function(e){ e.stopPropagation(); setEditOpen(true); }}>
                <DFIcon name="edit" size={18} color="#2F5BEA" />Edit
              </button>
            )}
          </div>

          {helpOpen && (
            <div style={{ background:"#FFF5F4", border:"1px solid #F6C9C4", borderRadius:16, padding:12 }}>
              <div style={{ fontFamily:DF_F, color:"#A3261B", fontSize:13, fontWeight:700, marginBottom:8 }}>Request help: choose the issue</div>
              {[
                { key:"no_answer",    label:"Call not answering" },
                { key:"wrong_number", label:"Wrong phone number" },
                { key:"not_at_loc",   label:"Customer not at location" },
                { key:"delay",        label:"Driver delayed, en route" },
                { key:"other",        label:"Other issue" },
              ].map(function(h) {
                return (
                  <button key={h.key} onClick={function() {
                    if (onRequestHelp) onRequestHelp(order, h.key, h.label);
                    setHelpOpen(false);
                    playSound("collect");
                  }} style={{ width:"100%", minHeight:44, background:"#FFFFFF", border:"none", borderRadius:12, padding:"0 14px", marginBottom:6, display:"flex", alignItems:"center", cursor:"pointer", textAlign:"left", fontFamily:DF_F, color:"#111317", fontSize:14 }}>
                    {h.label}
                  </button>
                );
              })}
              <button onClick={function(){ setHelpOpen(false); }} style={{ width:"100%", minHeight:40, background:"none", border:"none", color:"#4A505C", fontFamily:DF_F, fontSize:13, cursor:"pointer" }}>Cancel</button>
            </div>
          )}

          {(isActive || isPostponed) && (
            <button onClick={onUpdate}
              style={{ height:56, borderRadius:999, border:"none", background:"#111317", color:"#FFFFFF", fontFamily:DF_F, fontSize:15, fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
              {isActive ? "Update status" : "Retry delivery"}
            </button>
          )}

          {order.note && (
            <div style={{ background:"#F2F4F7", borderRadius:12, padding:"8px 12px", fontFamily:DF_F, color:"#4A505C", fontSize:12 }}>Note: {order.note}</div>
          )}

          <TagButton invoiceNo={order.invoiceNo} orderTags={orderTags} onSetTag={onSetTag} />

          <button onClick={function(e) { e.stopPropagation(); setEditOpen(true); }}
            style={{ height:44, borderRadius:999, border:"1px solid #D6DBE2", background:"#FFFFFF", color:"#111317", fontFamily:DF_F, fontSize:13, fontWeight:600, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}>
            <DFIcon name="edit" size={16} color="#2F5BEA" />Edit order details
          </button>
        </div>
      )}

      {editOpen && (
        <EditOrderModal
          order={order}
          onSave={function(id, fields) { if (onEditOrder) onEditOrder(id, fields); }}
          onClose={function() { setEditOpen(false); }}
        />
      )}
    </div>
  );
}

// ============================================================
// SECTION 12: STATUS UPDATE & CIVIL ID
// Lines: StatusUpdateModal, CivilIdScanner, dbSaveCivilId
// Fix delivery confirmation issues here
// ============================================================
/*  Status Update Modal  */
const LINK_OPTIONS = [
  { id:"GoCollect", label:"GoCollect",   color:"#A855F7" },
  { id:"Trikart Link", label:"Trikart Link", color:"#6366F1" },
  { id:"WAMD",      label:"WAMD",        color:"#0EA5E9" },
];

// ── Civil ID Scanner ──────────────────────────────────────────────────────────
async function dbSaveCivilId(record) {
  var sb = getSupabase();
  if (!sb) {
    return new Promise(function(resolve, reject) {
      loadSupabaseSDK(function() {
        var sb2 = getSupabase();
        if (!sb2) { reject(new Error("Database not connected")); return; }
        _doSaveCivilId(sb2, record).then(resolve).catch(reject);
      });
    });
  }
  return _doSaveCivilId(sb, record);
}

async function _doSaveCivilId(sb, record) {
  var row = {
    invoice_no:      record.invoiceNo,
    online_order_no: record.onlineOrderNo || "",
    civil_id_number: record.civilIdNumber,
    full_name:       record.fullName,
    driver_name:     record.driverName,
    delivered_date:  record.deliveredDate,
  };
  // Try insert first
  var ins = await sb.from("civil_id_records").insert(row);
  if (!ins.error) return; // inserted fine
  // If duplicate key error, update instead
  if (ins.error.code === "23505" || ins.error.message.includes("duplicate")) {
    var upd = await sb.from("civil_id_records").update({
      civil_id_number: row.civil_id_number,
      full_name:       row.full_name,
      driver_name:     row.driver_name,
      delivered_date:  row.delivered_date,
      online_order_no: row.online_order_no,
    }).eq("invoice_no", row.invoice_no);
    if (upd.error) throw upd.error;
    return;
  }
  throw ins.error;
}

async function dbLoadCivilIds() {
  var sb = getSupabase();
  if (!sb) return [];
  var { data, error } = await sb.from("civil_id_records").select("*").order("created_at", { ascending: false });
  if (error) { console.warn("Civil ID load error:", error.message); return []; }
  return data || [];
}

function CivilIdScanner({ order, driverName, onSaved, onSkip }) {
  const [saving, setSaving]         = useState(false);
  const [saved, setSaved]           = useState(false);
  const [err, setErr]               = useState("");
  const [manualId, setManualId]     = useState("");
  const [manualName, setManualName] = useState("");
  const [confirmed, setConfirmed]   = useState(false); // review step

  function handleReview() {
    if (!manualId.trim() || !manualName.trim()) { setErr("Both Civil ID number and full name are required."); return; }
    if (!/^\d{12}$/.test(manualId.trim())) { setErr("Civil ID must be exactly 12 digits."); return; }
    setErr(""); setConfirmed(true);
  }

  function handleSave() {
    setSaving(true); setErr("");
    var today = (function(){ var d = new Date(); return d.getDate()+"/"+(d.getMonth()+1)+"/"+d.getFullYear(); })();
    dbSaveCivilId({
      invoiceNo:     order.invoiceNo,
      onlineOrderNo: order.onlineOrderNo || "",
      civilIdNumber: manualId.trim(),
      fullName:      manualName.trim(),
      driverName:    driverName,
      deliveredDate: today,
    }).then(function() {
      setSaving(false);
      setSaved(true);
      setTimeout(function() { onSaved && onSaved({ civilIdNumber: manualId.trim(), fullName: manualName.trim() }); }, 1500);
    }).catch(function(e2) {
      setSaving(false);
      setErr("Save failed: " + (e2 && e2.message ? e2.message : "Please try again."));
    });
  }

  return (
    <div style={{ background:"rgba(8,115,154,.06)", border:"1px solid rgba(8,115,154,.25)", borderRadius:16, padding:16, marginTop:14 }}>
      <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:12 }}>
        <span style={{ fontSize:22 }}>🪪</span>
        <div>
          <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#08739A", fontSize:14, fontWeight:700 }}>Collect Customer Civil ID</div>
          <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.725)", fontSize:11 }}>Enter details from customer's Civil ID card</div>
        </div>
      </div>

      {saved ? (
        <div style={{ background:"rgba(11,122,84,.15)", border:"1px solid rgba(11,122,84,.3)", borderRadius:12, padding:"14px", textAlign:"center" }}>
          <div style={{ fontSize:28, marginBottom:6 }}>✅</div>
          <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#0B7A54", fontSize:14, fontWeight:700 }}>Civil ID Saved Successfully!</div>
        </div>

      ) : confirmed ? (
        // Review step before saving
        <div>
          <div style={{ background:"rgba(17,19,23,.087)", borderRadius:12, padding:"12px 14px", marginBottom:12 }}>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:10, marginBottom:8, letterSpacing:1 }}>PLEASE VERIFY BEFORE SAVING</div>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:15, fontWeight:700, marginBottom:4 }}>{manualName}</div>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#08739A", fontSize:14, letterSpacing:2 }}>{manualId}</div>
          </div>
          {err && <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#D12F2F", fontSize:12, marginBottom:8 }}>{err}</div>}
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={function(){ setConfirmed(false); setErr(""); }}
              style={{ flex:1, background:"rgba(17,19,23,.077)", border:"1px solid rgba(17,19,23,.156)", borderRadius:10, padding:"11px", color:"rgba(17,19,23,.8)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12, cursor:"pointer" }}>
              ← Edit
            </button>
            <button onClick={handleSave} disabled={saving}
              style={{ flex:2, background:saving?"rgba(11,122,84,.2)":"#1E9E5A", border:"none", borderRadius:10, padding:"11px", color:"#fff", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, fontWeight:700, cursor:saving?"default":"pointer" }}>
              {saving ? "⏳ Saving…" : "✓ Confirm & Save"}
            </button>
          </div>
        </div>

      ) : (
        // Entry form
        <div>
          <div style={{ marginBottom:10 }}>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, marginBottom:4 }}>CIVIL ID NUMBER (12 digits)</div>
            <input type="text" value={manualId} onChange={function(e){ setManualId(e.target.value.replace(/\D/g,"")); }} placeholder="000000000000" maxLength={12} inputMode="numeric"
              style={{ width:"100%", boxSizing:"border-box", background:"rgba(17,19,23,.077)", border:"1px solid rgba(8,115,154,.3)", borderRadius:10, padding:"11px 14px", color:"#08739A", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:16, fontWeight:700, outline:"none", letterSpacing:3 }} />
          </div>
          <div style={{ marginBottom:12 }}>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, marginBottom:4 }}>FULL NAME (English only)</div>
            <input type="text" value={manualName} onChange={function(e){ setManualName(e.target.value); }} placeholder="e.g. Mohammed Ali Al-Mutairi"
              style={{ width:"100%", boxSizing:"border-box", background:"rgba(17,19,23,.077)", border:"1px solid rgba(8,115,154,.3)", borderRadius:10, padding:"11px 14px", color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, outline:"none" }} />
          </div>
          {err && <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#D12F2F", fontSize:12, marginBottom:8 }}>{err}</div>}
          <button onClick={handleReview}
            style={{ width:"100%", background:"rgba(8,115,154,.15)", border:"1.5px solid rgba(8,115,154,.4)", borderRadius:12, padding:"12px", color:"#08739A", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, fontWeight:700, cursor:"pointer" }}>
            Review →
          </button>
        </div>
      )}

      {!saved && (
        <button onClick={onSkip}
          style={{ width:"100%", background:"none", border:"none", color:"rgba(17,19,23,.425)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:11, cursor:"pointer", marginTop:10, textDecoration:"underline" }}>
          Skip Civil ID collection
        </button>
      )}
    </div>
  );
}

// Slide-to-confirm control (used for "Confirm Delivered" in StatusUpdateModal).
// Drag the orange knob to the end to confirm; letting go early snaps it back.
// Enter/Space also confirms (keyboard / accessibility fallback).
function SlideToConfirm({ label, onConfirm }) {
  const trackRef = useRef(null);
  const startRef = useRef(0);
  const firedRef = useRef(false);
  const [x, setX] = useState(0);
  const [drag, setDrag] = useState(false);
  const KNOB = 52, PAD = 5;
  function maxX() {
    var w = trackRef.current ? trackRef.current.offsetWidth : 0;
    return Math.max(0, w - KNOB - PAD * 2);
  }
  function fire() {
    if (firedRef.current) return;
    firedRef.current = true;
    setX(maxX());
    try { if (navigator.vibrate) navigator.vibrate(30); } catch (e) {}
    try { onConfirm && onConfirm(); } catch (e) { console.error(e); firedRef.current = false; setX(0); }
  }
  function onDown(e) {
    if (firedRef.current) return;
    startRef.current = e.clientX - x;
    setDrag(true);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function onMove(e) {
    if (!drag || firedRef.current) return;
    setX(Math.min(maxX(), Math.max(0, e.clientX - startRef.current)));
  }
  function onUp() {
    if (!drag) return;
    setDrag(false);
    var m = maxX();
    if (m > 0 && x >= m * 0.85) fire(); else setX(0);
  }
  var m = maxX();
  var pct = m > 0 ? x / m : 0;
  return (
    <div ref={trackRef} role="button" tabIndex={0} aria-label={label}
      onKeyDown={function(e){ if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fire(); } }}
      style={{ position:"relative", width:"100%", height:KNOB + PAD * 2, background:"#111317", borderRadius:999, border:"1px solid rgba(255,255,255,.12)", overflow:"hidden", userSelect:"none", WebkitUserSelect:"none", touchAction:"pan-y" }}>
      <div style={{ position:"absolute", left:0, top:0, bottom:0, width:x + KNOB + PAD * 2, background:"linear-gradient(90deg,rgba(47,91,234,.25),rgba(47,91,234,.6))", borderRadius:999, transition:drag?"none":"width .25s ease" }} />
      <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", paddingLeft:KNOB, fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#fff", fontSize:15, fontWeight:600, opacity:Math.max(0, 1 - pct * 1.4), pointerEvents:"none" }}>
        {label}
      </div>
      <div onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        style={{ position:"absolute", top:PAD, left:PAD, width:KNOB, height:KNOB, borderRadius:"50%", background:"#2F5BEA", display:"flex", alignItems:"center", justifyContent:"center", transform:"translateX(" + x + "px)", transition:drag?"none":"transform .25s ease", cursor:"grab", touchAction:"none", boxShadow:"0 2px 10px rgba(17,19,23,.14)" }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ pointerEvents:"none" }}>
          <polyline points="6 6 12 12 6 18" /><polyline points="12 6 18 12 12 18" />
        </svg>
      </div>
    </div>
  );
}

function StatusUpdateModal({ order, onUpdate, onClose, driverName }) {
  const [status,       setStatus]      = useState("");
  const [note,         setNote]        = useState("");
  const [payMode,      setPayMode]     = useState("");
  const [linkPlatform, setLinkPlatform] = useState("");
  const [cashAmt,      setCashAmt]     = useState("");
  const [splitLink,    setSplitLink]   = useState("");
  const [partialMode,  setPartialMode] = useState(false);
  const [actualAmt,    setActualAmt]   = useState("");
  const [partialReason,setPartialReason] = useState("");
  const [otherReason,  setOtherReason]  = useState("");
  const [extraAmt,     setExtraAmt]    = useState("");
  const [authCode,     setAuthCode]    = useState(""); // v5.4: POS authentication code
  const [showCivilId,  setShowCivilId] = useState(false); // after delivery confirmed
  const isCOD   = (order.paymentType === "Cash" || order.paymentType === "COD") && !isExchange(order.paymentType);
  const total   = Number(order.total);
  const actualNum = parseFloat(actualAmt) || 0;
  const cashNum  = parseFloat(cashAmt) || 0;
  const dueNum   = partialMode && actualNum > 0 && actualNum < total ? actualNum : total; // v5.4: split the amount really collected
  const linkNum  = dueNum - cashNum;
  const splitValid = cashNum > 0 && cashNum < dueNum && splitLink;

  function buildPaymentLabel() {
    if (!payMode) return null;
    if (payMode === "full_link") return linkPlatform ? linkPlatform + " (Link)" : null;
    if (payMode === "split")     return splitValid ? "Split: Cash " + fmt(cashNum) + " + " + splitLink + " " + fmt(linkNum) : null;
    if (payMode === "pre_paid")  return linkPlatform ? linkPlatform : null;
    if (payMode === "pos")       return authCode.length === 6 ? "POS" : null;
    return null;
  }
  const finalPayment = buildPaymentLabel();
  const canConfirm = status && (status !== "delivered" || !isCOD || !payMode || payMode === "" ||
    (payMode === "full_link" && linkPlatform) ||
    (payMode === "split" && splitValid) ||
    (payMode === "pre_paid" && linkPlatform) ||
    (payMode === "pos" && authCode.length === 6));

  function handleConfirm() {
    if (!canConfirm) return;
    var fullNote = note;
    if (partialMode && actualNum > 0 && actualNum < total) {
      var reasonText = partialReason === "Other" ? (otherReason.replace(/\|/g, "/").slice(0, 200) || "Other") : partialReason;
      fullNote = (note ? note + " | " : "") + "Partial delivery: KD " + actualNum.toFixed(3) + " of KD " + total.toFixed(3) + (reasonText ? " (" + reasonText + ")" : "");
    }
    var extraNum = parseFloat(extraAmt) || 0;
    if (extraNum > 0) {
      fullNote = (fullNote ? fullNote + " | " : "") + "Extra collected: KD " + extraNum.toFixed(3);
    }
    if (status === "delivered" && finalPayment === "POS") fullNote = dfNoteWithAuth(fullNote, authCode);
    onUpdate(order.id||order.invoiceNo, status, fullNote, finalPayment || null, (partialMode && actualNum > 0 && actualNum < total) ? actualNum : null, extraNum > 0 ? extraNum : null);
    // Show Civil ID collection step after delivery
    if (status === "delivered") {
      setShowCivilId(true);
    }
  }

  // Rendered on <body> (portal) so iOS Safari/Chrome cannot draw the bottom nav over it
  var modalEl = (
    <div style={{ position:"fixed", top:0, left:0, right:0, bottom:0, background:"rgba(17,19,23,.55)", zIndex:9000, display:"flex", flexDirection:"column", justifyContent:"flex-end" }}>
      <div style={{ width:"100%", maxWidth:560, margin:"0 auto", background:"#F2F4F7", borderRadius:"30px 30px 0 0", boxShadow:"0 -8px 30px rgba(20,40,90,.10)", maxHeight:"92dvh", display:"flex", flexDirection:"column", WebkitOverflowScrolling:"touch" }}>
        {/* Scrollable content - flex:1 so button is always visible below */}
        <div style={{ flex:1, overflowY:"auto", WebkitOverflowScrolling:"touch", padding:"14px 16px 16px" }}>
          <div style={{ width:40, height:4, borderRadius:4, background:"#C9CED6", margin:"0 auto 14px" }} />
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:4 }}>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:20, fontWeight:700, fontFamily:DF_H }}>Update status</div>
            <DFRoundButton icon="close" label="Close" onClick={onClose} />
          </div>
          <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:13, marginBottom:18 }}>
            #{order.invoiceNo} — {order.customer}
            {isCOD && <span style={{ color:"#A86400", marginLeft:8, fontWeight:600 }}>{fmt(order.total)} COD</span>}
          </div>

          {/* Status buttons */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,minmax(0,1fr))", gap:8, marginBottom:16 }}>
            {[["delivered","Delivered","#1E9E5A","#E4F6EC","Handed over"],["postponed","Postponed","#6D4FD8","#EEE9FD","Retry later"],["cancelled","Cancelled","#C7372A","#FCE6E3","Not delivered"]].map(function(item) {
              var s=item[0], l=item[1], c=item[2], tint=item[3], sub=item[4];
              return (
                <button key={s} onClick={function(){ setStatus(s); setPayMode(""); setLinkPlatform(""); setAuthCode(""); }}
                  aria-pressed={status===s}
                  style={{ height:64, background:status===s?tint:"#FFFFFF", border:"2px solid "+(status===s?c:"transparent"), borderRadius:18, padding:"0 4px", cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:3 }}>
                  <div style={{ fontFamily:DF_F, color:"#111317", fontSize:13, fontWeight:700 }}>{l}</div>
                  <div style={{ fontFamily:DF_F, color:"#4A505C", fontSize:11, fontWeight:500 }}>{sub}</div>
                </button>
              );
            })}
          </div>

          {/* COD payment options — only for Delivered */}
          {status === "delivered" && isCOD && (
            <div style={{ background:"rgba(168,100,0,.06)", border:"1px solid rgba(168,100,0,.2)", borderRadius:14, padding:"14px", marginBottom:16 }}>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#A86400", fontSize:13, fontWeight:700, marginBottom:10, display:"flex", alignItems:"center", gap:8 }}>
                <DF3DIcon name="cash" size={24} /> How was payment collected?
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(3,minmax(0,1fr))", gap:8, marginBottom:12 }}>
                {[
                  { id:"",          label:"cash",    sub:"Cash Only",   color:"#A86400" },
                  { id:"pos",       label:"pos",     sub:"POS",         color:"#0F6E84" },
                  { id:"full_link", label:"link",    sub:"Link Only",   color:"#A855F7" },
                  { id:"split",     label:"split",   sub:"Split",       color:"#08739A" },
                  { id:"pre_paid",  label:"prepaid", sub:"Pre-Paid",    color:"#0B7A54" },
                ].map(function(opt) {
                  return (
                    <button key={opt.id} onClick={function(){ setPayMode(opt.id); setLinkPlatform(""); setSplitLink(""); setCashAmt(""); setAuthCode(""); }}
                      style={{ background:payMode===opt.id?(opt.color+"20"):"rgba(17,19,23,.055)", border:payMode===opt.id?("2px solid "+opt.color):"1px solid rgba(17,19,23,.11)", borderRadius:12, padding:"10px 6px", cursor:"pointer", textAlign:"center" }}>
                      <div style={{ display:"flex", justifyContent:"center", marginBottom:6 }}><DF3DIcon name={opt.label} size={34} /></div>
                      <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:payMode===opt.id?opt.color:"rgba(17,19,23,.9)", fontSize:10, fontWeight:700 }}>{opt.sub}</div>
                    </button>
                  );
                })}
              </div>

              {/* POS — authentication code from the merchant copy */}
              {payMode === "pos" && (
                <div>
                  <label htmlFor="df-pos-auth" style={{ display:"block", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, marginBottom:8 }}>AUTHENTICATION CODE</label>
                  <input id="df-pos-auth" type="text" value={authCode} onChange={function(e){ setAuthCode(dfCleanAuth(e.target.value)); }}
                    placeholder="e.g. 164679" autoComplete="off" autoCorrect="off" autoCapitalize="characters" spellCheck={false}
                    style={{ width:"100%", boxSizing:"border-box", background:"#FFFFFF", border:"1.5px solid " + (authCode.length === 6 ? "#0F6E84" : "rgba(17,19,23,.195)"), borderRadius:10, padding:"12px 14px", color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:20, fontWeight:700, letterSpacing:4, outline:"none" }} />
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:authCode.length === 6 ? "#0F6E84" : "rgba(17,19,23,.65)", fontSize:12, marginTop:8 }}>
                    {authCode.length === 6
                      ? "✓ " + fmt(dueNum) + " by POS · Auth code " + authCode
                      : "Enter the 6-character AUTH CODE printed under APPROVED on the merchant copy"}
                  </div>
                </div>
              )}

              {/* Pre-Paid — pick payment method */}
              {payMode === "pre_paid" && (
                <div>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, marginBottom:8 }}>SELECT PRE-PAID METHOD</div>
                  <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                    {[
                      { id:"KNET",  label:"K-NET",  color:"#003DA5" },
                      { id:"Tabby", label:"Tabby",  color:"#0B7A54" },
                      { id:"Deema", label:"Deema",  color:"#C0596A" },
                      { id:"Taly",  label:"Taly",   color:"#5B6270" },
                    ].map(function(pp) {
                      return (
                        <button key={pp.id} onClick={function(){ setLinkPlatform(pp.id); }}
                          style={{ flex:1, minWidth:70, background:linkPlatform===pp.id?(pp.color+"33"):"rgba(17,19,23,.066)", border:linkPlatform===pp.id?("2px solid "+pp.color):"1px solid rgba(17,19,23,.11)", borderRadius:10, padding:"9px 6px", cursor:"pointer", textAlign:"center" }}>
                          <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:linkPlatform===pp.id?pp.color:"rgba(17,19,23,.9)", fontSize:12, fontWeight:700 }}>{pp.label}</div>
                        </button>
                      );
                    })}
                  </div>
                  {linkPlatform && <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#0B7A54", fontSize:12, marginTop:8 }}>✓ Pre-paid via {linkPlatform} — no cash collection needed</div>}
                </div>
              )}

              {/* Full link — pick platform */}
              {payMode === "full_link" && (
                <div>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, marginBottom:8 }}>SELECT PLATFORM</div>
                  <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                    {LINK_OPTIONS.map(function(lk) {
                      return (
                        <button key={lk.id} onClick={function(){ setLinkPlatform(lk.id); }}
                          style={{ flex:1, minWidth:80, background:linkPlatform===lk.id?(lk.color+"25"):"rgba(17,19,23,.066)", border:linkPlatform===lk.id?("2px solid "+lk.color):"1px solid rgba(17,19,23,.11)", borderRadius:10, padding:"8px 6px", cursor:"pointer", textAlign:"center" }}>
                          <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:linkPlatform===lk.id?lk.color:"rgba(17,19,23,.9)", fontSize:11, fontWeight:700 }}>{lk.label}</div>
                        </button>
                      );
                    })}
                  </div>
                  {linkPlatform && <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#A855F7", fontSize:12, marginTop:8 }}>✓ Full {fmt(total)} via {linkPlatform}</div>}
                </div>
              )}

              {/* Split — cash amount + link platform */}
              {payMode === "split" && (
                <div>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, marginBottom:8 }}>CASH AMOUNT RECEIVED</div>
                  <input type="number" value={cashAmt} onChange={function(e){ setCashAmt(e.target.value); }} placeholder={"e.g. " + fmt(total/2)}
                    style={{ width:"100%", background:"rgba(17,19,23,.077)", border:"1px solid rgba(17,19,23,.195)", borderRadius:10, padding:"10px 14px", color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:14, marginBottom:10, boxSizing:"border-box" }} />
                  {cashNum > 0 && cashNum < dueNum && (
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:12, marginBottom:10 }}>
                      Link amount: <span style={{ color:"#08739A", fontWeight:600 }}>{fmt(linkNum)}</span>
                    </div>
                  )}
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, marginBottom:8 }}>LINK PLATFORM</div>
                  <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                    {LINK_OPTIONS.map(function(lk) {
                      return (
                        <button key={lk.id} onClick={function(){ setSplitLink(lk.id); }}
                          style={{ flex:1, minWidth:80, background:splitLink===lk.id?(lk.color+"25"):"rgba(17,19,23,.066)", border:splitLink===lk.id?("2px solid "+lk.color):"1px solid rgba(17,19,23,.11)", borderRadius:10, padding:"8px 6px", cursor:"pointer", textAlign:"center" }}>
                          <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:splitLink===lk.id?lk.color:"rgba(17,19,23,.9)", fontSize:11, fontWeight:700 }}>{lk.label}</div>
                        </button>
                      );
                    })}
                  </div>
                  {splitValid && <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#08739A", fontSize:12, marginTop:8 }}>✓ Cash {fmt(cashNum)} + {splitLink} {fmt(linkNum)}</div>}
                </div>
              )}
            </div>
          )}

          {/* Partial Delivery - only for delivered COD */}
          {status === "delivered" && isCOD && (
            <div style={{ marginBottom:14 }}>
              <button onClick={function(){ setPartialMode(function(v){ return !v; }); setActualAmt(""); setPartialReason(""); }}
                style={{ width:"100%", background:partialMode?"rgba(209,47,47,.12)":"rgba(17,19,23,.055)", border:partialMode?"1.5px solid #D12F2F":"1px solid rgba(17,19,23,.11)", borderRadius:12, padding:"11px 14px", cursor:"pointer", textAlign:"left" }}>
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:partialMode?"#D12F2F":"rgba(17,19,23,.9)", fontSize:13, fontWeight:700 }}>
                  {partialMode ? "✓ Partial Delivery Active" : "Partial Delivery (amount dispute / partial items)"}
                </div>
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:11, marginTop:2 }}>
                  Customer refused charge or took only some items
                </div>
              </button>
              {partialMode && (
                <div style={{ background:"rgba(209,47,47,.06)", border:"1px solid rgba(209,47,47,.2)", borderRadius:12, padding:14, marginTop:8 }}>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.8)", fontSize:11, marginBottom:6 }}>ACTUAL AMOUNT COLLECTED (KD)</div>
                  <input type="number" value={actualAmt} onChange={function(e){ setActualAmt(e.target.value); }}
                    placeholder={"Less than " + total.toFixed(3)}
                    style={{ width:"100%", boxSizing:"border-box", background:"rgba(17,19,23,.088)", border:"1px solid rgba(209,47,47,.3)", borderRadius:10, padding:"10px 12px", color:"#D12F2F", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:16, fontWeight:700, outline:"none", marginBottom:8 }} />
                  {actualNum > 0 && actualNum < total && (
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12, marginBottom:8 }}>
                      <span style={{ color:"#0B7A54", fontWeight:700 }}>KD {actualNum.toFixed(3)}</span>
                      <span style={{ color:"rgba(17,19,23,.5)" }}> collected — KD {(total-actualNum).toFixed(3)} waived</span>
                    </div>
                  )}
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.8)", fontSize:11, marginBottom:6, marginTop:4 }}>REASON</div>
                  <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:partialReason==="Other"?8:0 }}>
                    {["Refused delivery charge","Took 1 item only","Price dispute","Other"].map(function(r){
                      return <button key={r} onClick={function(){ setPartialReason(r); }}
                        style={{ background:partialReason===r?"rgba(209,47,47,.2)":"rgba(17,19,23,.066)", border:partialReason===r?"1px solid #D12F2F":"1px solid rgba(17,19,23,.11)", borderRadius:20, padding:"4px 10px", color:partialReason===r?"#D12F2F":"rgba(17,19,23,.8)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:11, cursor:"pointer" }}>{r}</button>;
                    })}
                  </div>
                  {partialReason === "Other" && (
                    <input type="text" value={otherReason}
                      onChange={function(e){ setOtherReason(e.target.value); }}
                      placeholder="Describe the reason..."
                      style={{ width:"100%", boxSizing:"border-box", background:"rgba(17,19,23,.077)", border:"1px solid rgba(209,47,47,.3)", borderRadius:8, padding:"8px 12px", color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12, outline:"none", marginTop:6 }} />
                  )}
                </div>
              )}
            </div>
          )}

          {/* Extra Amount — for all delivered orders */}
          {status === "delivered" && (
            <div style={{ background:"rgba(168,100,0,.06)", border:"1px solid rgba(168,100,0,.2)", borderRadius:14, padding:14, marginBottom:14 }}>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#A86400", fontSize:13, fontWeight:700, marginBottom:4, display:"flex", alignItems:"center", gap:8 }}><DF3DIcon name="plus" size={20} />  Extra Amount to Collect?</div>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:12, marginBottom:10 }}>
                e.g. delivery charge, extra items not in original order
              </div>
              <input type="number" value={extraAmt} onChange={function(e){ setExtraAmt(e.target.value); }}
                placeholder="0.000 KD  (leave blank if none)" step="0.001" min="0"
                style={{ width:"100%", boxSizing:"border-box", background:"rgba(17,19,23,.077)", border:"1px solid rgba(168,100,0,.3)", borderRadius:10, padding:"10px 14px", color:"#A86400", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:15, fontWeight:700, outline:"none", marginBottom: (parseFloat(extraAmt)||0)>0 ? 8 : 0 }} />
              {(parseFloat(extraAmt)||0) > 0 && (
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#A86400", fontSize:12 }}>
                  Total with extra: <strong>KD {(Number(order.total) + (parseFloat(extraAmt)||0)).toFixed(3)}</strong>
                </div>
              )}
            </div>
          )}

          {/* Note */}
          {status && status !== "delivered" && (
            <textarea value={note} onChange={function(e){ setNote(e.target.value); }} placeholder="Add a note (optional)..."
              style={{ width:"100%", background:"rgba(17,19,23,.077)", border:"1px solid rgba(17,19,23,.195)", borderRadius:12, padding:"10px 14px", color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:14, minHeight:72, resize:"none", boxSizing:"border-box", marginBottom:16 }} />
          )}
        </div>

        {/* Confirm button OUTSIDE scroll area — always visible on iOS */}
        <div style={{ flexShrink:0, background:"#FFFFFF", padding:"12px 20px", paddingBottom:"max(env(safe-area-inset-bottom, 0px) + 12px, 20px)", borderTop:"1px solid rgba(17,19,23,.066)" }}>
          {showCivilId ? (
            <CivilIdScanner
              order={order}
              driverName={driverName || "Driver"}
              onSaved={function(){ setTimeout(onClose, 1500); }}
              onSkip={onClose}
            />
          ) : (status === "delivered" && canConfirm) ? (
            <SlideToConfirm label="Slide to confirm the delivery" onConfirm={handleConfirm} />
          ) : (
            <button onClick={handleConfirm} disabled={!canConfirm}
              style={{ width:"100%", height:58, background:canConfirm?"#111317":"#DDE1E7", border:"none", borderRadius:999, padding:"0 15px", color:"#fff", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:700, fontSize:15, cursor:canConfirm?"pointer":"default" }}>
              {status ? "Confirm " + status.charAt(0).toUpperCase()+status.slice(1) : "Select a status above"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
  try {
    if (typeof ReactDOM !== "undefined" && ReactDOM.createPortal && typeof document !== "undefined" && document.body) {
      return ReactDOM.createPortal(modalEl, document.body);
    }
  } catch (e) {}
  return modalEl;
}

// ============================================================
// SECTION 13: COMMISSION & DRIVER PROFILE
// Lines: calcCommission, CommissionCard, DriverProfileTab
// ============================================================
/*  Commission logic  */
const COMMISSION_THRESHOLD = 20;   // must deliver more than this to earn commission
const COMMISSION_PER_ORDER = 0.250; // KD per order above threshold (21st, 22nd, etc.)

function calcCommission(deliveredCount) {
  const eligible = Math.max(0, deliveredCount - COMMISSION_THRESHOLD); // orders above 20
  if (eligible === 0) return { earned: false, amount: 0, deliveredCount, eligible };
  return { earned: true, amount: eligible * COMMISSION_PER_ORDER, deliveredCount, eligible };
}

/*  Driver: Commission Card  */
function CommissionCard({ deliveredCount }) {
  const { earned, amount, eligible } = calcCommission(deliveredCount);
  const needed = Math.max(0, COMMISSION_THRESHOLD + 1 - deliveredCount); // need 21st order
  const pct    = Math.min(100, Math.round(deliveredCount / (COMMISSION_THRESHOLD + 1) * 100));

  return (
    <div style={{ background: earned ? "linear-gradient(135deg,rgba(11,122,84,.15),rgba(8,115,154,.1)), #FFFFFF" : "#FFFFFF", border:"1px solid " + (earned?"rgba(11,122,84,.3)":"transparent"), borderRadius:20, padding:16, marginBottom:14, boxShadow:"0 2px 10px rgba(20,40,90,.06)" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
        <div>
          <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color: earned?"#0B7A54":"#111317", fontSize:14, fontWeight:700 }}>
            {earned ? <span style={{ display:"inline-flex", alignItems:"center", gap:8 }}><DF3DIcon name="trophy" size={24} />Commission Earned!</span> : "Commission Progress"}
          </div>
          <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.725)", fontSize:12, marginTop:2 }}>
            {earned
              ? (eligible) + " order" + (eligible>1?"s":"") + " x KD " + (COMMISSION_PER_ORDER.toFixed(3)) + " (orders 21-" + (deliveredCount) + ")"
              : "Deliver " + (needed) + " more order" + (needed>1?"s":"") + " to start earning"}
          </div>
        </div>
        {earned && (
          <div style={{ textAlign:"right" }}>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#0B7A54", fontSize:22, fontWeight:800 }}>{fmt(amount)}</div>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11 }}>today&apos;s commission</div>
          </div>
        )}
      </div>
      {/* Progress bar */}
      <div style={{ background:"rgba(17,19,23,.088)", borderRadius:30, height:8, overflow:"hidden", marginBottom:6 }}>
        <div style={{ height:"100%", width:(pct) + "%", background: earned ? "#2F5BEA" : "#2F5BEA", borderRadius:30, transition:"width .8s ease" }} />
      </div>
      <div style={{ display:"flex", justifyContent:"space-between" }}>
        <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11 }}>{deliveredCount} delivered</span>
        <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11 }}>
          {earned ? "+" + (eligible) + " commission orders" : (COMMISSION_THRESHOLD) + " to unlock   KD " + (COMMISSION_PER_ORDER.toFixed(3)) + "/order from 21st"}
        </span>
      </div>
    </div>
  );
}

/*  Driver: Profile Tab  */
function Row({ icon, label, value, highlight }) {
  return (
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"12px 0", borderBottom:"1px solid rgba(17,19,23,.066)" }}>
      <div style={{ display:"flex", alignItems:"center", gap:12 }}>
        {icon ? <DF3DIcon name={icon} size={30} /> : <span style={{ width:30 }} />}
        <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.725)", fontSize:13 }}>{label}</span>
      </div>
      <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color: highlight || "#111317", fontSize:13, fontWeight:600, textAlign:"right", maxWidth:180 }}>{value || "-"}</span>
    </div>
  );
}

function DriverProfileTab({ user, orders, expenses, onPickVehicle }) {
  const driver      = DRIVERS.find(d => d.id === user.id) || {};
  const S = useDFSet();
  const mine = ((S.data && S.data.drivers) || []).filter(function(p) { return p.driver_id === user.id; })[0];
  const veh = dfVehToday(user.id);
  const delivered   = orders.filter(o => o.status === "delivered").length;
  const totalExpAmt = expenses.reduce((a,e) => a + Number(e.amount), 0);
  const comm        = calcCommission(orders.filter(o => o.status === "delivered" && !isExchange(o.paymentType) && !isExchange(o.originalPaymentType)).length);

  // Daftar expiry warning
  const _daftar       = mine ? mine.daftar_expiry : driver.daftarExpiry;
  const daftarDate    = _daftar ? new Date(_daftar) : null;
  const daysToExpiry  = daftarDate ? Math.ceil((daftarDate - new Date()) / 86400000) : null;
  const daftarWarning = daysToExpiry !== null && daysToExpiry <= 60;
  const daftarExpired = daysToExpiry !== null && daysToExpiry <= 0;

  const vehicleIcon = dfVehIcon(veh ? veh.type : driver.vehicleType);



  return (
    <div style={{ flex:1, padding:"0 16px 20px" }}>

      {/* Avatar + name hero */}
      <div style={{ background:"linear-gradient(135deg,rgba(8,115,154,.08),rgba(124,58,237,.1)), #FFFFFF", border:"1px solid rgba(8,115,154,.15)", borderRadius:20, padding:24, marginBottom:16, textAlign:"center", boxShadow:"0 2px 10px rgba(20,40,90,.06)" }}>
        <div style={{ width:72, height:72, borderRadius:"50%", background:"#2F5BEA", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 12px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:26, fontWeight:800, color:"#fff" }}>
          {mine && mine.photo ? <img src={mine.photo} alt="" style={{ width:72, height:72, borderRadius:"50%", objectFit:"cover" }} /> : (driver.avatar || user.name?.slice(0,2).toUpperCase())}
        </div>
        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:20, fontWeight:800 }}>{driver.name || user.name}</div>
        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:13, marginTop:4 }}>ID: {user.id.toUpperCase()}   Delivery Driver</div>
        <div style={{ display:"flex", justifyContent:"center", gap:8, marginTop:10 }}>
          <span style={{ background: driver.status==="active"?"rgba(11,122,84,.15)":"rgba(107,114,128,.15)", color: driver.status==="active"?"#0B7A54":"#5B6270", border:"1px solid " + (driver.status==="active"?"rgba(11,122,84,.3)":"rgba(107,114,128,.3)"), borderRadius:20, padding:"3px 12px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12, fontWeight:600 }}>
            {driver.status==="active" ? "Active" : "Inactive"}
          </span>
          <span style={{ background:"rgba(47,91,234,.1)", color:"#2F5BEA", border:"1px solid rgba(47,91,234,.25)", borderRadius:20, padding:"3px 12px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12 }}>
            <span style={{ display:"inline-flex", alignItems:"center", gap:6 }}><DF3DIcon name={vehicleIcon} size={18} />{veh ? veh.type : user.srv ? "No vehicle yet" : driver.vehicleType || "-"}</span>
          </span>
        </div>
      </div>

      {/* Personal Details */}
      <div style={{ background:"#FFFFFF", border:"1px solid rgba(17,19,23,.088)", borderRadius:16, padding:"0 16px", marginBottom:14 }}>
        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:10, fontWeight:700, letterSpacing:1.5, textTransform:"uppercase", padding:"12px 0 4px" }}>Personal Details</div>
        <Row icon="user" label="Full Name"       value={driver.name} />
        <Row icon="phone" label="Mobile Number"   value={driver.phone} />
        <Row icon="globe" label="Nationality"     value={driver.nationality} />
        <Row icon="calendar" label="Joined"          value={driver.joinDate ? new Date(driver.joinDate).toLocaleDateString("en-KW",{day:"numeric",month:"long",year:"numeric"}) : "-"} />
      </div>

      {/* Vehicle Details */}
      <div style={{ background:"#FFFFFF", border:"1px solid rgba(17,19,23,.088)", borderRadius:16, padding:"0 16px", marginBottom:14 }}>
        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:10, fontWeight:700, letterSpacing:1.5, textTransform:"uppercase", padding:"12px 0 4px" }}>Vehicle and papers</div>
        {!mine && <Row icon={vehicleIcon} label="Vehicle Type"   value={driver.vehicleType} />}
        {!mine && <Row icon="hash"          label="Vehicle Number" value={driver.vehicleNo} />}
        <Row icon="id"          label="License No."    value={mine ? mine.license_no : driver.licenseNo} />
        {mine && <Row icon="calendar" label="License expiry" value={dfNiceDate(mine.license_expiry)} />}
        {mine && <Row icon="id" label="Civil ID expiry" value={dfNiceDate(mine.civil_id_expiry)} />}
        <Row icon="doc"          label="Daftar Renewal"
          value={daftarDate ? daftarDate.toLocaleDateString("en-KW",{day:"numeric",month:"short",year:"numeric"}) + (daysToExpiry !== null ? " (" + (daftarExpired ? "EXPIRED" : daysToExpiry+" days") + ")" : "") : "-"}
          highlight={daftarExpired ? "#D12F2F" : daftarWarning ? "#A86400" : undefined}
        />
      </div>

      {/* v5.6: today's vehicle, chosen by the driver */}
      <div style={{ margin:"0 -16px 2px" }}><DFVehicleBar user={user} onChange={onPickVehicle} /></div>

      {/* Daftar expiry alert */}
      {(daftarWarning || daftarExpired) && (
        <div style={{ background: daftarExpired?"rgba(209,47,47,.1)":"rgba(168,100,0,.1)", border:"1px solid " + (daftarExpired?"rgba(209,47,47,.3)":"rgba(168,100,0,.3)"), borderRadius:12, padding:"12px 14px", marginBottom:14, display:"flex", gap:10, alignItems:"center" }}>
          <DF3DIcon name="alert" size={32} tone={daftarExpired ? "red" : "amber"} />
          <div>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color: daftarExpired?"#D12F2F":"#A86400", fontSize:13, fontWeight:700 }}>
              {daftarExpired ? "Daftar EXPIRED!" : "Daftar expires in " + (daysToExpiry) + " days"}
            </div>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:12 }}>Please renew vehicle registration immediately</div>
          </div>
        </div>
      )}

      {/* Today's Performance */}
      <div style={{ background:"#FFFFFF", border:"1px solid rgba(17,19,23,.088)", borderRadius:16, padding:"0 16px", marginBottom:14 }}>
        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:10, fontWeight:700, letterSpacing:1.5, textTransform:"uppercase", padding:"12px 0 4px" }}>Today&apos;s Performance</div>
        <Row icon="box" label="Total Orders"   value={(orders.length) + " assigned"} />
        <Row icon="check" label="Delivered"       value={(delivered) + " orders"} highlight="#0B7A54" />
        <Row icon="trophy" label="Commission"      value={comm.earned ? fmt(comm.amount) : "Not yet (" + (Math.max(0,21-orders.filter(o=>o.status==="delivered"&&!isExchange(o.paymentType)).length)) + " more needed)"} highlight={comm.earned ? "#0B7A54" : undefined} />
        <Row icon="fuel" label="Vehicle Expenses" value={totalExpAmt > 0 ? "- " + (fmt(totalExpAmt)) : "None logged"} highlight={totalExpAmt > 0 ? "#D12F2F" : undefined} />
      </div>

      {/* Today's Order Activity */}
      {orders.length > 0 && (
        <div style={{ marginBottom:14 }}>
          <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:10, fontWeight:700, letterSpacing:1.5, textTransform:"uppercase", marginBottom:10 }}>Today's Order Activity</div>
          {[
            { label:"Delivered", items:orders.filter(function(o){ return o.status==="delivered"&&!isExchange(o.paymentType)&&!isExchange(o.originalPaymentType); }), color:"#0B7A54", border:"rgba(11,122,84,.2)" },
            { label:"Exchange",  items:orders.filter(function(o){ return o.status==="delivered"&&(isExchange(o.paymentType)||isExchange(o.originalPaymentType)); }), color:"#5B6270", border:"rgba(107,114,128,.2)" },
            { label:"Cancelled", items:orders.filter(function(o){ return o.status==="cancelled"; }), color:"#D12F2F", border:"rgba(209,47,47,.2)" },
            { label:"Postponed", items:orders.filter(function(o){ return o.status==="postponed"; }), color:"#6D45D9", border:"rgba(109,69,217,.2)" },
          ].filter(function(g){ return g.items.length>0; }).map(function(g){
            return (
              <div key={g.label} style={{ background:"#FFFFFF", border:"1px solid "+g.border, borderRadius:14, padding:"12px 14px", marginBottom:8 }}>
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:g.color, fontSize:13, fontWeight:700, marginBottom:6 }}>{g.label} — {g.items.length} order{g.items.length>1?"s":""}</div>
                {g.items.map(function(o){
                  return (
                    <div key={o.invoiceNo} style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", padding:"5px 0", borderBottom:"1px solid rgba(17,19,23,.044)" }}>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.9)", fontSize:12, fontWeight:600 }}>{o.customer}</div>
                        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.5)", fontSize:10 }}>#{o.invoiceNo}{o.onlineOrderNo?" · OO:"+o.onlineOrderNo:""} · {o.store}</div>
                        {o.note?<div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.425)", fontSize:10, fontStyle:"italic" }}>{o.note}</div>:null}
                      </div>
                      <div style={{ textAlign:"right", marginLeft:8 }}>
                        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:g.color, fontSize:12, fontWeight:700 }}>{fmt(o.total)}</div>
                        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.5)", fontSize:10 }}>{o.paymentType}</div>
                      </div>
                    </div>
                  );
                })}
                {g.label==="Delivered" && (
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:g.color, fontSize:11, fontWeight:700, marginTop:6, textAlign:"right" }}>
                    Total Collected: {fmt(g.items.reduce(function(a,o){ return a+Number(o.total); },0))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      <div style={{ textAlign:"center", fontFamily:DF_F, fontSize:11, color:"#8C95A6", lineHeight:1.6, margin:"18px 0 4px" }}>
        <div style={{ fontWeight:600, color:"#5B6270" }}>{dfCompanyName()}</div>
        <div>DeliverFlow v{DF_VERSION} · Developed by Sulaiman</div>
      </div>
    </div>
  );
}

// ============================================================
// SECTION 14: DRIVER — EXPENSES TAB
// Lines: DriverExpensesTab
// ============================================================
/*  Driver: Expenses Tab  */
function DriverExpensesTab({ user, driverId, driverName, expenses, orders, onAddExpense, onUpdateExpense, onDeleteExpense, onPickVehicle }) {
  useDFSet();
  const veh = dfVehToday(driverId);
  const [expType, setExpType] = useState("");
  const [amount, setAmount] = useState("");
  const [note,   setNote]   = useState("");
  const [saved,  setSaved]  = useState(false);
  const [err,    setErr]    = useState("");
  const [editId, setEditId] = useState(null);
  const [editType, setEditType] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editNote, setEditNote] = useState("");

  const totalExp    = expenses.reduce((a,e)=>a+Number(e.amount),0);
  const delivCount  = orders.filter(o=>o.status==="delivered" && !isExchange(o.paymentType) && !isExchange(o.originalPaymentType)).length;
  const commission  = calcCommission(delivCount);

  function submit() {
    if (!expType) { setErr("Select expense type"); return; }
    if (!amount || isNaN(amount) || Number(amount) <= 0) { setErr("Enter a valid amount"); return; }
    if (dfNeedVehicle(user)) { setErr("Choose today’s vehicle first"); onPickVehicle(); return; }
    setErr("");
    onAddExpense(Object.assign({ driverId, driverName, type:expType, amount: Number(amount), note }, veh ? { vehicleId:veh.vehicleId, vehicleLabel:veh.label } : null));
    setSaved(true); setExpType(""); setAmount(""); setNote("");
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div style={{ flex:1, overflowY:"auto", padding:"0 16px 80px" }}>
      {/* Commission card */}
      <CommissionCard deliveredCount={delivCount} />

      <div style={{ margin:"0 -16px 4px" }}><DFVehicleBar user={user} onChange={onPickVehicle} /></div>

      {/* Add expense form */}
      <div style={{ background:"#FFFFFF", border:"1px solid rgba(17,19,23,.088)", borderRadius:16, padding:16, marginBottom:16 }}>
        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:14, fontWeight:700, marginBottom:14 }}> Log Vehicle Expense</div>

        {/* Type selector */}
        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, marginBottom:8 }}>EXPENSE TYPE</div>
        <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:14 }}>
          {EXPENSE_TYPES.map(t => (
            <button key={t} onClick={() => setExpType(t)}
              style={{ background:expType===t?"rgba(47,91,234,.14)":"#F2F4F7", border:expType===t?"1.5px solid #3D6BF0":"1px solid rgba(17,19,23,.08)", borderRadius:20, padding:"5px 13px 5px 6px", cursor:"pointer" }}>
              <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:expType===t?"#2F5BEA":"rgba(17,19,23,.9)", fontSize:13, fontWeight:expType===t?600:400 }}>
                <span style={{ display:"inline-flex", alignItems:"center", gap:7 }}><DF3DIcon name={dfExpIcon(t)} size={22} />{t}</span>
              </span>
            </button>
          ))}
        </div>

        {/* Amount */}
        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, marginBottom:6 }}>AMOUNT (KD)</div>
        <input type="number" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0.000" step="0.001" min="0"
          style={{ width:"100%", background:"rgba(17,19,23,.077)", border:"1px solid rgba(17,19,23,.11)", borderRadius:12, padding:"12px 14px", color:"#2F5BEA", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:16, fontWeight:700, outline:"none", boxSizing:"border-box", marginBottom:12 }} />

        {/* Note */}
        <input value={note} onChange={e=>setNote(e.target.value)} placeholder="Note (optional, e.g. filled at KNPC station)"
          style={{ width:"100%", background:"rgba(17,19,23,.066)", border:"1px solid rgba(17,19,23,.088)", borderRadius:12, padding:"11px 14px", color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, outline:"none", boxSizing:"border-box", marginBottom:12 }} />

        {err && <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#D12F2F", fontSize:12, marginBottom:8 }}> {err}</div>}

        <button onClick={submit}
          style={{ width:"100%", background: saved?"#0B7A54":"#2F5BEA", border:"none", borderRadius:12, padding:14, color:"#fff", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:700, fontSize:14, cursor:"pointer", transition:"background .3s" }}>
          {saved ? " Expense Saved!" : "Save Expense ->"}
        </button>
      </div>

      {/* Expense history */}
      {expenses.length > 0 && (
        <>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:14, fontWeight:700 }}>Today&apos;s Expenses</div>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#D12F2F", fontSize:15, fontWeight:800 }}>- {fmt(totalExp)}</div>
          </div>
          {expenses.map(function(e,i) {
            if (editId === e.id) {
              return (
                <div key={e.id||i} style={{ background:"rgba(47,91,234,.08)", border:"1px solid rgba(47,91,234,.3)", borderRadius:12, padding:"12px 14px", marginBottom:8 }}>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#2F5BEA", fontSize:13, fontWeight:700, marginBottom:10 }}>Edit Expense</div>
                  <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:10 }}>
                    {EXPENSE_TYPES.map(function(t){ return (
                      <button key={t} onClick={function(){ setEditType(t); }}
                        style={{ background:editType===t?"rgba(47,91,234,.2)":"rgba(17,19,23,.066)", border:editType===t?"1.5px solid #3D6BF0":"1px solid rgba(17,19,23,.11)", borderRadius:20, padding:"5px 10px", cursor:"pointer" }}>
                        <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:editType===t?"#2F5BEA":"rgba(17,19,23,.8)", fontSize:12 }}>{t}</span>
                      </button>
                    ); })}
                  </div>
                  <input type="number" value={editAmount} onChange={function(e){ setEditAmount(e.target.value); }} placeholder="Amount KD"
                    style={{ width:"100%", boxSizing:"border-box", background:"rgba(17,19,23,.077)", border:"1px solid rgba(17,19,23,.11)", borderRadius:10, padding:"9px 12px", color:"#2F5BEA", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:15, fontWeight:700, outline:"none", marginBottom:8 }} />
                  <input value={editNote} onChange={function(e){ setEditNote(e.target.value); }} placeholder="Note (optional)"
                    style={{ width:"100%", boxSizing:"border-box", background:"rgba(17,19,23,.066)", border:"1px solid rgba(17,19,23,.088)", borderRadius:10, padding:"9px 12px", color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, outline:"none", marginBottom:10 }} />
                  <div style={{ display:"flex", gap:8 }}>
                    <button onClick={function(){
                        if (!editAmount || isNaN(editAmount) || Number(editAmount)<=0) return;
                        onUpdateExpense && onUpdateExpense(e.id, { type:editType, amount:Number(editAmount), note:editNote });
                        setEditId(null);
                      }}
                      style={{ flex:1, background:"#2F5BEA", border:"none", borderRadius:10, padding:"10px", color:"#fff", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:700, fontSize:13, cursor:"pointer" }}>Save</button>
                    <button onClick={function(){ setEditId(null); }}
                      style={{ flex:1, background:"rgba(17,19,23,.088)", border:"none", borderRadius:10, padding:"10px", color:"rgba(17,19,23,.9)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, cursor:"pointer" }}>Cancel</button>
                  </div>
                </div>
              );
            }
            return (
              <div key={e.id||i} style={{ background:"rgba(209,47,47,.05)", border:"1px solid rgba(209,47,47,.15)", borderRadius:12, padding:"12px 14px", marginBottom:8, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div style={{ marginRight:12 }}><DF3DIcon name={dfExpIcon(e.type)} size={36} /></div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:13, fontWeight:600 }}>{e.type}</div>
                  {e.vehicleLabel && <DFSmall>{e.vehicleLabel}</DFSmall>}
                  {e.note && <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, marginTop:2 }}>{e.note}</div>}
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.425)", fontSize:10, marginTop:2 }}>{new Date(e.createdAt).toLocaleTimeString("en-KW",{hour:"2-digit",minute:"2-digit"})}</div>
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:8, flexShrink:0 }}>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#D12F2F", fontSize:14, fontWeight:800 }}>- {fmt(e.amount)}</div>
                  <button onClick={function(){ setEditId(e.id); setEditType(e.type); setEditAmount(String(e.amount)); setEditNote(e.note||""); }}
                    style={{ background:"rgba(17,19,23,.088)", border:"1px solid rgba(17,19,23,.195)", borderRadius:8, padding:"4px 8px", color:"rgba(17,19,23,.8)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:11, cursor:"pointer" }}>Edit</button>
                  <button onClick={function(){ if(window.confirm("Delete this expense?")) { onDeleteExpense && onDeleteExpense(e.id); } }}
                    style={{ background:"rgba(209,47,47,.1)", border:"1px solid rgba(209,47,47,.25)", borderRadius:8, padding:"4px 8px", color:"#D12F2F", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:11, cursor:"pointer" }}>✕</button>
                </div>
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}

// ============================================================
// SECTION 15: REPORT & DAY CLOSING
// Lines: ReportPreview, SCard, OrderRow, DayClosingTab, DriverReportTab
// Fix report PDF/download issues here
// ============================================================
/*  Report Preview - native React (no iframe, no popup)  */
var RP_F = "Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif";
var RP_H = "'Space Grotesk',Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif";
var RP_ST = {
  delivered: { label:"Delivered", bg:"#DDF5E7", fg:"#136C3A" },
  cancelled: { label:"Cancelled", bg:"#FDE2E0", fg:"#A3261B" },
  postponed: { label:"Postponed", bg:"#ECE6FD", fg:"#5B3CC4" },
  pending:   { label:"Pending",   bg:"#FFF1D6", fg:"#7A4F00" },
  exchange:  { label:"Exchange",  bg:"#F1F3F6", fg:"#3A404B" },
};
function SCard({ label, value, color, tone, sub, bar }) {
  var filled = tone === "blue";
  return (
    <div style={{ background:filled ? "#2F5BEA" : "#FFFFFF", border:filled ? "1px solid #2F5BEA" : "1px solid #E1E5EA", borderRadius:14, padding:"10px 14px", flex:1, minWidth:104, pageBreakInside:"avoid" }}>
      <div style={{ fontFamily:RP_F, color:filled ? "rgba(255,255,255,.85)" : "#4A505C", fontSize:11 }}>{label}</div>
      <div style={{ fontFamily:RP_H, color:filled ? "#FFFFFF" : (color || "#111317"), fontSize:22, fontWeight:700, lineHeight:1.25, marginTop:2 }}>{value}</div>
      {bar != null && (
        <div style={{ height:5, borderRadius:999, background:"#E1E5EA", marginTop:6, overflow:"hidden" }}>
          <div style={{ height:"100%", width:Math.max(0, Math.min(100, bar)) + "%", background:"#2F5BEA", borderRadius:999 }} />
        </div>
      )}
      {sub && <div style={{ fontFamily:RP_F, color:filled ? "rgba(255,255,255,.8)" : "#6B7280", fontSize:10, marginTop:3 }}>{sub}</div>}
    </div>
  );
}
function RPSection({ children, top }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8, margin:(top ? "18px" : "0") + " 0 8px" }}>
      <span style={{ width:4, height:14, borderRadius:4, background:"#2F5BEA" }} />
      <span style={{ fontFamily:RP_F, fontSize:11, fontWeight:700, color:"#111317", letterSpacing:".06em", textTransform:"uppercase" }}>{children}</span>
    </div>
  );
}
var RP_TD = { padding:"6px 8px", fontFamily:RP_F, fontSize:10.5, color:"#3A404B", borderTop:"1px solid #EEF0F3", verticalAlign:"middle", overflow:"hidden", textOverflow:"ellipsis" };
function OrderRow({ o, i }) {
  const isEx = isExchange(o.paymentType)||isExchange(o.originalPaymentType);
  const st   = isEx ? "exchange" : o.status;
  const sc   = RP_ST[st] || RP_ST.pending;
  const auth = dfPosAuth(o);
  const oNote = dfNoteWithoutExtra(auth ? dfNoteWithoutAuth(o.note) : o.note); // code is shown under Payment instead
  const note = o.extraAmount > 0 ? "+ KD " + Number(o.extraAmount).toFixed(3) + " extra" + (oNote ? " · " + oNote : "") : oNote;
  return (
    <tr style={{ background:i%2===0 ? "#FFFFFF" : "#F8F9FB" }}>
      <td style={Object.assign({}, RP_TD, { color:"#6B7280" })}>{o.date || ""}</td>
      <td style={Object.assign({}, RP_TD, { fontWeight:700, color:"#111317" })}>{"#" + o.invoiceNo}</td>
      <td style={Object.assign({}, RP_TD, { color:"#111317" })}>{o.customer}</td>
      <td style={RP_TD}>{o.onlineOrderNo
        ? <span style={{ background:"#E4EBFD", color:"#2546C4", borderRadius:6, padding:"1px 6px", fontWeight:700, fontSize:10 }}>{o.onlineOrderNo}</span>
        : <span style={{ color:"#B3B9C3" }}>—</span>}</td>
      <td style={Object.assign({}, RP_TD, { fontWeight:700, color:"#111317", textAlign:"right", whiteSpace:"nowrap" })}>{"KD " + Number(o.total).toFixed(3)}</td>
      <td style={Object.assign({}, RP_TD, { fontSize:10 })}>{o.paymentType}{auth && <div style={{ fontWeight:700, color:"#111317", whiteSpace:"nowrap" }}>Auth {auth}</div>}</td>
      <td style={RP_TD}><span style={{ background:sc.bg, color:sc.fg, borderRadius:999, padding:"2px 8px", fontWeight:700, fontSize:9.5, whiteSpace:"nowrap" }}>{sc.label}</span></td>
      <td style={Object.assign({}, RP_TD, { color:"#6B7280", fontSize:10 })}>{note}</td>
    </tr>
  );
}


function smartTime(isoStr) {
  if (!isoStr) return "";
  var d = new Date(isoStr);
  var now = new Date();
  var today = now.toDateString();
  var yesterday = new Date(now - 86400000).toDateString();
  var time = d.toLocaleTimeString("en-KW", { hour:"2-digit", minute:"2-digit" });
  if (d.toDateString() === today) return "Today " + time;
  if (d.toDateString() === yesterday) return "Yesterday " + time;
  return d.toLocaleDateString("en-KW", { weekday:"short", day:"numeric", month:"short" }) + " " + time;
}

// v5.2.4: report rows in ascending invoice no., then OO no.
function dfNumKey(v) { var d = String(v == null ? "" : v).replace(/[^0-9]/g, ""); return d ? Number(d) : Infinity; }
function dfByInvoiceAsc(a, b) {
  var x = dfNumKey(a.invoiceNo), y = dfNumKey(b.invoiceNo);
  if (x !== y) return x < y ? -1 : 1;
  var ox = dfNumKey(a.onlineOrderNo), oy = dfNumKey(b.onlineOrderNo);
  if (ox !== oy) return ox < oy ? -1 : 1;
  return String(a.invoiceNo || "").localeCompare(String(b.invoiceNo || ""));
}

// v5.2.6: WhatsApp has no public "start a call" link (the old call?phone= scheme is invalid).
// Open the customer's WhatsApp chat via the official wa.me link; driver taps the call icon there.
function dfWaChatUrl(num) { return num ? "https://wa.me/" + num : ""; }
function dfOpenWaChat(e, num) {
  if (!num) { if (e) e.preventDefault(); alert("No phone number on this order."); return; }
}

// v5.2.5: phone -> international digits (no +). Only 8-digit Kuwait numbers get 965.
// "+91 70345 64370" -> 917034564370 ; "56534882" -> 96556534882 ; "0096556534882" -> 96556534882
function dfIntlPhone(v) {
  var d = String(v == null ? "" : v).replace(/\D/g, "");
  if (d.indexOf("00") === 0) d = d.slice(2);
  if (d.length === 9 && d.charAt(0) === "0") d = d.slice(1);
  if (d.length === 8) d = "965" + d;
  return d;
}

function ReportPreview({ data, onClose }) {
  const { drvName, myOrders, deliveredOrds, cancelledOrds, postponedOrds, pendingOrds,
          exchangeOrds, nonExDel, orderedStores, collectionRows, comm,
          myExpenses, totalExpAmt, successRate } = data;
  const date = new Date().toLocaleDateString("en-KW", { day:"numeric", month:"long", year:"numeric" });
  const grandTotal = collectionRows.reduce((a,r)=>a+r.amt,0);

  const statusColor = { delivered:"#059669", cancelled:"#DC2626", postponed:"#7C3AED", pending:"#D97706", exchange:"#6B7280" };
  const statusBg    = { delivered:"#DCFCE7", cancelled:"#FEE2E2", postponed:"#EDE9FE", pending:"#FEF3C7", exchange:"#F1F5F9" };

  // Shared print CSS
  const printCSS = `
    @page{size:A4 portrait;margin:10mm 12mm}
    *{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
    body{font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:9.5px;color:#111317;margin:0;padding:0;background:#fff}
    #rp-root>div{box-shadow:none!important;padding:0!important;border-radius:0!important}
    table{page-break-inside:auto}tr{page-break-inside:avoid}
    .no-break{page-break-inside:avoid}
    section{page-break-inside:avoid;margin-bottom:10px}
  `;

  function openPrint() {
    var pri = document.getElementById("report-print-area");
    if (!pri) return;
    var now = new Date();
    var dd = String(now.getDate()).padStart(2,"0");
    var mm = String(now.getMonth()+1).padStart(2,"0");
    var yy = String(now.getFullYear()).slice(2);
    var fileName = "Report " + drvName + " " + dd + "-" + mm + "-" + yy;
    var html = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>'+fileName+'</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap"><style>'+printCSS+'</style></head><body style="padding:0"><div id="rp-root">' + pri.outerHTML + '</div><script>window.onload=function(){document.title="'+fileName+'";(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){setTimeout(function(){window.print();},200);});}<\/script></body></html>';
    var blob = new Blob([html],{type:"text/html;charset=utf-8"});
    var url = URL.createObjectURL(blob);
    // Also set the parent page title so browser uses it as PDF filename
    var origTitle = document.title;
    document.title = fileName;
    var ifr = document.createElement("iframe");
    ifr.style.cssText = "position:fixed;top:-9999px;left:-9999px;width:21cm;height:29.7cm;border:none";
    document.body.appendChild(ifr);
    ifr.onload = function(){
      try { ifr.contentWindow.focus(); ifr.contentWindow.print(); } catch(e){}
      setTimeout(function(){
        document.body.removeChild(ifr);
        URL.revokeObjectURL(url);
        document.title = origTitle;
      }, 4000);
    };
    ifr.src = url;
  }

  var _cashRow = collectionRows.find(function(r){ return r.label && r.label.toLowerCase().includes("cash"); });
  var _cashOnly = _cashRow ? _cashRow.amt : 0;
  var _netCash = _cashOnly - totalExpAmt;
  var _netTotal = grandTotal + (comm.earned ? comm.amount : 0) - totalExpAmt;
  var COLS = [["Date","11.5%"],["Invoice","10%"],["Customer","17%"],["OO No.","10%"],["Total","11%","right"],["Payment","13%"],["Status","13%"],["Note","14.5%"]];
  var BTN = { border:"none", borderRadius:999, padding:"9px 16px", fontFamily:RP_F, fontWeight:700, fontSize:13, cursor:"pointer", display:"flex", alignItems:"center", gap:6 };

  return (
    <div style={{ position:"absolute", inset:0, zIndex:999, background:"#F2F4F7", display:"flex", flexDirection:"column", overflowY:"auto" }}>

      {/* Action bar */}
      <div style={{ position:"sticky", top:0, zIndex:10, background:"rgba(242,244,247,.94)", backdropFilter:"blur(10px)", WebkitBackdropFilter:"blur(10px)", padding:"10px 16px", display:"flex", justifyContent:"space-between", alignItems:"center", flexShrink:0, flexWrap:"wrap", gap:8, borderBottom:"1px solid #E1E5EA" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, minWidth:0 }}>
          <button onClick={onClose} aria-label="Close report" style={Object.assign({}, BTN, { background:"#FFFFFF", color:"#111317", padding:"9px 12px" })}>
            <DFIcon name="close" size={16} color="#111317" />
          </button>
          <div style={{ minWidth:0 }}>
            <div style={{ fontFamily:RP_H, fontSize:16, fontWeight:700, color:"#111317" }}>Daily report</div>
            <div style={{ fontFamily:RP_F, fontSize:11, color:"#4A505C" }}>{drvName} · {date}</div>
          </div>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <button onClick={openPrint} style={Object.assign({}, BTN, { background:"#FFFFFF", color:"#111317" })}>Print A4</button>
          <button onClick={openPrint} style={Object.assign({}, BTN, { background:"#111317", color:"#FFFFFF" })}>Save as PDF</button>
        </div>
      </div>

      {/* Printable area */}
      <div style={{ padding:"16px 12px 48px", width:"100%", maxWidth:860, margin:"0 auto" }}>
      <div id="report-print-area" style={{ background:"#FFFFFF", borderRadius:18, padding:"18px 18px 22px", fontFamily:RP_F, color:"#111317", boxShadow:"0 1px 3px rgba(20,40,90,.06)" }}>

        {/* ── HEADER ── */}
        <div style={{ background:"linear-gradient(135deg,#C9D8EE 0%,#DEE7F4 65%,#EEF2F8 100%)", borderRadius:16, padding:"16px 18px", marginBottom:16, display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:12 }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ width:44, height:44, background:"#2F5BEA", borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <svg viewBox="0 0 200 200" width={28} height={28}>
                <polygon points="100,42 154,73 100,104 46,73" fill="white"/>
                <polygon points="46,73 100,104 100,162 46,131" fill="rgba(255,255,255,0.55)"/>
                <polygon points="154,73 100,104 100,162 154,131" fill="rgba(255,255,255,0.32)"/>
              </svg>
            </div>
            <div>
              <div style={{ fontFamily:RP_H, fontSize:22, fontWeight:700, color:"#2546C4", lineHeight:1 }}>DeliverFlow</div>
              <div style={{ color:"#4A505C", fontSize:10, marginTop:4, letterSpacing:".04em" }}>AMTEL TELECOM FOR GENERAL TRADING CO.</div>
            </div>
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ color:"#2546C4", fontSize:10, fontWeight:700, letterSpacing:".08em", textTransform:"uppercase" }}>Daily delivery report</div>
            <div style={{ fontFamily:RP_H, color:"#111317", fontSize:20, fontWeight:700, lineHeight:1.3 }}>{drvName}</div>
            <div style={{ color:"#3A404B", fontSize:11 }}>{date}</div>
            <div style={{ color:"#6B7280", fontSize:10 }}>Generated {new Date().toLocaleTimeString("en-KW",{hour:"2-digit",minute:"2-digit"})}</div>
          </div>
        </div>

        {/* ── ORDER SUMMARY ── */}
        <RPSection>Order summary</RPSection>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:4 }}>
          <SCard label="Total orders" value={myOrders.length} />
          <SCard label="Delivered" value={deliveredOrds.length} color="#136C3A" />
          <SCard label="Cancelled" value={cancelledOrds.length} color="#A3261B" />
          <SCard label="Postponed" value={postponedOrds.length} color="#5B3CC4" />
          <SCard label="Success rate" value={successRate + "%"} color="#2546C4" bar={successRate} />
        </div>

        {/* ── COLLECTION SUMMARY ── */}
        <RPSection top>Collection summary</RPSection>
        <div style={{ border:"1px solid #E1E5EA", borderRadius:14, overflow:"hidden", pageBreakInside:"avoid" }}>
          {collectionRows.map(function(r,i){
            return (
              <div key={r.label} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"8px 14px", background:i%2===0 ? "#FFFFFF" : "#F8F9FB", borderTop:i ? "1px solid #EEF0F3" : "none" }}>
                <span style={{ fontSize:12, color:"#3A404B" }}>{r.label}</span>
                <span style={{ fontSize:13, fontWeight:700, color:"#111317" }}>KD {r.amt.toFixed(3)}</span>
              </div>
            );
          })}
          {collectionRows.length > 0 && (
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"11px 14px", background:"#111317" }}>
              <span style={{ fontSize:12, fontWeight:700, color:"#FFFFFF", letterSpacing:".04em" }}>TOTAL COLLECTED</span>
              <span style={{ fontFamily:RP_H, fontSize:17, fontWeight:700, color:"#FFFFFF" }}>KD {grandTotal.toFixed(3)}</span>
            </div>
          )}
          {!(_cashOnly === 0 && totalExpAmt === 0) && (
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"11px 14px", background:"#2F5BEA" }}>
              <span>
                <span style={{ display:"block", fontSize:12, fontWeight:700, color:"#FFFFFF", letterSpacing:".04em" }}>NET CASH TO RETURN</span>
                <span style={{ display:"block", fontSize:10, color:"rgba(255,255,255,.8)", marginTop:1 }}>Cash KD {_cashOnly.toFixed(3)} − expenses KD {totalExpAmt.toFixed(3)}</span>
              </span>
              <span style={{ fontFamily:RP_H, fontSize:17, fontWeight:700, color:"#FFFFFF" }}>KD {_netCash.toFixed(3)}</span>
            </div>
          )}
        </div>
        {exchangeOrds.length > 0 && (
          <div style={{ background:"#F1F3F6", borderRadius:10, padding:"7px 12px", fontSize:11, color:"#3A404B", marginTop:8 }}>
            <strong>{exchangeOrds.length} exchange order{exchangeOrds.length === 1 ? "" : "s"}</strong> · no cash collection required
          </div>
        )}

        {/* ── BILL-WISE DETAILS ── */}
        <RPSection top>Bill-wise details</RPSection>
        {orderedStores.map(function(store) {
          var allStoreOrds = myOrders.filter(function(o){ return o.store===store; }).slice().sort(dfByInvoiceAsc);
          if (!allStoreOrds.length) return null;
          var sDelOrds  = allStoreOrds.filter(function(o){ return o.status==="delivered" && !isExchange(o.paymentType) && !isExchange(o.originalPaymentType); });
          var sExOrds   = allStoreOrds.filter(function(o){ return isExchange(o.paymentType)||isExchange(o.originalPaymentType); });
          var sCancOrds = allStoreOrds.filter(function(o){ return o.status==="cancelled"; });
          var sPostOrds = allStoreOrds.filter(function(o){ return o.status==="postponed"; });
          var sPendOrds = allStoreOrds.filter(function(o){ return o.status==="pending"; });
          var ps     = dfPaySums(sDelOrds);
          var sLink  = ps.gocollect + ps.trikart + ps.wamd;
          var sExtra = allStoreOrds.filter(function(o){ return o.extraAmount>0; }).reduce(function(a,o){ return a+Number(o.extraAmount||0); },0);
          var sTotal = ps.total;
          var groups = [["delivered","Delivered",sDelOrds],["exchange","Exchange",sExOrds],["cancelled","Cancelled",sCancOrds],["postponed","Postponed",sPostOrds],["pending","Pending (not delivered)",sPendOrds]];
          var pays = [["Cash",ps.cash],["KNET",ps.knet],["Deema",ps.deema],["Tabby",ps.tabby],["Taly",ps.taly],["VISA/MC",ps.visa],["Link",sLink],["POS",ps.pos],["Other",ps.other],["Extra",sExtra]].filter(function(p){ return p[1] > 0; });
          var counts = [sDelOrds.length+" delivered"].concat(sCancOrds.length?[sCancOrds.length+" cancelled"]:[], sPostOrds.length?[sPostOrds.length+" postponed"]:[], sPendOrds.length?[sPendOrds.length+" pending"]:[], sExOrds.length?[sExOrds.length+" exchange"]:[]).join(" · ");
          return (
            <div key={store} style={{ border:"1px solid #E1E5EA", borderRadius:14, overflow:"hidden", marginBottom:10, pageBreakInside:"avoid" }}>
              <div style={{ background:"#E4EBFD", padding:"9px 12px", display:"flex", justifyContent:"space-between", alignItems:"center", gap:8 }}>
                <span style={{ fontFamily:RP_H, color:"#2546C4", fontWeight:700, fontSize:14 }}>{store}</span>
                <span style={{ color:"#3A404B", fontSize:10 }}>{counts}</span>
              </div>
              <div style={{ overflowX:"auto" }}>
                <table style={{ width:"100%", minWidth:660, borderCollapse:"collapse", tableLayout:"fixed" }}>
                  <colgroup>{COLS.map(function(c){ return <col key={c[0]} style={{ width:c[1] }} />; })}</colgroup>
                  <thead>
                    <tr style={{ background:"#F8F9FB" }}>
                      {COLS.map(function(c){ return <th key={c[0]} style={{ padding:"6px 8px", fontFamily:RP_F, fontSize:9, fontWeight:700, color:"#6B7280", textTransform:"uppercase", letterSpacing:".05em", textAlign:c[2] || "left" }}>{c[0]}</th>; })}
                    </tr>
                  </thead>
                  {groups.map(function(g){
                    if (!g[2].length) return null;
                    var sc = RP_ST[g[0]];
                    return (
                      <tbody key={g[0]}>
                        <tr><td colSpan={8} style={{ background:sc.bg, color:sc.fg, padding:"4px 10px", fontFamily:RP_F, fontSize:9.5, fontWeight:700, textTransform:"uppercase", letterSpacing:".05em" }}>{g[1]} · {g[2].length}</td></tr>
                        {g[2].map(function(o,i){ return <OrderRow key={o.invoiceNo + "-" + i} o={o} i={i} />; })}
                      </tbody>
                    );
                  })}
                </table>
              </div>
              <div style={{ background:"#F8F9FB", padding:"8px 12px", borderTop:"1px solid #E1E5EA", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:6 }}>
                <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                  {pays.map(function(p){ return <span key={p[0]} style={{ background:"#FFFFFF", border:"1px solid #E1E5EA", borderRadius:999, padding:"2px 9px", fontSize:10, color:"#3A404B" }}>{p[0]} <strong style={{ color:"#111317" }}>KD {p[1].toFixed(3)}</strong></span>; })}
                </div>
                <div style={{ fontSize:12, fontWeight:700, color:"#111317" }}>Store total <span style={{ fontFamily:RP_H, color:"#2546C4" }}>KD {(sTotal+sExtra).toFixed(3)}</span></div>
              </div>
            </div>
          );
        })}

        {/* ── COMMISSION & EXPENSES ── */}
        <RPSection top>Commission &amp; expenses</RPSection>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:10 }}>
          <SCard label="Commission" value={comm.earned ? "KD " + comm.amount.toFixed(3) : "—"} color={comm.earned ? "#136C3A" : "#7A4F00"}
            sub={comm.earned ? comm.eligible + " orders × KD 0.250" : "Not earned yet"} />
          <SCard label="Vehicle expenses" value={totalExpAmt > 0 ? "− KD " + totalExpAmt.toFixed(3) : "None"} color="#A3261B" />
          <SCard label="Net total" value={"KD " + _netTotal.toFixed(3)} tone="blue" sub="Collected + commission − expenses" />
        </div>

        {myExpenses.length > 0 && (
          <div style={{ border:"1px solid #E1E5EA", borderRadius:14, overflow:"hidden", marginBottom:12, pageBreakInside:"avoid" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", tableLayout:"fixed" }}>
              <thead>
                <tr style={{ background:"#F8F9FB" }}>
                  {[["Type","22%"],["Amount","22%"],["Note","40%"],["Time","16%","right"]].map(function(h){ return <th key={h[0]} style={{ width:h[1], padding:"6px 12px", fontFamily:RP_F, fontSize:9, fontWeight:700, color:"#6B7280", textTransform:"uppercase", letterSpacing:".05em", textAlign:h[2] || "left" }}>{h[0]}</th>; })}
                </tr>
              </thead>
              <tbody>
                {myExpenses.map(function(e,i){
                  var td = { padding:"7px 12px", fontFamily:RP_F, fontSize:11, borderTop:"1px solid #EEF0F3" };
                  return (
                    <tr key={e.id||i} style={{ background:i%2===0 ? "#FFFFFF" : "#F8F9FB" }}>
                      <td style={Object.assign({}, td, { fontWeight:600, color:"#111317" })}>{e.type}</td>
                      <td style={Object.assign({}, td, { fontWeight:700, color:"#A3261B" })}>− KD {Number(e.amount).toFixed(3)}</td>
                      <td style={Object.assign({}, td, { color:"#4A505C" })}>{[e.vehicleLabel, e.note].filter(Boolean).join(" · ") || "—"}</td>
                      <td style={Object.assign({}, td, { color:"#6B7280", fontSize:10, textAlign:"right" })}>{new Date(e.createdAt).toLocaleTimeString("en-KW",{hour:"2-digit",minute:"2-digit"})}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* ── FOOTER ── */}
        <div style={{ marginTop:20, paddingTop:10, borderTop:"1px solid #E1E5EA", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:6 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ width:22, height:22, background:"#2F5BEA", borderRadius:6, display:"flex", alignItems:"center", justifyContent:"center" }}>
              <svg viewBox="0 0 200 200" width={13} height={13}>
                <polygon points="100,42 154,73 100,104 46,73" fill="white"/>
                <polygon points="46,73 100,104 100,162 46,131" fill="rgba(255,255,255,0.6)"/>
                <polygon points="154,73 100,104 100,162 154,131" fill="rgba(255,255,255,0.35)"/>
              </svg>
            </div>
            <span style={{ fontFamily:RP_H, fontSize:12, fontWeight:700, color:"#2546C4" }}>DeliverFlow</span>
            <span style={{ fontSize:10, color:"#6B7280" }}>· AMTEL TELECOM FOR GENERAL TRADING CO.</span>
          </div>
          <span style={{ fontSize:10, color:"#6B7280" }}>{myOrders.length} orders · {date}</span>
        </div>

      </div>
      </div>
    </div>
  );
}

/*  Driver Report Tab  */
function Stat({ l, v, c, icon }) {
  return (
    <div style={{ background:"#FFFFFF", borderRadius:16, padding:"14px 16px", display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
      <div>
        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.8)", fontSize:12 }}>{icon} {l}</div>
        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:c, fontSize:22, fontWeight:800, marginTop:2 }}>{v}</div>
      </div>
    </div>
  );
}


const STORE_WA_NUMBERS = {
  "Trikart Online":  "96567721953",
  "Webstore Online": "96567682323",
  "ReStore Online":  "96567721947",
};

function DayClosingTab({ orders, driverId, driverName, onOpenCollected }) {
  const _todayStr = new Date().toDateString();
  const myOrders = orders.filter(function(o) {
    if (o.driverId !== driverId) return false;
    var d = o.assignedDate || o.date || "";
    var p = d.split("/");
    if (p.length === 3) {
      var dt = new Date(parseInt(p[2]), parseInt(p[1])-1, parseInt(p[0]));
      return dt.toDateString() === _todayStr;
    }
    return false;
  });
  const stores = ["Trikart Online", "Webstore Online", "ReStore Online"].filter(function(s){
    return myOrders.some(function(o){ return o.store === s; });
  });
  const [sentStores, setSentStores] = useState({});
  // v5.5: reports can be sent only when every collected order has a status
  const openOrders = myOrders.filter(function(o){ return o.scanned && o.status === "pending"; }).length;

  function getStoreStats(store) {
    var storeOrders = myOrders.filter(function(o){ return o.store === store; });
    var delivered  = storeOrders.filter(function(o){ return o.status === "delivered" && !isExchange(o.paymentType) && !isExchange(o.originalPaymentType); });
    var exchange   = storeOrders.filter(function(o){ return o.status === "delivered" && (isExchange(o.paymentType) || isExchange(o.originalPaymentType)); });
    var cancelled  = storeOrders.filter(function(o){ return o.status === "cancelled"; });
    var postponed  = storeOrders.filter(function(o){ return o.status === "postponed"; });
    var pending    = storeOrders.filter(function(o){ return o.status === "pending"; });
    var totalAmt   = delivered.reduce(function(a,o){ return a + Number(o.total); }, 0);
    var cashAmt    = dfPaySums(delivered).cash;
    var posOrders  = delivered.filter(function(o){ return o.paymentType==="POS"; });
    var posAmt     = posOrders.reduce(function(a,o){ return a+Number(o.total); },0);
    var onlineAmt  = totalAmt - cashAmt - posAmt;
    return { posOrders, posAmt, storeOrders, delivered, exchange, cancelled, postponed, pending, totalAmt, cashAmt, onlineAmt };
  }

  function buildMessage(store, stats) {
    var date = new Date().toLocaleDateString("en-KW",{day:"numeric",month:"long",year:"numeric"});
    var lines = [
      "*DAY CLOSING REPORT*",
      "*" + store + "*",
      "*Driver:* " + driverName,
      "*Date:* " + date,
      "------------------------",
      "*Delivered:* " + stats.delivered.length,
      "*Exchange:* " + stats.exchange.length,
      "*Postponed:* " + stats.postponed.length,
      "*Cancelled:* " + stats.cancelled.length,
      "*Pending:* " + stats.pending.length,
      "------------------------",
      "*COLLECTION SUMMARY*",
      "*Cash (COD):* KD " + stats.cashAmt.toFixed(3),
      "*Online/Link:* KD " + stats.onlineAmt.toFixed(3),
    ];
    if (stats.posOrders.length) {
      lines.push("*POS:* KD " + stats.posAmt.toFixed(3));
      stats.posOrders.forEach(function(o){ lines.push("  #" + o.invoiceNo + " - KD " + Number(o.total).toFixed(3) + " - Auth " + (dfPosAuth(o) || "missing")); });
    }
    lines.push("*Total:* KD " + stats.totalAmt.toFixed(3));
    return lines.join("\n");
  }

  function getWAUrl(store, stats) {
    var waNum = STORE_WA_NUMBERS[store];
    if (!waNum) return null;
    var msg = buildMessage(store, stats);
    return "https://wa.me/" + waNum + "?text=" + encodeURIComponent(msg);
  }
  function sendWhatsApp(store, stats) {
    var url = getWAUrl(store, stats);
    if (!url) return;
    setSentStores(function(prev){ var n={...prev}; n[store]=true; return n; });
    window.open(url, "_blank", "noopener");
  }

  function sendAllWhatsApp() {
    // Open stores one by one with delay - user must allow popups for multiple
    stores.forEach(function(store, idx) {
      setTimeout(function() {
        var stats = getStoreStats(store);
        var waNum = STORE_WA_NUMBERS[store];
        if (!waNum) return;
        var msg = buildMessage(store, stats);
        var url = "https://wa.me/" + waNum + "?text=" + encodeURIComponent(msg);
        var a = document.createElement("a");
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setSentStores(function(prev){ var n={...prev}; n[store]=true; return n; });
      }, idx * 1200);
    });
  }

  if (myOrders.length === 0) {
    return (
      <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", gap:12, padding:32 }}>
        <DF3DIcon name="inbox" size={60} />
        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:16 }}>No orders to close today</div>
      </div>
    );
  }

  return (
    <div style={{ flex:1, overflowY:"auto", padding:"16px 16px 80px" }}>
      {/* Header */}
      <div style={{ background:"linear-gradient(135deg,rgba(11,122,84,.12),rgba(8,115,154,.08)), #FFFFFF", border:"1px solid rgba(11,122,84,.25)", borderRadius:20, padding:"16px 18px", marginBottom:16, boxShadow:"0 2px 10px rgba(20,40,90,.06)" }}>
        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#0B7A54", fontSize:16, fontWeight:800, marginBottom:4 }}>Day Closing</div>
        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.8)", fontSize:12 }}>
          Send closing reports to each store via WhatsApp
        </div>
        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:11, marginTop:4 }}>
          {new Date().toLocaleDateString("en-KW",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}
        </div>
      </div>

      {openOrders > 0 && (
        <div role="status" style={{ background:"#FFF6E0", border:"1px solid #F0D48A", borderRadius:18, padding:16, marginBottom:16 }}>
          <div style={{ fontFamily:DF_F, fontSize:16, fontWeight:800, color:"#111317" }}>{openOrders} collected order{openOrders === 1 ? " has" : "s have"} no status</div>
          <div style={{ fontFamily:DF_F, fontSize:13, color:"#4A505C", marginTop:4, lineHeight:1.45 }}>Mark each one Delivered, Postponed or Cancelled. Then you can send the closing report.</div>
          <button onClick={onOpenCollected} style={{ width:"100%", minHeight:48, marginTop:12, border:"none", borderRadius:14, background:"#2F5BEA", color:"#fff", fontFamily:DF_F, fontSize:15, fontWeight:700, cursor:"pointer" }}>Update orders</button>
        </div>
      )}

      {/* Overall summary */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr 1fr", gap:6, marginBottom:16 }}>
        {[
          { label:"Delivered", value:myOrders.filter(function(o){ return o.status==="delivered"; }).length, color:"#0B7A54" },
          { label:"Pending",   value:myOrders.filter(function(o){ return o.status==="pending"; }).length,   color:"#A86400" },
          { label:"Postponed", value:myOrders.filter(function(o){ return o.status==="postponed"; }).length, color:"#6D45D9" },
          { label:"Cancelled", value:myOrders.filter(function(o){ return o.status==="cancelled"; }).length, color:"#D12F2F" },
          { label:"Exchange",  value:myOrders.filter(function(o){ return isExchange(o.paymentType)||isExchange(o.originalPaymentType); }).length, color:"#5B6270" },
        ].map(function(s) {
          return (
            <div key={s.label} style={{ background:"#FFFFFF", border:"1px solid rgba(17,19,23,.088)", borderRadius:12, padding:"10px 8px", textAlign:"center" }}>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:s.color, fontSize:20, fontWeight:800 }}>{s.value}</div>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:10, marginTop:2 }}>{s.label}</div>
            </div>
          );
        })}
      </div>

      {/* Per-store cards */}
      {stores.map(function(store) {
        var stats = getStoreStats(store);
        var waNum = STORE_WA_NUMBERS[store];
        var isSent = sentStores[store];
        var storeColor = store==="Trikart Online"?"#A86400":store==="Webstore Online"?"#08739A":"#6D45D9";
        return (
          <div key={store} style={{ background:"#FFFFFF", border:"1px solid rgba(17,19,23,.088)", borderRadius:16, padding:"16px", marginBottom:12 }}>
            {/* Store header */}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
              <div>
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:storeColor, fontSize:14, fontWeight:700 }}>{store}</div>
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:11, marginTop:2 }}>WA: +{waNum}</div>
              </div>
              {isSent && (
                <span style={{ background:"rgba(11,122,84,.15)", border:"1px solid rgba(11,122,84,.3)", borderRadius:20, padding:"2px 10px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#0B7A54", fontSize:11 }}>
                  ✓ Sent
                </span>
              )}
            </div>

            {/* Stats row */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:6, marginBottom:8 }}>
              {[
                { label:"Delivered", value:stats.delivered.length, color:"#0B7A54" },
                { label:"Exchange",  value:stats.exchange.length,  color:"#5B6270" },
                { label:"Postponed", value:stats.postponed.length, color:"#6D45D9" },
                { label:"Cancelled", value:stats.cancelled.length, color:"#D12F2F" },
                { label:"Pending",   value:stats.pending.length,   color:"#A86400" },
                { label:"Total KD",  value:"KD "+stats.totalAmt.toFixed(3), color:"#2F5BEA", small:true },
              ].map(function(s) {
                return (
                  <div key={s.label} style={{ background:"#FFFFFF", borderRadius:10, padding:"8px 4px", textAlign:"center" }}>
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:s.color, fontSize:s.small?11:16, fontWeight:700, lineHeight:1.2 }}>{s.value}</div>
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.5)", fontSize:9, marginTop:2 }}>{s.label}</div>
                  </div>
                );
              })}
            </div>

            {/* Collection breakdown */}
            <div style={{ background:"#FFFFFF", borderRadius:10, padding:"10px 12px", marginBottom:12 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, display:"inline-flex", alignItems:"center", gap:6 }}><DF3DIcon name="cash" size={20} />Cash COD</span>
                <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#A86400", fontSize:12, fontWeight:700 }}>KD {stats.cashAmt.toFixed(3)}</span>
              </div>
              <div style={{ display:"flex", justifyContent:"space-between" }}>
                <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, display:"inline-flex", alignItems:"center", gap:6 }}><DF3DIcon name="card" size={20} />Online/Link</span>
                <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#08739A", fontSize:12, fontWeight:700 }}>KD {stats.onlineAmt.toFixed(3)}</span>
              </div>
              {stats.posOrders.length > 0 && (
                <div style={{ display:"flex", justifyContent:"space-between", marginTop:4 }}>
                  <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, display:"inline-flex", alignItems:"center", gap:6 }}><DF3DIcon name="pos" size={20} />POS</span>
                  <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#0F6E84", fontSize:12, fontWeight:700 }}>KD {stats.posAmt.toFixed(3)}</span>
                </div>
              )}
            </div>

            {/* Send button - use <a> tag for reliable mobile WA opening */}
            {openOrders === 0 && <a href={getWAUrl(store, stats) || "#"}
              target="_blank" rel="noopener noreferrer"
              onClick={function(){ setSentStores(function(prev){ var n={...prev}; n[store]=true; return n; }); }}
              style={{ width:"100%", background:"linear-gradient(135deg,#25D366,#128C7E)", border:"none", borderRadius:12, padding:"13px", display:"flex", alignItems:"center", justifyContent:"center", gap:8, cursor:"pointer", textDecoration:"none", boxSizing:"border-box" }}>
              <DFIcon name="chat" size={18} color="#111317" />
              <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:13, fontWeight:700 }}>
                {isSent ? "Resend to " + store : "Send Report to " + store}
              </span>
            </a>}
          </div>
        );
      })}

      {/* Send all button */}
      {openOrders === 0 && stores.length > 1 && (
        <button onClick={sendAllWhatsApp}
          style={{ width:"100%", background:"rgba(37,211,102,.1)", border:"1px solid rgba(37,211,102,.3)", borderRadius:12, padding:"14px", display:"flex", alignItems:"center", justifyContent:"center", gap:8, cursor:"pointer", marginTop:4 }}>
          <DFIcon name="send" size={18} color="#25D366" />
          <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#25D366", fontSize:13, fontWeight:700 }}>Send All Reports</span>
        </button>
      )}
    </div>
  );
}

function DriverReportTab({ orders, driverId, expenses, onOpenReport }) {
  const myOrders    = orders.filter(o => o.driverId === driverId);
  const delivered   = myOrders.filter(o => o.status === "delivered");
  const cancelled   = myOrders.filter(o => o.status === "cancelled");
  const postponed   = myOrders.filter(o => o.status === "postponed");
  const pending     = myOrders.filter(o => o.status === "pending" && !o.scanned);
  const exchangeOrders = myOrders.filter(o => isExchange(o.paymentType) || isExchange(o.originalPaymentType));
  const nonExchange = delivered.filter(o => !isExchange(o.paymentType) && !isExchange(o.originalPaymentType));
  const paySums     = dfPaySums(nonExchange);
  const cod         = paySums.cash;
  const cardLink    = paySums.total - paySums.cash;
  const rate        = myOrders.length > 0 ? Math.round(delivered.length/myOrders.length*100) : 0;
  const totalExpenses = (expenses||[]).reduce((a,e)=>a+Number(e.amount),0);
  const commission    = calcCommission(nonExchange.length); // exchange orders excluded
  const [showExchangeList, setShowExchangeList] = useState(false);


  function buildReportData() {
    const drvName      = DRIVERS.find(d => d.id === driverId)?.name || driverId;
    const _todayStr    = new Date().toDateString();
    const myExpenses   = (expenses || []).filter(function(e) {
      if (!e.createdAt) return true; // keep if no date (legacy)
      return new Date(e.createdAt).toDateString() === _todayStr;
    });
    const deliveredOrds = myOrders.filter(o => o.status === "delivered");
    const cancelledOrds = myOrders.filter(o => o.status === "cancelled");
    const postponedOrds = myOrders.filter(o => o.status === "postponed");
    const pendingOrds   = myOrders.filter(o => o.status === "pending");
    const exchangeOrds  = myOrders.filter(o => isExchange(o.paymentType) || isExchange(o.originalPaymentType));
    const nonExDel      = deliveredOrds.filter(o => !isExchange(o.paymentType) && !isExchange(o.originalPaymentType));
    const comm          = calcCommission(nonExDel.length);
    const totalExpAmt   = myExpenses.reduce((a,e)=>a+Number(e.amount),0);
    const STORE_ORDER   = ["Trikart Online","ReStore Online","Webstore Online"];
    const allStores     = [...new Set(myOrders.map(o=>o.store).filter(Boolean))];
    const orderedStores = [...STORE_ORDER.filter(s=>allStores.includes(s)), ...allStores.filter(s=>!STORE_ORDER.includes(s))];
    const ps = dfPaySums(nonExDel);
    const collectionRows = [
      { label:"Cash in Hand (COD)",  amt: ps.cash },
      { label:"KNET",                amt: ps.knet },
      { label:"VISA / Mastercard",   amt: ps.visa },
      { label:"POS (card machine)",  amt: ps.pos },
      { label:"Deema",               amt: ps.deema },
      { label:"Tabby",               amt: ps.tabby },
      { label:"Taly",                amt: ps.taly },
      { label:"GoCollect (Link)",    amt: ps.gocollect },
      { label:"Trikart Link",        amt: ps.trikart },
      { label:"WAMD (Link)",         amt: ps.wamd },
      { label:"Other",               amt: ps.other },
      { label:"⚡ Extra Collected",   amt: myOrders.filter(o=>o.extraAmount>0).reduce((a,o)=>a+Number(o.extraAmount||0),0) },
    ].filter(r => r.amt > 0);
    return { drvName, myOrders, deliveredOrds, cancelledOrds, postponedOrds, pendingOrds, exchangeOrds, nonExDel, orderedStores, collectionRows, comm, myExpenses, totalExpAmt, successRate: myOrders.length>0?Math.round(deliveredOrds.length/myOrders.length*100):0 };
  }




  return (
    <div style={{ flex:1, overflowY:"auto", padding:"0 16px 80px" }}>
      {(function(){
        var C = 2 * Math.PI * 44;
        var frac = myOrders.length > 0 ? delivered.length / myOrders.length : 0;
        var rows = [
          ["Cash collected", fmt(cod), "#111317"],
          ["Card / link", fmt(cardLink), "#111317"],
          ["Expenses", totalExpenses > 0 ? "− " + fmt(totalExpenses) : fmt(0), totalExpenses > 0 ? "#A3261B" : "#111317"],
          ["Commission", fmt(commission && commission.amount ? commission.amount : 0), "#136C3A"],
        ];
        var stores = {};
        myOrders.forEach(function(o){ var k = String(o.store || "Other").replace(" Online", ""); stores[k] = (stores[k] || 0) + 1; });
        var storeKeys = Object.keys(stores);
        var maxS = Math.max.apply(null, [1].concat(storeKeys.map(function(k){ return stores[k]; })));
        return (
          <React.Fragment>
            <div style={{ background:"#FFFFFF", borderRadius:22, padding:16, marginBottom:10, display:"flex", alignItems:"center", gap:16, boxShadow:"0 1px 3px rgba(20,40,90,.06)" }}>
              <svg width="104" height="104" viewBox="0 0 104 104" role="img" aria-label={delivered.length + " of " + myOrders.length + " delivered"} style={{ flexShrink:0 }}>
                <circle cx="52" cy="52" r="44" fill="none" stroke="#E1E5EA" strokeWidth="12" />
                <circle cx="52" cy="52" r="44" fill="none" stroke="#2F5BEA" strokeWidth="12" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - frac)} transform="rotate(-90 52 52)" style={{ transition:"stroke-dashoffset 1s ease" }} />
                <text x="52" y="50" textAnchor="middle" fill="#111317" fontFamily="Inter,sans-serif" fontSize="22" fontWeight="700">{delivered.length}/{myOrders.length}</text>
                <text x="52" y="68" textAnchor="middle" fill="#4A505C" fontFamily="Inter,sans-serif" fontSize="11">delivered</text>
              </svg>
              <div style={{ flex:1, minWidth:0, display:"flex", flexDirection:"column", gap:8 }}>
                {rows.map(function(r){
                  return (
                    <div key={r[0]} style={{ display:"flex", justifyContent:"space-between", gap:8, fontFamily:DF_F, fontSize:13, color:"#4A505C" }}>
                      <span>{r[0]}</span><span style={{ fontWeight:700, color:r[2], whiteSpace:"nowrap" }}>{r[1]}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,minmax(0,1fr))", gap:8, marginBottom:10 }}>
              {[["Delivered", delivered.length, "delivered"], ["Postponed", postponed.length, "postponed"], ["Cancelled", cancelled.length, "cancelled"], ["To collect", pending.length, "pending"]].map(function(s){
                var c = DF_CHIP[s[2]];
                return (
                  <div key={s[0]} style={{ background:"#FFFFFF", borderRadius:16, padding:"10px 8px", textAlign:"center" }}>
                    <div style={{ fontFamily:DF_F, fontSize:20, fontWeight:700, color:c.fg }}>{s[1]}</div>
                    <div style={{ fontFamily:DF_F, fontSize:11, color:"#4A505C" }}>{s[0]}</div>
                  </div>
                );
              })}
            </div>

            {storeKeys.length > 0 && (
              <div style={{ background:"#FFFFFF", borderRadius:22, padding:16, marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontFamily:DF_F, marginBottom:10 }}>
                  <span style={{ fontSize:15, fontWeight:700, color:"#111317" }}>By store</span>
                  <span style={{ fontSize:12, color:"#4A505C" }}>orders · {rate}% delivered</span>
                </div>
                <div style={{ display:"flex", alignItems:"flex-end", gap:10, height:96 }}>
                  {storeKeys.map(function(k){
                    return (
                      <div key={k} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"flex-end", height:"100%", gap:4 }}>
                        <span style={{ fontFamily:DF_F, fontSize:12, fontWeight:700, color:"#111317" }}>{stores[k]}</span>
                        <div style={{ width:"100%", maxWidth:44, height:Math.max(6, Math.round(70 * stores[k] / maxS)), borderRadius:10, background:"#2F5BEA" }} />
                      </div>
                    );
                  })}
                </div>
                <div style={{ display:"flex", gap:10, marginTop:6 }}>
                  {storeKeys.map(function(k){ return <span key={k} style={{ flex:1, textAlign:"center", fontFamily:DF_F, fontSize:11, color:"#4A505C", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{k}</span>; })}
                </div>
              </div>
            )}
          </React.Fragment>
        );
      })()}

      {/* Commission */}
      <CommissionCard deliveredCount={nonExchange.length} />

      {/* Vehicle Expenses */}
      {(expenses||[]).length > 0 && (
        <div style={{ background:"rgba(209,47,47,.06)", border:"1px solid rgba(209,47,47,.2)", borderRadius:14, padding:"14px 16px", marginBottom:10 }}>
          <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.8)", fontSize:12 }}> Vehicle Expenses</div>
          <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#D12F2F", fontSize:22, fontWeight:800, marginTop:2 }}>- {fmt(totalExpenses)}</div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginTop:8 }}>
            {EXPENSE_TYPES.map(function(expT) {
              const amt = (expenses||[]).filter(e=>e.type===expT).reduce((a,e)=>a+Number(e.amount),0);
              if (!amt) return null;
              return <span key={expT} style={{ background:"rgba(209,47,47,.1)", borderRadius:20, padding:"2px 9px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#FCA5A5", fontSize:11 }}>{expT}: {fmt(amt)}</span>;
            })}
          </div>
        </div>
      )}

      {/*  Exchange Orders Section  */}
      <div style={{ background:"rgba(107,114,128,.08)", border:"1px solid rgba(107,114,128,.25)", borderRadius:16, marginBottom:14, overflow:"hidden" }}>
        <button onClick={() => setShowExchangeList(e => !e)}
          style={{ width:"100%", background:"none", border:"none", padding:"14px 16px", cursor:"pointer", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <span style={{ fontSize:20 }}></span>
            <div style={{ textAlign:"left" }}>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#5B6270", fontSize:14, fontWeight:700 }}>Exchange Orders</div>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:12 }}>No cash collection - deliver &amp; exchange only</div>
            </div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#5B6270", fontSize:22, fontWeight:800 }}>{exchangeOrders.length}</span>
            <span style={{ color:"rgba(17,19,23,.5)", fontSize:12 }}>{showExchangeList ? "^" : "v"}</span>
          </div>
        </button>
        {showExchangeList && (
          <div style={{ borderTop:"1px solid rgba(17,19,23,.066)", padding:"12px 14px" }}>
            {exchangeOrders.length === 0 ? (
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.5)", fontSize:13, textAlign:"center", padding:"12px 0" }}>No exchange orders today</div>
            ) : exchangeOrders.map((o, i) => (
              <div key={o.id||i} style={{ background:"#FFFFFF", borderRadius:10, padding:"10px 12px", marginBottom:8, display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:13, fontWeight:600 }}>{o.customer}</div>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:11 }}>#{o.invoiceNo}{o.onlineOrderNo?" · Online Order: "+o.onlineOrderNo:""} · {o.store}</div>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:11, marginTop:2 }}> {o.address?.slice(0,50)}{o.address?.length>50?"...":""}</div>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:11 }}> {o.phone}</div>
                </div>
                <div style={{ textAlign:"right", flexShrink:0, marginLeft:10 }}>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#5B6270", fontSize:13, fontWeight:700 }}>{fmt(o.total)}</div>
                  <span style={{ background:"rgba(107,114,128,.2)", color:"#5B6270", borderRadius:20, padding:"2px 8px", fontSize:10, fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:600 }}> Exchange</span>
                  <div style={{ marginTop:4 }}>
                    <Badge status={o.status} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Generate button */}
      <button onClick={() => onOpenReport && onOpenReport(buildReportData())}
        style={{ width:"100%", background:"#111317", border:"none", borderRadius:999, padding:16, color:"#fff", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:700, fontSize:15, cursor:"pointer", marginBottom:8, display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
        <span style={{ fontSize:18 }}></span> Preview &amp; Share Report
      </button>
      <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:12, textAlign:"center", marginBottom:16 }}>
        Full report opens inside the app - screenshot or share to save
      </div>
    </div>
  );
}
// ============================================================
// SECTION 16: SECURITY & AUTH
// Lines: generateSessionToken, validateSession, checkRateLimit
// Lines: performLogin, LoginScreen
// Fix login/auth issues here
// ============================================================
// ── Security helpers ────────────────────────────────────────────────────────
// Simple session token — stored alongside the role so localStorage tampering
// can be detected. Token is a hash of (userId + role + a device secret).
function generateSessionToken(id, role) {
  var secret = (function() {
    try {
      var s = localStorage.getItem("df_device_secret");
      if (!s) {
            try {
              var arr2 = new Uint8Array(24);
              crypto.getRandomValues(arr2);
              s = Array.from(arr2).map(function(b){ return b.toString(16).padStart(2,"0"); }).join("");
            } catch(e2) {
              s = Math.random().toString(36).slice(2) + Date.now().toString(36) + Math.random().toString(36).slice(2);
            }
            localStorage.setItem("df_device_secret", s);
          }
      return s;
    } catch(e) { return "df_fallback_secret"; }
  })();
  var raw = id + "|" + role + "|" + secret;
  // Simple djb2 hash — not cryptographic but stops casual localStorage edits
  var h = 5381;
  for (var i = 0; i < raw.length; i++) { h = ((h << 5) + h) ^ raw.charCodeAt(i); h = h >>> 0; }
  return h.toString(36);
}
function validateSession(session) {
  if (!session || !session.id || !session.role || !session._tok) return null;
  var expected = generateSessionToken(session.id, session.role);
  if (session._tok !== expected) return null; // tampered
  return session;
}

// Rate limiter: max 5 attempts per 60 seconds per username
var _loginAttempts = {};
function checkRateLimit(u) {
  var now = Date.now();
  var key = u.toLowerCase().trim();
  if (!_loginAttempts[key]) _loginAttempts[key] = [];
  // Remove attempts older than 60 seconds
  _loginAttempts[key] = _loginAttempts[key].filter(function(t) { return now - t < 60000; });
  if (_loginAttempts[key].length >= 5) {
    var wait = Math.ceil((60000 - (now - _loginAttempts[key][0])) / 1000);
    return "Too many attempts. Try again in " + wait + "s.";
  }
  return null;
}
function recordFailedAttempt(u) {
  var key = u.toLowerCase().trim();
  if (!_loginAttempts[key]) _loginAttempts[key] = [];
  _loginAttempts[key].push(Date.now());
}
function clearAttempts(u) {
  delete _loginAttempts[u.toLowerCase().trim()];
}

function performLogin(u_raw, p_raw, setErr, onLogin) {
  if (!u_raw || !p_raw) { setErr("Enter username and password"); return; }
  var u = u_raw.toLowerCase().trim();
  var p = p_raw.trim();

  // Rate limit check
  var rateLimitMsg = checkRateLimit(u);
  if (rateLimitMsg) { setErr(rateLimitMsg); return; }

  // Load overridden passwords from localStorage
  var stored = null;
  try { stored = JSON.parse(localStorage.getItem("df_passwords")); } catch(e) {}
  var pwds = stored || {};

  function doLogin(session) {
    clearAttempts(u);
    session._tok = generateSessionToken(session.id, session.role);
    onLogin(session);
  }
  function failLogin(msg) {
    recordFailedAttempt(u);
    // Uniform message — don't reveal whether username exists
    setErr(msg || "Incorrect username or password");
  }

  // Admin accounts — passwords NOT stored in file, only fallback if not set in DB
  var ADMIN_ACCOUNTS = [
    { id:"admin",  name:"Admin",  avatar:"AD" },
    { id:"irfan",  name:"Irfan",  avatar:"IR" },
    { id:"sahal",  name:"Sahal",  avatar:"SA" },
    { id:"ansar",  name:"Ansar",  avatar:"AN" },
    { id:"jusair", name:"Jusair", avatar:"JU" },
  ];
  for (var ai = 0; ai < ADMIN_ACCOUNTS.length; ai++) {
    var ac = ADMIN_ACCOUNTS[ai];
    if (u === ac.id || u === ac.name.toLowerCase()) {
      var acPwd = (pwds && pwds[ac.id]) || (ac.id + "123");
      if (p !== acPwd) { failLogin("Incorrect username or password"); return; }
      doLogin({ name:ac.name, id:ac.id, avatar:ac.avatar, role:"admin" });
      return;
    }
  }
  // Store admins
  for (var si = 0; si < STORE_ADMINS.length; si++) {
    var sa = STORE_ADMINS[si];
    if (sa.id === u || sa.name.toLowerCase() === u) {
      var saPwd = (pwds && pwds[sa.id]) || (sa.id + "123");
      if (p !== saPwd) { failLogin("Incorrect username or password"); return; }
      doLogin({ name:sa.name, id:sa.id, avatar:sa.avatar, role:"storeadmin", store:sa.store });
      return;
    }
  }
  // Drivers
  var found = null;
  for (var di = 0; di < DRIVERS.length; di++) {
    if (DRIVERS[di].name.toLowerCase() === u || DRIVERS[di].id === u) { found = DRIVERS[di]; break; }
  }
  if (!found) { failLogin("Incorrect username or password"); return; }
  var driverPwd = (pwds && pwds[found.id]) || (found.id + "123");
  if (p !== driverPwd) { failLogin("Incorrect username or password"); return; }
  doLogin({ name:found.name, id:found.id, avatar:found.avatar, status:found.status, vehicleType:found.vehicleType, role:"driver" });
}

var DF_VERSION = "5.6";
var DF_WELCOME_IMG = "/assets/van-welcome-hd.jpg";
var DF_WELCOME_IMG_OLD = "/assets/van-welcome.jpg"; // v5.2: fallback if the HD file is missing
var DF_WELCOME_CSS = "@keyframes dfZoom{from{transform:scale(1.12)}to{transform:scale(1)}}@keyframes dfUp{from{transform:translateY(20px)}to{transform:translateY(0)}}@keyframes dfSheet{from{transform:translateY(100%)}to{transform:translateY(0)}}.df-zoom{animation:dfZoom 2.4s cubic-bezier(.2,.7,.2,1) both}.df-up1{animation:dfUp .6s .25s ease-out both}.df-up2{animation:dfUp .6s .4s ease-out both}.df-up3{animation:dfUp .6s .55s ease-out both}.df-sheet{animation:dfSheet .45s cubic-bezier(.2,.8,.2,1) both}@media (prefers-reduced-motion: reduce){.df-zoom,.df-up1,.df-up2,.df-up3,.df-sheet{animation:none}}";

function LoginScreen({ onLogin }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [err,  setErr]  = useState("");
  const [loading, setLoading] = useState(false);
  const [note] = useState(function() { try { var m = sessionStorage.getItem("df_signin_msg") || ""; sessionStorage.removeItem("df_signin_msg"); return m; } catch (e) { return ""; } });
  const [showForm, setShowForm] = useState(!!note);
  const [imgOk, setImgOk] = useState(true);

  function doLogin() {
    if (loading) return;
    setLoading(true);
    dfSignIn(user, pass, function(e) { setErr(e); setLoading(false); }, onLogin);
  }

  var FONT_D = "-apple-system,BlinkMacSystemFont,'SF Pro Display','Segoe UI',sans-serif";
  var FONT_T = "-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',sans-serif";
  var inputStyle = { width:"100%", background:"#FFFFFF", border:"1.5px solid #D6DBE2", borderRadius:14, padding:"14px 16px", color:"#111317", fontFamily:FONT_T, fontSize:16, outline:"none", boxSizing:"border-box", transition:"border-color .2s" };

  return (
    <div style={{ position:"fixed", inset:0, background:"#0F141C" }}>
    <div style={{ position:"relative", height:"100%", width:"100%", maxWidth:430, margin:"0 auto", background:"#1B2230", overflow:"hidden" }}>
      <style>{DF_WELCOME_CSS}</style>
      {/* Photo */}
      <div className="df-zoom" style={{ position:"absolute", left:0, right:0, top:0, height:"58%", background:"#3A4659" }}>
        {imgOk && <img src={DF_WELCOME_IMG} alt="" onError={function(e){ var el = e.currentTarget; if (el.getAttribute("data-fb") !== "1") { el.setAttribute("data-fb", "1"); el.src = DF_WELCOME_IMG_OLD; } else setImgOk(false); }} style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover", objectPosition:"50% 50%", display:"block" }} />}
      </div>
      <div style={{ position:"absolute", inset:0, pointerEvents:"none", background:"linear-gradient(180deg,rgba(27,34,48,.35) 0%,rgba(27,34,48,0) 20%,rgba(27,34,48,0) 40%,rgba(27,34,48,.92) 56%,#1B2230 64%)" }} />

      {/* Logo */}
      <div style={{ position:"absolute", left:20, top:"calc(env(safe-area-inset-top, 0px) + 18px)", display:"flex", alignItems:"center", gap:8 }}>
        <svg viewBox="0 0 200 200" width={32} height={32} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect width="200" height="200" rx="48" fill="#2F5BEA"/>
          <polygon points="100,42 154,73 100,104 46,73" fill="white"/>
          <polygon points="46,73 100,104 100,162 46,131" fill="rgba(255,255,255,0.6)"/>
          <polygon points="154,73 100,104 100,162 154,131" fill="rgba(255,255,255,0.35)"/>
        </svg>
        <span style={{ fontFamily:FONT_D, fontSize:20, fontWeight:800, color:"#fff", letterSpacing:"-0.3px" }}>DeliverFlow</span>
      </div>

      {/* Welcome text + slide */}
      {!showForm && (
        <div style={{ position:"absolute", left:0, right:0, bottom:0, padding:"0 24px calc(env(safe-area-inset-bottom, 0px) + 28px)", display:"flex", flexDirection:"column", alignItems:"center", textAlign:"center", gap:14 }}>
          <div className="df-up1" style={{ width:"100%", maxWidth:420, display:"flex", flexDirection:"column", alignItems:"center", gap:12 }}>
            <div style={{ fontFamily:FONT_D, fontSize:30, lineHeight:1.18, fontWeight:800, color:"#fff", letterSpacing:"-0.4px" }}>Deliver with Ease,<br/>Close with Confidence</div>
            <div style={{ fontFamily:FONT_T, fontSize:15, lineHeight:1.5, color:"#C9D0DB", maxWidth:320 }}>Every order, every store, tracked from the warehouse to the customer’s door.</div>
          </div>
          <div className="df-up2" style={{ width:"100%", maxWidth:420, marginTop:8 }}>
            <SlideToConfirm label="Slide to sign in" onConfirm={function(){ setShowForm(true); }} />
          </div>
          <button className="df-up3" onClick={function(){ setShowForm(true); }}
            style={{ background:"none", border:"none", padding:"10px 12px", minHeight:44, color:"#C9D0DB", fontFamily:FONT_T, fontSize:14, cursor:"pointer" }}>
            Driver or admin? <b style={{ color:"#fff" }}>Sign in</b>
          </button>
          <div style={{ fontFamily:FONT_T, fontSize:11, color:"#8C95A6", lineHeight:1.5 }}>
            <div style={{ color:"#AEB6C4", fontWeight:600 }}>{dfCompanyName()}</div>
            <div>DeliverFlow v{DF_VERSION} · Developed by Sulaiman</div>
          </div>
        </div>
      )}

      {/* Sign-in sheet */}
      {showForm && (
        <div className="df-sheet" style={{ position:"absolute", left:0, right:0, bottom:0, maxHeight:"92dvh", overflowY:"auto", background:"#F2F4F7", borderRadius:"28px 28px 0 0", padding:"14px 22px calc(env(safe-area-inset-bottom, 0px) + 28px)", boxShadow:"0 -16px 40px rgba(0,0,0,.35)", maxWidth:560, margin:"0 auto", boxSizing:"border-box" }}>
          <div style={{ width:44, height:5, borderRadius:3, background:"#C9D1DC", margin:"0 auto 14px" }} />
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:4 }}>
            <div style={{ fontFamily:FONT_D, color:"#111317", fontSize:22, fontWeight:800 }}>Welcome back</div>
            <button aria-label="Close" onClick={function(){ setShowForm(false); setErr(""); }}
              style={{ width:44, height:44, borderRadius:"50%", border:"none", background:"#FFFFFF", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#111317" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
            </button>
          </div>
          <div style={{ fontFamily:FONT_T, color:"#4A505C", fontSize:13, marginBottom:20 }}>{note || "Sign in to your workspace"}</div>

          <label style={{ display:"block", marginBottom:14 }}>
            <div style={{ fontFamily:FONT_T, color:"#4A505C", fontSize:12, fontWeight:600, marginBottom:6 }}>Username</div>
            <input type="text" value={user} autoComplete="username" autoCapitalize="none"
              onChange={function(e){ setUser(e.target.value); setErr(""); }}
              onKeyDown={function(e){ if(e.key==="Enter") doLogin(); }}
              placeholder="Enter username" style={inputStyle}
              onFocus={function(e){ e.target.style.borderColor="#2F5BEA"; }}
              onBlur={function(e){ e.target.style.borderColor="#D6DBE2"; }} />
          </label>
          <label style={{ display:"block", marginBottom:err?14:22 }}>
            <div style={{ fontFamily:FONT_T, color:"#4A505C", fontSize:12, fontWeight:600, marginBottom:6 }}>Password</div>
            <input type="password" value={pass} autoComplete="current-password"
              onChange={function(e){ setPass(e.target.value); setErr(""); }}
              onKeyDown={function(e){ if(e.key==="Enter") doLogin(); }}
              placeholder="Enter password" style={inputStyle}
              onFocus={function(e){ e.target.style.borderColor="#2F5BEA"; }}
              onBlur={function(e){ e.target.style.borderColor="#D6DBE2"; }} />
          </label>

          {err && (
            <div style={{ background:"rgba(209,47,47,.08)", border:"1px solid rgba(209,47,47,.25)", borderRadius:10, padding:"10px 14px", marginBottom:16, fontFamily:FONT_T, color:"#B42020", fontSize:13 }}>{err}</div>
          )}

          <button onClick={doLogin} disabled={loading}
            style={{ width:"100%", background:loading?"rgba(47,91,234,.55)":"#2F5BEA", border:"none", borderRadius:999, padding:"16px", color:"#fff", fontFamily:FONT_D, fontSize:16, fontWeight:700, cursor:loading?"default":"pointer", boxShadow:loading?"none":"0 8px 24px rgba(47,91,234,.3)" }}>
            {loading ? "Signing in…" : "Sign In"}
          </button>
          <div style={{ textAlign:"center", marginTop:18, fontFamily:FONT_T, color:"#5B6270", fontSize:11 }}>
            DeliverFlow v{DF_VERSION} · Built by <span style={{ color:"#2F5BEA" }}>Sulaiman</span>
          </div>
        </div>
      )}
    </div>
    </div>
  );
}

// ============================================================
// SECTION 17B: LIVE DRIVER MAP
// Uses OpenStreetMap + Leaflet (free, no API key needed)
// ============================================================
// Where a driver is, in words. Live = the phone sent its place in the last 2 minutes.
function dfSpotState(s) {
  if (!s || !s.seen) return { key:"none", label:"Not used yet", tone:"grey" };
  var fresh = s.online && Date.now() - Date.parse(s.seen) < 120000;
  if (s.locState === "denied") return { key:"off", label:"Location blocked", tone:"red" };
  if (fresh && s.locState === "unavailable") return { key:"off", label:"No GPS signal", tone:"amber" };
  if (fresh && s.latitude && Date.now() - Date.parse(s.locatedAt) < 120000) return { key:"live", label:"Live", tone:"green" };
  return s.online ? { key:"seen", label:"Last seen", tone:"grey" } : { key:"out", label:"Signed out", tone:"grey" };
}
function LiveMapTab({ spots, orders }) {
  const mapRef = React.useRef(null);
  const mapInstanceRef = React.useRef(null);
  const markersRef = React.useRef({});
  const fitted = React.useRef(false);
  const [mapReady, setMapReady] = useState(false);
  const [mapFail, setMapFail] = useState(false);
  const [, tick] = useState(0);
  const COLORS = ["#2F5BEA","#08739A","#15803D","#6D45D9","#A86400","#D12F2F"];
  useDFSet();
  var list = DRIVERS.filter(function(d) { return d.status !== "inactive"; });

  useEffect(function() {
    var gone = false;
    if (!document.getElementById("leaflet-css")) {
      var link = document.createElement("link");
      link.id = "leaflet-css"; link.rel = "stylesheet"; link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }
    if (window.L) setMapReady(true);
    else {
      var script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.onload = function() { if (!gone) setMapReady(true); };
      script.onerror = function() { if (!gone) setMapFail(true); };
      document.head.appendChild(script);
    }
    var iv = setInterval(function() { tick(function(n) { return n + 1; }); }, 20000);
    return function() {
      gone = true; clearInterval(iv);
      if (mapInstanceRef.current) { try { mapInstanceRef.current.remove(); } catch (e) {} mapInstanceRef.current = null; markersRef.current = {}; }
    };
  }, []);

  useEffect(function() {
    if (!mapReady || !mapRef.current || mapInstanceRef.current) return;
    try {
      var L = window.L, map = L.map(mapRef.current, { zoomControl:true }).setView([29.3375, 47.9774], 10);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution:"© OpenStreetMap", maxZoom:18 }).addTo(map);
      mapInstanceRef.current = map;
      setTimeout(function() { if (mapInstanceRef.current === map) map.invalidateSize(); }, 300);
      tick(function(n) { return n + 1; });
    } catch (e) { setMapFail(true); }
  }, [mapReady]);

  // Runs on every draw, so pins also appear when the map loads after the drivers did.
  useEffect(function() {
    var map = mapInstanceRef.current, L = window.L;
    if (!map || !L) return;
    var pts = [];
    list.forEach(function(d, i) {
      var s = spots[d.id], st = dfSpotState(s), m = markersRef.current[d.id];
      if (!s || !s.latitude || !s.longitude) { if (m) { map.removeLayer(m); delete markersRef.current[d.id]; } return; }
      var at = [s.latitude, s.longitude], live = st.key === "live";
      pts.push(at);
      var txt = String(d.avatar || d.name || "").replace(/[^A-Za-z0-9\u0600-\u06FF]/g, "").slice(0, 2);
      var icon = L.divIcon({ className:"", iconSize:[38,38], iconAnchor:[19,19], html:'<div style="width:38px;height:38px;box-sizing:border-box;border-radius:50%;background:' + (live ? COLORS[i % COLORS.length] : "#6B7280") + ';opacity:' + (live ? 1 : .72) + ';display:flex;align-items:center;justify-content:center;border:3px solid #fff;box-shadow:0 2px 8px rgba(17,19,23,.3);font:700 12px sans-serif;color:#fff">' + txt + '</div>' });
      var pop = document.createElement("div"); // plain text only, never HTML from the database
      [d.name, st.label + (s.locatedAt ? " · " + dfWhen(s.locatedAt) : ""), s.area].filter(Boolean).forEach(function(t, k) { var x = document.createElement("div"); x.textContent = t; if (!k) x.style.fontWeight = "700"; pop.appendChild(x); });
      if (m) { m.setLatLng(at); m.setIcon(icon); m.setPopupContent(pop); }
      else markersRef.current[d.id] = L.marker(at, { icon:icon }).addTo(map).bindPopup(pop);
      markersRef.current[d.id].setZIndexOffset(live ? 1000 : 0); // a live driver is never hidden behind an old pin
    });
    if (pts.length && !fitted.current) { fitted.current = true; map.fitBounds(pts, { padding:[45,45], maxZoom:14 }); }
  });

  function show(id) { var m = markersRef.current[id], map = mapInstanceRef.current; if (m && map) { map.setView(m.getLatLng(), 15); m.openPopup(); if (mapRef.current.scrollIntoView) mapRef.current.scrollIntoView({ block:"center", behavior:"smooth" }); } }
  var liveN = list.filter(function(d) { return dfSpotState(spots[d.id]).key === "live"; }).length;
  return (
    <div style={{ padding:"0 16px 20px" }}>
      <div style={{ position:"relative", isolation:"isolate", height:mapFail ? 0 : 360, borderRadius:16, overflow:"hidden", background:"#DDE3EB", marginBottom:12 }}>
        <div ref={mapRef} style={{ position:"absolute", inset:0 }} />
      </div>
      {mapFail && <div style={DF_CARD}><DFSmall>The map picture could not load. Driver locations are still listed below.</DFSmall></div>}
      <DFSmall style={{ margin:"0 2px 10px" }}>{liveN ? liveN + " live now. " : "Nobody is live now. "}A phone sends its place only while DeliverFlow is open on the screen. Grey pins show the last known place.</DFSmall>
      {list.map(function(d) {
        var s = spots[d.id] || {}, st = dfSpotState(spots[d.id]), veh = dfVehToday(d.id), has = s.latitude && s.longitude;
        var mine = (orders || []).filter(function(o) { return o.driverId === d.id && dfIsTodayOrder(o); }), done = mine.filter(function(o) { return o.status === "delivered"; }).length;
        return (
          <div key={d.id} style={DF_CARD}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}><DFFace text={d.avatar} size={36} /><div style={{ flex:1, minWidth:0 }}><DFStrong>{d.name}</DFStrong><DFSmall>{veh ? veh.label : "No vehicle chosen today"}</DFSmall></div><DFMini tone={st.tone}>{st.label}</DFMini></div>
            <div style={{ marginTop:10 }}>
              <DFSmall color="#111317">{has ? "Location: " + (s.area || "on the map") + (s.locatedAt ? ", " + dfWhen(s.locatedAt) : ", time not recorded") : "No location received yet"}</DFSmall>
              {s.seen && <DFSmall>App last open: {dfWhen(s.seen)}</DFSmall>}
              {mine.length > 0 && <DFSmall>{done} of {mine.length} delivered today</DFSmall>}
              {st.key === "off" && s.locState === "denied" && <DFSmall color="#A3261B">Ask {d.name} to allow Location for DeliverFlow in the phone settings.</DFSmall>}
            </div>
            {has && <div style={{ display:"flex", gap:8, marginTop:10 }}>{!mapFail && <DFBtn small kind="soft" onClick={function() { show(d.id); }}>Show on map</DFBtn>}<a href={"https://www.google.com/maps?q=" + Number(s.latitude) + "," + Number(s.longitude)} target="_blank" rel="noopener noreferrer" style={{ minHeight:40, display:"inline-flex", alignItems:"center", padding:"0 14px", borderRadius:12, background:"#EEF1F5", color:"#111317", fontFamily:DF_F, fontSize:13, fontWeight:700, textDecoration:"none" }}>Google Maps</a></div>}
          </div>
        );
      })}
    </div>
  );
}

// ============================================================
// SECTION 17: ADMIN APP COMPONENTS
// Lines: AdminHistoryTab, AdminVehiclesTab, AdminCivilIdTab
// Lines: DateFilterBar, AdminApp (main admin shell)
// ============================================================
/*  Admin App  */
/*  Admin: Vehicles & Expenses Tab  */
const EXPENSE_TYPES = ["Fuel","Parking","Toll","Car Wash","Maintenance","Other"];

function AdminHistoryTab({ history }) {
  const [selectedDay, setSelectedDay] = useState(null);
  const [expandedDriver, setExpandedDriver] = useState(null);

  if (!history || history.length === 0) {
    return (
      <div style={{ padding:"40px 24px", textAlign:"center" }}>
        <div style={{ fontSize:40, marginBottom:12 }}>📋</div>
        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:16, fontWeight:700, marginBottom:8 }}>No History Yet</div>
        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:13, lineHeight:1.6 }}>
          Driver history is saved automatically at the end of each day.
          Upload today's PDF to start.
        </div>
      </div>
    );
  }

  var day = selectedDay || history[0];

  return (
    <div style={{ padding:"0 16px 80px" }}>
      <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:15, fontWeight:700, marginBottom:4 }}>Driver History</div>
      <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:12, marginBottom:16 }}>Daily performance records — last {history.length} day{history.length!==1?"s":""}</div>

      {/* Day selector */}
      <div style={{ display:"flex", gap:8, overflowX:"auto", marginBottom:16, paddingBottom:4 }}>
        {history.map(function(h) {
          var isSelected = h.timestamp === day.timestamp;
          return (
            <button key={h.timestamp} onClick={function() { setSelectedDay(h); setExpandedDriver(null); }}
              style={{ background:isSelected?"#2F5BEA":"rgba(17,19,23,.066)", border:isSelected?"none":"1px solid rgba(17,19,23,.11)", borderRadius:12, padding:"8px 14px", cursor:"pointer", flexShrink:0 }}>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:12, fontWeight:700 }}>{h.date}</div>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:isSelected?"rgba(17,19,23,.9)":"rgba(17,19,23,.575)", fontSize:10, marginTop:2 }}>{h.drivers.length} drivers</div>
            </button>
          );
        })}
      </div>

      {/* Day summary row */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8, marginBottom:14 }}>
        {(function() {
          var totalDel = day.drivers.reduce(function(a,d) { return a+d.delivered; }, 0);
          var totalCan = day.drivers.reduce(function(a,d) { return a+d.cancelled; }, 0);
          var totalCash = day.drivers.reduce(function(a,d) { return a+d.cashCollected; }, 0);
          var totalComm = day.drivers.reduce(function(a,d) { return a+(d.commissionEarned?d.commissionAmount:0); }, 0);
          return [
            [totalDel, "Delivered", "#0B7A54"],
            [totalCan, "Cancelled", "#D12F2F"],
            [fmt(totalCash), "Cash", "#A86400"],
            [fmt(totalComm), "Commission", "#08739A"],
          ].map(function(item) {
            return (
              <div key={item[1]} style={{ background:item[2]+"12", border:"1px solid "+item[2]+"25", borderRadius:12, padding:"10px 8px", textAlign:"center" }}>
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:item[2], fontSize:16, fontWeight:800 }}>{item[0]}</div>
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:10, marginTop:2 }}>{item[1]}</div>
              </div>
            );
          });
        })()}
      </div>

      {/* Per-driver cards */}
      {day.drivers.map(function(d) {
        var isExp = expandedDriver === d.id;
        return (
          <div key={d.id} style={{ background:"#FFFFFF", border:"1px solid rgba(17,19,23,.088)", borderRadius:16, marginBottom:10, overflow:"hidden" }}>
            {/* Header row */}
            <div onClick={function() { setExpandedDriver(isExp ? null : d.id); }}
              style={{ padding:"12px 14px", display:"flex", alignItems:"center", gap:10, cursor:"pointer" }}>
              <div style={{ width:40, height:40, borderRadius:"50%", background:"#2F5BEA", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:14, fontWeight:800, color:"#fff", flexShrink:0 }}>{d.avatar}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:14, fontWeight:700 }}>{d.name}</div>
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, marginTop:2 }}>
                  {d.totalAssigned} assigned   {d.delivered} delivered   {d.successRate}% success
                </div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#0B7A54", fontSize:13, fontWeight:700 }}>{fmt(d.cashCollected)}</div>
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.5)", fontSize:10 }}>Cash collected</div>
              </div>
              <span style={{ color:"rgba(17,19,23,.5)", fontSize:12, marginLeft:4 }}>{isExp ? "^" : "v"}</span>
            </div>

            {/* Expanded detail */}
            {isExp && (
              <div style={{ borderTop:"1px solid rgba(17,19,23,.066)", padding:"12px 14px", background:"rgba(17,19,23,.052)" }}>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:12 }}>
                  {[
                    ["Total Assigned",   d.totalAssigned,  "#fff"],
                    ["Delivered",        d.delivered,       "#0B7A54"],
                    ["Cancelled",        d.cancelled,       "#D12F2F"],
                    ["Postponed",        d.postponed,       "#6D45D9"],
                    ["Pending (undelivered)", d.pending,    "#A86400"],
                    ["Exchange Orders",  d.exchange,        "#5B6270"],
                  ].map(function(row) {
                    return (
                      <div key={row[0]} style={{ background:"#FFFFFF", borderRadius:10, padding:"8px 10px" }}>
                        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:row[2], fontSize:16, fontWeight:800 }}>{row[1]}</div>
                        <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:10, marginTop:2 }}>{row[0]}</div>
                      </div>
                    );
                  })}
                </div>

                {/* Financial summary */}
                <div style={{ background:"#FFFFFF", borderRadius:12, padding:"12px 14px", marginBottom:8 }}>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.8)", fontSize:10, textTransform:"uppercase", letterSpacing:1, marginBottom:8 }}>Financial Summary</div>
                  {[
                    ["Cash Collected (COD)", fmt(d.cashCollected), "#A86400"],
                    ["Commission", d.commissionEarned ? fmt(d.commissionAmount) : "Not earned", d.commissionEarned ? "#0B7A54" : "#5B6270"],
                    ["Vehicle Expenses", d.vehicleExpenses > 0 ? "- " + fmt(d.vehicleExpenses) : "None", d.vehicleExpenses > 0 ? "#D12F2F" : "#5B6270"],
                    ["Net Amount", fmt(d.netAmount), "#08739A"],
                  ].map(function(row) {
                    return (
                      <div key={row[0]} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
                        <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.8)", fontSize:12 }}>{row[0]}</span>
                        <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:row[2], fontSize:13, fontWeight:700 }}>{row[1]}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Expense breakdown */}
                {d.vehicleExpenses > 0 && (
                  <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                    {Object.keys(d.expenseBreakdown).map(function(type) {
                      return (
                        <span key={type} style={{ background:"rgba(209,47,47,.1)", border:"1px solid rgba(209,47,47,.2)", borderRadius:20, padding:"3px 10px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#FCA5A5", fontSize:11 }}>
                          {type}: {fmt(d.expenseBreakdown[type])}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}


function DriverOrderManager({ driverId, driverName, orders, onRemoveOrder }) {
  const [open, setOpen] = React.useState(false);
  const [selected, setSelected] = React.useState(new Set());
  const dOrders = (orders||[]).filter(function(o){ return o.driverId === driverId; });
  if (dOrders.length === 0) return null;

  function toggleAll() {
    if (selected.size === dOrders.length) { setSelected(new Set()); }
    else { setSelected(new Set(dOrders.map(function(o){ return o.id||o.invoiceNo; }))); }
  }

  function removeSelected() {
    if (selected.size === 0) return;
    selected.forEach(function(id){ if(onRemoveOrder) onRemoveOrder(id); });
    setSelected(new Set());
  }

  return (
    <div style={{ marginTop:10, marginBottom:4 }}>
      <button onClick={function(){ setOpen(function(p){return !p;}); setSelected(new Set()); }}
        style={{ width:"100%", background:"rgba(17,19,23,.055)", border:"1px solid rgba(17,19,23,.11)", borderRadius:10, padding:"8px 12px", display:"flex", justifyContent:"space-between", alignItems:"center", cursor:"pointer" }}>
        <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.9)", fontSize:12 }}>Manage Orders ({dOrders.length})</span>
        <span style={{ color:"rgba(17,19,23,.5)", fontSize:11 }}>{open?"^":"v"}</span>
      </button>
      {open && (
        <div style={{ background:"rgba(17,19,23,.07)", borderRadius:"0 0 10px 10px", padding:"10px 12px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
            <button onClick={toggleAll} style={{ background:"none", border:"1px solid rgba(17,19,23,.195)", borderRadius:6, padding:"3px 10px", color:"rgba(17,19,23,.8)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:11, cursor:"pointer" }}>
              {selected.size === dOrders.length ? "Deselect All" : "Select All"}
            </button>
            {selected.size > 0 && (
              <button onClick={removeSelected}
                style={{ background:"rgba(209,47,47,.15)", border:"1px solid rgba(209,47,47,.3)", borderRadius:6, padding:"3px 10px", color:"#D12F2F", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:11, fontWeight:600, cursor:"pointer" }}>
                Remove ({selected.size})
              </button>
            )}
          </div>
          <div style={{ maxHeight:200, overflowY:"auto" }}>
            {dOrders.map(function(o) {
              var oid = o.id||o.invoiceNo;
              var isChk = selected.has(oid);
              var sc = STATUS_CFG[o.status] || STATUS_CFG.pending;
              return (
                <div key={oid} onClick={function(){ setSelected(function(prev){ var n=new Set(prev); if(n.has(oid)){n.delete(oid);}else{n.add(oid);} return n; }); }}
                  style={{ display:"flex", alignItems:"center", gap:8, padding:"6px 4px", borderBottom:"1px solid rgba(17,19,23,.044)", cursor:"pointer" }}>
                  <div style={{ width:16, height:16, borderRadius:3, border:"1.5px solid "+(isChk?"#D12F2F":"rgba(17,19,23,.35)"), background:isChk?"#D12F2F":"transparent", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center" }}>
                    {isChk && <span style={{ color:"#111317", fontSize:10, fontWeight:700 }}>x</span>}
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:11, fontWeight:500, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{o.customer}</div>
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.5)", fontSize:10 }}>#{o.invoiceNo} - {fmt(o.total)}</div>
                  </div>
                  <span style={{ background:sc.bg, color:sc.color, borderRadius:10, padding:"1px 7px", fontSize:9, fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:600, flexShrink:0 }}>{sc.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}



function DateFilterBar({ orders, selectedDate, onSetSelectedDate }) {
  var dateCounts = {};
  orders.forEach(function(o) {
    var d = o.assignedDate || o.date || "";
    if (d) dateCounts[d] = (dateCounts[d] || 0) + 1;
  });
  var dates = Object.keys(dateCounts).sort(function(a, b) {
    var pa = a.split("/"), pb = b.split("/");
    return new Date(parseInt(pb[2]),parseInt(pb[1])-1,parseInt(pb[0])) - new Date(parseInt(pa[2]),parseInt(pa[1])-1,parseInt(pa[0]));
  });

  function parseDate(d) {
    var p = d.split("/");
    if (p.length !== 3) return null;
    return new Date(parseInt(p[2]), parseInt(p[1])-1, parseInt(p[0]));
  }
  function dateLabel(d) {
    var dt = parseDate(d); if (!dt) return d;
    var today = new Date(); today.setHours(0,0,0,0);
    var yesterday = new Date(today); yesterday.setDate(today.getDate()-1);
    if (dt.toDateString() === today.toDateString()) return "Today";
    if (dt.toDateString() === yesterday.toDateString()) return "Yesterday";
    // Format: "26 Mar, Thu" — clear and unambiguous
    var day = dt.getDate();
    var mon = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][dt.getMonth()];
    var wday = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][dt.getDay()];
    return day + " " + wday + " " + mon;  // "27 Sat Mar"
  }
  function isSelected(d) {
    var dt = parseDate(d); if (!dt) return false;
    return dt.toDateString() === selectedDate;
  }
  var allSel = !selectedDate || !dates.some(isSelected);

  return (
    <div style={{ display:"flex", gap:6, flexWrap:"nowrap", overflowX:"auto", padding:"8px 14px", background:"rgba(17,19,23,.022)", borderBottom:"1px solid rgba(17,19,23,.066)", WebkitOverflowScrolling:"touch" }}>
      <button onClick={function(){ onSetSelectedDate(null); }}
        style={{ flexShrink:0, background:allSel?"rgba(47,91,234,.2)":"rgba(17,19,23,.066)", border:allSel?"1.5px solid #3D6BF0":"1px solid rgba(17,19,23,.11)", borderRadius:20, padding:"5px 12px", cursor:"pointer" }}>
        <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:allSel?"#2F5BEA":"rgba(17,19,23,.8)", fontSize:12, fontWeight:allSel?700:400 }}>All</span>
      </button>
      {dates.map(function(d) {
        var sel = isSelected(d);
        return (
          <button key={d} onClick={function(){ var dt=parseDate(d); if(dt) onSetSelectedDate(dt.toDateString()); }}
            style={{ flexShrink:0, background:sel?"rgba(8,115,154,.2)":"rgba(17,19,23,.066)", border:sel?"1.5px solid #08739A":"1px solid rgba(17,19,23,.11)", borderRadius:20, padding:"5px 12px", cursor:"pointer", display:"flex", alignItems:"center", gap:5 }}>
            <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:sel?"#08739A":"rgba(17,19,23,.9)", fontSize:12, fontWeight:sel?700:400 }}>{dateLabel(d)}</span>
            <span style={{ background:sel?"rgba(8,115,154,.3)":"rgba(17,19,23,.11)", borderRadius:20, padding:"1px 6px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:sel?"#08739A":"rgba(17,19,23,.65)", fontSize:10 }}>{dateCounts[d]}</span>
          </button>
        );
      })}
    </div>
  );
}

// ── Admin: Civil ID Records Tab ───────────────────────────────────────────────
function AdminCivilIdTab() {
  const [records, setRecords]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search,  setSearch]    = useState("");
  const [copied,  setCopied]    = useState("");

  useEffect(function() {
    setLoading(true);
    dbLoadCivilIds().then(function(rows) {
      setRecords(rows);
      setLoading(false);
    });
  }, []);

  function copyText(text, key) {
    try { navigator.clipboard.writeText(text); } catch(e) {}
    setCopied(key);
    setTimeout(function(){ setCopied(""); }, 1500);
  }

  var filtered = records.filter(function(r) {
    var q = search.toLowerCase();
    if (!q) return true;
    return (r.invoice_no||"").toLowerCase().includes(q) ||
           (r.full_name||"").toLowerCase().includes(q) ||
           (r.civil_id_number||"").includes(q) ||
           (r.driver_name||"").toLowerCase().includes(q) ||
           (r.online_order_no||"").includes(q);
  });

  return (
    <div style={{ padding:"0 16px 80px" }}>
      <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:15, fontWeight:700, marginBottom:4 }}>🪪 Civil ID Records</div>
      <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:12, marginBottom:14 }}>
        Customer Civil IDs collected at delivery — {records.length} total
      </div>

      {/* Search */}
      <input
        type="text" value={search}
        onChange={function(e){ setSearch(e.target.value); }}
        placeholder="🔍 Search by name, Civil ID, invoice..."
        style={{ width:"100%", boxSizing:"border-box", background:"rgba(17,19,23,.077)", border:"1px solid rgba(17,19,23,.156)", borderRadius:12, padding:"11px 14px", color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:13, outline:"none", marginBottom:14 }}
      />

      {loading ? (
        <div style={{ textAlign:"center", color:"rgba(17,19,23,.5)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", padding:40 }}>Loading…</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign:"center", color:"rgba(17,19,23,.5)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", padding:40 }}>
          {search ? "No records match your search" : "No Civil ID records yet"}
        </div>
      ) : filtered.map(function(r) {
        var cardKey = r.invoice_no;
        return (
          <div key={cardKey} style={{ background:"#FFFFFF", border:"1px solid rgba(8,115,154,.15)", borderRadius:14, padding:14, marginBottom:10 }}>
            {/* Header row */}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
              <div>
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:14, fontWeight:700 }}>{r.full_name}</div>
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, marginTop:2 }}>
                  Driver: {r.driver_name}   ·   {r.delivered_date}
                </div>
              </div>
              <div style={{ background:"rgba(8,115,154,.12)", border:"1px solid rgba(8,115,154,.25)", borderRadius:20, padding:"3px 10px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#08739A", fontSize:11, fontWeight:600, flexShrink:0, marginLeft:8 }}>
                🪪 Verified
              </div>
            </div>

            {/* Civil ID number — tappable to copy */}
            <div
              onClick={function(){ copyText(r.civil_id_number, cardKey + "_cid"); }}
              style={{ background:"rgba(17,19,23,.087)", borderRadius:10, padding:"10px 14px", marginBottom:8, cursor:"pointer", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div>
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:10, marginBottom:2 }}>CIVIL ID NUMBER</div>
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#08739A", fontSize:16, fontWeight:700, letterSpacing:2 }}>{r.civil_id_number}</div>
              </div>
              <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color: copied===cardKey+"_cid" ? "#0B7A54" : "rgba(17,19,23,.5)", fontSize:11 }}>
                {copied===cardKey+"_cid" ? "✓ Copied" : "Tap to copy"}
              </div>
            </div>

            {/* Order info */}
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              <div style={{ background:"rgba(47,91,234,.08)", borderRadius:8, padding:"5px 10px" }}>
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:9 }}>INVOICE</div>
                <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#2F5BEA", fontSize:12, fontWeight:600 }}>#{r.invoice_no}</div>
              </div>
              {r.online_order_no && (
                <div style={{ background:"rgba(8,115,154,.08)", borderRadius:8, padding:"5px 10px" }}>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:9 }}>ONLINE ORDER</div>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#08739A", fontSize:12, fontWeight:600 }}>#{r.online_order_no}</div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function AdminApp({ user, orders, transfers, adminNotifs, onMarkNotifRead, onClearNotifs, expenses, onAddExpense, onOrdersAdd, onStatusUpdate, onApproveTransfer, onRejectTransfer, driverSpots, onDriverSaved, onClearData, onClearCollected, onRemoveOrderAdmin, onEditOrder, saveStatus, dbConnected, syncing, onlineDrivers, activeDrivers, clearConfirm, onConfirmClear, onCancelClear, history, selectedDate, onSetSelectedDate, onLogout, onOrdersRefresh }) {
  const [tab, setTab] = useState(function() { return dfTakeOpenParam("alerts") ? "notifs" : "upload"; });
  const lateDrivers = useLateDrivers(); // v5.5
  const lateCount = (lateDrivers || []).filter(function(r) { return r.late; }).length;
  useEffect(function() {
    if (!dfPushSupported()) return;
    function onMsg(e) { if (e.data && e.data.df === "open" && e.data.kind === "admin") setTab("notifs"); }
    navigator.serviceWorker.addEventListener("message", onMsg);
    return function() { navigator.serviceWorker.removeEventListener("message", onMsg); };
  }, []);
  const isDesktop = useIsDesktop();
  const [toast, setToast] = useState(null);
  const [filterDate, setFilterDate] = useState("all");
  const [alertStoreFilter, setAlertStoreFilter] = useState("all");
  const [alertKind, setAlertKind] = useState("all");
  const DFS = useDFSet(); // v5.6
  const contentRef = useRef(null);
  useEffect(function() { if (contentRef.current) contentRef.current.scrollTop = 0; }, [tab]);
  // Filter orders by selected date
  var filteredOrders = orders.filter(function(o) {
    var od = o.assignedDate || o.date || "";
    var parts = od.split("/");
    if (parts.length === 3) {
      var oDate = new Date(parseInt(parts[2]), parseInt(parts[1])-1, parseInt(parts[0]));
      if (selectedDate === "all7") {
        // Last 7 days
        return oDate.getTime() >= Date.now() - 7*24*60*60*1000;
      }
      return oDate.toDateString() === (selectedDate || new Date().toDateString());    }
    return false;
  });

  function showToast(msg) { setToast({ msg, ttype:"success" }); setTimeout(function() { setToast(null); }, 3000); }

  function handleOrdersAssign(parsedOrders, driverId) {
    var assignedDate = (function(){
      var d = new Date();
      return d.getDate() + "/" + (d.getMonth()+1) + "/" + d.getFullYear();
    })();
    onOrdersAdd(parsedOrders.map(function(o){ return { ...o, driverId, assignedDate }; }));
    // Auto-switch date filter to today so newly assigned orders are visible
    onSetSelectedDate(new Date().toDateString());
  }

  const pendingTransfers = transfers.filter(t => t.status === "pending");
  const unreadNotifs     = adminNotifs.filter(n => !n.read).length;
  const unreadHelp       = adminNotifs.filter(n => !n.read && n.notifType === "help").length;

  var _adminDate = new Date().toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" });
  var adminTop = (
    <DFTopBar sub="Admin" live={syncing ? "sync" : (dbConnected ? "live" : null)}
      right={<React.Fragment>
        <DFLiveClock />
        <DFRoundButton icon="logout" dark size={40} label="Sign out" onClick={onLogout} />
      </React.Fragment>} />
  );
  var presence = (
    <div className="df-noscroll" style={{ display:"flex", gap:6, overflowX:"auto" }}>
      {DRIVERS.filter(function(d){ return d.status !== "inactive"; }).map(function(d) {
        var isOnline = onlineDrivers && onlineDrivers[d.id];
        var isActive = activeDrivers && activeDrivers[d.id];
        return (
          <div key={d.id} style={{ display:"flex", alignItems:"center", gap:6, flexShrink:0, background:"#FFFFFF", borderRadius:999, height:32, padding:"0 12px 0 10px" }}>
            <span className={isOnline && isActive ? "df-live" : ""} style={{ width:8, height:8, borderRadius:"50%", background:isOnline ? "#1E9E5A" : "#B8BFCA" }} />
            <span style={{ fontFamily:DF_F, color:isOnline ? "#136C3A" : "#5B6270", fontSize:12, fontWeight:600 }}>{d.name}</span>
          </div>
        );
      })}
    </div>
  );

  return (
    <div style={{ maxWidth:isDesktop?1280:430, margin:"0 auto", background:"#F2F4F7", height:"100dvh", display:"flex", flexDirection:"column", position:"relative", isolation:"isolate", width:"100%", overflow:"hidden" }}>

      {/* Clear Day Confirm Modal */}
      {clearConfirm && (
        <div style={{ position:"fixed", inset:0, background:"rgba(17,19,23,.55)", zIndex:9999, display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
          <div style={{ background:"#FFFFFF", borderRadius:24, padding:28, maxWidth:320, width:"100%", border:"1px solid rgba(209,47,47,.2)" }}>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:18, fontWeight:800, marginBottom:8 }}>Clear Day?</div>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.725)", fontSize:14, marginBottom:24, lineHeight:1.6 }}>
              This will delete today’s orders and transfers. Expenses, vehicles and drivers are kept.
            </div>
            <div style={{ display:"flex", gap:12 }}>
              <button onClick={onCancelClear} style={{ flex:1, background:"rgba(17,19,23,.088)", border:"none", borderRadius:12, padding:13, color:"#111317", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:700, fontSize:14, cursor:"pointer" }}>Cancel</button>
              <button onClick={onConfirmClear} style={{ flex:1, background:"linear-gradient(135deg,#D12F2F,#B42020)", border:"none", borderRadius:12, padding:13, color:"#fff", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:700, fontSize:14, cursor:"pointer" }}>Yes, Clear</button>
            </div>
          </div>
        </div>
      )}
      {toast && <Toast msg={toast.msg} toastKind={toast.ttype} />}

      <style>{DF_UI_CSS}</style>
      {(function(){
        var inSet = tab === "settings" || DF_SET_PAGES.indexOf(tab) !== -1;
        var NAV = [
          { id:"upload", label:"Upload",   icon:"upload" },
          { id:"orders", label:"Orders",   icon:"box" },
          { id:"notifs", label:unreadHelp > 0 ? "SOS!" : "Alerts", icon:"bell", badge:unreadNotifs + lateCount },
          { id:"map",    label:"Live map", icon:"pin" },
          { id:"settings", label:"Settings", icon:"settings", badge:pendingTransfers.length + dfExpiring().length, badgeTone:"blue" },
        ];
        return (
          <DFFloatNav items={NAV} active={inSet ? "settings" : tab} onPick={setTab} />
        );
      })()}

      {/* ── Content (scrolls under the floating bar) ── */}
      <div ref={contentRef} style={{ flex:1, overflowY:"auto", display:"flex", flexDirection:"column", WebkitOverflowScrolling:"touch" }}>
        {tab !== "orders" && (function(){
          var T = {
            upload:    { kicker:"", title:"" },
            notifs:    { kicker:"Real-time updates from drivers", title:"Alerts" },
            civilids:  { kicker:"Collected at delivery", title:"Civil IDs" },
            settings:  { kicker:"Company, drivers and vehicles", title:"Settings" },
            company:   { kicker:"Name, logo and contact details", title:"Company" },
            drivers:   { kicker:"Details, papers and passwords", title:"Drivers" },
            vehicles:  { kicker:"Expenses for each vehicle", title:"Vehicles" },
            logins:    { kicker:"Admin and store passwords", title:"Office logins" },
            map:       { kicker:"Where your drivers are", title:"Live map" },
            history:   { kicker:"Past days", title:"History" },
            transfers: { kicker:"Review driver transfer requests", title:"Transfers" },
          }[tab] || {};
          return <DFHero topBar={adminTop} kicker={T.kicker} title={T.title} tail={tab === "upload" || tab === "notifs"} />;
        })()}

        <div style={{ display:"flex", flexDirection:"column", flex:1, paddingTop:4, paddingBottom: tab==="orders" ? 0 : 110 }}>
        {DF_SET_PAGES.indexOf(tab) !== -1 && <div style={{ padding:"0 16px 12px" }}><DFPillButton onClick={function() { setTab("settings"); }}>‹ Settings</DFPillButton></div>}
        {(tab==="upload" || tab==="notifs") && <DFAlertSetup user={user} />}
        {(tab==="settings" || tab==="notifs") && <DFExpiring onOpen={setTab} />}
        {(tab==="upload" || tab==="notifs") && <DFLateDrivers rows={lateDrivers} onlyLate={tab==="upload"} />}
        {tab==="upload" && <AdminUploadTab allOrders={orders} onOrdersParsed={handleOrdersAssign} onAssignDriver={() => {}} onStatusUpdate={onStatusUpdate} onOrdersRefresh={onOrdersRefresh} />}
        {tab==="orders" && <AdminOrdersTab orders={filteredOrders} onStatusUpdate={onStatusUpdate} onRemoveOrder={onRemoveOrderAdmin} onEditOrder={onEditOrder}
          allOrders={orders} selectedDate={selectedDate} onSetSelectedDate={onSetSelectedDate} topBar={adminTop} presence={presence} />}

        {/*  Notifications Tab  */}
        {tab==="notifs" && (function(){
          var _today = new Date().toDateString();
          var _yest  = new Date(Date.now()-86400000).toDateString();
          function _dayLabel(d) {
            if (d === _today) return "Today";
            if (d === _yest) return "Yesterday";
            return new Date(d).toLocaleDateString("en-KW",{weekday:"short",day:"numeric",month:"short"});
          }
          var _days = [...new Set(adminNotifs.map(function(n){ return n.time ? new Date(n.time).toDateString() : null; }).filter(Boolean))];
          var _base = adminNotifs
            .filter(function(n){ return filterDate === "all" || (n.time && new Date(n.time).toDateString() === filterDate); })
            .filter(function(n){ return alertStoreFilter === "all" || n.store === alertStoreFilter; });
          function _kindOf(n){ return n.notifType === "help" ? "help" : n.notifType; }
          var _cnt = { all:_base.length, unread:0, delivered:0, postponed:0, cancelled:0, help:0 };
          _base.forEach(function(n){ if (!n.read) _cnt.unread++; var k=_kindOf(n); if (_cnt[k] !== undefined) _cnt[k]++; });
          var _list = _base.filter(function(n){
            if (alertKind === "all") return true;
            if (alertKind === "unread") return !n.read;
            return _kindOf(n) === alertKind;
          });
          var _groups = [];
          _list.forEach(function(n){
            var d = n.time ? new Date(n.time).toDateString() : "Earlier";
            var g = _groups.find(function(x){ return x.day === d; });
            if (!g) { g = { day:d, items:[] }; _groups.push(g); }
            g.items.push(n);
          });
          var _ICON = { delivered:"check", postponed:"history", cancelled:"close", help:"help" };
          var _TILE = { help:{ bg:"#FDE2E0", fg:"#A3261B" } };
          var _stores = ["all","Trikart Online","Webstore Online","ReStore Online","GadgetPro Online"];
          var _tabs = [
            { id:"all", label:"All", count:_cnt.all },
            { id:"unread", label:"Unread", count:_cnt.unread },
            { id:"delivered", label:"Delivered", count:_cnt.delivered },
            { id:"postponed", label:"Postponed", count:_cnt.postponed },
            { id:"cancelled", label:"Cancelled", count:_cnt.cancelled },
          ];
          if (_cnt.help > 0) _tabs.push({ id:"help", label:"SOS", count:_cnt.help });
          var _kpis = [
            ["Unread", _cnt.unread, "#2546C4"],
            ["Delivered", _cnt.delivered, DF_CHIP.delivered.fg],
            ["Postponed", _cnt.postponed, DF_CHIP.postponed.fg],
            [_cnt.help > 0 ? "SOS" : "Cancelled", _cnt.help > 0 ? _cnt.help : _cnt.cancelled, DF_CHIP.cancelled.fg],
          ];
          return (
            <div style={{ padding:"0 16px 120px" }}>
              <div style={{ marginBottom:10 }}>
                <DFDropdowns items={[
                  { key:"date", title:"Date", value: filterDate === "all" ? "All days" : _dayLabel(filterDate),
                    options:[{ label:"All days", value:"all", count:adminNotifs.length }].concat(_days.map(function(d){
                      return { label:_dayLabel(d), value:d, count:adminNotifs.filter(function(n){ return n.time && new Date(n.time).toDateString() === d; }).length };
                    })),
                    onPick:function(v){ setFilterDate(v); } },
                  { key:"store", title:"Store", value: alertStoreFilter === "all" ? "All stores" : String(alertStoreFilter).replace(" Online",""),
                    options:_stores.map(function(s){ return { label: s === "all" ? "All stores" : s.replace(" Online",""), value:s }; }),
                    onPick:function(v){ setAlertStoreFilter(v); } },
                ]} />
              </div>

              <div style={{ marginBottom:10 }}>
                <DFTabs tabs={_tabs} active={alertKind} onPick={setAlertKind} />
              </div>

              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10, gap:10 }}>
                <span style={{ fontFamily:DF_F, fontSize:13, color:"#4A505C" }}>
                  {adminNotifs.length === 0 ? "No alerts yet. Driver updates will show here." : "Showing " + _list.length + " alert" + (_list.length === 1 ? "" : "s")}
                </span>
                {_cnt.unread > 0 && (
                  <button onClick={onClearNotifs} style={{ background:"#FFFFFF", border:"none", borderRadius:999, padding:"8px 14px", fontFamily:DF_F, fontSize:12, fontWeight:700, color:"#2546C4", cursor:"pointer", display:"flex", alignItems:"center", gap:6 }}>
                    <DFIcon name="check" size={14} color="#2546C4" /> Mark all read
                  </button>
                )}
              </div>

              {adminNotifs.length > 0 && _list.length === 0 && (
                <div style={{ background:"#FFFFFF", borderRadius:22, padding:"32px 16px", textAlign:"center", fontFamily:DF_F, fontSize:14, color:"#4A505C" }}>No alerts match these filters</div>
              )}

              {_groups.map(function(g){
                return (
                  <div key={g.day} style={{ marginBottom:14 }}>
                    <div style={{ fontFamily:DF_F, fontSize:12, fontWeight:700, color:"#4A505C", textTransform:"uppercase", letterSpacing:".04em", margin:"4px 2px 8px" }}>
                      {g.day === "Earlier" ? "Earlier" : _dayLabel(g.day)} · {g.items.length}
                    </div>
                    <div className="df-alert-grid">
                      {g.items.map(function(n){
                        var isHelp = n.notifType === "help";
                        var k = _kindOf(n);
                        var tile = _TILE[k] || DF_CHIP[k] || DF_CHIP.pending;
                        return (
                          <div key={n.id} role="button" tabIndex={0} className="df-card"
                            onClick={function(){ onMarkNotifRead(n.id); }}
                            onKeyDown={function(e){ if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onMarkNotifRead(n.id); } }}
                            title={n.read ? "Seen" : "New: tap to mark as seen"}
                            style={{ position:"relative", overflow:"hidden", background: isHelp ? "#FFF5F4" : (n.read ? "#FFFFFF" : "#F3F6FF"), borderRadius:20, padding:"14px 14px 14px " + (n.read ? 14 : 18) + "px", cursor:"pointer",
                              boxShadow: n.read ? "0 1px 3px rgba(20,40,90,.05)" : "0 0 0 1.5px " + (isHelp ? "#F0A49C" : "#AFC2F7") + ", 0 4px 14px rgba(20,40,90,.07)" }}>
                            {!n.read && <span aria-hidden="true" style={{ position:"absolute", left:0, top:0, bottom:0, width:5, background: isHelp ? "#D12F2F" : "#2F5BEA" }} />}
                            <div style={{ display:"flex", gap:12, alignItems:"flex-start" }}>
                              <div style={{ width:44, height:44, borderRadius:14, background:tile.bg, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                                <DFIcon name={_ICON[k] || "bell"} size={22} color={tile.fg} />
                              </div>
                              <div style={{ flex:1, minWidth:0 }}>
                                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:8 }}>
                                  <span style={{ fontFamily:DF_F, fontSize:15, fontWeight:n.read ? 600 : 800, color:n.read ? "#3A404B" : "#111317", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                                    {isHelp ? (n.driver || "Driver") + " needs help" : (n.customer || "Customer")}
                                  </span>
                                  <span style={{ display:"flex", alignItems:"center", gap:6, flexShrink:0 }}>
                                    <span style={{ fontFamily:DF_F, fontSize:11, color:"#6B7280", whiteSpace:"nowrap" }}>{smartTime(n.time)}</span>
                                    {!n.read
                                      ? <span aria-label="Unread" style={{ background: isHelp ? "#D12F2F" : "#2F5BEA", color:"#FFFFFF", borderRadius:999, padding:"2px 8px", fontFamily:DF_F, fontSize:10, fontWeight:800, letterSpacing:".04em" }}>NEW</span>
                                      : <span aria-label="Seen" style={{ display:"flex", alignItems:"center", gap:3, color:"#9AA1AC", fontFamily:DF_F, fontSize:10.5, fontWeight:600 }}><DFIcon name="check" size={12} color="#9AA1AC" />Seen</span>}
                                  </span>
                                </div>
                                <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:4, flexWrap:"wrap" }}>
                                  <DFChip k={isHelp ? "cancelled" : k} label={isHelp ? "SOS" : undefined} small />
                                  <span style={{ fontFamily:DF_F, fontSize:12, color:"#4A505C" }}>#{n.orderId}{n.store ? " · " + String(n.store).replace(" Online","") : ""}</span>
                                </div>
                                {isHelp ? (
                                  n.note && <div style={{ fontFamily:DF_F, fontSize:13, color:"#7A1F16", marginTop:8, lineHeight:1.4 }}>{n.note}</div>
                                ) : (
                                  <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:8, flexWrap:"wrap" }}>
                                    {n.onlineOrderNo && <DFTag tone="blue">OO {n.onlineOrderNo}</DFTag>}
                                    {n.payment && <DFTag>{n.payment}</DFTag>}
                                    <span style={{ marginLeft:"auto", fontFamily:DF_F, fontSize:15, fontWeight:700, color:"#111317", whiteSpace:"nowrap" }}>{fmt(n.amount)}</span>
                                  </div>
                                )}
                                <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:8, fontFamily:DF_F, fontSize:12, color:"#4A505C" }}>
                                  <DFIcon name="truck" size={14} color="#6B7280" /> {n.driver || "Driver"}
                                </div>
                                {n.note && !isHelp && <div style={{ fontFamily:DF_F, fontSize:12, color:"#4A505C", marginTop:6, background:"#F2F4F7", borderRadius:10, padding:"6px 10px" }}>{n.note}</div>}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}

        {/*  Vehicles / Expenses Tab  */}
        {tab==="settings" && <DFSettingsHome user={user} onOpen={setTab} pendingTransfers={pendingTransfers.length} />}
        {tab==="company"  && <DFCompanyPage user={user} />}
        {tab==="drivers"  && <DFDriversPage user={user} orders={orders} spots={driverSpots} onDriverSaved={onDriverSaved} onToast={showToast} />}
        {tab==="vehicles" && <DFVehiclesPage user={user} expenses={expenses} onToast={showToast} />}
        {tab==="logins"   && <DFLoginsPage user={user} onToast={showToast} />}
        {tab==="civilids" && <AdminCivilIdTab />}
        {tab==="map"      && <LiveMapTab spots={driverSpots} orders={orders} />}
        {tab==="history"  && <AdminHistoryTab history={history} />}

        {tab==="transfers" && (
          <div style={{ padding:"0 16px 80px" }}>

            {transfers.length === 0 ? (
              <div style={{ textAlign:"center", color:"rgba(17,19,23,.5)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", padding:40 }}>No transfer requests yet</div>
            ) : transfers.slice().sort(function(a, b) {
              var ta = Date.parse(a.createdAt) || 0, tb = Date.parse(b.createdAt) || 0;
              return tb - ta; // newest first
            }).map(function(tr) {
              const fromDriver = DRIVERS.find(d => d.id === tr.fromDriverId);
              const toDriver   = DRIVERS.find(d => d.id === tr.toDriverId);
              const isPending  = tr.status === "pending";
              return (
                <div key={tr.id} style={{ background:isPending?"rgba(17,19,23,.055)":"rgba(17,19,23,.022)", border:"1px solid " + (isPending?"rgba(47,91,234,.3)":tr.status==="approved"?"rgba(11,122,84,.2)":"rgba(209,47,47,.2)"), borderRadius:16, padding:16, marginBottom:12 }}>
                  {/* Status banner */}
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11 }}>{(function(){ var d = new Date(tr.createdAt); return isNaN(d.getTime()) ? "" : d.toLocaleString("en-GB", { day:"numeric", month:"short", hour:"numeric", minute:"2-digit", hour12:true }); })()}</div>
                    <span style={{ background:isPending?"rgba(168,100,0,.15)":tr.status==="approved"?"rgba(11,122,84,.15)":"rgba(209,47,47,.15)", color:isPending?"#A86400":tr.status==="approved"?"#0B7A54":"#D12F2F", borderRadius:20, padding:"3px 10px", fontSize:11, fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:600 }}>
                      {isPending ? " Pending" : tr.status === "approved" ? " Approved" : "x Rejected"}
                    </span>
                  </div>

                  {/* Order info */}
                  <div style={{ background:"rgba(17,19,23,.07)", borderRadius:10, padding:"10px 12px", marginBottom:10 }}>
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:13, fontWeight:700 }}>{tr.order.customer}</div>
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:11, marginTop:2 }}>#{tr.order.invoiceNo}   {tr.order.store}   {fmt(tr.order.total)}</div>
                  </div>

                  {/* Transfer direction */}
                  <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:tr.reason?8:12 }}>
                    <div style={{ background:"rgba(47,91,234,.15)", borderRadius:8, padding:"5px 10px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#2F5BEA", fontSize:12, fontWeight:700 }}>{fromDriver?.name || tr.fromDriverId}</div>
                    <span style={{ color:"rgba(17,19,23,.65)", fontSize:14 }}>-></span>
                    <div style={{ background:"rgba(8,115,154,.15)", borderRadius:8, padding:"5px 10px", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#08739A", fontSize:12, fontWeight:700 }}>{toDriver?.name || tr.toDriverId}</div>
                  </div>

                  {tr.reason && <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:12, marginBottom:12, fontStyle:"italic" }}> "{tr.reason}"</div>}

                  {isPending && (
                    <div style={{ display:"flex", gap:8 }}>
                      <button onClick={() => { onRejectTransfer(tr.id); showToast("Transfer rejected"); }}
                        style={{ flex:1, background:"rgba(209,47,47,.1)", border:"1px solid rgba(209,47,47,.3)", borderRadius:10, padding:"10px", color:"#D12F2F", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:700, fontSize:13, cursor:"pointer" }}>
                        x Reject
                      </button>
                      <button onClick={() => { onApproveTransfer(tr.id); showToast(" Order transferred to " + (toDriver?.name) + "!", "success"); }}
                        style={{ flex:2, background:"#1E9E5A", border:"none", borderRadius:10, padding:"10px", color:"#fff", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:700, fontSize:13, cursor:"pointer" }}>
                         Approve Transfer
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// SECTION 17B: DRIVER REMINDERS (v5.5)
// Phone alert when collected orders have had no status update for 1 hour.
// The server decides when to alert (supabase/functions/driver-reminder); sw.js shows it.
// If the server part is not set up, or the phone does not support alerts, nothing here shows
// and the app works as before. No error in this section may reach the rest of the app.
// ============================================================
function dfPushRpc(name, args) {
  return new Promise(function(resolve) {
    loadSupabaseSDK(function() {
      try {
        var sb = getSupabase();
        if (!sb) { resolve(null); return; }
        sb.rpc(name, args || {}).then(function(r) { resolve(r && !r.error ? r.data : null); }, function() { resolve(null); });
      } catch (e) { resolve(null); }
    });
  });
}
function dfPushSupported() {
  try { return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window; } catch (e) { return false; }
}
function dfKeyBytes(k) {
  var t = atob(k.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(t, function(c) { return c.charCodeAt(0); });
}
function dfPushReg() {
  if (!dfPushSupported()) return Promise.resolve(null);
  return navigator.serviceWorker.getRegistration("/").then(function(r) { return r || null; }).catch(function() { return null; });
}
async function dfPushConnect(user, key) {
  await navigator.serviceWorker.register("/sw.js");
  var reg = await navigator.serviceWorker.ready;
  var sub = await reg.pushManager.getSubscription();
  var saved = null;
  try { saved = localStorage.getItem("df_push_key"); } catch (e) {}
  if (sub && saved !== key) { await sub.unsubscribe(); sub = null; }
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: dfKeyBytes(key) });
  try { localStorage.setItem("df_push_key", key); } catch (e) {}
  var j = sub.toJSON();
  var ok = await dfPushRpc("df_push_register", { p_person: user.id, p_role: user.role, p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth });
  return ok === true;
}
// off = signed out on this phone. Otherwise: the driver pressed a button.
function dfPushAck(off) {
  return dfPushReg().then(function(reg) {
    if (!reg) return;
    reg.getNotifications().then(function(list) { list.forEach(function(n) { n.close(); }); }).catch(function() {});
    return reg.pushManager.getSubscription().then(function(sub) {
      if (sub) return dfPushRpc("df_push_ack", { p_endpoint: sub.endpoint, p_off: !!off });
    });
  }).catch(function() {});
}
function dfTakeOpenParam(want) {
  try {
    var q = new URLSearchParams(location.search);
    if (q.get("df") !== want) return false;
    q.delete("df");
    history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q.toString() : "") + location.hash);
    return true;
  } catch (e) { return false; }
}
function dfAgo(iso) {
  var m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (!iso || isNaN(m)) return "not known";
  if (m < 1) return "just now";
  if (m < 60) return m + " min ago";
  var h = Math.floor(m / 60);
  return h + " h" + (m % 60 ? " " + (m % 60) + " min" : "") + " ago";
}

// "Turn on alerts" card. Hidden once this phone is connected.
function DFAlertSetup({ user }) {
  const [state, setState] = useState("off"); // off | ask | blocked | busy | failed | on
  const cfg = useRef(null);
  function connect(first) {
    dfPushConnect(user, cfg.current.key).then(function(ok) {
      setState(ok ? "on" : "failed");
      if (ok && first) navigator.serviceWorker.ready.then(function(reg) {
        return reg.showNotification("DeliverFlow alerts are on", { body: "This is how a reminder will reach this phone.", tag: "df-info", vibrate: [300, 150, 300] });
      }).catch(function() {});
    }, function(e) { console.warn("alerts:", e && e.message); setState("failed"); });
  }
  useEffect(function() {
    var gone = false;
    if (!dfPushSupported()) return;
    dfPushRpc("df_push_config", { p_person: user.id, p_role: user.role }).then(function(c) {
      if (gone || !c || !c.on || !c.key) return;
      cfg.current = c;
      if (Notification.permission === "granted") connect(false);
      else setState(Notification.permission === "denied" ? "blocked" : "ask");
    });
    return function() { gone = true; };
  }, [user.id]);
  function turnOn() {
    setState("busy");
    Promise.resolve(Notification.requestPermission()).then(function(p) {
      if (p === "granted") connect(true); else setState(p === "denied" ? "blocked" : "ask");
    }).catch(function() { setState("failed"); });
  }
  if (state === "off" || state === "on") return null;
  var text = state === "blocked" ? "Alerts are blocked on this phone. In Chrome, tap the icon beside the web address, then Permissions, and allow Notifications. Then open DeliverFlow again."
    : state === "failed" ? "Alerts could not be turned on. Check the internet and try again."
    : user.role === "admin" ? "Get an alert when a driver is not updating orders." : "Get a reminder when collected orders have no status update.";
  return (
    <div style={{ margin:"0 16px 10px", background:"#FFF6E0", border:"1px solid #F0D48A", borderRadius:18, padding:14, display:"flex", gap:12, alignItems:"center" }}>
      <DFIcon name="bell" size={24} color="#8A5200" />
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontFamily:DF_F, fontSize:14, fontWeight:700, color:"#111317" }}>Turn on alerts</div>
        <div style={{ fontFamily:DF_F, fontSize:12, color:"#4A505C", marginTop:2, lineHeight:1.4 }}>{text}</div>
      </div>
      {state !== "blocked" && (
        <button onClick={turnOn} disabled={state === "busy"} style={{ minHeight:44, border:"none", borderRadius:12, padding:"0 16px", background:"#2F5BEA", color:"#fff", fontFamily:DF_F, fontSize:14, fontWeight:700, cursor:"pointer", opacity:state === "busy" ? .6 : 1 }}>
          {state === "busy" ? "Wait…" : state === "failed" ? "Try again" : "Turn on"}
        </button>
      )}
    </div>
  );
}

// Full-screen ringing alert while DeliverFlow is open on the driver's phone.
function DFRingAlert({ user, openCount, onOpen }) {
  const [ring, setRing] = useState(null);
  const quietUntil = useRef(0);
  const openRef = useRef(onOpen);
  openRef.current = onOpen;
  const lastOpen = useRef(openCount);
  useEffect(function() {
    if (!dfPushSupported()) return;
    function onMsg(e) {
      var d = e.data || {};
      if (d.df === "ring" && Date.now() > quietUntil.current) setRing({ body: d.body, at: Date.now() });
      if (d.df === "stop") { quietUntil.current = Date.now() + 120000; setRing(null); }
      if (d.df === "open" && d.kind === "driver") { quietUntil.current = Date.now() + 120000; setRing(null); openRef.current(); }
    }
    navigator.serviceWorker.addEventListener("message", onMsg);
    return function() { navigator.serviceWorker.removeEventListener("message", onMsg); };
  }, []);
  // an order was updated: stop, and clear the alert from the phone
  useEffect(function() {
    if (openCount < lastOpen.current) { quietUntil.current = Date.now() + 120000; setRing(null); dfPushAck(false); }
    lastOpen.current = openCount;
  }, [openCount]);
  var on = !!ring;
  useEffect(function() {
    if (!on) return;
    function beep() { playSound("help"); try { if (navigator.vibrate) navigator.vibrate([700, 300]); } catch (e) {} }
    beep();
    var iv = setInterval(beep, 1500);
    var stop = setTimeout(function() { clearInterval(iv); }, 120000); // silent after 2 minutes, the message stays
    return function() { clearInterval(iv); clearTimeout(stop); try { if (navigator.vibrate) navigator.vibrate(0); } catch (e) {} };
  }, [on]);
  if (!ring) return null;
  function done(open) { quietUntil.current = Date.now() + 120000; setRing(null); dfPushAck(false); if (open) onOpen(); }
  return (
    <div role="alertdialog" aria-modal="true" aria-label="Order update reminder" style={{ position:"fixed", inset:0, zIndex:10001, background:"rgba(17,19,23,.7)", display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
      <div style={{ background:"#FFFFFF", borderRadius:26, padding:"28px 22px 22px", width:"100%", maxWidth:360, textAlign:"center" }}>
        <div className="df-live" style={{ width:76, height:76, borderRadius:"50%", background:"#2F5BEA", margin:"0 auto 18px", display:"flex", alignItems:"center", justifyContent:"center" }}>
          <DFIcon name="bell" size={36} color="#FFFFFF" />
        </div>
        <div style={{ fontFamily:DF_F, fontSize:20, fontWeight:800, color:"#111317", lineHeight:1.35 }}>
          {ring.body || ("Hi " + String(user.name || "").split(" ")[0] + ", your collected orders have no status update.")}
        </div>
        <div style={{ fontFamily:DF_F, fontSize:14, color:"#4A505C", marginTop:8, lineHeight:1.45 }}>Please update them now, not only on paper.</div>
        <button onClick={function(){ done(true); }} style={{ width:"100%", minHeight:54, marginTop:22, border:"none", borderRadius:16, background:"#2F5BEA", color:"#fff", fontFamily:DF_F, fontSize:16, fontWeight:700, cursor:"pointer" }}>Update now</button>
        <button onClick={function(){ done(false); }} style={{ width:"100%", minHeight:50, marginTop:10, border:"none", borderRadius:16, background:"#EEF1F5", color:"#111317", fontFamily:DF_F, fontSize:15, fontWeight:700, cursor:"pointer" }}>OK</button>
      </div>
    </div>
  );
}

// v5.5.1: tells people who keep the app open that a newer DeliverFlow is ready.
// It only asks the website for the file's fingerprint (a few bytes), every 10 minutes.
// The bar waits 6 minutes after a change, because GitHub can hand out the old file for about 5.
function DFUpdateBar() {
  const [ready, setReady] = useState(false);
  useEffect(function() {
    var first = null, changedAt = 0, last = 0;
    function check() {
      if (document.hidden || Date.now() - last < 60000) return;
      last = Date.now();
      fetch("/deliverflow-v5.jsx", { method: "HEAD", cache: "no-store" }).then(function(r) {
        var tag = r.ok ? String(r.headers.get("etag") || "").replace(/^W\//, "") : "";
        if (!tag) return;
        if (!first) { first = tag; return; }
        if (tag === first) { changedAt = 0; setReady(false); return; }
        if (!changedAt) changedAt = Date.now();
        if (Date.now() - changedAt >= 360000) setReady(true);
      }).catch(function() {});
    }
    check();
    var iv = setInterval(check, 600000);
    document.addEventListener("visibilitychange", check);
    return function() { clearInterval(iv); document.removeEventListener("visibilitychange", check); };
  }, []);
  if (!ready) return null;
  return (
    <div role="status" style={{ position:"fixed", left:0, right:0, bottom:"calc(env(safe-area-inset-bottom, 0px) + 92px)", zIndex:30, display:"flex", justifyContent:"center", padding:"0 16px", pointerEvents:"none" }}>
      <button onClick={function(){ location.reload(); }} style={{ pointerEvents:"auto", width:"100%", maxWidth:398, minHeight:52, border:"none", borderRadius:16, background:"#2F5BEA", color:"#fff", display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, padding:"0 18px", fontFamily:DF_F, fontSize:14, fontWeight:600, cursor:"pointer", boxShadow:"0 8px 24px rgba(20,40,90,.28)" }}>
        <span>New version available</span><span style={{ fontWeight:800 }}>Tap to update</span>
      </button>
    </div>
  );
}

// Admin: who still holds collected orders, and since when. null = server part not set up.
function useLateDrivers() {
  const [rows, setRows] = useState(null);
  const after = useRef(2);
  const heard = useRef({});
  useEffect(function() {
    var gone = false;
    function load() {
      if (document.hidden) return;
      dfPushRpc("df_reminder_status").then(function(r) {
        if (gone || !Array.isArray(r)) return;
        var isNew = false;
        var list = r.map(function(x) {
          var late = x.rounds >= after.current;
          var k = x.driver_id + "|" + x.round_at;
          if (late && !heard.current[k]) { heard.current[k] = true; isNew = true; }
          return { id: x.driver_id, open: x.open_count, last: x.last_activity, rounds: x.rounds, phoneOn: x.phone_on, late: late };
        }).sort(function(a, b) { return (b.late - a.late) || (new Date(a.last || 0) - new Date(b.last || 0)); });
        setRows(list);
        if (isNew) playSound("notify");
      });
    }
    dfPushRpc("df_push_config", { p_person: "admin", p_role: "admin" }).then(function(c) {
      if (c && c.adminAfter) after.current = c.adminAfter;
      if (!gone) load();
    });
    var iv = setInterval(load, 60000);
    document.addEventListener("visibilitychange", load);
    return function() { gone = true; clearInterval(iv); document.removeEventListener("visibilitychange", load); };
  }, []);
  return rows;
}
function DFLateDrivers({ rows, onlyLate }) {
  var list = (rows || []).filter(function(r) { return !onlyLate || r.late; });
  if (!list.length) return null;
  return (
    <div style={{ margin:"0 16px 12px", background:"#FFFFFF", borderRadius:20, padding:"14px 16px" }}>
      <div style={{ fontFamily:DF_F, fontSize:15, fontWeight:700, color:"#111317", marginBottom:4 }}>{onlyLate ? "Not updating orders" : "Collected orders with no status"}</div>
      {list.map(function(r) {
        var name = (DRIVERS.find(function(d) { return d.id === r.id; }) || {}).name || r.id;
        return (
          <div key={r.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 0", borderTop:"1px solid #EEF1F5" }}>
            <div style={{ minWidth:40, height:40, borderRadius:12, background:r.late ? "#FDE2E0" : "#EEF2FD", color:r.late ? "#A3261B" : "#2546C4", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:DF_F, fontSize:16, fontWeight:800 }}>{r.open}</div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontFamily:DF_F, fontSize:14, fontWeight:700, color:"#111317" }}>{name}</div>
              <div style={{ fontFamily:DF_F, fontSize:12, color:"#4A505C", marginTop:1 }}>Last update {dfAgo(r.last)}{r.rounds > 0 ? " · " + r.rounds + " alert" + (r.rounds === 1 ? "" : "s") + " sent" : ""}</div>
            </div>
            <span style={{ fontFamily:DF_F, fontSize:11, fontWeight:700, color:r.phoneOn ? "#136C3A" : "#8A5200" }}>{r.phoneOn ? "Alerts on" : "Alerts off"}</span>
          </div>
        );
      })}
    </div>
  );
}

// ============================================================
// SECTION 18: DRIVER APP SHELL
// Lines: DriverApp — receives orders, expenses, callbacks
// Fix driver dashboard issues here — allMyOrders filter at ~line 5757
// ============================================================
/*  Driver App  */
// ============================================================
// SECTION 17C: SETTINGS, SIGN-IN AND VEHICLES (v5.6)
// Company, drivers, vehicles, server sign-in, today's vehicle, expenses per vehicle.
// Database part: settings_v56.sql. If that part is not there, the app signs in and works as v5.5.1 did.
// ============================================================
var DF_SET = { state:"unknown", data:null, subs:[] }; // state: unknown | missing | ok

// Calls a database function. Always answers; errors come back as { error:"missing" | "offline" | text }.
function dfApi(name, args) {
  return new Promise(function(resolve) {
    var done = false;
    function fin(v) { if (!done) { done = true; clearTimeout(t); resolve(v); } }
    var t = setTimeout(function() { fin({ error:"offline" }); }, 15000);
    loadSupabaseSDK(function() {
      try {
        var sb = getSupabase();
        if (!sb) { fin({ error:"offline" }); return; }
        sb.rpc(name, args || {}).then(function(r) {
          if (r && r.error) {
            var m = String(r.error.code || "") + " " + String(r.error.message || "");
            fin({ error: /PGRST202|could not find the function|function not found/i.test(m) ? "missing" : "offline" });
          } else fin(r && r.data ? r.data : { error:"offline" });
        }, function() { fin({ error:"offline" }); });
      } catch (e) { fin({ error:"offline" }); }
    });
  });
}
function dfToken() { var s = lsGet(LS_KEYS.session, null); return (s && s.srv) || ""; }
function dfErrText(e) {
  return e === "offline" ? "No internet connection. Nothing was saved. Try again." : e === "session" ? "Please sign out and sign in again."
    : e === "missing" ? "This needs the v5.6 database update first." : e === "not_allowed" ? "Only an admin can do this." : e === "bad_request" ? "That could not be saved. Try again." : String(e || "");
}

function dfSetTell() { DF_SET.subs.slice().forEach(function(f) { try { f(); } catch (e) {} }); }
function useDFSet() {
  const [, bump] = useState(0);
  useEffect(function() {
    function f() { bump(function(n) { return n + 1; }); }
    DF_SET.subs.push(f);
    return function() { DF_SET.subs = DF_SET.subs.filter(function(x) { return x !== f; }); };
  }, []);
  return DF_SET;
}
// Loads what this person may see. Answers "session" when they must sign in again.
function dfSetLoad(user) {
  if (!user) return Promise.resolve("");
  if (user.role === "driver" && !DF_SET.data) {
    var c = lsGet("df_set_cache", null); // lets a driver pick a vehicle with weak internet
    if (c && c.uid === user.id && c.data) { DF_SET.data = c.data; dfSetTell(); }
  }
  return dfApi(user.srv ? "df_settings_get" : "df_company_public", user.srv ? { p_token:user.srv } : {}).then(function(r) {
    if (dfToken() !== (user.srv || "")) return ""; // signed out or changed while loading
    if (r.error === "missing") { DF_SET.state = "missing"; DF_SET.data = null; dfSetTell(); return ""; }
    if (r.error === "session") return "session";
    if (r.error) { dfSetTell(); return r.error; }
    if (!user.srv) return "session"; // the server sign-in exists now, this phone still has the old one
    DF_SET.state = "ok"; DF_SET.data = r;
    if (r.company) lsSet("df_company", r.company);
    if (user.role === "driver") lsSet("df_set_cache", { uid:user.id, data:r });
    try { localStorage.removeItem("df_passwords"); } catch (e) {} // old readable passwords, no longer used
    dfSetTell();
    return "";
  });
}
function dfSetReset() { DF_SET.state = "unknown"; DF_SET.data = null; dfSetTell(); }
function dfCompanyName() { var c = lsGet("df_company", null); return (c && c.name) || "Amtel Telecom For General Trading"; }

function dfSignIn(u, p, setErr, onLogin) {
  if (!u || !p) { setErr("Enter username and password"); return; }
  dfApi("df_login", { p_user:u.trim(), p_pass:p.trim() }).then(function(r) {
    if (r.error === "missing") { performLogin(u, p, setErr, onLogin); return; } // database part not installed: as before
    if (r.error) {
      setErr(r.error === "offline" ? "No internet connection. Check it and try again." : r.error === "wait" ? "Too many attempts. Try again in " + r.seconds + "s."
        : r.error === "inactive" ? "This login is switched off. Ask your admin." : "Incorrect username or password");
      return;
    }
    var s = { id:r.id, name:r.name, avatar:r.avatar, role:r.role, status:"active", srv:r.token };
    if (r.store) s.store = r.store;
    s._tok = generateSessionToken(s.id, s.role);
    onLogin(s);
  });
}

// ── Small helpers ──
function dfKDay(ts) { try { return new Date(ts || Date.now()).toLocaleDateString("en-CA", { timeZone:"Asia/Kuwait" }); } catch (e) { return ""; } }
function dfWhen(ts) {
  var t = Date.parse(ts); if (!t) return "";
  var m = Math.floor((Date.now() - t) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return m + " min ago";
  var d = new Date(t), time = d.toLocaleTimeString("en-US", { hour:"numeric", minute:"2-digit", timeZone:"Asia/Kuwait" });
  if (dfKDay(t) === dfKDay()) return "today " + time;
  return d.toLocaleDateString("en-GB", { day:"numeric", month:"short", timeZone:"Asia/Kuwait" }) + ", " + time;
}
function dfNiceDate(s) { var d = s ? new Date(s + "T12:00:00") : null; return d && !isNaN(d.getTime()) ? d.toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" }) : ""; }
function dfDaysTo(s) { return s ? Math.round((Date.parse(s + "T12:00:00Z") - Date.parse(dfKDay() + "T12:00:00Z")) / 864e5) : null; }
function dfPicture(file, max) { // smaller JPEG as a data URL; null if the phone cannot read it
  return new Promise(function(resolve) {
    try {
      var url = URL.createObjectURL(file), im = new Image();
      im.onerror = function() { URL.revokeObjectURL(url); resolve(null); };
      im.onload = function() {
        try {
          var k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
          var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
          var out = c.toDataURL("image/jpeg", .82); resolve(out.indexOf("data:image/jpeg") === 0 ? out : null);
        } catch (e) { resolve(null); }
        URL.revokeObjectURL(url);
      };
      im.src = url;
    } catch (e) { resolve(null); }
  });
}

// ── Vehicles in use ──
function dfVehLabel(v) { return ([v.brand, v.model].filter(Boolean).join(" ") || v.type || "Vehicle") + " · " + v.plate; }
function dfVehIcon(t) { return t === "Van" || t === "Truck" ? "truck" : t === "Bike" ? "bike" : "car"; }
// One saved choice as { vehicleId, label, type, own, at }
function dfChoiceInfo(c) {
  if (c.own_plate) return { vehicleId:"own:" + c.driver_id + ":" + c.own_plate, label:"Own " + String(c.own_type || "vehicle").toLowerCase() + " · " + c.own_plate, type:c.own_type || "Car", own:true, plate:c.own_plate, at:c.at };
  var v = ((DF_SET.data && DF_SET.data.vehicles) || []).filter(function(x) { return x.id === c.vehicle_id; })[0];
  return { vehicleId:c.vehicle_id, label:v ? dfVehLabel(v) : (c.label || "Company vehicle"), type:v ? v.type : "Car", own:false, plate:v ? v.plate : "", at:c.at };
}
function dfVehQueue() { return lsGet("df_vehicle_queue", []); }
function dfChoices(driverId) { // oldest first, with the ones still waiting to be sent
  var have = {}, all = ((DF_SET.data && DF_SET.data.days) || []).concat(dfVehQueue()).filter(function(c) {
    if (c.driver_id !== driverId || have[c.id]) return false; have[c.id] = 1; return true;
  });
  return all.sort(function(a, b) { return Date.parse(a.at) - Date.parse(b.at); });
}
function dfVehToday(driverId) {
  var t = dfKDay(), l = dfChoices(driverId).filter(function(c) { return dfKDay(c.at) === t; });
  return l.length ? dfChoiceInfo(l[l.length - 1]) : null;
}
// The driver must choose only when the vehicle list is really available on this phone.
function dfNeedVehicle(user) { return !!(user.srv && DF_SET.state !== "missing" && DF_SET.data && !dfVehToday(user.id)); }
function dfPickVehicle(user, pick) {
  var c = { id:"p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12), driver_id:user.id, at:new Date().toISOString(),
    vehicle_id:pick.vehicle_id || null, own_plate:pick.own_plate || "", own_type:pick.own_type || "", label:pick.label || "" };
  lsSet("df_vehicle_queue", dfVehQueue().concat([c]));
  dfSetTell();
  dfSendVehicles(user);
}
var _dfSending = false;
function dfSendVehicles(user) {
  var c = dfVehQueue().filter(function(x) { return x.driver_id === user.id; })[0];
  if (_dfSending || !c || !user.srv) return Promise.resolve();
  _dfSending = true;
  return dfApi("df_vehicle_choose", { p_token:user.srv, p_id:c.id, p_vehicle:c.vehicle_id || "", p_plate:c.own_plate, p_type:c.own_type, p_at:c.at }).then(function(r) {
    _dfSending = false;
    if (r.error === "offline" || r.error === "session" || r.error === "missing") return; // keep it, send later
    if (r.ok && DF_SET.data) { DF_SET.data.days = (DF_SET.data.days || []).concat([c]); lsSet("df_set_cache", { uid:user.id, data:DF_SET.data }); }
    lsSet("df_vehicle_queue", dfVehQueue().filter(function(x) { return x.id !== c.id; }));
    dfSetTell();
    return dfSendVehicles(user);
  });
}

// ── Shared pieces ──
var DF_CARD = { background:"#FFFFFF", borderRadius:16, padding:14, marginBottom:10, boxShadow:"0 1px 2px rgba(20,40,90,.04)" };
var DF_FIELD = { width:"100%", boxSizing:"border-box", minHeight:46, border:"1px solid #D6DBE2", borderRadius:12, padding:"10px 12px", background:"#FFFFFF", color:"#111317", fontFamily:DF_F, fontSize:16, outline:"none", colorScheme:"light" };
function DFBtn({ children, onClick, kind, disabled, small, full }) {
  var P = { main:["#2F5BEA","#fff"], dark:["#111317","#fff"], soft:["#EEF2FD","#2546C4"], plain:["#EEF1F5","#111317"] }[kind || "main"];
  return <button onClick={onClick} disabled={disabled} style={{ minHeight:small ? 40 : 48, width:full ? "100%" : "auto", border:"none", borderRadius:12, padding:"0 16px", background:P[0], color:P[1], opacity:disabled ? .55 : 1, fontFamily:DF_F, fontSize:small ? 13 : 15, fontWeight:700, cursor:disabled ? "default" : "pointer" }}>{children}</button>;
}
function DFFace({ photo, text, size }) {
  var s = size || 44;
  return photo ? <img src={photo} alt="" style={{ width:s, height:s, borderRadius:"50%", objectFit:"cover", flexShrink:0 }} />
    : <span aria-hidden="true" style={{ width:s, height:s, borderRadius:"50%", background:"#2F5BEA", color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontFamily:DF_F, fontSize:Math.round(s * .36), fontWeight:800 }}>{text}</span>;
}
function DFSmall({ children, color, style }) { return <div style={Object.assign({ fontFamily:DF_F, fontSize:12.5, lineHeight:1.45, color:color || "#5B6270" }, style)}>{children}</div>; }
function DFStrong({ children, size }) { return <div style={{ fontFamily:DF_F, fontSize:size || 15, fontWeight:700, color:"#111317", overflowWrap:"anywhere" }}>{children}</div>; }
function DFMini({ children, tone }) {
  var P = { green:["#DDF5E7","#136C3A"], amber:["#FFF1D6","#7A4F00"], red:["#FDE2E0","#A3261B"], blue:["#EEF2FD","#2546C4"], grey:["#EEF1F5","#4A505C"] }[tone || "grey"];
  return <span style={{ display:"inline-flex", alignItems:"center", borderRadius:999, padding:"3px 9px", background:P[0], color:P[1], fontFamily:DF_F, fontSize:11.5, fontWeight:700, whiteSpace:"nowrap" }}>{children}</span>;
}
function DFHead({ children }) { return <div style={{ fontFamily:DF_F, fontSize:12, fontWeight:700, color:"#5B6270", margin:"16px 2px 8px" }}>{children}</div>; }
function DFSheet({ title, onClose, children }) {
  return (
    <div role="dialog" aria-label={title} style={{ position:"fixed", inset:0, zIndex:300, background:"rgba(17,19,23,.55)", display:"flex", alignItems:"flex-end", justifyContent:"center" }}>
      <div style={{ width:"100%", maxWidth:430, maxHeight:"90dvh", background:"#F2F4F7", borderRadius:"24px 24px 0 0", display:"flex", flexDirection:"column" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:10, padding:"14px 16px 8px" }}>
          <div style={{ fontFamily:DF_H, fontSize:20, fontWeight:700, color:"#111317" }}>{title}</div>
          <DFRoundButton icon="close" label="Close" onClick={onClose} />
        </div>
        <div style={{ overflowY:"auto", padding:"4px 16px calc(env(safe-area-inset-bottom, 0px) + 20px)" }}>{children}</div>
      </div>
    </div>
  );
}
// A form in a sheet. fields: [{ k, label, type, options, hint, max, fixed }]. onSave answers with { error } or { ok }.
function DFForm({ title, fields, start, onSave, onClose, saveLabel }) {
  const [v, setV] = useState(start || {});
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const alive = useRef(true);
  useEffect(function() { alive.current = true; return function() { alive.current = false; }; }, []);
  function put(k, x) { setErr(""); setV(function(p) { var n = Object.assign({}, p); n[k] = x; return n; }); }
  function save() {
    if (busy) return;
    setBusy(true); setErr("");
    Promise.resolve(onSave(v)).then(function(r) {
      if (!alive.current) return;
      setBusy(false);
      if (r && r.error) setErr(dfErrText(r.error)); else onClose();
    }, function() { if (alive.current) { setBusy(false); setErr("That could not be saved. Try again."); } });
  }
  return (
    <DFSheet title={title} onClose={onClose}>
      {fields.map(function(f) {
        var val = v[f.k] == null ? "" : v[f.k];
        if (f.type === "photo") return (
          <div key={f.k} style={{ display:"flex", alignItems:"center", gap:12, marginBottom:14 }}>
            {val ? <img src={val} alt="" style={{ width:64, height:64, objectFit:f.contain ? "contain" : "cover", borderRadius:f.contain ? 12 : "50%", background:"#fff" }} /> : <DFFace text={f.initials ? String(v[f.initials] || v.name || "").slice(0, 2).toUpperCase() : "+"} size={64} />}
            <label style={{ fontFamily:DF_F, fontSize:14, fontWeight:700, color:"#2546C4", padding:"12px 4px", cursor:"pointer" }}>{val ? "Change " : "Add "}{f.label}
              <input type="file" accept="image/*" style={{ position:"absolute", width:1, height:1, opacity:0 }} onChange={function(e) {
                var file = e.target.files && e.target.files[0]; e.target.value = "";
                if (file) dfPicture(file, 240).then(function(p) { if (p) put(f.k, p); else setErr("That picture could not be used. Try another one."); });
              }} />
            </label>
            {val && <button onClick={function() { put(f.k, ""); }} style={{ border:"none", background:"none", fontFamily:DF_F, fontSize:14, color:"#A3261B", padding:"12px 4px", cursor:"pointer" }}>Remove</button>}
          </div>
        );
        return (
          <label key={f.k} style={{ display:"block", marginBottom:12 }}>
            <DFSmall color="#4A505C" style={{ fontWeight:600, marginBottom:5 }}>{f.label}</DFSmall>
            {f.type === "select"
              ? <select value={val} onChange={function(e) { put(f.k, e.target.value); }} style={DF_FIELD}>{f.options.map(function(o) { return <option key={o[0]} value={o[0]}>{o[1]}</option>; })}</select>
              : <input type={f.type || "text"} value={val} maxLength={f.max || 80} disabled={f.fixed} autoCapitalize={f.lower ? "none" : undefined} autoComplete={f.type === "password" ? "new-password" : "off"}
                  onChange={function(e) { put(f.k, f.lower ? e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "") : e.target.value); }} style={Object.assign({}, DF_FIELD, f.fixed ? { background:"#EEF1F5", color:"#5B6270" } : null)} />}
            {f.hint && <DFSmall style={{ marginTop:4 }}>{f.hint}</DFSmall>}
          </label>
        );
      })}
      {err && <div role="alert" style={{ background:"#FDE2E0", color:"#A3261B", borderRadius:12, padding:"10px 12px", fontFamily:DF_F, fontSize:13.5, marginBottom:12 }}>{err}</div>}
      <DFBtn full onClick={save} disabled={busy}>{busy ? "Saving…" : (saveLabel || "Save")}</DFBtn>
    </DFSheet>
  );
}

// ── Driver: which vehicle today? ──
function DFVehicleSheet({ user, onClose }) {
  const S = useDFSet();
  const list = ((S.data && S.data.vehicles) || []).filter(function(v) { return v.status === "active"; });
  const past = dfChoices(user.id), last = past[past.length - 1], cur = dfVehToday(user.id);
  const lastOwn = past.filter(function(c) { return c.own_plate; }).slice(-1)[0];
  const [ask, setAsk] = useState(null);
  const [own, setOwn] = useState(false);
  const [plate, setPlate] = useState(lastOwn ? lastOwn.own_plate : "");
  const [type, setType] = useState(lastOwn ? lastOwn.own_type || "Car" : "Car");
  const [err, setErr] = useState("");
  var taken = {}; ((S.data && S.data.taken) || []).forEach(function(t) { taken[t.vehicle_id] = (taken[t.vehicle_id] ? taken[t.vehicle_id] + ", " : "") + t.name; });
  function pick(v) { dfPickVehicle(user, { vehicle_id:v.id, label:dfVehLabel(v) }); onClose(true); }
  function pickOwn() {
    var p = plate.trim().replace(/\s+/g, " ").toUpperCase();
    if (!p) { setErr("Enter the plate number"); return; }
    dfPickVehicle(user, { own_plate:p, own_type:type }); onClose(true);
  }
  var sorted = list.slice().sort(function(a, b) { return (last && b.id === last.vehicle_id ? 1 : 0) - (last && a.id === last.vehicle_id ? 1 : 0); });
  var row = { width:"100%", minHeight:62, border:"none", background:"#FFFFFF", borderRadius:16, marginBottom:8, padding:"10px 12px", display:"flex", alignItems:"center", gap:12, textAlign:"left", cursor:"pointer" };
  return (
    <DFSheet title="Which vehicle today?" onClose={function() { onClose(false); }}>
      <DFSmall style={{ marginBottom:12 }}>Your expenses today are saved to this vehicle. You can change it later.</DFSmall>
      {list.length === 0 && <DFSmall style={{ marginBottom:12 }}>No company vehicles to show. Use your own vehicle below, or ask your admin.</DFSmall>}
      {sorted.map(function(v) {
        var who = taken[v.id], isCur = cur && cur.vehicleId === v.id;
        return (
          <div key={v.id}>
            <button style={Object.assign({}, row, isCur ? { boxShadow:"inset 0 0 0 2px #2F5BEA" } : null)} onClick={function() { if (isCur) onClose(false); else if (who) setAsk(ask === v.id ? null : v.id); else pick(v); }}>
              <DF3DIcon name={dfVehIcon(v.type)} size={36} />
              <span style={{ flex:1, minWidth:0 }}><DFStrong>{v.plate}</DFStrong><DFSmall>{[v.brand, v.model, v.color].filter(Boolean).join(" ")}</DFSmall></span>
              {isCur ? <DFMini tone="blue">In use</DFMini> : who ? <DFMini tone="amber">With {who}</DFMini> : last && last.vehicle_id === v.id ? <DFMini tone="green">Last used</DFMini> : null}
            </button>
            {ask === v.id && who && (
              <div style={{ background:"#FFF1D6", borderRadius:14, padding:12, margin:"-2px 0 10px" }}>
                <DFSmall color="#7A4F00" style={{ marginBottom:10 }}>{who} chose this vehicle today. Use it anyway?</DFSmall>
                <div style={{ display:"flex", gap:8 }}><DFBtn small kind="plain" onClick={function() { setAsk(null); }}>No</DFBtn><DFBtn small kind="dark" onClick={function() { pick(v); }}>Yes, use it</DFBtn></div>
              </div>
            )}
          </div>
        );
      })}
      <button style={row} aria-expanded={own} onClick={function() { setOwn(!own); }}>
        <DF3DIcon name="user" size={36} />
        <span style={{ flex:1 }}><DFStrong>My own vehicle</DFStrong><DFSmall>{lastOwn ? lastOwn.own_plate : "Enter the plate number"}</DFSmall></span>
        <span style={{ display:"flex", transform:"rotate(" + (own ? 180 : 0) + "deg)" }}><DFIcon name="chev" size={16} /></span>
      </button>
      {own && (
        <div style={DF_CARD}>
          <label style={{ display:"block", marginBottom:10 }}><DFSmall style={{ marginBottom:5 }}>Plate number</DFSmall><input value={plate} maxLength={20} onChange={function(e) { setPlate(e.target.value); setErr(""); }} style={DF_FIELD} /></label>
          <label style={{ display:"block", marginBottom:12 }}><DFSmall style={{ marginBottom:5 }}>Type</DFSmall><select value={type} onChange={function(e) { setType(e.target.value); }} style={DF_FIELD}>{["Car","Van","Bike"].map(function(t) { return <option key={t}>{t}</option>; })}</select></label>
          {err && <DFSmall color="#A3261B" style={{ marginBottom:10 }}>{err}</DFSmall>}
          <DFBtn full onClick={pickOwn}>Use my vehicle</DFBtn>
        </div>
      )}
    </DFSheet>
  );
}
function DFVehicleBar({ user, onChange }) {
  useDFSet();
  var cur = dfVehToday(user.id), need = dfNeedVehicle(user);
  if (!cur && !need) return null;
  return (
    <div style={{ margin:"0 16px 12px" }}>
      {need ? (
        <div style={Object.assign({}, DF_CARD, { marginBottom:0, padding:16 })}>
          <div style={{ display:"flex", gap:12, alignItems:"center", marginBottom:14 }}><DF3DIcon name="car" size={40} /><div><DFStrong size={16}>Choose today’s vehicle</DFStrong><DFSmall>Then you can start collecting orders.</DFSmall></div></div>
          <DFBtn full onClick={onChange}>Choose vehicle</DFBtn>
        </div>
      ) : (
        <div style={Object.assign({}, DF_CARD, { marginBottom:0, padding:"8px 8px 8px 12px", display:"flex", alignItems:"center", gap:10 })}>
          <DF3DIcon name={dfVehIcon(cur.type)} size={30} />
          <div style={{ flex:1, minWidth:0 }}><DFSmall>Today’s vehicle</DFSmall><DFStrong size={14}>{cur.label}</DFStrong></div>
          <DFBtn small kind="soft" onClick={onChange}>Change</DFBtn>
        </div>
      )}
    </div>
  );
}

// ── Admin: papers that end within 30 days ──
function dfExpiring() {
  var D = DF_SET.data, out = [];
  if (!D || !D.companies) return out;
  function add(who, what, date, page) { var n = dfDaysTo(date); if (n !== null && n <= 30) out.push({ who:who, what:what, date:date, days:n, page:page }); }
  (D.drivers || []).forEach(function(p) {
    var d = DRIVERS.find(function(x) { return x.id === p.driver_id; }) || {};
    if (d.status === "inactive") return;
    var n = d.name || p.driver_id;
    add(n, "Driving licence", p.license_expiry, "drivers"); add(n, "Civil ID", p.civil_id_expiry, "drivers"); add(n, "Daftar", p.daftar_expiry, "drivers");
  });
  (D.vehicles || []).forEach(function(v) { if (v.status === "sold") return; add(dfVehLabel(v), "Daftar", v.daftar_expiry, "vehicles"); add(dfVehLabel(v), "Insurance", v.insurance_expiry, "vehicles"); });
  return out.sort(function(a, b) { return a.days - b.days; });
}
function DFExpiring({ onOpen }) {
  useDFSet();
  const [all, setAll] = useState(false);
  var l = dfExpiring();
  if (!l.length) return null;
  return (
    <div style={Object.assign({}, DF_CARD, { margin:"0 16px 12px" })}>
      <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}><DF3DIcon name="alert" size={30} tone="amber" /><DFStrong>Papers to renew</DFStrong></div>
      {(all ? l : l.slice(0, 3)).map(function(x, i) {
        return (
          <button key={i} onClick={function() { onOpen(x.page); }} style={{ width:"100%", minHeight:48, border:"none", borderTop:i ? "1px solid #EEF0F3" : "none", background:"none", display:"flex", alignItems:"center", gap:10, padding:"6px 0", textAlign:"left", cursor:"pointer" }}>
            <span style={{ flex:1, minWidth:0 }}><DFStrong size={13.5}>{x.what}</DFStrong><DFSmall>{x.who} · {dfNiceDate(x.date)}</DFSmall></span>
            <DFMini tone={x.days < 0 ? "red" : "amber"}>{x.days < 0 ? "Expired" : x.days === 0 ? "Today" : x.days + (x.days === 1 ? " day" : " days")}</DFMini>
          </button>
        );
      })}
      {l.length > 3 && <DFBtn small kind="plain" full onClick={function() { setAll(!all); }}>{all ? "Show less" : "Show all " + l.length}</DFBtn>}
    </div>
  );
}

// ── Admin: Settings pages ──
var DF_SET_PAGES = ["company","drivers","vehicles","logins","civilids","history","transfers"];
function DFSettingsNote({ user }) {
  const S = useDFSet();
  if (S.state === "ok") return null;
  return (
    <div style={Object.assign({}, DF_CARD, { background:"#FFF1D6" })}>
      <DFSmall color="#7A4F00">{S.state === "missing" ? "Company, drivers, vehicles and logins need the v5.6 database update. Everything else works as before." : "Loading settings. If this stays, check the internet connection."}</DFSmall>
      {S.state !== "missing" && <div style={{ marginTop:10 }}><DFBtn small kind="dark" onClick={function() { dfSetLoad(user); }}>Try again</DFBtn></div>}
    </div>
  );
}
function DFSettingsHome({ user, onOpen, pendingTransfers }) {
  const S = useDFSet();
  var D = S.state === "ok" ? S.data : null;
  var starters = D ? (D.logins || []).filter(function(l) { return l.starter; }).length : 0;
  var dStart = D ? (D.drivers || []).filter(function(l) { return l.starter; }).length : 0;
  function row(id, icon, title, sub, badge, off) {
    return (
      <button key={id} disabled={off} onClick={function() { onOpen(id); }} style={{ width:"100%", minHeight:60, border:"none", background:"none", display:"flex", alignItems:"center", gap:12, padding:"8px 0", textAlign:"left", cursor:off ? "default" : "pointer", opacity:off ? .5 : 1 }}>
        <DF3DIcon name={icon} size={36} />
        <span style={{ flex:1, minWidth:0 }}><DFStrong>{title}</DFStrong><DFSmall>{sub}</DFSmall></span>
        {badge}
        <span style={{ display:"flex", transform:"rotate(-90deg)" }}><DFIcon name="chev" size={16} color="#8C95A6" /></span>
      </button>
    );
  }
  var warn = function(n) { return n ? <DFMini tone="amber">{n} starter</DFMini> : null; };
  return (
    <div style={{ padding:"0 16px 20px" }}>
      <DFSettingsNote user={user} />
      <DFHead>Setup</DFHead>
      <div style={Object.assign({}, DF_CARD, { padding:"4px 14px" })}>
        {row("company", "globe", "Company", D ? dfCompanyName() : "Name, logo and contact details", null, !D)}
        {row("drivers", "user", "Drivers", D ? D.drivers.length + " drivers" : "Add and edit drivers", warn(dStart), !D)}
        {row("vehicles", "car", "Vehicles", D ? D.vehicles.filter(function(v) { return v.status !== "sold"; }).length + " vehicles, with expenses" : "Expenses per vehicle", null, false)}
        {row("logins", "id", "Office logins", "Admin and store passwords", warn(starters), !D)}
      </div>
      {starters + dStart > 0 && <DFSmall style={{ margin:"0 2px" }}>“Starter” means the login still uses its first password, which is easy to guess. Please change it.</DFSmall>}
      <DFHead>Records</DFHead>
      <div style={Object.assign({}, DF_CARD, { padding:"4px 14px" })}>
        {row("civilids", "id", "Civil IDs", "Collected at delivery")}
        {row("history", "calendar", "History", "Past days")}
        {row("transfers", "send", "Transfers", "Driver transfer requests", pendingTransfers ? <DFMini tone="blue">{pendingTransfers} waiting</DFMini> : null)}
      </div>
    </div>
  );
}
function dfSaveAnd(user, name, args) { // save, then load the fresh list
  return dfApi(name, Object.assign({ p_token:user.srv || "" }, args)).then(function(r) { return r.error ? r : dfSetLoad(user).then(function() { return r; }); });
}
function DFCompanyPage({ user }) {
  const S = useDFSet();
  const [edit, setEdit] = useState(null);
  var list = (S.data && S.data.companies) || [];
  return (
    <div style={{ padding:"0 16px 20px" }}>
      <DFSettingsNote user={user} />
      {list.map(function(c) {
        return (
          <div key={c.id} style={Object.assign({}, DF_CARD, { display:"flex", alignItems:"center", gap:12 })}>
            {c.logo ? <img src={c.logo} alt="" style={{ width:44, height:44, objectFit:"contain", borderRadius:10 }} /> : <DF3DIcon name="globe" size={40} />}
            <div style={{ flex:1, minWidth:0 }}><DFStrong>{c.name}</DFStrong><DFSmall>{[c.cr_no && "CR " + c.cr_no, c.phone, c.address].filter(Boolean).join(" · ") || "No contact details yet"}</DFSmall>{c.is_main && <div style={{ marginTop:6 }}><DFMini tone="green">Shown in the app</DFMini></div>}</div>
            <DFBtn small kind="soft" onClick={function() { setEdit(c); }}>Edit</DFBtn>
          </div>
        );
      })}
      {S.state === "ok" && <DFBtn full onClick={function() { setEdit({}); }}>Add company</DFBtn>}
      {edit && <DFForm title={edit.id ? "Edit company" : "Add company"} start={Object.assign({ main:edit.is_main ? "yes" : "no" }, edit)} onClose={function() { setEdit(null); }}
        fields={[{ k:"logo", label:"logo", type:"photo", contain:true }, { k:"name", label:"Company name", max:120 }, { k:"cr_no", label:"CR number", max:40 }, { k:"phone", label:"Phone", type:"tel", max:40 }, { k:"address", label:"Address", max:300 }]
          .concat(edit.is_main ? [] : [{ k:"main", label:"Show this company’s name in the app", type:"select", options:[["no","No"],["yes","Yes"]] }])}
        onSave={function(v) { return dfSaveAnd(user, "df_company_save", { p:{ id:v.id || "", name:v.name, logo:v.logo || "", cr_no:v.cr_no, phone:v.phone, address:v.address, is_main:v.main === "yes" } }); }} />}
    </div>
  );
}
function DFPasswordForm({ user, who, onClose, onDone }) {
  return <DFForm title={"New password for " + who.name} start={{}} onClose={onClose} saveLabel="Save password"
    fields={[{ k:"a", label:"New password", type:"password", max:72, hint:"At least 6 characters. " + (who.id === user.id ? "Your other phones will be signed out." : "They will be signed out and must use the new one.") }, { k:"b", label:"Type it again", type:"password", max:72 }]}
    onSave={function(v) {
      var a = String(v.a || "").trim();
      if (a.length < 6) return { error:"Password: at least 6 characters" };
      if (a !== String(v.b || "").trim()) return { error:"The two passwords are not the same" };
      return dfSaveAnd(user, "df_set_password", { p_id:who.id, p_pass:a }).then(function(r) { if (r.ok && onDone) onDone("Password saved for " + who.name); return r; });
    }} />;
}
function DFLoginsPage({ user, onToast }) {
  const S = useDFSet();
  const [who, setWho] = useState(null);
  return (
    <div style={{ padding:"0 16px 20px" }}>
      <DFSettingsNote user={user} />
      {((S.data && S.data.logins) || []).map(function(l) {
        return (
          <div key={l.id} style={Object.assign({}, DF_CARD, { display:"flex", alignItems:"center", gap:12, padding:"10px 14px" })}>
            <div style={{ flex:1, minWidth:0 }}><DFStrong>{l.name}{l.id === user.id ? " (you)" : ""}</DFStrong><DFSmall>{l.role === "admin" ? "Admin" : l.store}</DFSmall>{l.starter && <div style={{ marginTop:5 }}><DFMini tone="amber">Starter password</DFMini></div>}</div>
            <DFBtn small kind="soft" onClick={function() { setWho(l); }}>Set password</DFBtn>
          </div>
        );
      })}
      {who && <DFPasswordForm user={user} who={who} onClose={function() { setWho(null); }} onDone={onToast} />}
    </div>
  );
}
function DFDriversPage({ user, orders, spots, onDriverSaved, onToast }) {
  const S = useDFSet();
  const [edit, setEdit] = useState(null);
  const [pwd, setPwd] = useState(null);
  var priv = {}; ((S.data && S.data.drivers) || []).forEach(function(p) { priv[p.driver_id] = p; });
  var comps = ((S.data && S.data.companies) || []).map(function(c) { return [c.id, c.name]; });
  var isNew = edit && !edit.id;
  function save(v) {
    if (isNew) {
      if (!v.newId) return { error:"Enter a driver ID" };
      if (String(v.password || "").trim().length < 6) return { error:"Password: at least 6 characters" };
    }
    var id = isNew ? v.newId : edit.id;
    var p = { id:id, name:v.name, avatar:v.avatar, photo:v.photo || "", phone:v.phone, nationality:v.nationality, license_no:v.license_no, license_expiry:v.license_expiry || "", civil_id_expiry:v.civil_id_expiry || "",
      daftar_expiry:v.daftar_expiry || "", join_date:v.join_date || "", company_id:v.company_id || "", emergency_contact:v.emergency_contact, status:v.status, password:isNew ? String(v.password).trim() : "" };
    return dfSaveAnd(user, "df_driver_save", { p:p, p_new:isNew }).then(function(r) {
      if (r.ok) {
        onDriverSaved(id, { id:id, name:String(p.name || "").trim(), avatar:(String(p.avatar || "").trim() || String(p.name || "").trim()).slice(0, 2).toUpperCase(), phone:p.phone || "", status:p.status, nationality:p.nationality || "", joinDate:p.join_date, licenseNo:"" });
        onToast(isNew ? "Driver added" : "Driver saved");
      }
      return r;
    });
  }
  var fields = [{ k:"photo", label:"photo", type:"photo", initials:"avatar" }]
    .concat(isNew ? [{ k:"newId", label:"Driver ID (to sign in)", lower:true, max:30, hint:"Small letters and numbers, no spaces. It cannot be changed later." }, { k:"password", label:"Password", type:"password", max:72, hint:"At least 6 characters" }] : [])
    .concat([{ k:"name", label:"Full name" }, { k:"avatar", label:"Initials (2 letters)", max:2 }, { k:"phone", label:"Mobile number", type:"tel", max:40 }, { k:"nationality", label:"Nationality", max:40 },
      { k:"license_no", label:"Driving licence number", max:40 }, { k:"license_expiry", label:"Driving licence expiry", type:"date" }, { k:"civil_id_expiry", label:"Civil ID expiry", type:"date" }, { k:"daftar_expiry", label:"Daftar expiry", type:"date" },
      { k:"join_date", label:"Joining date", type:"date" }, { k:"company_id", label:"Company", type:"select", options:[["", "Not set"]].concat(comps) }, { k:"emergency_contact", label:"Emergency contact", max:120 },
      { k:"status", label:"Status", type:"select", options:[["active","Active"],["inactive","Inactive (cannot sign in)"]] }]);
  var rows = DRIVERS.slice().sort(function(a, b) { return (a.status === "inactive") - (b.status === "inactive"); });
  return (
    <div style={{ padding:"0 16px 20px" }}>
      <DFSettingsNote user={user} />
      {S.state === "ok" && <div style={{ marginBottom:12 }}><DFBtn full onClick={function() { setEdit({ start:{ status:"active", company_id:(comps[0] || [""])[0] } }); }}>Add driver</DFBtn></div>}
      {rows.map(function(d) {
        var p = priv[d.id] || {}, off = d.status === "inactive", mine = orders.filter(function(o) { return o.driverId === d.id && dfIsTodayOrder(o); });
        var done = mine.filter(function(o) { return o.status === "delivered"; }), noEx = done.filter(function(o) { return !isExchange(o.paymentType) && !isExchange(o.originalPaymentType); }).length;
        var comm = calcCommission(noEx), veh = dfVehToday(d.id), sp = spots[d.id];
        return (
          <div key={d.id} style={Object.assign({}, DF_CARD, off ? { opacity:.7 } : null)}>
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              <DFFace photo={p.photo} text={d.avatar} />
              <div style={{ flex:1, minWidth:0 }}><DFStrong>{d.name}</DFStrong><DFSmall>{[d.phone, d.nationality].filter(Boolean).join(" · ")}</DFSmall></div>
              {off ? <DFMini>Inactive</DFMini> : p.starter ? <DFMini tone="amber">Starter password</DFMini> : null}
            </div>
            {!off && (
              <React.Fragment>
                <DFSmall style={{ marginTop:10 }}>{veh ? "Today: " + veh.label : "No vehicle chosen today"}{sp && sp.seen ? " · App last open " + dfWhen(sp.seen) : ""}</DFSmall>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:6, margin:"10px 0" }}>
                  {[["Today", mine.length], ["Collected", mine.filter(function(o) { return o.scanned; }).length], ["Delivered", done.length], ["Cash KD", dfPaySums(done).cash.toFixed(3)]].map(function(x) {
                    return <div key={x[0]} style={{ background:"#F2F4F7", borderRadius:12, padding:"8px 4px", textAlign:"center" }}><DFStrong size={14}>{x[1]}</DFStrong><DFSmall style={{ fontSize:11 }}>{x[0]}</DFSmall></div>;
                  })}
                </div>
                <DFSmall>{comm.earned ? "Commission today: " + fmt(comm.amount) : "Commission: " + noEx + " of " + (COMMISSION_THRESHOLD + 1) + " deliveries needed"}</DFSmall>
              </React.Fragment>
            )}
            {S.state === "ok" && (
              <div style={{ display:"flex", gap:8, marginTop:12 }}>
                <DFBtn small kind="soft" onClick={function() { setEdit({ id:d.id, start:Object.assign({}, p, { name:d.name, avatar:d.avatar, phone:d.phone, nationality:d.nationality, join_date:d.joinDate, status:off ? "inactive" : "active", company_id:p.company_id || "" }) }); }}>Edit</DFBtn>
                <DFBtn small kind="plain" onClick={function() { setPwd({ id:d.id, name:d.name }); }}>Set password</DFBtn>
              </div>
            )}
          </div>
        );
      })}
      {edit && <DFForm key={edit.id || "new"} title={isNew ? "Add driver" : "Edit " + edit.start.name} fields={fields} start={edit.start} onSave={save} onClose={function() { setEdit(null); }} />}
      {pwd && <DFPasswordForm user={user} who={pwd} onClose={function() { setPwd(null); }} onDone={onToast} />}
    </div>
  );
}
function DFVehiclesPage({ user, expenses, onToast }) {
  const S = useDFSet();
  const [month, setMonth] = useState(dfKDay().slice(0, 7));
  const [open, setOpen] = useState(null);
  const [edit, setEdit] = useState(null);
  var D = S.data || {}, months = {}; months[dfKDay().slice(0, 7)] = 1;
  expenses.forEach(function(e) { if (e.createdAt) months[dfKDay(e.createdAt).slice(0, 7)] = 1; });
  function mName(m) { return m === "all" ? "All months" : new Date(m + "-15T12:00:00").toLocaleDateString("en-GB", { month:"long", year:"numeric" }); }
  var opts = Object.keys(months).sort().reverse().map(function(m) { return { label:mName(m), value:m }; }).concat([{ label:"All months", value:"all" }]);
  var inM = expenses.filter(function(e) { return month === "all" || dfKDay(e.createdAt).slice(0, 7) === month; });
  var by = {}, sum = function(l) { return l.reduce(function(a, e) { return a + Number(e.amount || 0); }, 0); };
  inM.forEach(function(e) { var k = e.vehicleId || ""; (by[k] = by[k] || []).push(e); });
  var today = {}; DRIVERS.forEach(function(d) { var v = dfVehToday(d.id); if (v) today[v.vehicleId] = (today[v.vehicleId] ? today[v.vehicleId] + ", " : "") + d.name; });
  var known = {}, rows = (D.vehicles || []).map(function(v) { known[v.id] = 1; return { id:v.id, v:v, title:v.plate, sub:[v.brand, v.model, v.color].filter(Boolean).join(" "), type:v.type }; });
  Object.keys(today).concat(Object.keys(by)).forEach(function(k) {
    if (!k || known[k]) return; known[k] = 1;
    var label = (by[k] && by[k][0].vehicleLabel) || "", bits = k.split(":");
    var dn = (DRIVERS.find(function(d) { return d.id === bits[1]; }) || {}).name || bits[1];
    rows.push(bits[0] === "own" ? { id:k, title:bits.slice(2).join(":"), sub:"Own vehicle of " + dn, type:/van/i.test(label) ? "Van" : /bike/i.test(label) ? "Bike" : "Car" } : { id:k, title:label || "Vehicle", sub:"No longer in the list", type:"Car" });
  });
  rows.sort(function(a, b) { return ((a.v && a.v.status === "sold") - (b.v && b.v.status === "sold")) || sum(by[b.id] || []) - sum(by[a.id] || []); });
  if (by[""]) rows.push({ id:"", title:"Vehicle not recorded", sub:"Expenses saved before v5.6, or without a vehicle", type:"" });
  var comps = (D.companies || []).map(function(c) { return [c.id, c.name]; }), cur = open === null ? null : rows.filter(function(r) { return r.id === open; })[0];
  var days = cur ? (D.days || []).map(function(c) { return { c:c, i:dfChoiceInfo(c) }; }).filter(function(x) { return x.i.vehicleId === cur.id; }).reverse() : [];
  function group(list, key) { var g = {}; list.forEach(function(e) { var k = key(e); g[k] = (g[k] || 0) + Number(e.amount || 0); }); return Object.keys(g).sort(function(a, b) { return g[b] - g[a]; }).map(function(k) { return [k, g[k]]; }); }
  function line(k, a, i) { return <div key={k + i} style={{ display:"flex", justifyContent:"space-between", gap:10, padding:"8px 0", borderTop:i ? "1px solid #EEF0F3" : "none", fontFamily:DF_F, fontSize:14, color:"#111317" }}><span>{k}</span><b>{fmt(a)}</b></div>; }
  var name = function(e) { return e.driverName || (DRIVERS.find(function(d) { return d.id === e.driverId; }) || {}).name || "Unknown"; };
  var L = cur ? (by[cur.id] || []).slice().sort(function(a, b) { return Date.parse(b.createdAt) - Date.parse(a.createdAt); }) : [];
  return (
    <div style={{ padding:"0 16px 20px" }}>
      <DFSettingsNote user={user} />
      <div style={{ position:"relative", zIndex:5, marginBottom:10 }}><DFDropdowns items={[{ key:"m", title:"Month", value:mName(month), options:opts, onPick:setMonth }]} /></div>
      <div style={Object.assign({}, DF_CARD, { display:"flex", justifyContent:"space-between", alignItems:"center" })}><div><DFSmall>Vehicle expenses</DFSmall><div style={{ fontFamily:DF_H, fontSize:24, fontWeight:700, color:"#111317" }}>{fmt(sum(inM))}</div></div>{S.state === "ok" && <DFBtn small onClick={function() { setEdit({}); }}>Add vehicle</DFBtn>}</div>
      {rows.map(function(r) {
        var st = r.v ? r.v.status : "";
        return (
          <button key={r.id || "none"} onClick={function() { setOpen(r.id); }} style={Object.assign({}, DF_CARD, { width:"100%", border:"none", display:"flex", alignItems:"center", gap:12, textAlign:"left", cursor:"pointer", opacity:st === "sold" ? .6 : 1 })}>
            <DF3DIcon name={r.id ? dfVehIcon(r.type) : "receipt"} size={38} />
            <span style={{ flex:1, minWidth:0 }}><DFStrong>{r.title}</DFStrong><DFSmall>{r.sub}</DFSmall>
              {(today[r.id] || st === "garage" || st === "sold") && <span style={{ display:"flex", gap:6, marginTop:6, flexWrap:"wrap" }}>{today[r.id] && <DFMini tone="green">Today: {today[r.id]}</DFMini>}{st === "garage" && <DFMini tone="amber">In garage</DFMini>}{st === "sold" && <DFMini>Sold</DFMini>}</span>}
            </span>
            <span style={{ fontFamily:DF_F, fontSize:14, fontWeight:700, color:"#111317", whiteSpace:"nowrap" }}>{fmt(sum(by[r.id] || []))}</span>
          </button>
        );
      })}
      {cur && !edit && (
        <DFSheet title={cur.title} onClose={function() { setOpen(null); }}>
          <DFSmall style={{ marginBottom:10 }}>{cur.sub}{cur.v && cur.v.daftar_expiry ? " · Daftar " + dfNiceDate(cur.v.daftar_expiry) : ""}{cur.v && cur.v.insurance_expiry ? " · Insurance " + dfNiceDate(cur.v.insurance_expiry) : ""}</DFSmall>
          {cur.v && S.state === "ok" && <div style={{ marginBottom:12 }}><DFBtn small kind="soft" onClick={function() { setEdit(cur.v); }}>Edit vehicle</DFBtn></div>}
          <div style={DF_CARD}><DFStrong>{mName(month)}: {fmt(sum(L))}</DFStrong>{L.length === 0 && <DFSmall style={{ marginTop:4 }}>No expenses for this month.</DFSmall>}{group(L, function(e) { return e.type || "Other"; }).map(function(g, i) { return line(g[0], g[1], i); })}</div>
          {L.length > 0 && <div style={DF_CARD}><DFStrong>Paid by</DFStrong>{group(L, name).map(function(g, i) { return line(g[0], g[1], i); })}</div>}
          {days.length > 0 && <div style={DF_CARD}><DFStrong>Used by, last 2 months</DFStrong>{days.slice(0, 40).map(function(x) { return <DFSmall key={x.c.id} style={{ padding:"5px 0" }}>{(DRIVERS.find(function(d) { return d.id === x.c.driver_id; }) || {}).name || x.c.driver_id} · {dfWhen(x.c.at)}</DFSmall>; })}</div>}
          {L.length > 0 && <div style={DF_CARD}><DFStrong>All expenses</DFStrong>{L.slice(0, 200).map(function(e, i) {
            return <div key={e.id || i} style={{ display:"flex", justifyContent:"space-between", gap:10, padding:"8px 0", borderTop:i ? "1px solid #EEF0F3" : "none" }}><div style={{ minWidth:0 }}><DFStrong size={13.5}>{e.type}</DFStrong><DFSmall>{name(e)} · {dfWhen(e.createdAt)}{e.note ? " · " + e.note : ""}</DFSmall></div><DFStrong size={13.5}>{fmt(e.amount)}</DFStrong></div>;
          })}{L.length > 200 && <DFSmall style={{ marginTop:8 }}>Showing the latest 200 of {L.length}.</DFSmall>}</div>}
        </DFSheet>
      )}
      {edit && <DFForm title={edit.id ? "Edit vehicle" : "Add vehicle"} start={Object.assign({ type:"Car", status:"active", company_id:(comps[0] || [""])[0] }, edit, edit.id ? { company_id:edit.company_id || "" } : null)} onClose={function() { setEdit(null); }}
        fields={[{ k:"plate", label:"Plate number", max:20 }, { k:"brand", label:"Brand", max:40 }, { k:"model", label:"Model", max:40 }, { k:"color", label:"Colour", max:30 }, { k:"type", label:"Type", type:"select", options:[["Car","Car"],["Van","Van"],["Bike","Bike"],["Truck","Truck"]] },
          { k:"company_id", label:"Company", type:"select", options:[["", "Not set"]].concat(comps) }, { k:"daftar_expiry", label:"Daftar expiry", type:"date" }, { k:"insurance_expiry", label:"Insurance expiry", type:"date" },
          { k:"status", label:"Status", type:"select", options:[["active","Active"],["garage","In garage"],["sold","Sold"]] }]}
        onSave={function(v) { return dfSaveAnd(user, "df_vehicle_save", { p:{ id:v.id || "", plate:v.plate, brand:v.brand, model:v.model, color:v.color, type:v.type, company_id:v.company_id, daftar_expiry:v.daftar_expiry || "", insurance_expiry:v.insurance_expiry || "", status:v.status } }).then(function(r) { if (r.ok) onToast("Vehicle saved"); return r; }); }} />}
    </div>
  );
}

function DriverApp({ user, orders, expenses, onAddExpense, onUpdateExpense, onDeleteExpense, onScan, onStatusUpdate, onLogout, onRequestTransfer, onRemoveOrder, onRequestHelp, orderTags, onSetTag, onAddOrder, selectedDate, onSetSelectedDate, onEditOrder, onRefresh }) {
  // Wrapper: driver manual orders go through addOrders but also mark as scanned
  // v5.5: tapping "Update now" on a phone alert opens the collected orders
  const [tab, setTab]               = useState(function() { return dfTakeOpenParam("collected") ? "delivery" : "warehouse"; });
  const isDesktop = useIsDesktop();
  // Shim so updateOrderDetails is always in scope
  function updateOrderDetails(idOrInvoice, fields) {
    if (onEditOrder) return onEditOrder(idOrInvoice, fields);
  }
  const [toast, setToast]           = useState(null);
  const [transferOrder, setTransferOrder] = useState(null);
  const [reportData, setReportData] = useState(null);
  // v5.6: ask once a day which vehicle is used today
  useDFSet();
  const [vehOpen, setVehOpen] = useState(false);
  const askedDay = useRef("");
  const needVeh = dfNeedVehicle(user);
  useEffect(function() { var t = dfKDay(); if (needVeh && askedDay.current !== t) { askedDay.current = t; setVehOpen(true); } }, [needVeh, selectedDate]);
  function pickVehicle() { setVehOpen(true); }

  function showToast(msg) { setToast({ msg, ttype:"success" }); setTimeout(function() { setToast(null); }, 3000); }

  var allMyOrders = orders.filter(function(o){ return o.driverId === user.id; });
  const todayStr = selectedDate || new Date().toDateString();

  function normToDateStr(d) {
    if (!d) return "";
    if (/^[A-Z][a-z]{2} [A-Z][a-z]{2}/.test(d)) return d;
    var p = d.split("/");
    if (p.length === 3) { var dt = new Date(parseInt(p[2]), parseInt(p[1])-1, parseInt(p[0])); if (!isNaN(dt.getTime())) return dt.toDateString(); }
    var iso = d.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (iso) { var dt2 = new Date(parseInt(iso[1]), parseInt(iso[2])-1, parseInt(iso[3])); if (!isNaN(dt2.getTime())) return dt2.toDateString(); }
    var dt3 = new Date(d); if (!isNaN(dt3.getTime())) return dt3.toDateString();
    return "";
  }

  // First try to get today's orders
  var todayOrders = allMyOrders.filter(function(o) {
    var d = o.assignedDate || o.date || "";
    if (!d) return true; // no date = show
    var norm = normToDateStr(d);
    return !norm || norm === todayStr;
  });

  // v5.3: only the chosen day. Older days are in the date menu, never mixed into today.
  const myOrders = todayOrders;
  const collected  = myOrders.filter(o => o.scanned && o.status === "pending").length;
  const pending    = myOrders.filter(o => !o.scanned && o.status === "pending").length;
  const _todayStr  = new Date().toDateString();
  const myExpenses = (expenses||[]).filter(function(e) {
    if (e.driverId !== user.id) return false;
    if (!e.createdAt) return false;
    return new Date(e.createdAt).toDateString() === _todayStr;
  });

  function handleTransferRequest(order, from, to, reason) {
    onRequestTransfer(order, from, to, reason);
    setTransferOrder(null);
    showToast("🔄 Transfer request sent!", "warn");
  }

  var openToday = allMyOrders.filter(function(o){ return o.scanned && o.status === "pending" && dfIsTodayOrder(o); }).length;
  function openCollected() { if (onSetSelectedDate) onSetSelectedDate(new Date().toDateString()); setTab("delivery"); }

  const NAV = [
    { id:"warehouse", label:"Warehouse", icon:"warehouse", badge:pending,   badgeTone:"blue" },
    { id:"delivery",  label:"Delivery",  icon:"truck",     badge:collected, badgeTone:"blue" },
    { id:"report",    label:"Report",    icon:"chart" },
    { id:"expenses",  label:"Expenses",  icon:"card" },
    { id:"dayclose",  label:"Day close", icon:"lock" },
    { id:"profile",   label:"Profile",   icon:"user" },
  ];
  var _first = String(user.name || "").split(" ")[0];
  var _dateLine = new Date().toLocaleDateString("en-GB", { weekday:"short", day:"numeric", month:"short" });
  var _selLabel = dfDateLabel(selectedDate);
  var topBar = <DFTopBar right={<React.Fragment><DFLiveClock /><DFRoundButton icon="logout" dark size={40} label="Sign out" onClick={onLogout} /></React.Fragment>} />;
  var dateDrop = allMyOrders.length > 0 ? (
    <DFDropdowns items={[{ key:"date", title:"Date", value:_selLabel, options:dfDateOptions(allMyOrders),
      onPick:function(v, o){ if (onSetSelectedDate) onSetSelectedDate(o && o.date ? dfDateFromInput(v) : v); } }]} />
  ) : null;
  var HERO = {
    warehouse: { kicker:"Pick up from warehouse", title:"Warehouse" },
    report:    { kicker:_dateLine + " · " + _first, title:_selLabel === "Today" ? "Today’s report" : "Report · " + _selLabel, date:true },
    expenses:  { kicker:"Fuel, parking and other costs", title:"Expenses" },
    dayclose:  { kicker:"Hand over cash and close the day", title:"Day close" },
    profile:   { kicker:"Hi " + _first, title:"Profile" },
  };
  var hero = HERO[tab];

  return (
    <div style={{ maxWidth:isDesktop?1280:430, margin:"0 auto", background:"#F2F4F7", height:"100dvh", display:"flex", flexDirection:"column", position:"relative", isolation:"isolate", width:"100%", overflow:"hidden" }}>
      <style>{DF_UI_CSS}</style>
      {toast && <Toast msg={toast.msg} toastKind={toast.ttype} />}

      <DFRingAlert user={user} openCount={openToday} onOpen={openCollected} />
      {vehOpen && <DFVehicleSheet user={user} onClose={function(saved) { setVehOpen(false); if (saved) showToast("Vehicle saved"); }} />}

      {tab==="preview" && reportData && <ReportPreview data={reportData} onClose={() => setTab("report")} />}

      {transferOrder && (
        <TransferModal order={transferOrder} fromDriverId={user.id} onRequestTransfer={handleTransferRequest} onClose={() => setTransferOrder(null)} />
      )}

      {/* ── Content (scrolls under the floating bar) ── */}
      <div style={{ flex:1, overflowY:"auto", display:"flex", flexDirection:"column", WebkitOverflowScrolling:"touch" }}>
        {hero && (
          <DFHero topBar={topBar} kicker={hero.kicker} title={hero.title} tail={tab === "warehouse" || tab === "expenses" || tab === "dayclose" || tab === "profile"}>
            {hero.date ? dateDrop : null}
          </DFHero>
        )}

        {tab !== "delivery" && tab !== "preview" && <DFAlertSetup user={user} />}

        {myOrders.length === 0 && tab !== "delivery" && tab !== "preview" && (
          <div style={{ margin:"0 16px 10px", background:"#FFFFFF", borderRadius:16, padding:"12px 14px", fontFamily:DF_F, color:"#4A505C", fontSize:13 }}>
            Waiting for admin to assign orders…
          </div>
        )}

        <div style={{ display:"flex", flexDirection:"column", flex:1, paddingBottom: tab==="delivery" ? 0 : 110 }}>
        {tab==="warehouse" && <DFVehicleBar user={user} onChange={pickVehicle} />}
        {tab==="warehouse" && !needVeh && <DriverWarehouseTab orders={orders} driverId={user.id}
          onScan={(id) => { onScan(id); showToast("📦 Order collected!", "success"); }}
          onRequestTransfer={handleTransferRequest}
          onOpenTransfer={setTransferOrder}
          onRemoveOrder={function(idOrInvoice) { onRemoveOrder && onRemoveOrder(idOrInvoice); }}
          onRefresh={onRefresh}
        />}
        {tab==="delivery" && <DriverDeliveryTab orders={orders} driverId={user.id} driverName={user.name}
          onStatusUpdate={(id,status,note,newPay,newTotal,extraAmount) => { onStatusUpdate(id,status,note,newPay,newTotal,extraAmount); showToast((STATUS_CFG[status].icon) + " " + (status),status==="delivered"?"success":"warn"); }}
          onOpenTransfer={setTransferOrder}
          onRequestHelp={function(order,key,label){ onRequestHelp && onRequestHelp(order,key,label,user); }}
          orderTags={orderTags} onSetTag={onSetTag}
          onAddOrder={onAddOrder}
          onEditOrder={onEditOrder}
          selectedDate={selectedDate}
          onSetSelectedDate={onSetSelectedDate}
          topBar={topBar}
          onGoScan={function(){ setTab("warehouse"); }}
        />}
        {tab==="report"    && <DriverReportTab   orders={myOrders} driverId={user.id} expenses={myExpenses} onOpenReport={(data) => { setReportData(data); setTab("preview"); }} />}
        {tab==="preview"   && reportData && <ReportPreview data={reportData} onClose={() => setTab("report")} />}
        {tab==="dayclose"  && <DayClosingTab orders={allMyOrders} driverId={user.id} driverName={user.name} onOpenCollected={openCollected} />}
        {tab==="expenses"  && <DriverExpensesTab  user={user} onPickVehicle={pickVehicle} driverId={user.id} driverName={user.name} expenses={myExpenses} orders={myOrders} onAddExpense={onAddExpense} onUpdateExpense={onUpdateExpense} onDeleteExpense={onDeleteExpense} />}
        {tab==="profile"   && <DriverProfileTab   user={user} onPickVehicle={pickVehicle} orders={myOrders} expenses={myExpenses} />}
        </div>
      </div>

      {tab !== "preview" && <DFFloatNav items={NAV} active={tab} onPick={setTab} />}
    </div>
  );
}

// ============================================================
// SECTION 19: ROOT APP & SUPABASE
// Lines: SUPABASE_URL/KEY, loadSupabaseSDK, getSupabase
// Lines: LS_KEYS, lsGet, lsSet
// Lines: dbLoadOrders, dbUpdateOrder, dbUpsertOrders
// Lines: dbLoadExpenses, dbLoadTransfers, dbUpsertTransfer
// Lines: StoreAdminApp, App (root component)
// Lines: addOrders, markScanned, updateStatus, approveTransfer
// Fix Supabase sync/save issues here
// ============================================================
/*  ROOT  */
// ─── Supabase config - REPLACE with your project values ─────────────────────
const SUPABASE_URL  = "https://ekcldonzncaguwgfooky.supabase.co";
// NOTE: This anon key is safe to expose client-side (by Supabase design)
// but RLS policies MUST be enabled on all tables — see SECURITY.md
const SUPABASE_ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVrY2xkb256bmNhZ3V3Z2Zvb2t5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyNTI4NTcsImV4cCI6MjA4OTgyODg1N30.Us2eCY-jgo5JIE-Vrl7Z0RyCEr88q2iXMJZk4wo_OSc";

// ─── Supabase SDK loader + client ────────────────────────────────────────────
function loadSupabaseSDK(callback) {
  if (window.supabase) { callback(); return; }
  var s = document.createElement("script");
  s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js";
  s.onload = callback;
  s.onerror = function() { console.warn("Failed to load Supabase SDK"); };
  document.head.appendChild(s);
}

function getSupabase() {
  if (window._supabase) return window._supabase;
  if (window.supabase && window.supabase.createClient) {
    window._supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON);
    return window._supabase;
  }
  return null;
}

// ─── localStorage fallback helpers ───────────────────────────────────────────
const LS_KEYS = {
  orders: "df_orders",
  transfers: "df_transfers",
  expenses: "df_expenses",
  driverProfiles: "df_driver_profiles",
  drivers: "df_drivers",
  lastClearDate: "df_last_clear_date",
  history: "df_daily_history",
  session: "df_session",
  passwords: "df_passwords",
  notifs: "df_admin_notifs",
  seenStatuses: "df_seen_statuses",
};
function lsGet(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch(e) { return fallback; }
}
function lsSet(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch(e) {}
}

// ─── Supabase DB helpers ──────────────────────────────────────────────────────
// v5.3: an order missing from the database is kept on the device (and sent again) only if it is
// today's. Older ones were removed on purpose, and sending them back restored outdated statuses.
function dfIsTodayOrder(o) {
  var d = String(o.assignedDate || o.date || "");
  var m = d.match(/^(\d{4})-(\d{2})-(\d{2})/);
  var dt = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : dfParseDMY(d);
  return !!dt && dt.toDateString() === new Date().toDateString();
}

// v5.3: for each uploaded invoice, the id of the earlier-day pending record to move to today
function dfCarryIds(prev, newOrders, todayStr, normD) {
  function dayNum(o) {
    var p = normD(o.assignedDate || o.date || "").split("/");
    return p.length === 3 ? Number(p[2]) * 10000 + Number(p[1]) * 100 + Number(p[0]) : 0;
  }
  var wanted = {}, hasToday = {}, best = {}, out = {};
  newOrders.forEach(function(n) { if (n.invoiceNo && !n._forceInsert) wanted[n.invoiceNo] = true; });
  prev.forEach(function(o) {
    if (!wanted[o.invoiceNo]) return;
    if (normD(o.assignedDate || o.date || "") === todayStr) { hasToday[o.invoiceNo] = true; return; }
    if (o.status !== "pending" || !o.id) return;
    if (!best[o.invoiceNo] || dayNum(o) >= dayNum(best[o.invoiceNo])) best[o.invoiceNo] = o;
  });
  Object.keys(best).forEach(function(inv) { if (!hasToday[inv]) out[inv] = best[inv].id; });
  return out;
}

async function dbLoadOrders() {
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await sb.from("orders").select("*").order("created_at", { ascending: false });
  if (error) { console.warn("Supabase load orders:", error.message); return null; }
  data.reverse(); // v5.3: fetch newest first (the API stops at 1000 rows), then show oldest first as before
  return data.map(function(r) {
    var cust = r.customer || "";
    var oo   = r.online_order_no || "";
    // Legacy fix: purely numeric customer = was OO number misidentified as customer
    if (/^\d{4,12}$/.test(cust) && !oo) { oo = cust; cust = "Unknown"; }
    return {
    id: r.id, invoiceNo: r.invoice_no, onlineOrderNo: oo,
    date: r.date, assignedDate: (function(){
      if (r.assigned_date) return r.assigned_date;
      // Fall back to updated_at date (when admin assigned = last update time)
      if (r.updated_at) {
        var d = new Date(r.updated_at);
        return d.getDate()+"/"+(d.getMonth()+1)+"/"+d.getFullYear();
      }
      return r.date || "";
    })(), store: r.store, customer: cust,
    address: r.address, phone: r.phone, total: Number(r.total),
    paymentType: r.payment_type, originalPaymentType: r.original_payment_type||"",
    status: r.status, driverId: r.driver_id, scanned: r.scanned||false,
    note: r.note||"", extraAmount: dfExtraFromNote(r.note), deliveredAt: r.delivered_at, updatedAt: r.updated_at,
  }; });
}

async function dbUpsertOrders(orders) {
  const sb = getSupabase();
  if (!sb) return;
  const rows = orders.map(function(o) { return {
    id: o.id, invoice_no: o.invoiceNo, online_order_no: o.onlineOrderNo||"",
    date: o.date, store: o.store, customer: o.customer,
    address: o.address||"", phone: o.phone||"", total: o.total,
    payment_type: o.paymentType, original_payment_type: o.originalPaymentType||"",
    status: o.status, driver_id: o.driverId, scanned: o.scanned||false,
    note: o.note||"", updated_at: new Date().toISOString(),
  }; });
  const { error } = await sb.from("orders").upsert(rows, { onConflict: "id" });
  if (error) console.warn("Supabase upsert orders:", error.message);
}

async function dbUpdateOrder(id, fields, invoiceNo) {
  const sb = getSupabase();
  if (!sb) return;
  const row = {};
  var DB_VALID_STATUSES = ["delivered","cancelled","postponed","pending"];
  if (fields.status !== undefined && DB_VALID_STATUSES.includes(fields.status)) row.status = fields.status;
  if (fields.driverId !== undefined)    row.driver_id = fields.driverId;
  if (fields.scanned !== undefined)     row.scanned = fields.scanned;
  if (fields.note !== undefined)        row.note = String(fields.note||"").slice(0, 500);
  if (fields.paymentType !== undefined) row.payment_type = fields.paymentType;
  if (fields.originalPaymentType !== undefined) row.original_payment_type = fields.originalPaymentType;
  if (fields.total !== undefined && typeof fields.total === "number" && fields.total >= 0 && fields.total <= 99999) row.total = fields.total;
  if (fields.assignedDate !== undefined) row.assigned_date = fields.assignedDate;
  if (fields.extraAmount !== undefined)  row.extra_amount = fields.extraAmount;
  row.updated_at = new Date().toISOString();

  // Try update by id first
  const { data, error } = await sb.from("orders").update(row).eq("id", id).select("id");
  if (error) { console.warn("Supabase update order by id:", error.message); }

  // If no rows matched (id not in DB), fallback to invoice_no
  if (!error && (!data || data.length === 0) && invoiceNo) {
    const { error: e2 } = await sb.from("orders").update(row).eq("invoice_no", invoiceNo);
    if (e2) console.warn("Supabase update order by invoice_no:", e2.message);
  }
}

function dfExpRow(r) { return {
    id: r.id, driverId: r.driver_id, driverName: r.driver_name||"",
    type: r.type, amount: Number(r.amount), note: r.note||"",
    createdAt: r.created_at, vehicleId: r.vehicle_id||"", vehicleLabel: r.vehicle_label||"",
  }; }
async function dbLoadExpenses() {
  const sb = getSupabase();
  if (!sb) return null;
  var all = [];
  for (var i = 0; i < 30; i++) { // v5.6: the database answers with at most 1000 rows, so read page by page
    const { data, error } = await sb.from("expenses").select("*").order("created_at", { ascending: false }).order("id").range(i * 1000, i * 1000 + 999);
    if (error) { console.warn("Supabase load expenses:", error.message); return null; }
    all = all.concat(data);
    if (data.length < 1000) break;
  }
  return all.map(dfExpRow);
}

async function dbUpdateExpense(id, fields) {
  var sb = getSupabase();
  if (!sb) return;
  var row = {};
  if (fields.type !== undefined)   row.type   = fields.type;
  if (fields.amount !== undefined) row.amount = fields.amount;
  if (fields.note !== undefined)   row.note   = fields.note;
  var result = await sb.from("expenses").update(row).eq("id", id);
  if (result.error) console.warn("Expense update err:", result.error.message);
}

async function dbDeleteExpense(id) {
  var sb = getSupabase();
  if (!sb) return;
  await sb.from("expenses").delete().eq("id", id);
}

async function dbInsertExpense(exp) {
  const sb = getSupabase();
  if (!sb) return;
  const row = {
    id: exp.id, driver_id: exp.driverId, driver_name: exp.driverName||"",
    type: exp.type, amount: exp.amount, note: exp.note||"",
    created_at: exp.createdAt||new Date().toISOString(),
  };
  var { error } = await sb.from("expenses").insert(exp.vehicleId ? Object.assign({ vehicle_id: exp.vehicleId, vehicle_label: exp.vehicleLabel||"" }, row) : row);
  if (error && exp.vehicleId && /vehicle_|PGRST204/.test(String(error.code) + error.message)) error = (await sb.from("expenses").insert(row)).error; // never lose the expense
  if (error) console.warn("Supabase insert expense:", error.message);
}

async function dbLoadTransfers() {
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await sb.from("transfers").select("*").order("created_at", { ascending: false });
  if (error) { console.warn("Supabase load transfers:", error.message); return null; }
  return data.map(function(r) { return {
    id: r.id, order: r.order_data ? JSON.parse(r.order_data) : {},
    fromDriverId: r.from_driver_id, toDriverId: r.to_driver_id,
    reason: r.reason||"", status: r.status, createdAt: r.created_at || "",
  }; });
}

async function dbUpsertTransfer(tr) {
  const sb = getSupabase();
  if (!sb) return;
  const { error } = await sb.from("transfers").upsert({
    id: tr.id, order_data: JSON.stringify(tr.order||{}),
    from_driver_id: tr.fromDriverId, to_driver_id: tr.toDriverId,
    reason: tr.reason||"", status: tr.status,
  }, { onConflict: "id" });
  if (error) console.warn("Supabase upsert transfer:", error.message);
}

async function dbLoadDriverProfiles() {
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await sb.from("driver_profiles").select("*");
  if (error) { console.warn("Supabase load drivers:", error.message); return null; }
  const profiles = {};
  data.forEach(function(r) {
    profiles[r.id] = {
      id: r.id, name: r.name, avatar: r.avatar||"", phone: r.phone||"",
      status: r.status||"active", vehicleType: r.vehicle_type||"Car",
      vehicleNo: r.vehicle_no||"", licenseNo: r.license_no||"",
      nationality: r.nationality||"", joinDate: r.join_date||"",
      daftarExpiry: r.daftar_expiry||"",
    };
  });
  return profiles;
}

const DEFAULT_PROFILES = {
  asif:      { vehicleType:"Car",  vehicleNo:"", licenseNo:"", nationality:"Indian",    phone:"+96555001001", status:"active", joinDate:"2023-01-15", daftarExpiry:"2026-08-01", avatar:"AS" },
  jasir:     { vehicleType:"Van",  vehicleNo:"", licenseNo:"", nationality:"Pakistani", phone:"+96555001002", status:"active", joinDate:"2022-06-10", daftarExpiry:"2026-11-15", avatar:"JA" },
  prathyush: { vehicleType:"Bike", vehicleNo:"", licenseNo:"", nationality:"Indian",    phone:"+96555001003", status:"active", joinDate:"2024-03-01", daftarExpiry:"2025-12-31", avatar:"PR" },
  iqbal:     { vehicleType:"Car",  vehicleNo:"", licenseNo:"", nationality:"Pakistani", phone:"+96555001004", status:"active", joinDate:"2021-09-20", daftarExpiry:"2027-03-10", avatar:"IQ" },
};


function StoreAdminApp({ user, orders, adminNotifs, onMarkNotifRead, onClearNotifs, onlineDrivers, activeDrivers, onLogout }) {
  const myStore = user.store;
  const isDesktop = useIsDesktop();
  const myNotifs = adminNotifs.filter(function(n) { return n.store === myStore; });
  const unread = myNotifs.filter(function(n){ return !n.read; }).length;

  return (
    <div style={{ height:"100dvh", background:"#F2F4F7", display:"flex", flexDirection:"column", maxWidth:isDesktop?1280:480, margin:"0 auto", width:"100%", position:"relative", isolation:"isolate" }}>
      {/* Header */}
      <div style={{ padding:"16px 20px 12px", background:"linear-gradient(180deg,#C9D8EE 0%,#DEE7F4 70%,#E9EEF6 100%)", borderBottom:"1px solid rgba(17,19,23,.066)", flexShrink:0 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:18, fontWeight:800 }}>DeliverFlow</div>
            <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:12 }}>{myStore} · Store Admin</div>
          </div>
          <button onClick={onLogout} style={{ background:"rgba(17,19,23,.088)", border:"none", borderRadius:8, padding:"5px 10px", color:"rgba(17,19,23,.8)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:11, cursor:"pointer" }}>Sign Out</button>
        </div>
        <div style={{ display:"flex", gap:10, marginTop:10, overflowX:"auto" }}>
          {DRIVERS.filter(function(d){ return d.status !== "inactive"; }).map(function(d) {
            var isOnline = onlineDrivers && onlineDrivers[d.id];
            var isActive = activeDrivers && activeDrivers[d.id];
            return (
              <div key={d.id} style={{ display:"flex", alignItems:"center", gap:5, flexShrink:0 }}>
                <div style={{ width:8, height:8, borderRadius:"50%", background:isOnline?"#0B7A54":"#C3CAD4",
                  boxShadow:isOnline?"0 0 6px #0B7A54":"none",
                  animation:(isOnline&&isActive)?"pulse 1.2s ease-in-out infinite":"none" }} />
                <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:isOnline?"#0B7A54":"rgba(17,19,23,.5)", fontSize:11 }}>{d.name}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Alerts */}
      <div style={{ flex:1, overflowY:"auto", padding:"16px 16px 40px" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
          <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"#111317", fontSize:16, fontWeight:700 }}>
            {myStore} Updates
            {unread > 0 && <span style={{ background:"#D12F2F", color:"#fff", borderRadius:20, padding:"2px 8px", fontSize:11, fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", marginLeft:8 }}>{unread}</span>}
          </div>
          {myNotifs.length > 0 && (
            <button onClick={onClearNotifs} style={{ background:"none", border:"none", color:"#2F5BEA", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:12, cursor:"pointer" }}>Mark all read</button>
          )}
        </div>

        {myNotifs.length === 0 ? (
          <div style={{ textAlign:"center", color:"rgba(17,19,23,.5)", fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", padding:40 }}>No updates yet for {myStore}</div>
        ) : <div style={dfGrid(isDesktop)}>{myNotifs.map(function(n) {
          var sc = STATUS_CFG[n.notifType] || STATUS_CFG.pending;
          var isHelp = n.notifType === "help";
          return (
            <div key={n.id} onClick={function(){ onMarkNotifRead(n.id); }}
              style={{ background:isHelp?(n.read?"rgba(209,47,47,.05)":"rgba(209,47,47,.1)"):(n.read?"rgba(17,19,23,.033)":"rgba(17,19,23,.077)"),
                border:"1px solid "+(isHelp?"rgba(239,68,68,"+(n.read?".2)":".5)"):(n.read?"rgba(17,19,23,.066)":sc.color+"44")),
                borderRadius:14, padding:14, marginBottom:10, cursor:"pointer" }}>
              <div style={{ display:"flex", gap:10, alignItems:"flex-start" }}>
                {(function() {
                  if (isHelp) {
                    return <div style={{ width:40, height:40, borderRadius:12, background:"rgba(209,47,47,.15)", border:"1.5px solid rgba(209,47,47,.4)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, flexShrink:0, fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight:800, color:"#D12F2F", boxShadow:"0 0 12px rgba(209,47,47,.5), 0 0 24px rgba(209,47,47,.2)" }}>SOS</div>;
                  }
                  const statusColors = {
                    delivered: { face:"#0B7A54", side:"#0B6E4C", base:"#047857", glow:"34,197,94" },
                    postponed: { face:"#6D45D9", side:"#7C3AED", base:"#6D28D9", glow:"139,92,246" },
                    cancelled: { face:"#D12F2F", side:"#B42020", base:"#B91C1C", glow:"239,68,68" },
                  };
                  const sc2 = statusColors[n.notifType] || { face:"#5B6270", side:"#4B5563", base:"#C3CAD4", glow:"107,114,128" };
                  const letter = (n.notifType||"?").charAt(0).toUpperCase();
                  return (
                    <div style={{ position:"relative", width:40, height:40, flexShrink:0 }}>
                      <div style={{ position:"absolute", inset:-6, borderRadius:18, background:"rgba("+sc2.glow+",.3)", filter:"blur(8px)" }} />
                      <div style={{ position:"relative", width:40, height:40, borderRadius:12, background:sc2.face, display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 0 0 1px rgba(17,19,23,.195) inset" }}>
                        <span style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontSize:22, fontWeight:800, color:"#111317", lineHeight:1 }}>{letter}</span>
                      </div>
                    </div>
                  );
                })()}
                <div style={{ flex:1 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:3 }}>
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:isHelp?"#D12F2F":(n.read?"rgba(17,19,23,.8)":sc.color), fontSize:13, fontWeight:700 }}>
                      {isHelp ? "SOS - "+n.driver+" needs help" : n.notifType.charAt(0).toUpperCase()+n.notifType.slice(1)+" - #"+n.orderId}
                    </div>
                    <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.5)", fontSize:11 }}>
                      {smartTime(n.time)}
                    </div>
                  </div>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.9)", fontSize:13 }}>{isHelp ? n.note : n.customer}</div>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:12, marginTop:2 }}>
                    {isHelp ? "Order #"+n.orderId+" · Driver: "+n.driver : n.payment+" · KD "+Number(n.amount).toFixed(3)}
                  </div>
                  <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.65)", fontSize:12 }}>Driver: {n.driver}</div>
                  {n.note && !isHelp && <div style={{ fontFamily:"Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color:"rgba(17,19,23,.575)", fontSize:11, marginTop:3, fontStyle:"italic" }}>{n.note}</div>}
                </div>
                {!n.read && <div style={{ width:8, height:8, borderRadius:"50%", background:sc.color, flexShrink:0, marginTop:4, boxShadow:"0 0 6px "+sc.color }} />}
              </div>
            </div>
          );
        })}</div>}
      </div>
    </div>
  );
}

window.App = function App() {
  const [user, setUser] = useState(function() {
    var session = lsGet(LS_KEYS.session, null);
    // Validate session token — rejects manually edited localStorage
    return validateSession(session);
  });
  const [orders, setOrders]           = useState(function() { return lsGet(LS_KEYS.orders, []); });
  const [selectedDate, setSelectedDate] = useState(new Date().toDateString());
  // v5.3: app left open overnight - when the day changes, move from the old "today" to the new one
  const dayRef = useRef(new Date().toDateString());
  useEffect(function() {
    function checkDay() {
      var now = new Date().toDateString();
      var was = dayRef.current;
      if (now === was) return;
      dayRef.current = now;
      setSelectedDate(function(cur) { return !cur || cur === was ? now : cur; });
    }
    var iv = setInterval(checkDay, 30000);
    document.addEventListener("visibilitychange", checkDay);
    window.addEventListener("focus", checkDay);
    return function() { clearInterval(iv); document.removeEventListener("visibilitychange", checkDay); window.removeEventListener("focus", checkDay); };
  }, []);
  // Smart date: keep today selected always (new day = fresh start)
  // Don't auto-switch — let users see the empty state for today and tap date filter for history
  const [transfers, setTransfers]     = useState(function() { return lsGet(LS_KEYS.transfers, []); });
  const [adminNotifs, setAdminNotifs] = useState(function(){ return lsGet(LS_KEYS.notifs, []); });
  const prevNotifCount = React.useRef(0);
  useEffect(function() {
    // Persist notifications
    lsSet(LS_KEYS.notifs, adminNotifs.slice(0, 100)); // keep last 100
    // Play sound for new unread
    var unread = adminNotifs.filter(function(n){ return !n.read; }).length;
    if (unread > prevNotifCount.current) {
      var newest = adminNotifs[0];
      if (newest && !newest.read) {
        playSound(newest.notifType === "help" ? "help" : "notify");
      }
    }
    prevNotifCount.current = unread;
  }, [adminNotifs]);
  const [expenses, setExpenses]       = useState(function() { return lsGet(LS_KEYS.expenses, []); });
  const [driverProfiles, setDriverProfiles] = useState(function() { return lsGet(LS_KEYS.driverProfiles, DEFAULT_PROFILES); });
  const [saveStatus, setSaveStatus]   = useState("");
  const [clearConfirm, setClearConfirm] = useState(false);
  const [onlineDrivers, setOnlineDrivers] = useState({});
  const [activeDrivers, setActiveDrivers] = useState({}); // drivers actively using browser
  const [driverSpots, setDriverSpots] = useState({}); // v5.6: last place and last online time of every driver
  const [history, setHistory] = useState(function() { return lsGet(LS_KEYS.history, []); });
  const [orderTags, setOrderTags] = useState(function() { return lsGet("df_order_tags", {}); });
  useEffect(function() { lsSet("df_order_tags", orderTags); }, [orderTags]);
  function setTag(invoiceNo, tag) { setOrderTags(function(p){ var n={...p}; if(tag) n[invoiceNo]=tag; else delete n[invoiceNo]; return n; }); }
  useEffect(function() { lsSet(LS_KEYS.history, history); }, [history]);
  const [dbConnected, setDbConnected] = useState(false);
  const [syncing, setSyncing]         = useState(false);

  // ── Auto-save to localStorage (offline cache) ─────────────────────────────
  useEffect(function() { lsSet(LS_KEYS.orders, orders); }, [orders]);
  useEffect(function() { if (user) { lsSet(LS_KEYS.session, user); } else { lsSet(LS_KEYS.session, null); } }, [user]);
  useEffect(function() { lsSet(LS_KEYS.transfers, transfers); }, [transfers]);
  useEffect(function() { lsSet(LS_KEYS.expenses, expenses); }, [expenses]);
  useEffect(function() { lsSet(LS_KEYS.driverProfiles, driverProfiles); }, [driverProfiles]);

  // ── Auto-clear at midnight ────────────────────────────────────────────────
  // Midnight auto-clear removed — data is kept permanently with day filter

  // ── Load Supabase SDK + Realtime subscriptions (once on mount) ───────────
  useEffect(function() {
    if (SUPABASE_URL.includes("YOUR_PROJECT")) {
      console.log("Supabase not configured - using localStorage only");
      return;
    }

    function setupRealtime() {
      var sb = getSupabase();
      if (!sb) { console.warn("Supabase SDK not ready"); return; }

      // Realtime: orders table
      sb.channel("orders-changes")
        .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, function(payload) {
          setOrders(function(prev) {
            if (payload.eventType === "DELETE") {
              return prev.filter(function(o) { return o.id !== payload.old.id; });
            }
            var r = payload.new;
            // Only process if record already exists in state (UPDATE only)
            // Never add new records from realtime INSERT — that causes duplication
            // New records are added by addOrders() directly
            var exists = prev.find(function(o) { return o.id === r.id; });
            if (!exists) {
              if (payload.eventType === "INSERT") {
                // Check if we already have this EXACT record (same id)
                // Don't block by invoiceNo — same invoice can appear on different days
                // Allow through so drivers receive new manual orders immediately
              } else {
                return prev; // UPDATE but id not found — skip
              }
            }
            var fixedCustomer = r.customer || "";
            var fixedOO = r.online_order_no || "";
            if (/^\d{4,12}$/.test(fixedCustomer) && !fixedOO) {
              fixedOO = fixedCustomer;
              fixedCustomer = "Unknown";
            }
            var updated = {
              id: r.id, invoiceNo: r.invoice_no, onlineOrderNo: fixedOO || (exists && exists.onlineOrderNo) || "",
              date: r.date, assignedDate: (function(){
                if (r.assigned_date) return r.assigned_date;
                if (r.updated_at) { var d=new Date(r.updated_at); return d.getDate()+"/"+(d.getMonth()+1)+"/"+d.getFullYear(); }
                return r.date || "";
              })(), store: r.store, customer: fixedCustomer,
              address: r.address, phone: r.phone, total: Number(r.total),
              paymentType: r.payment_type, originalPaymentType: r.original_payment_type||"",
              status: r.status, driverId: r.driver_id, scanned: r.scanned||false,
              note: r.note||"", extraAmount: dfExtraFromNote(r.note),
            };
            // Generate admin notification for status changes from other devices
            var ALERT_STATUSES = ["delivered","cancelled","postponed"];
            if (payload.eventType === "UPDATE" && exists && exists.status !== r.status && ALERT_STATUSES.indexOf(r.status) !== -1) {
              var seenKey = r.invoice_no + ":" + r.status;
              var seen = lsGet(LS_KEYS.seenStatuses, {});
              if (!seen[seenKey]) {
                seen[seenKey] = true;
                lsSet(LS_KEYS.seenStatuses, seen);
                var drvName = (DRIVERS.find(function(d){ return d.id===r.driver_id; })||{}).name || r.driver_id;
                setAdminNotifs(function(prev2) {
                  var newNotif = {
                    id: uid(), notifType: r.status, orderId: r.invoice_no,
                    onlineOrderNo: r.online_order_no||"",
                    customer: r.customer, store: r.store, amount: Number(r.total),
                    payment: r.payment_type, driver: drvName, note: r.note||"",
                    icon: STATUS_CFG[r.status] ? STATUS_CFG[r.status].icon : "", read: false,
                    time: new Date().toISOString(),
                  };
                  var combined = [newNotif, ...prev2];
                  lsSet(LS_KEYS.notifs, combined.slice(0, 100));
                  return combined;
                });
                playSound("notify");
              }
            }
            if (exists) return prev.map(function(o) { return o.id === r.id ? Object.assign({}, o, updated) : o; });
            // For INSERT: deduplicate by id before adding
            if (prev.some(function(o) { return o.id === updated.id; })) return prev;
            return [...prev, updated];
          });
        }).subscribe();

      // Realtime: expenses table
      sb.channel("expenses-changes")
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "expenses" }, function(payload) {
          var r = payload.new;
          var newExp = dfExpRow(r);
          setExpenses(function(prev) {
            if (prev.find(function(e) { return e.id === r.id; })) return prev;
            return [newExp, ...prev];
          });
        }).subscribe();

      // Realtime: help_requests
      sb.channel("help-requests-changes")
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "help_requests" }, function(payload) {
          var r = payload.new;
          setAdminNotifs(function(prev) {
            if (prev.find(function(n) { return n.id === r.id; })) return prev;
            var n = [{
              id: r.id, notifType: "help", helpKey: r.help_key,
              orderId: r.invoice_no, customer: r.customer, store: r.store || "",
              amount: 0, payment: "", driver: r.driver_name, note: r.help_label,
              icon: "SOS", read: false, time: r.created_at || new Date().toISOString(),
            }, ...prev];
            lsSet(LS_KEYS.notifs, n.slice(0, 100));
            return n;
          });
          playSound("help");
        }).subscribe();
    }

    window.__dfSetupRealtime = setupRealtime; // v5.2.2: lets the wake-up catch-up reconnect live updates
    loadSupabaseSDK(setupRealtime);
    return function() {};
  }, []);

  // ── Fetch DB data + recover missed notifications on every login ───────────
  useEffect(function() {
    if (!user) return; // only run when logged in
    if (SUPABASE_URL.includes("YOUR_PROJECT")) return;

    function runFetch(quiet) {
      var sb = getSupabase();
      if (!sb) return;
      if (!quiet) setSyncing(true);
      Promise.all([
        dbLoadOrders(),
        dbLoadExpenses(),
        dbLoadTransfers(),
        dbLoadDriverProfiles(),
      ]).then(function(results) {
        var dbOrders = results[0], dbExpenses = results[1], dbTransfers = results[2], dbProfiles = results[3];

        if (dbOrders && dbOrders.length > 0) {
          var localOrders = lsGet(LS_KEYS.orders, []);
          var dbById = {};
          dbOrders.forEach(function(o) { if (o.id) dbById[o.id] = o; });

          // Log for debugging driver order issues
          if (user && user.role === "driver") {
            var myDbOrders = dbOrders.filter(function(o) { return o.driverId === user.id; });
            console.log("DB LOAD — Total:", dbOrders.length, "My orders:", myDbOrders.length, "Driver:", user.id);
            if (myDbOrders.length > 0) console.log("Sample order:", JSON.stringify(myDbOrders[0]).slice(0,150));
          };

          var finalOrders;
          if (user && user.role === "driver") {
            // Drivers: DB is single source of truth — no local merge
            finalOrders = dbOrders;
          } else {
            // Admin: add local-only orders not yet in DB
            var localOOMap = {};
            localOrders.forEach(function(o) { if (o.invoiceNo && o.onlineOrderNo) localOOMap[o.invoiceNo] = o.onlineOrderNo; });
            var merged2 = dbOrders.map(function(o) {
              if (!o.onlineOrderNo && localOOMap[o.invoiceNo]) return Object.assign({}, o, { onlineOrderNo: localOOMap[o.invoiceNo] });
              return o;
            });
            var localOnly = localOrders.filter(function(o) { return o.id && !dbById[o.id] && dfIsTodayOrder(o); });
            if (localOnly.length > 0) {
              merged2 = merged2.concat(localOnly);
              var sbSync = getSupabase();
              if (sbSync) {
                var syncRows = localOnly.map(function(o) { return {
                  id: o.id, invoice_no: o.invoiceNo, online_order_no: o.onlineOrderNo||"",
                  date: o.date||"", assigned_date: o.assignedDate||"", store: o.store||"",
                  customer: o.customer||"", address: o.address||"", phone: o.phone||"",
                  total: o.total||0, payment_type: o.paymentType||"Cash",
                  original_payment_type: o.originalPaymentType||"", status: o.status||"pending",
                  driver_id: o.driverId||null, scanned: o.scanned||false, note: o.note||"",
                  created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
                }; });
                sbSync.from("orders").upsert(syncRows, { onConflict: "id" }).then(function(){}, function(){});
              }
            }
            var seen2 = new Set();
            finalOrders = merged2.filter(function(o) { if (!o.id||seen2.has(o.id)) return false; seen2.add(o.id); return true; });
          }

          setOrders(finalOrders);
          lsSet(LS_KEYS.orders, finalOrders);

          // ── Missed-notification recovery ─────────────────────────────────
          // Only run for admin — drivers don't need notifications
          if (user && user.role === "admin") {
          var ALERT_STATUSES = ["delivered","cancelled","postponed"];
          var seenStatuses = lsGet(LS_KEYS.seenStatuses, {});
          var existingNotifs = lsGet(LS_KEYS.notifs, []);
          var missedNotifs = [];

          finalOrders.forEach(function(o) {
            if (ALERT_STATUSES.indexOf(o.status) === -1) return;
            var key = o.invoiceNo + ":" + o.status;
            if (seenStatuses[key]) return;
            var alreadySaved = existingNotifs.some(function(n) {
              return n.orderId === o.invoiceNo && n.notifType === o.status;
            });
            if (alreadySaved) { seenStatuses[key] = true; return; }
            var drvName = (DRIVERS.find(function(d){ return d.id === o.driverId; })||{}).name || o.driverId || "Driver";
            missedNotifs.push({
              id: uid(),
              notifType: o.status,
              orderId: o.invoiceNo,
              onlineOrderNo: o.onlineOrderNo || "",
              customer: o.customer,
              store: o.store,
              amount: o.total,
              payment: o.paymentType,
              driver: drvName,
              note: o.note || "",
              icon: STATUS_CFG[o.status] ? STATUS_CFG[o.status].icon : "📋",
              read: false,
              time: o.updatedAt || o.deliveredAt || new Date().toISOString(),
            });
            seenStatuses[key] = true;
          });

          lsSet(LS_KEYS.seenStatuses, seenStatuses);

          if (missedNotifs.length > 0) {
            missedNotifs.sort(function(a, b) { return new Date(b.time) - new Date(a.time); });
            setAdminNotifs(function(prev) {
              var combined = missedNotifs.concat(prev);
              lsSet(LS_KEYS.notifs, combined.slice(0, 100));
              return combined.slice(0, 100);
            });
            playSound("notify");
          }
          } // end admin-only
          // ─────────────────────────────────────────────────────────────────
        }

        if (dbExpenses && dbExpenses.length > 0)  { setExpenses(dbExpenses);   lsSet(LS_KEYS.expenses, dbExpenses); }
        if (dbTransfers && dbTransfers.length > 0) { setTransfers(dbTransfers); lsSet(LS_KEYS.transfers, dbTransfers); }
        if (dbProfiles) {
          Object.keys(dbProfiles).forEach(function(id) {
            var p = dbProfiles[id];
            var idx = DRIVERS.findIndex(function(d) { return d.id === id; });
            if (idx >= 0) { DRIVERS[idx] = Object.assign({}, DRIVERS[idx], p); }
            else { DRIVERS.push(p); }
          });
          setDriverProfiles(dbProfiles);
          lsSet(LS_KEYS.driverProfiles, dbProfiles);
        }
        setDbConnected(true);
        setSyncing(false);
      }).catch(function(err) {
        console.warn("Supabase load failed, using cache:", err);
        setSyncing(false);
      });
    }

    loadSupabaseSDK(function() { runFetch(false); });

    // v5.2.2: when the computer wakes up, the tab comes back, or the internet returns,
    // reload from the database so missed status changes become alerts; admin also re-checks every 60s.
    var _lastFetch = Date.now();
    function _catchUp(force) {
      if (typeof document !== "undefined" && document.hidden) return;
      if (!force && Date.now() - _lastFetch < 15000) return;
      _lastFetch = Date.now();
      try { runFetch(true); } catch (e) { console.warn("catch-up failed", e); }
      try {
        var sbW = getSupabase();
        if (sbW && sbW.getChannels) {
          var chs = sbW.getChannels();
          var broken = chs.length === 0 || chs.some(function(c) { return c.state !== "joined" && c.state !== "joining"; });
          if (broken && window.__dfSetupRealtime) {
            Promise.resolve(sbW.removeAllChannels()).then(function() { window.__dfSetupRealtime(); }, function() { window.__dfSetupRealtime(); });
          }
        }
      } catch (e) {}
    }
    function _onVis() { _catchUp(false); }
    function _onOnline() { _catchUp(true); }
    document.addEventListener("visibilitychange", _onVis);
    window.addEventListener("focus", _onVis);
    window.addEventListener("online", _onOnline);
    var _tickLast = Date.now();
    var _catchIv = setInterval(function() {
      var now = Date.now();
      var slept = now - _tickLast > 90000; // timers stopped: the computer was asleep
      _tickLast = now;
      if (slept) _catchUp(true);
      else if (user && user.role === "admin" && now - _lastFetch >= 60000) _catchUp(true);
    }, 20000);

    // Auto-cleanup: delete orders older than 7 days from Supabase
    // Runs once per session, only for admin users
    if (user && user.role === "admin") {
      loadSupabaseSDK(function() {
        var sbClean = getSupabase && getSupabase();
        if (!sbClean) return;
        var cutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
        sbClean.from("orders").delete().lt("created_at", cutoff)
          .then(function(res) {
            if (res && res.error) console.warn("Cleanup err:", res.error.message);
          }, function(){});
      });
    }
    return function() {
      document.removeEventListener("visibilitychange", _onVis);
      window.removeEventListener("focus", _onVis);
      window.removeEventListener("online", _onOnline);
      clearInterval(_catchIv);
    };
  }, [user]);

  // ── Polling fallback (every 30s) — read-only, never writes to DB ──────────
  useEffect(function() {
    if (!user) return;
    var pollInterval = setInterval(function() {
      if (!user) return;
      dbLoadOrders().then(function(data) {
        if (!data || data.length === 0) return;
        setOrders(function(prev) {
          // Build map of DB records by their unique id
          var dbById = {};
          data.forEach(function(o) { if (o.id) dbById[o.id] = o; });

          // Keep local-only records (not yet saved to DB — no matching id)
          var localOnly = prev.filter(function(o) { return o.id && !dbById[o.id] && dfIsTodayOrder(o); });

          // Merge: DB is source of truth, append local-only
          var merged = data.concat(localOnly);

          // Deduplicate by id
          var seenIds = new Set();
          merged = merged.filter(function(o) {
            if (!o.id || seenIds.has(o.id)) return false;
            seenIds.add(o.id);
            return true;
          });

          // Only update state if something actually changed
          var prevMap = {};
          prev.forEach(function(o) { if (o.id) prevMap[o.id] = o.status + "|" + o.driverId + "|" + o.scanned + "|" + (o.assignedDate||""); });
          var changed = merged.length !== prev.length || merged.some(function(o) {
            return !prevMap[o.id] || prevMap[o.id] !== (o.status + "|" + o.driverId + "|" + o.scanned + "|" + (o.assignedDate||""));
          });
          if (!changed) return prev;
          lsSet(LS_KEYS.orders, merged);
          return merged;
        });
      }).catch(function(){});
    }, 30000);
    return function() { clearInterval(pollInterval); };
  }, [user]);

  // ── Driver place and last online time (v5.6) ──────────────────────────────
  // The phone reports only while the app is open on the screen. When it is hidden or closed, the
  // last report stays, so "last online" and "last location" are true times and never pretend to be live.
  useEffect(function() {
    if (SUPABASE_URL.includes("YOUR_PROJECT")) return;
    if (!user) {
      setOnlineDrivers({}); setActiveDrivers({}); setDriverSpots({});
      var sbOut = getSupabase();
      if (sbOut && window._presenceDriverId) {
        sbOut.from("driver_presence").upsert({
          driver_id: window._presenceDriverId, driver_name: window._presenceDriverName || "",
          online: false, active: false, updated_at: new Date().toISOString()
        }, { onConflict: "driver_id" }).then(function(){}, function(){});
      }
      window._presenceDriverId = null; window._presenceDriverName = null;
      return;
    }
    if (user.role === "driver") { window._presenceDriverId = user.id; window._presenceDriverName = user.name; }

    var stopped = false, iv = null, onVis = null;
    loadSupabaseSDK(function() {
      var sb = getSupabase();
      if (!sb || stopped) return;

      if (user.role === "driver") {
        var newCols = true, named = null; // named: the last place we looked up a name for
        function send(more) {
          if (stopped) return;
          var row = Object.assign({ driver_id: user.id, driver_name: user.name, online: true, active: !document.hidden, updated_at: new Date().toISOString() }, more || {});
          if (!newCols) { delete row.located_at; delete row.loc_state; }
          sb.from("driver_presence").upsert(row, { onConflict: "driver_id" }).then(function(r) {
            if (r && r.error && ("loc_state" in row || "located_at" in row) && /located_at|loc_state|PGRST204/.test(String(r.error.code) + r.error.message)) { newCols = false; send(more); }
          }, function(){});
        }
        function near(a, b) { return a && Math.abs(a.lat - b.lat) < 0.002 && Math.abs(a.lng - b.lng) < 0.002; } // about 200 m
        function report() {
          if (stopped || document.hidden) return;
          if (!navigator.geolocation) { send({ loc_state: "unavailable" }); return; }
          navigator.geolocation.getCurrentPosition(function(pos) {
            if (stopped) return;
            var p = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            var spot = { latitude: p.lat, longitude: p.lng, located_at: new Date(Math.min(Date.now(), pos.timestamp || Date.now())).toISOString(), loc_state: "ok" };
            if (near(named, p)) { send(Object.assign({ area: named.area }, spot)); return; }
            send(Object.assign({ area: "" }, spot));
            fetch("https://nominatim.openstreetmap.org/reverse?lat=" + p.lat + "&lon=" + p.lng + "&format=json&addressdetails=1")
              .then(function(r) { return r.json(); })
              .then(function(d) {
                var a = (d && d.address) || {};
                named = { lat: p.lat, lng: p.lng, area: a.suburb || a.neighbourhood || a.city_district || a.town || a.city || "" };
                if (named.area) send(Object.assign({ area: named.area }, spot));
              }).catch(function(){});
          }, function(err) {
            send({ loc_state: err && err.code === 1 ? "denied" : "unavailable" }); // keeps the last known place
          }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 20000 });
        }
        onVis = function() { if (document.hidden) send(); else report(); };
        document.addEventListener("visibilitychange", onVis);
        report();
        iv = setInterval(report, 30000);
      }

      if (user.role === "admin" || user.role === "storeadmin") {
        function poll() {
          if (stopped) return;
          sb.from("driver_presence").select("*").then(function(res) {
            if (stopped || !res || !res.data) return;
            var on = {}, act = {}, all = {};
            res.data.forEach(function(r) {
              if (r.driver_id === "__upcoming__") return;
              var age = r.updated_at ? Date.now() - new Date(r.updated_at).getTime() : Infinity;
              all[r.driver_id] = { name: r.driver_name, online: !!r.online, seen: r.updated_at, latitude: Number(r.latitude) || null, longitude: Number(r.longitude) || null,
                area: r.area || "", locatedAt: r.located_at || null, locState: r.loc_state || "" };
              if (r.online && age < 120000) { on[r.driver_id] = all[r.driver_id]; if (r.active) act[r.driver_id] = true; }
            });
            setOnlineDrivers(on); setActiveDrivers(act); setDriverSpots(all);
          }, function(){});
        }
        poll();
        iv = setInterval(poll, 10000);
      }
    });
    return function() { stopped = true; if (iv) clearInterval(iv); if (onVis) document.removeEventListener("visibilitychange", onVis); };
  }, [user]);

  // ── v5.6: company, drivers, vehicles ──
  useEffect(function() {
    if (!user) { dfSetReset(); return; }
    var stopped = false;
    function load() {
      if (stopped || document.hidden) return;
      dfSetLoad(user).then(function(r) {
        if (stopped) return;
        if (r === "session") {
          try { sessionStorage.setItem("df_signin_msg", user.srv ? "Please sign in again." : "DeliverFlow is updated. Please sign in once more."); } catch (e) {}
          doLogout(); return;
        }
        if (user.role === "driver") dfSendVehicles(user);
      });
    }
    load();
    var iv = setInterval(load, 60000);
    document.addEventListener("visibilitychange", load); window.addEventListener("online", load);
    return function() { stopped = true; clearInterval(iv); document.removeEventListener("visibilitychange", load); window.removeEventListener("online", load); };
  }, [user]);

  function doLogout() {
    dfPushAck(true);
    if (user && user.srv) dfApi("df_logout", { p_token: user.srv });
    lsSet(LS_KEYS.session, null); setUser(null);
  }

  // The database part is already saved by Settings; this only updates the screen.
  function driverSaved(id, fields) {
    var idx = DRIVERS.findIndex(function(d) { return d.id === id; });
    if (idx >= 0) DRIVERS[idx] = Object.assign({}, DRIVERS[idx], fields); else DRIVERS.push(fields);
    setDriverProfiles(function(p) { var n = Object.assign({}, p); n[id] = Object.assign({}, p[id], fields); return n; });
  }

  // ── Clear all data for new day ────────────────────────────────────────────
  function saveHistorySnapshot(currentOrders, currentExpenses) {
    if (!currentOrders || currentOrders.length === 0) return;
    var dateStr = new Date().toLocaleDateString("en-KW", { day:"numeric", month:"short", year:"numeric" });
    var snap = { date: dateStr, timestamp: new Date().toISOString(), drivers: [] };

    DRIVERS.forEach(function(d) {
      var dOrds = currentOrders.filter(function(o) { return o.driverId === d.id; });
      if (dOrds.length === 0) return;
      var delivered  = dOrds.filter(function(o) { return o.status === "delivered"; });
      var cancelled  = dOrds.filter(function(o) { return o.status === "cancelled"; });
      var postponed  = dOrds.filter(function(o) { return o.status === "postponed"; });
      var pending    = dOrds.filter(function(o) { return o.status === "pending"; });
      var exchange   = dOrds.filter(function(o) { return isExchange(o.paymentType); });
      var nonExDel   = delivered.filter(function(o) { return !isExchange(o.paymentType) && !isExchange(o.originalPaymentType); });
      var cashCOD    = dfPaySums(delivered).cash;
      var dExp       = (currentExpenses||[]).filter(function(e) { return e.driverId === d.id; });
      var totalExp   = dExp.reduce(function(a,e) { return a+Number(e.amount); }, 0);
      var comm       = calcCommission(nonExDel.length);
      var expBreakdown = {};
      dExp.forEach(function(e) { expBreakdown[e.type] = (expBreakdown[e.type]||0) + Number(e.amount); });

      snap.drivers.push({
        id: d.id, name: d.name, avatar: d.avatar,
        totalAssigned: dOrds.length,
        delivered: delivered.length,
        cancelled: cancelled.length,
        postponed: postponed.length,
        pending: pending.length,
        exchange: exchange.length,
        nonExDelivered: nonExDel.length,
        cashCollected: cashCOD,
        commissionEarned: comm.earned,
        commissionAmount: comm.amount,
        vehicleExpenses: totalExp,
        expenseBreakdown: expBreakdown,
        netAmount: cashCOD + (comm.earned ? comm.amount : 0) - totalExp,
        successRate: dOrds.length > 0 ? Math.round(delivered.length / dOrds.length * 100) : 0,
      });
    });

    setHistory(function(prev) {
      var updated = [snap, ...prev].slice(0, 90); // keep 90 days
      lsSet(LS_KEYS.history, updated);
      return updated;
    });

    // Also save to Supabase daily_history table if connected
    var sb = getSupabase();
    if (sb) {
      sb.from("daily_history").insert({
        id: uid(),
        date: snap.date,
        snapshot: JSON.stringify(snap),
        created_at: snap.timestamp,
      }).then(function() {}).catch(function() {});
    }
  }

  function clearCollected() {
    // Remove only scanned/collected orders — keep pending and delivered
    setOrders(function(prev) {
      var keep = prev.filter(function(o) { return !o.scanned || o.status !== "pending"; });
      lsSet(LS_KEYS.orders, keep);
      var sb = getSupabase();
      if (sb) {
        sb.from("orders").delete()
          .eq("scanned", true).eq("status","pending")
          .then(function(){});
      }
      return keep;
    });
  }

  function clearAllData() {
    // Use a custom confirm since window.confirm is blocked in some environments
    setClearConfirm(true);
  }

  function doClearAllData() {
    // Guard: only execute if current user is admin
    var sess = lsGet(LS_KEYS.session, null);
    var validSess = validateSession(sess);
    if (!validSess || validSess.role !== "admin") {
      console.warn("Unauthorized clear attempt blocked");
      setClearConfirm(false);
      return;
    }
    setClearConfirm(false);
    saveHistorySnapshot(orders, expenses);
    // PERMANENT DATA POLICY: Only delete from Supabase explicitly
    // Orders are NEVER auto-deleted. This button marks today as cleared for the local view.
    // Data remains in Supabase permanently for history.
    var sb = getSupabase();
    if (sb) {
      // Get today's date string in d/m/yyyy format
      var d = new Date();
      var todayStr = d.getDate()+"/"+(d.getMonth()+1)+"/"+d.getFullYear();
      // Only delete orders assigned TODAY (not historical data)
      sb.from("orders").delete().eq("assigned_date", todayStr).then(function() {});
      // v5.6: expenses stay, they are the cost history of each vehicle
      sb.from("transfers").delete().gte("created_at", new Date().toISOString().slice(0,10)).then(function() {});
    }
    // Reload orders from DB after a moment to reflect the delete
    setTimeout(function() {
      var sb2 = getSupabase && getSupabase();
      if (sb2) {
        sb2.from("orders").select("*").order("created_at",{ascending:true}).then(function(res) {
          if (res && res.data) setOrders(res.data.map(function(r) {
            return { id:r.id, invoiceNo:r.invoice_no, onlineOrderNo:r.online_order_no||"",
              date:r.date, assignedDate:r.assigned_date||r.date||"", store:r.store, customer:r.customer||"",
              address:r.address||"", phone:r.phone||"", total:Number(r.total),
              paymentType:r.payment_type, originalPaymentType:r.original_payment_type||"",
              status:r.status, driverId:r.driver_id, scanned:r.scanned||false, note:r.note||"", extraAmount:dfExtraFromNote(r.note) };
          }));
        });
      }
    }, 1500);
    setSaveStatus("Today's orders cleared!");
    setTimeout(function() { setSaveStatus(""); }, 2500);
  }

  function addOrders(newOrders) {
    // Normalize any date format to D/M/YYYY for consistent comparison
    function normD(d) {
      if (!d) return "";
      var m = d.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (m) return parseInt(m[3]) + "/" + parseInt(m[2]) + "/" + m[1];
      return d;
    }
    var todayStr = (function(){ var d=new Date(); return d.getDate()+"/"+(d.getMonth()+1)+"/"+d.getFullYear(); })();

setOrders(function(prev) {
      const fresh = [];
      // Track invoiceNos that already have a today-pending record (prev or fresh)
      const todayPendingSet = new Set();
      prev.forEach(function(o) {
        if (o.status === "pending" && !o.scanned && normD(o.assignedDate||o.date||"") === todayStr) {
          todayPendingSet.add(o.invoiceNo);
        }
      });

      // v5.3: an undelivered order from an earlier day that is on today's PDF moves to today.
      // Only its latest pending record moves, and only if the invoice has no record today already.
      const carryIds = dfCarryIds(prev, newOrders, todayStr, normD);
      const movedRows = [];
      Object.keys(carryIds).forEach(function(inv) { todayPendingSet.add(inv); });

      // Step 1: update/merge existing records
      const merged = prev.map(function(o) {
        const match = newOrders.find(function(n) { return n.invoiceNo === o.invoiceNo && !n._forceInsert; });
        if (!match) return o;

        if (o.status === "delivered" || o.status === "cancelled") {
          var oldN = normD(o.assignedDate||o.date||"");
          var newN = normD(match.assignedDate||todayStr);
          if (oldN !== newN && !todayPendingSet.has(o.invoiceNo)) {
            var stableId = (o.invoiceNo + "_" + (newN||todayStr)).replace(/[^a-zA-Z0-9_]/g,"_");
            fresh.push({ ...match, id: stableId, status:"pending", scanned:false, assignedDate:newN||todayStr });
            todayPendingSet.add(o.invoiceNo);
          }
          return o;
        }
        if (o.status === "pending" && normD(o.assignedDate||o.date||"") !== todayStr) {
          if (!o.id || carryIds[o.invoiceNo] !== o.id) return o; // older duplicate: keep as history
          var carryDriver = match.driverId || o.driverId;
          var carried = {
            ...o,
            assignedDate: todayStr,
            driverId: carryDriver,
            // v5.4.1: a new day always starts as "To collect", even for the same driver
            scanned: false,
            onlineOrderNo: match.onlineOrderNo || o.onlineOrderNo || "",
            customer: (match.customer && match.customer !== "Unknown") ? match.customer : o.customer,
            address: match.address || o.address || "",
            phone: match.phone || o.phone || "",
          };
          movedRows.push(carried);
          return carried;
        }
        if (o.scanned === true && o.status === "pending") {
          return { ...o, onlineOrderNo: match.onlineOrderNo || o.onlineOrderNo || "" };
        }
        var isReup = (o.status === "postponed");
        var newAD = isReup ? todayStr : (normD(match.assignedDate)||todayStr);

        if (isReup && !todayPendingSet.has(o.invoiceNo)) {
          // Postponed order being re-assigned next day:
          // Use a new stable ID based on today's date so it's a fresh DB record
          // This guarantees it appears on the driver's dashboard regardless of old ID
          var reupStableId = (o.invoiceNo + "_" + todayStr.replace(/[^a-zA-Z0-9]/g,"_")).replace(/[^a-zA-Z0-9_]/g,"_");
          var reupOrder = {
            ...match,
            id: reupStableId,
            status: "pending",
            scanned: false,
            assignedDate: todayStr,
            driverId: match.driverId || o.driverId,
            customer: (match.customer && match.customer !== "Unknown") ? match.customer : o.customer,
            address: match.address || o.address || "",
            phone: match.phone || o.phone || "",
            onlineOrderNo: match.onlineOrderNo || o.onlineOrderNo || "",
          };
          fresh.push(reupOrder);
          todayPendingSet.add(o.invoiceNo);
          // Keep old postponed record as history
          return o;
        }

        if (isReup) return o; // already has a pending record for today: keep the postponed one as history
        var updated = {
          ...o,
          onlineOrderNo: match.onlineOrderNo||o.onlineOrderNo||"",
          assignedDate: newAD,
          driverId: match.driverId||o.driverId,
          customer: (match.customer&&match.customer!=="Unknown")?match.customer:o.customer,
          address: match.address||o.address||"",
          phone: match.phone||o.phone||"",
          status: isReup?"pending":o.status,
          scanned: isReup?false:o.scanned,
        };
        if (updated.id && updated.driverId !== o.driverId) movedRows.push(updated); // v5.3: save driver change
        return updated;
      });

      // Step 2: add brand-new invoices
      newOrders.forEach(function(n) {
        var isForce = n._forceInsert;
        var existsInPrev = prev.some(function(o){ return o.invoiceNo===n.invoiceNo; });
        var alreadyFresh = todayPendingSet.has(n.invoiceNo);
        if (isForce || (!existsInPrev && !alreadyFresh)) {
          var fo = { ...n };
          delete fo._forceInsert;
          if (isForce) {
            // Manual entry: always use unique ID so multiple manual orders
            // with the same invoice number don't overwrite each other
            fo.id = fo.id || uid();
          } else {
            // PDF orders: stable ID prevents duplicate DB rows on re-upload
            fo.id = fo.id || (fo.invoiceNo + "_" + (fo.assignedDate||todayStr)).replace(/[^a-zA-Z0-9_]/g,"_");
          }
          fresh.push(fo);
          if (!isForce) todayPendingSet.add(fo.invoiceNo); // only block dupes for PDF orders
        }
      });

      // v5.3: save moved orders. Only rows still pending in the database are touched, so a
      // delivery recorded by the driver a moment ago is never overwritten.
      if (movedRows.length > 0) {
        var sbMv = getSupabase&&getSupabase();
        if (sbMv) {
          Promise.all(movedRows.map(function(o) {
            return sbMv.from("orders").update({
              assigned_date:o.assignedDate, driver_id:o.driverId||null, scanned:o.scanned||false,
              updated_at:new Date().toISOString(),
            }).eq("id", o.id).eq("status", "pending").select("id").then(function(res) {
              if (!res || res.error || (res.data && res.data.length > 0)) return res;
              // Not pending in the database: this device was behind. If it was postponed (or is
              // missing there) or cancelled, add today's record; a delivered order is left alone.
              return sbMv.from("orders").select("status").eq("id", o.id).then(function(q) {
                if (!q || q.error) return q;
                var dbStatus = q.data && q.data[0] ? q.data[0].status : null;
                if (dbStatus && dbStatus !== "postponed" && dbStatus !== "cancelled") return q;
                return sbMv.from("orders").upsert([{
                  id:(o.invoiceNo + "_" + todayStr).replace(/[^a-zA-Z0-9_]/g,"_"),
                  invoice_no:o.invoiceNo, online_order_no:o.onlineOrderNo||"", date:o.date||todayStr,
                  assigned_date:todayStr, store:o.store||"", customer:o.customer||"", address:o.address||"",
                  phone:o.phone||"", total:o.total||0, payment_type:o.paymentType||"Cash",
                  original_payment_type:o.originalPaymentType||"", status:"pending", driver_id:o.driverId||null,
                  scanned:false, note:"", created_at:new Date().toISOString(), updated_at:new Date().toISOString(),
                }], { onConflict:"id", ignoreDuplicates:true });
              });
            });
          })).then(function(rs) {
            var bad = rs.filter(function(x){ return x && x.error; });
            if (bad.length) { console.warn("Move to today:", bad[0].error.message); setSaveStatus("⚠️ Some orders failed to save"); setTimeout(function(){setSaveStatus("");},5000); }
          }, function(e) { console.warn("Move to today err:", e); setSaveStatus("⚠️ Some orders failed to save"); setTimeout(function(){setSaveStatus("");},5000); });
        }
      }

      // Step 3: batch upsert fresh to Supabase
      if (fresh.length > 0) {
        var rows = fresh.map(function(o){ return {
          id:o.id, invoice_no:o.invoiceNo, online_order_no:o.onlineOrderNo||"",
          date:o.date||todayStr, assigned_date:o.assignedDate||todayStr,
          store:o.store||"", customer:o.customer||"", address:o.address||"", phone:o.phone||"",
          total:o.total||0, payment_type:o.paymentType||"Cash", original_payment_type:o.originalPaymentType||"",
          status:o.status||"pending", driver_id:o.driverId||null, scanned:o.scanned||false,
          note:o.note||"", created_at:new Date().toISOString(), updated_at:new Date().toISOString(),
        }; });
        var sbx = getSupabase&&getSupabase();
        if (sbx) {
          setSaveStatus("Saving "+rows.length+" orders...");
          var chunks=[], ci2=0;
          for(;ci2<rows.length;ci2+=50) chunks.push(rows.slice(ci2,ci2+50));
          var done2=0,errs2=0;
          chunks.forEach(function(chunk){
            sbx.from("orders").upsert(chunk,{onConflict:"id"}).then(function(res){
              done2++; if(res&&res.error){errs2++;console.warn("Upsert:",res.error.message);}
              if(done2===chunks.length){
                setSaveStatus(errs2?"⚠️ Some orders failed to save":"✅ "+rows.length+" orders saved!");
                setTimeout(function(){setSaveStatus("");},3000);
              }
            },function(e){done2++;errs2++;console.warn("Upsert err:",e);
              if(done2===chunks.length){setSaveStatus("⚠️ Save failed");setTimeout(function(){setSaveStatus("");},5000);}
            });
          });
        } else {
          setSaveStatus("⚠️ No DB connection — saved locally only");
          setTimeout(function(){setSaveStatus("");},4000);
        }
      }

      // Deduplicate final array — keep the most recent record per (invoiceNo + assignedDate)
      // This prevents doubling if addOrders is called twice accidentally
      const seen = new Map(); // key: invoiceNo+"|"+assignedDate → index in deduped
      const deduped = [];
      [...merged, ...fresh].forEach(function(o) {
        var nd = (function(d) {
          if (!d) return "";
          var m = d.match(/^(\d{4})-(\d{2})-(\d{2})/);
          if (m) return parseInt(m[3]) + "/" + parseInt(m[2]) + "/" + m[1];
          return d;
        })(o.assignedDate || o.date || "");
        var key = (o.invoiceNo || "") + "|" + nd + "|" + (o.status || "pending");
        if (!seen.has(key)) {
          seen.set(key, deduped.length);
          deduped.push(o);
        } else {
          // Keep the one with more data (prefer pending over delivered for same day)
          var existing = deduped[seen.get(key)];
          if (o.status === "pending" && existing.status !== "pending") {
            deduped[seen.get(key)] = o;
          }
        }
      });
      lsSet(LS_KEYS.orders, deduped);
      return deduped;
    });
  }

  function markScanned(idOrInvoice) {
    setOrders(function(prev) {
      var currentSession = lsGet(LS_KEYS.session, null);
      var validCurrentSession = validateSession(currentSession);
      const updated = prev.map(function(o) {
        if (o.id === idOrInvoice || o.invoiceNo === idOrInvoice) {
          // Drivers can only update their own assigned orders
          if (validCurrentSession && validCurrentSession.role === "driver" && o.driverId !== validCurrentSession.id) {
            console.warn("Driver attempted to update another driver's order — blocked.");
            return o;
          }
          const newO = { ...o, scanned:true, scannedAt: new Date().toISOString() };
          dbUpdateOrder(newO.id, { scanned:true }, newO.invoiceNo);
          return newO;
        }
        return o;
      });
      return updated;
    });
  }

  function updateStatus(idOrInvoice, status, note, newPaymentType, newTotal, extraAmount) {
    // Whitelist valid statuses — reject anything unexpected
    var VALID_STATUSES = ["delivered","cancelled","postponed","pending"];
    if (status && !VALID_STATUSES.includes(status)) {
      console.warn("Rejected invalid status:", status);
      return;
    }
    let updatedOrder = null;
    setOrders(function(prev) {
      const updated = prev.map(function(o) {
        if (o.id === idOrInvoice || o.invoiceNo === idOrInvoice) {
          updatedOrder = { ...o, status, note, updatedAt: new Date().toISOString(),
            ...(status==="delivered" ? { deliveredAt: new Date().toISOString() } : {}),
            ...(newPaymentType ? { paymentType: newPaymentType, originalPaymentType: o.paymentType } : {}),
            ...(typeof newTotal === "number" && newTotal > 0 ? { total: newTotal, originalTotal: o.total } : {}),
            extraAmount: typeof extraAmount === "number" && extraAmount > 0 ? extraAmount : 0,
          };
          // Save to Supabase immediately
          dbUpdateOrder(updatedOrder.id, {
            status, note: note||"",
            ...(newPaymentType ? { paymentType: newPaymentType, originalPaymentType: o.paymentType } : {}),
            ...(typeof newTotal === "number" && newTotal > 0 ? { total: newTotal } : {}),
          }, updatedOrder.invoiceNo);
          return updatedOrder;
        }
        return o;
      });
      lsSet(LS_KEYS.orders, updated);
      return updated;
    });
    // Fire admin notification
    setTimeout(() => {
      if (!updatedOrder) return;
      const driver = DRIVERS.find(d => d.id === updatedOrder.driverId);
      const icon   = STATUS_CFG[status]?.icon || "📋";
      // Mark seen so recovery on next login doesn't duplicate it
      var seen = lsGet(LS_KEYS.seenStatuses, {});
      seen[updatedOrder.invoiceNo + ":" + status] = true;
      lsSet(LS_KEYS.seenStatuses, seen);
      setAdminNotifs(prev => {
        var newNotif = {
          id:       uid(),
          notifType: status,
          orderId:  updatedOrder.invoiceNo,
          onlineOrderNo: updatedOrder.onlineOrderNo || "",
          customer: updatedOrder.customer,
          store:    updatedOrder.store,
          amount:   updatedOrder.total,
          payment:  newPaymentType || updatedOrder.paymentType,
          driver:   driver?.name || updatedOrder.driverId,
          note:     note || "",
          icon,
          read:     false,
          time:     new Date().toISOString(),
        };
        var combined = [newNotif, ...prev];
        lsSet(LS_KEYS.notifs, combined.slice(0, 100));
        return combined;
      });
      playSound("notify");
    }, 100);
  }

  function requestHelp(order, helpKey, helpLabel, driverUser) {
    var driverName = driverUser ? driverUser.name : "Driver";
    setAdminNotifs(function(prev) {
      return [{
        id: uid(),
        notifType: "help",
        helpKey: helpKey,
        orderId: order.invoiceNo,
        customer: order.customer,
        store: order.store,
        amount: order.total,
        payment: order.paymentType,
        driver: driverName,
        note: helpLabel,
        icon: "SOS",
        read: false,
        time: new Date().toISOString(),
      }, ...prev];
    });
    playSound("help");
    // Save to Supabase as a help_request
    var sb = getSupabase();
    if (sb) {
      sb.from("help_requests").insert({
        id: uid(),
        driver_id: driverUser ? driverUser.id : "",
        driver_name: driverName,
        order_id: order.id,
        invoice_no: order.invoiceNo,
        customer: order.customer,
        store: order.store || "",
        help_key: helpKey,
        help_label: helpLabel,
        created_at: new Date().toISOString(),
      }).then(function(){}).catch(function(){});
    }
  }

  function updateOrderDetails(idOrInvoice, fields) {
    setOrders(function(prev) {
      const updated = prev.map(function(o) {
        if (o.id === idOrInvoice || o.invoiceNo === idOrInvoice) {
          const patched = { ...o, ...fields };
          const sb = getSupabase && getSupabase();
          if (sb && o.id) {
            const row = { updated_at: new Date().toISOString() };
            if (fields.onlineOrderNo !== undefined) row.online_order_no = fields.onlineOrderNo;
            if (fields.customer      !== undefined) row.customer         = fields.customer;
            if (fields.address       !== undefined) row.address          = fields.address;
            if (fields.phone         !== undefined) row.phone            = fields.phone;
            if (fields.paymentType   !== undefined) row.payment_type     = fields.paymentType;
            if (fields.total         !== undefined) row.total            = fields.total;
            if (fields.note          !== undefined) row.note             = String(fields.note || "").slice(0, 500);
            sb.from("orders").update(row).eq("id", o.id)
              .then(function(){}, function(e){ console.warn("edit order err", e); });
          }
          return patched;
        }
        return o;
      });
      lsSet(LS_KEYS.orders, updated);
      return updated;
    });
  }

  function removeOrder(idOrInvoice) {
    // Sanitize input — only allow alphanumeric, dash, underscore
    var safe = String(idOrInvoice).replace(/[^a-zA-Z0-9\-_]/g, "");
    if (!safe) return;
    setOrders(function(prev) {
      const updated = prev.filter(function(o) { return o.id !== idOrInvoice && o.invoiceNo !== idOrInvoice; });
      lsSet(LS_KEYS.orders, updated);
      var sb = getSupabase();
      if (sb) {
        sb.from("orders").delete().eq("id", safe).then(function(){});
        sb.from("orders").delete().eq("invoice_no", safe).then(function(){});
      }
      return updated;
    });
  }

  function requestTransfer(order, fromDriverId, toDriverId, reason) {
    var newTransfer = {
      id: uid(),
      order, fromDriverId, toDriverId, reason,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    setTransfers(function(prev) {
      var updated = [...prev, newTransfer];
      lsSet(LS_KEYS.transfers, updated);
      return updated;
    });
    // Save to Supabase so admin sees it immediately on their device
    dbUpsertTransfer(newTransfer);
  }

  function approveTransfer(transferId) {
    const tr = transfers.find(t => t.id === transferId);
    if (!tr) return;
    var todayStr = (function(){ var d=new Date(); return d.getDate()+"/"+(d.getMonth()+1)+"/"+d.getFullYear(); })();
    // Reassign order to new driver in React state
    setOrders(function(prev) {
      var updated = prev.map(function(o) {
        if (o.invoiceNo !== tr.order.invoiceNo) return o;
        var reassigned = {
          ...o,
          driverId: tr.toDriverId,
          assignedDate: todayStr,  // ensure it appears in today's dashboard for new driver
          scanned: false,           // new driver must re-scan at warehouse
          status: o.status === "postponed" ? "pending" : o.status,
        };
        // Persist to Supabase immediately
        var sb = getSupabase && getSupabase();
        if (sb && reassigned.id) {
          sb.from("orders").update({
            driver_id:     tr.toDriverId,
            assigned_date: todayStr,
            scanned:       false,
            status:        reassigned.status,
            updated_at:    new Date().toISOString(),
          }).eq("id", reassigned.id).then(function(){}, function(e){ console.warn("Transfer DB update err:", e); });
        }
        return reassigned;
      });
      lsSet(LS_KEYS.orders, updated);
      return updated;
    });
    setTransfers(function(prev) {
      var updated = prev.map(function(t) { return t.id === transferId ? { ...t, status:"approved" } : t; });
      lsSet(LS_KEYS.transfers, updated);
      // Persist approved status to Supabase
      var approvedTr = updated.find(function(t){ return t.id === transferId; });
      if (approvedTr) dbUpsertTransfer(approvedTr);
      return updated;
    });
  }

  function rejectTransfer(transferId) {
    setTransfers(function(prev) {
      var updated = prev.map(function(t) { return t.id === transferId ? { ...t, status:"rejected" } : t; });
      lsSet(LS_KEYS.transfers, updated);
      // Persist rejected status to Supabase
      var rejectedTr = updated.find(function(t){ return t.id === transferId; });
      if (rejectedTr) dbUpsertTransfer(rejectedTr);
      return updated;
    });
  }

  return (
    <>
      <style>{FONT + PULSE_CSS + "* { -webkit-tap-highlight-color:transparent; box-sizing:border-box; } ::-webkit-scrollbar { width:0; } @keyframes fadeIn { from{opacity:0;transform:translateX(-50%) translateY(-6px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }"}</style>
      {!user && <LoginScreen onLogin={setUser} />}
      {user && <DFUpdateBar />}
      {user?.role === "storeadmin" && <StoreAdminApp user={user} orders={orders} adminNotifs={adminNotifs}
          onMarkNotifRead={(id)=>setAdminNotifs(p=>p.map(n=>n.id===id?{...n,read:true}:n))}
          onClearNotifs={()=>setAdminNotifs(p=>p.map(n=>({...n,read:true})))}
          onlineDrivers={onlineDrivers} activeDrivers={activeDrivers}
          onLogout={doLogout} />}
      {user?.role === "admin"  && <AdminApp  user={user} orders={orders} transfers={transfers} adminNotifs={adminNotifs} onMarkNotifRead={(id)=>setAdminNotifs(p=>p.map(n=>n.id===id?{...n,read:true}:n))} onClearNotifs={()=>setAdminNotifs(p=>p.map(n=>({...n,read:true})))} expenses={expenses} onAddExpense={function(exp){ const e={...exp,id:uid(),createdAt:new Date().toISOString()}; setExpenses(function(p){const n=[...p,e]; lsSet(LS_KEYS.expenses,n); return n;}); dbInsertExpense(e); }} onOrdersAdd={addOrders} onStatusUpdate={updateStatus} onApproveTransfer={approveTransfer} onRejectTransfer={rejectTransfer} driverSpots={driverSpots} onDriverSaved={driverSaved} onClearData={clearAllData} onClearCollected={clearCollected} onRemoveOrderAdmin={removeOrder} onEditOrder={updateOrderDetails} orderTags={orderTags} onSetTag={setTag} saveStatus={saveStatus} dbConnected={dbConnected} syncing={syncing} onlineDrivers={onlineDrivers} activeDrivers={activeDrivers} clearConfirm={clearConfirm} onConfirmClear={doClearAllData} onCancelClear={function(){setClearConfirm(false);}} history={history} selectedDate={selectedDate} onSetSelectedDate={setSelectedDate} onLogout={doLogout}
          onOrdersRefresh={function() {
            dbLoadOrders().then(function(data) {
              if (data && data.length > 0) {
                setOrders(function(prev) {
                  var seen = new Set();
                  var deduped = data.filter(function(o){ if(!o.id||seen.has(o.id)) return false; seen.add(o.id); return true; });
                  lsSet(LS_KEYS.orders, deduped);
                  return deduped;
                });
              } else if (data) { // null means the load failed: keep what is on screen
                setOrders([]);
                lsSet(LS_KEYS.orders, []);
              }
            }).catch(function(){});
          }}
          />}
      {user?.role === "driver" && <DriverApp user={user} orders={orders} expenses={expenses} onAddExpense={function(exp){ const e={...exp,driverId:user.id,id:uid(),createdAt:new Date().toISOString()}; setExpenses(function(p){const n=[...p,e]; lsSet(LS_KEYS.expenses,n); return n;}); dbInsertExpense(e); }}
          onUpdateExpense={function(id,fields){ setExpenses(function(p){ var n=p.map(function(e){ return e.id===id?{...e,...fields}:e; }); lsSet(LS_KEYS.expenses,n); return n; }); dbUpdateExpense(id,fields); }}
          onDeleteExpense={function(id){ setExpenses(function(p){ var n=p.filter(function(e){ return e.id!==id; }); lsSet(LS_KEYS.expenses,n); return n; }); dbDeleteExpense(id); }} onScan={markScanned} onStatusUpdate={updateStatus} onEditOrder={updateOrderDetails} onRequestTransfer={requestTransfer} onRemoveOrder={removeOrder} onRequestHelp={requestHelp} orderTags={orderTags} onSetTag={setTag} onAddOrder={addOrders} selectedDate={selectedDate} onSetSelectedDate={setSelectedDate}
          onRefresh={function(cb) {
            dbLoadOrders().then(function(data) {
              if (data && data.length > 0) {
                setOrders(function(prev) {
                  var dbById = {};
                  data.forEach(function(o) { if (o.id) dbById[o.id] = o; });
                  var localOnly = prev.filter(function(o) { return o.id && !dbById[o.id] && dfIsTodayOrder(o); });
                  var merged = data.concat(localOnly);
                  var seen = new Set();
                  merged = merged.filter(function(o) { if (!o.id||seen.has(o.id)) return false; seen.add(o.id); return true; });
                  lsSet(LS_KEYS.orders, merged);
                  return merged;
                });
              }
              if (cb) cb();
            }).catch(function() { if (cb) cb(); });
          }}
          onLogout={doLogout} />}
    </>
  );
}
