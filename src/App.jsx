import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  Globe, Flame, Zap, Map as MapIcon, Trophy, Info, Camera, User,
  Factory, Droplet, Leaf, Clock, Instagram, Video, ZoomIn, ZoomOut,
  Share2, Check, X, ChevronDown
} from "lucide-react";
import {
  ComposableMap, Geographies, Geography, ZoomableGroup, Marker
} from "react-simple-maps";
import html2canvas from "html2canvas";

/* ==========================================================================
   DATA & MATHEMATICAL MODEL (Fermi Estimation)
   ========================================================================== */

const COUNTRIES_RAW = [
  ["United States", "US", "USA", "🇺🇸", 335, 39.8, -98.6, -5, 10.4, 0.83, 1.5, 42, 35],
  ["Italy", "IT", "ITA", "🇮🇹", 59, 42.5, 12.5, 1, 7.6, 0.71, 2.0, 68, 12],
  ["Brazil", "BR", "BRA", "🇧🇷", 216, -10.0, -51.0, -3, 6.2, 0.88, 1.3, 28, 15],
  ["Germany", "DE", "DEU", "🇩🇪", 84, 51.0, 10.5, 1, 5.8, 0.78, 1.1, 22, 42],
  ["United Kingdom", "GB", "GBR", "🇬🇧", 68, 54.0, -2.0, 0, 5.5, 0.84, 1.2, 30, 38],
  ["France", "FR", "FRA", "🇫🇷", 67, 46.6, 2.3, 1, 5.9, 0.82, 1.3, 35, 25],
  ["Canada", "CA", "CAN", "🇨🇦", 39, 56.0, -96.0, -5, 7.8, 0.82, 1.4, 38, 32],
  ["Australia", "AU", "AUS", "🇦🇺", 26, -25.0, 135.0, 10, 6.1, 0.86, 1.2, 32, 28],
  ["Japan", "JP", "JPN", "🇯🇵", 125, 36.0, 138.0, 9, 3.8, 0.92, 0.9, 15, 20],
  ["Russia", "RU", "RUS", "🇷🇺", 144, 55.0, 37.0, 3, 3.2, 0.75, 0.8, 12, 18],
  ["Mexico", "MX", "MEX", "🇲🇽", 130, 23.6, -102.5, -6, 4.5, 0.81, 1.1, 20, 12],
  ["Argentina", "AR", "ARG", "🇦🇷", 46, -34.0, -64.0, -3, 5.8, 0.92, 1.4, 38, 10],
  ["Spain", "ES", "ESP", "🇪🇸", 48, 40.0, -3.7, 1, 4.9, 0.81, 1.2, 30, 20],
  ["Turkey", "TR", "TUR", "🇹🇷", 85, 39.0, 35.0, 3, 3.6, 0.77, 0.9, 18, 8],
  ["South Korea", "KR", "KOR", "🇰🇷", 52, 36.0, 128.0, 9, 4.2, 0.81, 1.0, 22, 15],
  ["Poland", "PL", "POL", "🇵🇱", 38, 52.0, 20.0, 1, 4.1, 0.60, 1.0, 18, 30],
  ["Serbia", "RS", "SRB", "🇷🇸", 6.6, 44.0, 21.0, 1, 4.5, 0.57, 1.2, 25, 15],
  ["Croatia", "HR", "HRV", "🇭🇷", 3.9, 45.0, 16.0, 1, 4.3, 0.58, 1.1, 28, 12],
  ["China", "CN", "CHN", "🇨🇳", 1425, 35.0, 103.0, 8, 0.8, 0.64, 0.4, 5, 8],
  ["India", "IN", "IND", "🇮🇳", 1428, 22.0, 79.0, 5.5, 0.4, 0.36, 0.3, 3, 2],
  ["Netherlands", "NL", "NLD", "🇳🇱", 18, 52.5, 5.5, 1, 5.2, 0.93, 1.1, 28, 35],
  ["Sweden", "SE", "SWE", "🇸🇪", 10.5, 63.0, 16.0, 1, 5.0, 0.88, 1.0, 25, 38],
  ["Nigeria", "NG", "NGA", "🇳🇬", 224, 9.0, 8.0, 1, 0.3, 0.54, 0.2, 2, 1],
  ["South Africa", "ZA", "ZAF", "🇿🇦", 60, -29.0, 25.0, 2, 1.8, 0.68, 0.6, 10, 12],
  ["Egypt", "EG", "EGY", "🇪🇬", 112, 26.0, 30.0, 2, 1.2, 0.43, 0.5, 8, 3],
  ["Indonesia", "ID", "IDN", "🇮🇩", 277, -2.0, 118.0, 7, 0.5, 0.58, 0.3, 3, 3],
  ["Colombia", "CO", "COL", "🇨🇴", 52, 4.0, -72.0, -5, 2.8, 0.82, 0.8, 14, 8],
  ["Greece", "GR", "GRC", "🇬🇷", 10.3, 39.0, 22.0, 2, 4.2, 0.80, 1.1, 28, 12],
  ["Norway", "NO", "NOR", "🇳🇴", 5.5, 64.0, 12.0, 1, 5.5, 0.84, 1.0, 22, 40],
  ["Switzerland", "CH", "CHE", "🇨🇭", 8.8, 47.0, 8.0, 1, 5.5, 0.74, 1.1, 26, 25],
  ["Belgium", "BE", "BEL", "🇧🇪", 11.6, 50.8, 4.3, 1, 5.0, 0.98, 1.1, 26, 30],
];

