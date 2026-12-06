"use client";
// src/palette.ts
var e = (e) => [
	1,
	3,
	5
].map((t) => Number.parseInt(e.slice(t, t + 2), 16)), t = (e) => `#${e.map((e) => Math.round(e).toString(16).padStart(2, "0")).join("")}`;
function n(n, r) {
	let i = r > 0 ? 255 : 0, a = Math.abs(r);
	return t(e(n).map((e) => e + (i - e) * a));
}
function r(t, n) {
	let [r, i, a] = e(t);
	return `rgba(${r}, ${i}, ${a}, ${Math.max(0, Math.min(100, n)) / 100})`;
}
function i(e, t) {
	let n = /^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)$/.exec(e);
	if (!n) return r(e, t);
	let [, i, a, o, s = "1"] = n, c = Number(s) * Math.max(0, Math.min(100, t)) / 100;
	return `rgba(${i}, ${a}, ${o}, ${Number(c.toFixed(3))})`;
}
var a = {
	light: {
		background: "#ffffff",
		text: "#131722",
		grid: "#f0f3fa",
		border: "#e0e3eb",
		crosshair: "#9598a1",
		up: "#089981",
		down: "#f23645",
		volumeUp: "rgba(8, 153, 129, 0.35)",
		volumeDown: "rgba(242, 54, 69, 0.35)",
		line: "#2962ff",
		drawing: "#2962ff",
		alert: "#787b86",
		alertMarker: "#131722",
		crosshairLabel: "#131722",
		level: "#9598a1",
		sessionBreak: "#ff9800",
		weekend: "#2962ff",
		highLow: "#2962ff",
		watermark: "rgba(19, 23, 34, 0.07)",
		lastPriceLine: "",
		alertLabel: {
			background: "#ffffff",
			text: "#131722",
			removeHover: "#f0f3fa",
			divider: "#f1f3fb"
		}
	},
	dark: {
		background: "#0f0f0f",
		text: "#b8b8b8",
		grid: "#1d1d1d",
		border: "#2e2e2e",
		crosshair: "#8c8c8c",
		up: "#089981",
		down: "#f23645",
		volumeUp: "rgba(8, 153, 129, 0.35)",
		volumeDown: "rgba(242, 54, 69, 0.35)",
		line: "#2962ff",
		drawing: "#2962ff",
		alert: "#8c8c8c",
		alertMarker: "#ffffff",
		crosshairLabel: "#363a45",
		level: "#555555",
		sessionBreak: "#ff9800",
		weekend: "#2962ff",
		highLow: "#2a4a8f",
		watermark: "rgba(219, 219, 219, 0.07)",
		lastPriceLine: "",
		alertLabel: {
			background: "#131313",
			text: "#b8b8b8",
			removeHover: "#262626",
			divider: "#464646"
		}
	}
}, o = {
	crosshair: !0,
	crosshairDash: "dashed",
	crosshairWidth: 1,
	fontSize: 12,
	gridDash: "solid",
	gridHorizontal: !0,
	gridVertical: !1,
	highLowDash: "dotted",
	highLowRange: "visible",
	highLowWidth: 1,
	marginBottom: 25,
	marginRight: 10,
	marginTop: 10,
	scaleMode: "normal",
	sessionBreakDash: "solid",
	sessionBreakWidth: 1,
	sessionBreaks: !0,
	volumeHeight: 20,
	watermark: !0,
	weekends: !0,
	upColor: null,
	downColor: null,
	borders: !0,
	wicks: !0,
	hollow: !1,
	lastPriceLine: !0,
	lastPriceLabel: !0,
	barCountdown: !0,
	highLow: !0,
	highLowColor: null
}, s = {
	weekdays: [
		"Sun",
		"Mon",
		"Tue",
		"Wed",
		"Thu",
		"Fri",
		"Sat"
	],
	months: [
		"Jan",
		"Feb",
		"Mar",
		"Apr",
		"May",
		"Jun",
		"Jul",
		"Aug",
		"Sep",
		"Oct",
		"Nov",
		"Dec"
	],
	high: "High",
	low: "Low",
	legend: {
		open: "O",
		high: "H",
		low: "L",
		close: "C",
		volume: "Vol",
		change: "Chg"
	}
}, c = 86400, l = (e) => String(e).padStart(2, "0"), u = /* @__PURE__ */ new Map();
function d(e, t) {
	let n = u.get(t);
	n || (n = new Intl.DateTimeFormat("en-US", {
		timeZone: t,
		hourCycle: "h23",
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric"
	}), u.set(t, n));
	let r = Object.fromEntries(n.formatToParts(/* @__PURE__ */ new Date(e * 1e3)).map((e) => [e.type, Number(e.value)]));
	return {
		year: r.year ?? 1970,
		month: r.month ?? 1,
		day: r.day ?? 1,
		hour: r.hour ?? 0,
		minute: r.minute ?? 0
	};
}
function f(e, t) {
	let { year: n, month: r, day: i, hour: a, minute: o } = d(e, t);
	return Date.UTC(n, r - 1, i, a, o) / 1e3;
}
function p(e, t) {
	let n = Math.floor(e / 60) * 60;
	return f(n, t) - n;
}
function m(e, t) {
	let n = f(e, t), r = Math.floor(n / c) * c;
	return r - p(r - p(e, t), t);
}
function h(e, t) {
	let { year: n, month: r, day: i } = d(e, t);
	return `${n}-${l(r)}-${l(i)}`;
}
function g(e, t) {
	let { hour: n, minute: r } = d(e, t);
	return `${h(e, t)} ${l(n)}:${l(r)}`;
}
// src/index.ts
var _ = "0.0.0";
export { a as CHART_PALETTES, o as DEFAULT_DISPLAY, s as DEFAULT_TEXTS, _ as VERSION, i as colorWithOpacity, g as formatDateTime, m as localDayStart, n as mix, p as zoneOffsetSeconds };