const AVG_PIZZA_WEIGHT_KG = 0.8;

const RESOURCES = {
  flour: 0.25,
  cheese: 0.15,
  tomato: 0.10,
  co2: 2.1,
};

const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

function mealCurveMultiplier(localHour) {
  const h = localHour % 24;
  let mult = 0.15;
  if (h >= 7 && h < 10) mult += 0.15 * Math.sin(((h - 7) / 3) * Math.PI);
  if (h >= 11 && h < 14) mult += 0.65 * Math.sin(((h - 11) / 3) * Math.PI);
  if (h >= 14 && h < 17) mult += 0.2 * Math.cos(((h - 14) / 3) * Math.PI * 0.5);
  if (h >= 17 && h < 22) mult += 1.0 * Math.sin(((h - 17) / 5) * Math.PI);
  if (h >= 22) mult += 0.45 * Math.exp(-(h - 22) * 0.5);
  if (h < 2) mult += 0.35 * Math.exp(-h * 0.8);
  return Math.max(0.05, mult);
}

function weekendMultiplier() {
  const day = new Date().getUTCDay();
  if (day === 0) return 1.20;
  if (day === 5) return 1.18;
  if (day === 6) return 1.25;
  return 1.0;
}

function buildCountryData() {
  return COUNTRIES_RAW.map((c) => {
    const [name, code, iso3, emoji, pop, lat, lon, utcOffset, perCapitaKg, urbanRate, cultureWeight, restDensity, frozenShare] = c;
    const ppy = perCapitaKg / AVG_PIZZA_WEIGHT_KG;
    const urbanBonus = 1 + (urbanRate - 0.5) * 0.3;
    const baseDaily = (pop * 1e6 * ppy * urbanBonus * cultureWeight) / 365;
    const restPizzas = ((restDensity / 100000) * pop * 1e6) * 45;
    const frozenPizzas = baseDaily * (frozenShare / 100) * 0.8;
    const blendedDaily = Math.round(baseDaily * 0.6 + (restPizzas + frozenPizzas) * 0.4);
    return { name, code, iso3, emoji, population: pop, lat, lon, utcOffset, perCapitaKg, urbanRate, cultureWeight, restDensity, frozenShare, dailyPizzas: blendedDaily };
  }).sort((a, b) => b.dailyPizzas - a.dailyPizzas);
}

function getCurrentRateForCountry(country) {
  const now = new Date();
  const utcHour = now.getUTCHours() + now.getUTCMinutes() / 60;
  const localHour = (utcHour + country.utcOffset + 24) % 24;
  const mults = mealCurveMultiplier(localHour) * weekendMultiplier();
  const normalizedMealMult = mults / 0.38;
  return Math.max(0, (country.dailyPizzas / 86400) * normalizedMealMult);
}

/* ==========================================================================
   UTILITIES
   ========================================================================== */

const formatNum = (n) => {
  if (n >= 1e12) return (n / 1e12).toFixed(2) + "T";
  if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return Math.round(n).toLocaleString("en-US");
};

const getLocalTimeStr = (offset) => {
  const d = new Date();
  const h = ((d.getUTCHours() + offset) % 24 + 24) % 24;
  return `${String(Math.floor(h)).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
};

const getMealPhase = (offset) => {
  const h = ((new Date().getUTCHours() + offset) % 24 + 24) % 24;
  if (h >= 3 && h < 7) return ["💤", "Sleeping", "text-gray-400"];
  if (h >= 7 && h < 11) return ["☕", "Morning", "text-amber-700"];
  if (h >= 11 && h < 14) return ["🍽️", "Lunch Rush", "text-pink-600"];
  if (h >= 14 && h < 17) return ["☀️", "Afternoon", "text-amber-500"];
  if (h >= 17 && h < 22) return ["🔥", "DINNER PEAK", "text-yellow-400 bg-black px-1 rounded-sm font-bold"];
  if (h >= 22 || h < 1) return ["🌙", "Late Night Munch", "text-purple-500"];
  return ["🦇", "Late Night", "text-gray-500"];
};

/* ==========================================================================
   TOAST NOTIFICATION
   ========================================================================== */

const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className={`fixed bottom-6 right-6 z-[100] border-4 border-black px-6 py-4 brutal-shadow-sm font-bold animate-[slideIn_0.3s_ease-out] flex items-center gap-3 ${type === "success" ? "bg-green-400 text-black" : "bg-red-400 text-white"}`}>
      {type === "success" ? <Check size={20} /> : <X size={20} />}
      {message}
    </div>
  );
};

/* ==========================================================================
   MAIN COUNTER
   ========================================================================== */

const LiveTotalCounter = ({ count }) => {
  const renderFixedDigits = (num) => {
    const str = Math.round(num).toLocaleString("en-US");
    return str.split("").map((char, i) => (
      <span key={i} className="inline-block text-center" style={{ width: char === "," ? "0.3em" : "0.65em" }}>
        {char}
      </span>
    ));
  };

  return (
    <div className="relative inline-block group" id="pizza-counter">
      <div className="absolute top-4 left-4 w-full h-full bg-pink-500 border-4 border-black pointer-events-none transition-transform group-hover:translate-x-1 group-hover:translate-y-1" />
      <div className="relative bg-yellow-400 border-4 border-black px-4 py-4 md:px-12 md:py-8 brutal-shadow flex items-center justify-center min-w-[320px] md:min-w-[650px]">
        <div className="absolute -top-6 -left-6 bg-white border-4 border-black px-3 py-1 font-graffiti text-xl text-black" style={{ transform: "rotate(-10deg)" }}>
          INSANE!
        </div>
        <div className="font-display text-5xl sm:text-7xl md:text-[110px] text-black tracking-tight leading-none flex justify-center" style={{ textShadow: "4px 4px 0 #fff" }}>
          {renderFixedDigits(count)}
        </div>
      </div>
    </div>
  );
};

/* ==========================================================================
   RESOURCE TRACKER
   ========================================================================== */

const ResourceTracker = ({ currentRate, totalToday }) => {
  const co2TotalKg = totalToday * RESOURCES.co2;
  const co2TotalTonnes = co2TotalKg / 1000;

  const [factIdx, setFactIdx] = useState(0);
  const co2Facts = [
    `🚗 LIKE ${Math.round(co2TotalTonnes / 4.6).toLocaleString()} CARS / YEAR`,
    `🌳 NEEDS ${Math.round(co2TotalKg / 22).toLocaleString()} TREES TO ABSORB`,
    `✈️ ${Math.round(co2TotalTonnes).toLocaleString()} TRANSATLANTIC FLIGHTS`,
    `🔥 OVENS AT 400°C DEVOURING ELECTRICITY`,
  ];

  useEffect(() => {
    const int = setInterval(() => setFactIdx((i) => (i + 1) % 4), 3500);
    return () => clearInterval(int);
  }, []);

  const cards = [
    { icon: Factory, label: "FLOUR USED", value: `${(totalToday * RESOURCES.flour / 1000).toLocaleString("en-US", { maximumFractionDigits: 0 })}t`, rate: currentRate * RESOURCES.flour, color: "text-yellow-500", bg: "bg-white" },
    { icon: Droplet, label: "MOZZARELLA", value: `${(totalToday * RESOURCES.cheese / 1000).toLocaleString("en-US", { maximumFractionDigits: 0 })}t`, rate: currentRate * RESOURCES.cheese, color: "text-yellow-400", bg: "bg-white" },
    { icon: Flame, label: "TOMATO SAUCE", value: `${(totalToday * RESOURCES.tomato / 1000).toLocaleString("en-US", { maximumFractionDigits: 0 })}t`, rate: currentRate * RESOURCES.tomato, color: "text-red-500", bg: "bg-white" },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
      {cards.map((card) => (
        <div key={card.label} className={`${card.bg} border-4 border-black p-4 brutal-shadow flex flex-col items-center text-center`}>
          <card.icon size={32} className={`mb-2 ${card.color}`} style={{ fill: "black" }} />
          <span className="font-display text-xl">{card.label}</span>
          <span className="font-mono text-2xl font-bold tabular-nums">{card.value}</span>
          <span className="text-xs font-bold text-pink-600 bg-black px-1 mt-1">+{formatNum(card.rate)} kg/s</span>
        </div>
      ))}
      <div className="bg-black text-white border-4 border-white p-4 brutal-shadow flex flex-col items-center text-center relative pb-10 overflow-hidden">
        <Leaf size={32} className="mb-2 text-emerald-400" style={{ fill: "black" }} />
        <span className="font-display text-xl text-yellow-400">CO2 FOOTPRINT</span>
        <span className="font-mono text-2xl font-bold tabular-nums">{co2TotalTonnes.toLocaleString("en-US", { maximumFractionDigits: 0 })}t</span>
        <span className="text-xs font-bold text-yellow-400 bg-white/20 px-1 mt-1">+{formatNum(currentRate * RESOURCES.co2)} kg/s</span>
        <div key={factIdx} className="absolute bottom-0 left-0 w-full bg-pink-600 border-t-4 border-white text-white text-[10px] sm:text-xs font-bold py-1 px-1 font-mono uppercase h-8 flex items-center justify-center animate-[slideIn_0.3s_ease-out]">
          {co2Facts[factIdx]}
        </div>
      </div>
    </div>
  );
};

/* ==========================================================================
   HISTORY STATS
   ========================================================================== */

const HistoryStats = () => (
  <div className="bg-white border-4 border-black brutal-shadow p-6 mt-12 mb-16 relative">
    <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-pink-500 text-white font-display text-2xl px-6 py-2 border-4 border-black uppercase" style={{ transform: "translateX(-50%) rotate(2deg)" }}>
      Pizza Hall of Fame
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
      <div className="text-center border-b-4 md:border-b-0 md:border-r-4 border-black pb-4 md:pb-0 border-dashed">
        <div className="text-gray-500 font-bold uppercase mb-1 flex items-center justify-center gap-2"><Clock size={16} /> This Month</div>
        <div className="font-display text-5xl">~1.36B</div>
        <div className="font-graffiti text-sm text-pink-500">Recession? Not for pizza.</div>
      </div>
      <div className="text-center border-b-4 md:border-b-0 md:border-r-4 border-black pb-4 md:pb-0 border-dashed">
        <div className="text-gray-500 font-bold uppercase mb-1">Last Year (2025)</div>
        <div className="font-display text-5xl">16.4B</div>
        <div className="font-graffiti text-sm text-yellow-500">16,400,000,000 slices</div>
      </div>
      <div className="text-center">
        <div className="text-gray-500 font-bold uppercase mb-1">All of Humanity (Ever)</div>
        <div className="font-display text-6xl text-pink-600" style={{ textShadow: "2px 2px 0 #000" }}>~550B</div>
        <div className="font-graffiti text-sm text-black">From Naples to now.</div>
      </div>
    </div>
  </div>
);

/* ==========================================================================
   SOCIAL FEED (Real Backend)
   ========================================================================== */

const SocialFeed = ({ onAddPizzas }) => {
  const [feed, setFeed] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ username: "", platform: "instagram", location: "", pizzaType: "Margherita" });
  const [flash, setFlash] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Fetch real check-ins from backend
  useEffect(() => {
    fetch("/api/checkins")
      .then((r) => r.json())
      .then(setFeed)
      .catch(() => { });
    const int = setInterval(() => {
      fetch("/api/checkins")
        .then((r) => r.json())
        .then(setFeed)
        .catch(() => { });
    }, 8000);
    return () => clearInterval(int);
  }, []);

  // Simulated entries that keep the feed alive
  useEffect(() => {
    const fakeUsers = [
      { u: "@pizza_queen", p: "instagram" },
      { u: "@slice_master", p: "tiktok" },
      { u: "@dough_boy_92", p: "instagram" },
      { u: "@cheesy.vibes", p: "tiktok" },
      { u: "@crust_lover", p: "instagram" },
      { u: "@pepperoni.king", p: "tiktok" },
    ];
    const fakeLocs = ["New York", "Rome", "Tokyo", "London", "São Paulo", "Berlin", "Sydney", "Belgrade"];
    const pizzaTypes = ["Margherita", "Pepperoni", "Quattro Formaggi", "Hawaiian", "Diavola", "Capricciosa"];

    const int = setInterval(() => {
      const fake = fakeUsers[Math.floor(Math.random() * fakeUsers.length)];
      const loc = fakeLocs[Math.floor(Math.random() * fakeLocs.length)];
      const pizza = pizzaTypes[Math.floor(Math.random() * pizzaTypes.length)];
      setFeed((prev) => [
        {
          id: Date.now().toString(36),
          username: fake.u,
          platform: fake.p,
          location: loc,
          message: `Just ate ${pizza}! 🍕`,
          pizzaType: pizza,
          timestamp: new Date().toISOString(),
          simulated: true,
        },
        ...prev.slice(0, 9),
      ]);
    }, 5000);
    return () => clearInterval(int);
  }, []);

  const handleSubmit = async () => {
    if (!formData.username.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: formData.username.startsWith("@") ? formData.username : `@${formData.username}`,
          platform: formData.platform,
          location: formData.location || "Unknown",
          message: `Eating ${formData.pizzaType}! 🍕🔥`,
          pizzaType: formData.pizzaType,
        }),
      });
      if (res.ok) {
        const entry = await res.json();
        setFeed((prev) => [entry, ...prev.slice(0, 9)]);
        setFlash(true);
        setTimeout(() => setFlash(false), 300);
        onAddPizzas(1);
        setShowForm(false);
        setFormData({ username: "", platform: "instagram", location: "", pizzaType: "Margherita" });
      }
    } catch {
      // Silent fail
    }
    setSubmitting(false);
  };

  return (
    <div className="bg-black text-white border-4 border-black p-6 brutal-shadow relative overflow-hidden">
      {flash && <div className="absolute inset-0 bg-white z-50 opacity-50 pointer-events-none animate-pulse" />}
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-display text-2xl flex items-center gap-2 text-yellow-400">
          <User className="text-black" style={{ fill: "#facc15" }} /> LIVE PIZZA FEED
        </h3>
      </div>

      <div className="space-y-2 mb-4 max-h-64 overflow-y-auto">
        {feed.length === 0 && <div className="text-gray-500 text-sm py-4 text-center">No check-ins yet. Be the first!</div>}
        {feed.slice(0, 8).map((item) => (
          <div key={item.id} className="bg-gray-900 border-2 border-gray-700 p-3 flex items-center gap-3 animate-[slideIn_0.3s_ease-out]">
            <div className={`w-10 h-10 rounded-full border-2 border-white flex items-center justify-center text-black font-bold shrink-0 ${item.platform === "tiktok" ? "bg-pink-400" : "bg-yellow-400"}`}>
              {item.platform === "tiktok" ? <Video size={16} /> : <Instagram size={16} />}
            </div>
            <div className="text-sm font-mono min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-pink-400">{item.username}</span>
                <span className="text-gray-500 text-xs">({item.location})</span>
              </div>
              <span className="text-white text-xs">{item.message}</span>
            </div>
          </div>
        ))}
      </div>

      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="w-full bg-pink-500 hover:bg-yellow-400 text-black border-4 border-white hover:border-black font-display text-xl py-3 flex justify-center items-center gap-2 transition-all brutal-shadow-sm hover:translate-y-1 active:shadow-none"
        >
          <Camera /> POST YOUR PIZZA 📸
        </button>
      ) : (
        <div className="border-4 border-yellow-400 p-4 space-y-3 bg-gray-900 animate-[slideIn_0.3s_ease-out]">
          <div className="font-display text-xl text-yellow-400 mb-2">🍕 CHECK IN</div>
          <input
            type="text"
            placeholder="@your_username"
            value={formData.username}
            onChange={(e) => setFormData((p) => ({ ...p, username: e.target.value }))}
            className="w-full bg-black border-2 border-gray-600 text-white px-3 py-2 font-mono text-sm focus:border-yellow-400 outline-none"
          />
          <div className="flex gap-2">
            <button
              onClick={() => setFormData((p) => ({ ...p, platform: "instagram" }))}
              className={`flex-1 py-2 border-2 font-bold text-sm flex items-center justify-center gap-1 ${formData.platform === "instagram" ? "bg-yellow-400 text-black border-white" : "bg-gray-800 text-gray-400 border-gray-600"}`}
            >
              <Instagram size={14} /> Instagram
            </button>
            <button
              onClick={() => setFormData((p) => ({ ...p, platform: "tiktok" }))}
              className={`flex-1 py-2 border-2 font-bold text-sm flex items-center justify-center gap-1 ${formData.platform === "tiktok" ? "bg-pink-400 text-black border-white" : "bg-gray-800 text-gray-400 border-gray-600"}`}
            >
              <Video size={14} /> TikTok
            </button>
          </div>
          <input
            type="text"
            placeholder="Your city (optional)"
            value={formData.location}
            onChange={(e) => setFormData((p) => ({ ...p, location: e.target.value }))}
            className="w-full bg-black border-2 border-gray-600 text-white px-3 py-2 font-mono text-sm focus:border-yellow-400 outline-none"
          />
          <select
            value={formData.pizzaType}
            onChange={(e) => setFormData((p) => ({ ...p, pizzaType: e.target.value }))}
            className="w-full bg-black border-2 border-gray-600 text-white px-3 py-2 font-mono text-sm focus:border-yellow-400 outline-none"
          >
            {["Margherita", "Pepperoni", "Quattro Formaggi", "Hawaiian", "Diavola", "Capricciosa", "BBQ Chicken", "Veggie Supreme"].map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <div className="flex gap-2">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 bg-yellow-400 hover:bg-yellow-300 text-black border-2 border-white font-display text-lg py-2 flex items-center justify-center gap-1 disabled:opacity-50"
            >
              {submitting ? "POSTING..." : "🔥 POST IT"}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="bg-gray-700 text-white border-2 border-gray-500 px-4 py-2 font-bold"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ==========================================================================
   INTERACTIVE WORLD MAP (react-simple-maps)
   ========================================================================== */

const InteractiveWorldMap = React.memo(({ countries, onHover, onLeave }) => {
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState([0, 20]);

  // Build lookup: ISO3 -> country data
  const countryLookup = useMemo(() => {
    const map = {};
    countries.forEach((c) => { map[c.iso3] = c; });
    return map;
  }, [countries]);

  const getCountryColor = useCallback((geo) => {
    const iso3 = geo.properties.ISO_A3 || geo.id;
    const c = countryLookup[iso3];
    if (!c) return "#e5e7eb";
    const currentRate = getCurrentRateForCountry(c);
    const baseRate = c.dailyPizzas / 86400;
    const actRatio = baseRate > 0 ? currentRate / baseRate : 0;
    if (actRatio > 1.2) return "#FF007F";
    if (actRatio < 0.5) return "#d1d5db";
    return "#FFD700";
  }, [countryLookup]);

  // Compute marker data: circle radius based on activity
  const markerData = useMemo(() => {
    const maxDaily = Math.max(...countries.map((c) => c.dailyPizzas));
    return countries.map((c) => {
      const currentRate = getCurrentRateForCountry(c);
      const baseRate = c.dailyPizzas / 86400;
      const actRatio = baseRate > 0 ? currentRate / baseRate : 0;
      const sizeRatio = c.dailyPizzas / maxDaily;
      const radius = 4 + sizeRatio * 16; // 4px min, 20px max
      let color = "#FFD700";
      if (actRatio > 1.2) color = "#FF007F";
      else if (actRatio < 0.5) color = "#9ca3af";
      return { ...c, radius, color, currentRate };
    });
  }, [countries]);

  return (
    <div className="relative w-full overflow-hidden bg-white border-4 border-black brutal-shadow">
      <div className="absolute inset-0 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:20px_20px] opacity-10 pointer-events-none z-0" />

      <ComposableMap
        projection="geoMercator"
        projectionConfig={{ scale: 140 * zoom, center }}
        className="w-full h-auto relative z-10"
        style={{ background: "transparent" }}
      >
        <ZoomableGroup
          zoom={zoom}
          center={center}
          onMoveEnd={({ coordinates, zoom: z }) => { setCenter(coordinates); setZoom(z); }}
          minZoom={1}
          maxZoom={8}
        >
          <Geographies geography={GEO_URL}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const iso3 = geo.properties.ISO_A3 || geo.id;
                const c = countryLookup[iso3];
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={getCountryColor(geo)}
                    stroke="#000"
                    strokeWidth={0.5}
                    onMouseEnter={(e) => {
                      if (c) {
                        const rect = e.target.getBoundingClientRect();
                        onHover(c, rect.x + rect.width / 2, rect.y);
                      }
                    }}
                    onMouseLeave={onLeave}
                    style={{
                      default: { outline: "none", cursor: c ? "crosshair" : "default" },
                      hover: { outline: "none", fill: c ? "#FF69B4" : "#f3f4f6", cursor: c ? "crosshair" : "default" },
                      pressed: { outline: "none" },
                    }}
                  />
                );
              })
            }
          </Geographies>

          {/* Country circle markers with labels */}
          {markerData.map((c) => (
            <Marker
              key={c.code}
              coordinates={[c.lon, c.lat]}
              onMouseEnter={(e) => {
                const rect = e.target.getBoundingClientRect();
                onHover(c, rect.x + rect.width / 2, rect.y);
              }}
              onMouseLeave={onLeave}
              style={{ cursor: "crosshair" }}
            >
              <circle
                r={c.radius / zoom}
                fill={c.color}
                stroke="#000"
                strokeWidth={1.5 / zoom}
                opacity={0.85}
              />
              {zoom >= 1 && (
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  style={{
                    fontFamily: "'Anton', sans-serif",
                    fontSize: `${Math.max(6, 10 / zoom)}px`,
                    fill: "#000",
                    fontWeight: 900,
                    pointerEvents: "none",
                    textShadow: "1px 1px 0 #fff",
                  }}
                >
                  {c.code}
                </text>
              )}
            </Marker>
          ))}
        </ZoomableGroup>
      </ComposableMap>

      {/* Zoom controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 map-controls z-20">
        <button onClick={() => setZoom((z) => Math.min(8, z * 1.5))} className="w-10 h-10 bg-yellow-400 border-4 border-black brutal-shadow-sm font-display text-xl flex items-center justify-center">
          <ZoomIn size={18} />
        </button>
        <button onClick={() => setZoom((z) => Math.max(1, z / 1.5))} className="w-10 h-10 bg-yellow-400 border-4 border-black brutal-shadow-sm font-display text-xl flex items-center justify-center">
          <ZoomOut size={18} />
        </button>
        <button onClick={() => { setZoom(1); setCenter([0, 20]); }} className="w-10 h-10 bg-white border-4 border-black brutal-shadow-sm font-display text-xs flex items-center justify-center">
          RST
        </button>
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 border-4 border-black bg-white px-3 py-2 brutal-shadow-sm font-display text-sm z-20 flex flex-col gap-1" style={{ transform: "rotate(-2deg)" }}>
        <span className="flex items-center gap-2"><div className="w-4 h-4 bg-[#FF007F] border-2 border-black" /> PEAK (DINNER)</span>
        <span className="flex items-center gap-2"><div className="w-4 h-4 bg-[#FFD700] border-2 border-black" /> ACTIVE</span>
        <span className="flex items-center gap-2"><div className="w-4 h-4 bg-gray-200 border-2 border-black" /> NIGHT (ZZZ)</span>
      </div>
    </div>
  );
});

/* ==========================================================================
   TOOLTIP
   ========================================================================== */

const CountryTooltip = ({ country, x, y }) => {
  if (!country) return null;
  const rate = getCurrentRateForCountry(country);
  const [icon, phaseName, phaseColor] = getMealPhase(country.utcOffset);

  const left = Math.min(x + 20, window.innerWidth - 320);
  const top = Math.max(y - 30, 20);

  return (
    <div className="fixed z-50 w-72 bg-white border-4 border-black p-4 pointer-events-none brutal-shadow transition-all duration-100" style={{ left, top }}>
      <div className="absolute -top-3 -right-3 bg-yellow-400 border-2 border-black text-black font-display px-2 py-0.5 text-xs" style={{ transform: "rotate(6deg)" }}>
        DATA CAPTURED
      </div>
      <div className="flex items-center gap-3 mb-4 border-b-4 border-black pb-2">
        <span className="text-4xl" style={{ textShadow: "2px 2px 0 #000" }}>{country.emoji}</span>
        <div>
          <h3 className="font-display text-2xl text-black leading-none uppercase">{country.name}</h3>
          <p className="text-sm font-bold font-mono bg-black text-yellow-400 px-1 mt-1 inline-block">
            {getLocalTimeStr(country.utcOffset)} // <span className={phaseColor}>{phaseName} {icon}</span>
          </p>
        </div>
      </div>
      <div className="space-y-2 font-mono text-sm font-bold text-black">
        <div className="flex justify-between items-center bg-gray-100 p-2 border-2 border-black">
          <span className="flex items-center gap-1"><Zap size={16} /> RATE</span>
          <span className="text-pink-600 text-lg tabular-nums">{rate.toFixed(1)} /SEC</span>
        </div>
        <div className="flex justify-between items-center">
          <span>AVG / DAY</span>
          <span className="text-lg font-display tabular-nums">{formatNum(country.dailyPizzas)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span>CULTURE INDEX</span>
          <span className="tracking-tighter">{"🍕".repeat(Math.round(country.cultureWeight * 2))}</span>
        </div>
      </div>
    </div>
  );
};

/* ==========================================================================
   MAIN APP
   ========================================================================== */

export default function App() {
  const countries = useMemo(() => buildCountryData(), []);
  const [hoveredCountry, setHoveredCountry] = useState(null);
  const [activeTab, setActiveTab] = useState("map");
  const [toast, setToast] = useState(null);

  const [count, setCount] = useState(0);
  const [globalRate, setGlobalRate] = useState(0);
  const countRef = useRef(0);
  const lastTimeRef = useRef(Date.now());
  const manualBoostRef = useRef(0);
  const [progressPct, setProgressPct] = useState(0);

  // Day progress
  useEffect(() => {
    const update = () => {
      const now = new Date();
      const secs = now.getUTCHours() * 3600 + now.getUTCMinutes() * 60 + now.getUTCSeconds();
      setProgressPct((secs / 86400) * 100);
    };
    update();
    const int = setInterval(update, 1000);
    return () => clearInterval(int);
  }, []);

  // Init counter
  useEffect(() => {
    const now = new Date();
    const secs = now.getUTCHours() * 3600 + now.getUTCMinutes() * 60 + now.getUTCSeconds();
    const avgRate = countries.reduce((s, c) => s + c.dailyPizzas, 0) / 86400;
    countRef.current = avgRate * secs * weekendMultiplier();
    setCount(countRef.current);
    lastTimeRef.current = Date.now();
  }, [countries]);

  // Animation loop
  useEffect(() => {
    let frameId;
    const tick = () => {
      const now = Date.now();
      const dt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;
      const calcRate = countries.reduce((s, c) => s + getCurrentRateForCountry(c), 0);
      setGlobalRate(calcRate);
      if (manualBoostRef.current > 0) manualBoostRef.current = Math.max(0, manualBoostRef.current - dt * 2);
      countRef.current += (calcRate + manualBoostRef.current) * dt;
      setCount(countRef.current);
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [countries]);

  const handleManualCheckin = (amount) => {
    countRef.current += amount;
    manualBoostRef.current += amount * 5;
  };

  // Share functionality
  const handleShare = async (platform) => {
    try {
      const el = document.getElementById("pizza-counter");
      if (!el) return;
      const canvas = await html2canvas(el, { backgroundColor: "#facc15", scale: 2 });
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], "pizza-tracker.png", { type: "image/png" });
        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: "World Pizza Tracker 🍕",
            text: `${Math.round(count).toLocaleString()} pizzas eaten today! Track live at worldpizzatracker.com`,
            files: [file],
          });
          setToast({ message: "Shared successfully!", type: "success" });
        } else {
          // Fallback: copy to clipboard
          try {
            await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
            setToast({ message: "Screenshot copied to clipboard!", type: "success" });
          } catch {
            // Final fallback: download
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `pizza-tracker-${platform}.png`;
            a.click();
            URL.revokeObjectURL(url);
            setToast({ message: "Screenshot downloaded!", type: "success" });
          }
        }
      }, "image/png");
    } catch {
      setToast({ message: "Could not generate screenshot", type: "error" });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-black font-body selection:bg-pink-500 selection:text-white overflow-x-hidden relative">
      {/* Grid background */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-0" style={{ backgroundImage: "linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)", backgroundSize: "40px 40px" }} />

      <div className="max-w-7xl mx-auto px-4 py-10 md:py-16 relative z-10">
        {/* HEADER */}
        <header className="flex flex-col items-center text-center mb-16 relative">
          <div className="absolute top-0 right-10 md:right-32 text-pink-500 font-graffiti text-3xl md:text-5xl opacity-80 z-20 pointer-events-none" style={{ transform: "rotate(12deg)" }}>
            Going Viral!
          </div>
          <div className="border-4 border-black bg-white px-4 py-1 inline-flex items-center gap-2 mb-6 brutal-shadow-sm" style={{ transform: "rotate(-2deg)" }}>
            <Globe className="text-black w-6 h-6" style={{ fill: "#facc15" }} />
            <span className="font-display text-xl uppercase tracking-widest text-black">Official Pizza Radar</span>
          </div>
          <h1 className="text-6xl md:text-[130px] font-display uppercase leading-[0.85] text-black mb-6" style={{ textShadow: "6px 6px 0 #FF007F" }}>
            Global<br />Pizza Tracker
          </h1>
          <p className="text-black bg-yellow-400 border-4 border-black px-6 py-3 font-bold text-lg md:text-2xl max-w-3xl mx-auto brutal-shadow-sm uppercase">
            Raw real-time data. No lies. Pure math.
          </p>
        </header>

        {/* COUNTER */}
        <section className="text-center mb-10 relative z-30">
          <div className="font-graffiti text-2xl text-black mb-4" style={{ transform: "rotate(-3deg)" }}>Total pizzas eaten today:</div>
          <LiveTotalCounter count={count} />

          {/* Day progress bar */}
          <div className="max-w-2xl mx-auto mt-10 border-4 border-black bg-white p-3 md:p-4 brutal-shadow" style={{ transform: "rotate(-1deg)" }}>
            <div className="flex justify-between items-center mb-3 font-display uppercase text-sm md:text-xl text-black">
              <span className="bg-gray-200 px-2 border-2 border-black">00:00 UTC</span>
              <span className="text-black tracking-widest bg-yellow-400 px-3 py-1 border-2 border-black" style={{ transform: "rotate(1deg)" }}>
                DAY PROGRESS: {progressPct.toFixed(1)}%
              </span>
              <span className="bg-gray-200 px-2 border-2 border-black">24:00 UTC</span>
            </div>
            <div className="w-full h-8 md:h-10 border-4 border-black bg-gray-100 relative overflow-hidden">
              <div className="absolute top-0 left-0 h-full bg-pink-500 border-r-4 border-black transition-all duration-1000 ease-linear" style={{ width: `${progressPct}%` }} />
              <div className="absolute inset-0 pattern-stripes pointer-events-none" />
            </div>
          </div>

          {/* Share buttons */}
          <div className="mt-12 flex flex-col sm:flex-row justify-center items-center gap-6">
            <button
              onClick={() => handleShare("instagram")}
              className="w-full sm:w-auto bg-white border-4 border-black hover:bg-pink-500 hover:text-white transition-colors duration-200 px-8 py-4 brutal-shadow font-display text-2xl uppercase flex items-center justify-center gap-3 hover:-translate-y-1 active:translate-y-2 active:shadow-none"
            >
              <Instagram size={28} /> For IG Story
            </button>
            <button
              onClick={() => handleShare("tiktok")}
              className="w-full sm:w-auto bg-black text-white border-4 border-black hover:bg-yellow-400 hover:text-black transition-colors duration-200 px-8 py-4 brutal-shadow font-display text-2xl uppercase flex items-center justify-center gap-3 hover:-translate-y-1 active:translate-y-2 active:shadow-none"
            >
              <Video size={28} /> For TikTok
            </button>
          </div>
        </section>

        {/* RESOURCE TRACKER */}
        <ResourceTracker currentRate={globalRate} totalToday={count} />

        {/* HISTORY */}
        <HistoryStats />

        {/* MAP + LIST + SOCIAL */}
        <div className="flex flex-col lg:flex-row gap-10 mb-16">
          <div className="flex-1 flex flex-col min-w-0">
            <div className="flex gap-4 mb-6">
              <button
                onClick={() => setActiveTab("map")}
                className={`font-display text-2xl px-6 py-2 border-4 border-black uppercase transition-all ${activeTab === "map" ? "bg-yellow-400 brutal-shadow-sm -translate-y-1" : "bg-white hover:bg-gray-100"}`}
              >
                LIVE MAP
              </button>
              <button
                onClick={() => setActiveTab("list")}
                className={`font-display text-2xl px-6 py-2 border-4 border-black uppercase transition-all ${activeTab === "list" ? "bg-yellow-400 brutal-shadow-sm -translate-y-1" : "bg-white hover:bg-gray-100"}`}
              >
                TOP LIST
              </button>
            </div>

            {activeTab === "map" ? (
              <InteractiveWorldMap
                countries={countries}
                onHover={(c, x, y) => setHoveredCountry({ country: c, x, y })}
                onLeave={() => setHoveredCountry(null)}
              />
            ) : (
              <div className="bg-white border-4 border-black brutal-shadow p-6 md:p-10">
                <h3 className="font-display text-4xl mb-8 flex items-center gap-3 uppercase bg-black text-white p-2 inline-flex" style={{ transform: "rotate(-1deg)" }}>
                  <Flame className="text-yellow-400" size={32} /> Market Dominators
                </h3>
                <div className="space-y-4">
                  {countries.slice(0, 10).map((c, i) => (
                    <div key={c.code} className="flex flex-col md:flex-row md:items-center gap-2 md:gap-6 border-b-4 border-black pb-4 hover:bg-yellow-50 p-2 transition-colors group">
                      <div className="font-display text-4xl text-gray-300 w-12 group-hover:text-pink-500">#{i + 1}</div>
                      <div className="text-4xl">{c.emoji}</div>
                      <div className="font-display text-3xl w-16">{c.code}</div>
                      <div className="flex-1 bg-white border-4 border-black h-8 relative">
                        <div className="h-full bg-yellow-400 border-r-4 border-black" style={{ width: `${(c.dailyPizzas / countries[0].dailyPizzas) * 100}%` }} />
                      </div>
                      <div className="font-mono font-bold text-2xl w-32 text-right">{formatNum(c.dailyPizzas)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* SIDEBAR */}
          <div className="lg:w-[350px] flex flex-col gap-8" id="social-feed-section">
            <SocialFeed onAddPizzas={handleManualCheckin} />
            <div className="bg-white border-4 border-black p-6 brutal-shadow" style={{ transform: "rotate(-1deg)" }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-yellow-400 border-2 border-black p-2"><Zap size={24} className="text-black" /></div>
                <div className="font-display text-2xl uppercase">System Dynamics</div>
              </div>
              <p className="font-bold text-gray-700 leading-tight">
                The math model tracks biorhythms. The counter noticeably slows when night falls over Europe and the US, and goes wild on weekends.
              </p>
            </div>
            <div className="bg-pink-500 border-4 border-black p-6 brutal-shadow text-white" style={{ transform: "rotate(2deg)" }}>
              <div className="font-display text-3xl uppercase mb-2">Pizzas / Year</div>
              <div className="font-mono text-5xl font-black" style={{ textShadow: "3px 3px 0 #000" }}>~16.4B</div>
              <div className="mt-4 text-black font-bold border-t-4 border-black pt-2 uppercase">
                That&apos;s almost 2 pizzas per person on the entire planet.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="border-t-8 border-black bg-yellow-400 py-10 overflow-hidden relative">
        <div className="max-w-7xl mx-auto px-4 text-center relative">
          <h2 className="font-display text-5xl md:text-8xl text-black uppercase opacity-20 tracking-tighter" style={{ transform: "scaleY(1.5)" }}>
            RAW DATA DOESN&apos;T LIE
          </h2>
          <p className="font-bold text-black mt-4 absolute inset-0 flex items-center justify-center z-10 text-lg md:text-xl pointer-events-none">
            WORLD PIZZA TRACKER © 2026 // BUILT FOR TIKTOK & IG
          </p>
        </div>
      </footer>

      {/* Floating mobile "Post Your Pizza" FAB */}
      <button
        onClick={() => {
          const el = document.getElementById("social-feed-section");
          if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
        }}
        className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-pink-500 text-black border-4 border-black px-6 py-3 brutal-shadow-sm font-display text-lg uppercase flex items-center gap-2 hover:bg-yellow-400 active:translate-y-1 active:shadow-none animate-[slideIn_0.5s_ease-out]"
      >
        <Camera size={20} /> POST YOUR PIZZA 📸
      </button>

      {/* Tooltip & Toast */}
      <CountryTooltip country={hoveredCountry?.country} x={hoveredCountry?.x} y={hoveredCountry?.y} />
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
