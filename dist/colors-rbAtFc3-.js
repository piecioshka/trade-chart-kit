// src/alerts/plugin/constants.ts
var e = 5.81;
function t() {
	let e = new Path2D();
	e.arc(6.5, 6.5, 6.5, 0, Math.PI * 2), e.arc(6.5, 6.5, 5.3, 0, Math.PI * 2);
	let t = new Path2D();
	return t.rect(5.9, 3.2, 1.2, 6.6), t.rect(3.2, 5.9, 6.6, 1.2), [e, t];
}
var n;
function r() {
	return n ??= t(), n;
}
var i;
function a() {
	return i ??= new Path2D("M9.35359 1.35359C9.11789 1.11789 8.88219 0.882187 8.64648 0.646484L5.00004 4.29293L1.35359 0.646484C1.11791 0.882212 0.882212 1.11791 0.646484 1.35359L4.29293 5.00004L0.646484 8.64648C0.882336 8.88204 1.11804 9.11774 1.35359 9.35359L5.00004 5.70714L8.64648 9.35359C8.88217 9.11788 9.11788 8.88217 9.35359 8.64649L5.70714 5.00004L9.35359 1.35359Z"), i;
}
// node_modules/@tradingview/lwc-toolkit/dist/delegate.js
var o = class {
	constructor() {
		Object.defineProperty(this, "_listeners", {
			enumerable: !0,
			configurable: !0,
			writable: !0,
			value: []
		});
	}
	subscribe(e, t, n) {
		let r = {
			callback: e,
			linkedObject: t,
			singleshot: n === !0
		};
		this._listeners.push(r);
	}
	unsubscribe(e) {
		let t = this._listeners.findIndex((t) => e === t.callback);
		t > -1 && this._listeners.splice(t, 1);
	}
	unsubscribeAll(e) {
		this._listeners = this._listeners.filter((t) => t.linkedObject !== e);
	}
	fire(e) {
		let t = [...this._listeners];
		this._listeners = this._listeners.filter((e) => !e.singleshot), t.forEach((t) => t.callback(e));
	}
	hasListeners() {
		return this._listeners.length > 0;
	}
	destroy() {
		this._listeners = [];
	}
};
// src/alerts/plugin/mouse.ts
function s(e) {
	return e.shiftKey || e.altKey || e.ctrlKey || e.metaKey;
}
var c = class {
	_chart = void 0;
	_series = void 0;
	_unSubscribers = [];
	_clicked = new o();
	_mouseMoved = new o();
	_pressed = new o();
	_pointerMoved = new o();
	_released = new o();
	attached(e, t) {
		this._chart = e, this._series = t;
		let n = this._chart.chartElement();
		this._addMouseEventListener(n, "mouseleave", this._mouseLeave), this._addMouseEventListener(n, "mousemove", this._mouseMove), this._addMouseEventListener(n, "click", this._mouseClick), this._addPointerListener(n, "pointerdown", (e) => {
			let t = this._determineMousePosition(e);
			t && this._pressed.fire({
				position: t,
				event: e
			});
		}), this._addPointerListener(n, "pointermove", (e) => {
			let t = this._determineMousePosition(e);
			t && this._pointerMoved.fire(t);
		});
		for (let e of ["pointerup", "pointercancel"]) this._addPointerListener(n, e, (e) => {
			let t = this._determineMousePosition(e);
			t && this._released.fire({
				position: t,
				event: e
			});
		});
	}
	_addPointerListener(e, t, n) {
		e.addEventListener(t, n, { capture: !0 }), this._unSubscribers.push(() => {
			e.removeEventListener(t, n, { capture: !0 });
		});
	}
	pressed() {
		return this._pressed;
	}
	pointerMoved() {
		return this._pointerMoved;
	}
	released() {
		return this._released;
	}
	detached() {
		this._series = void 0, this._clicked.destroy(), this._mouseMoved.destroy(), this._pressed.destroy(), this._pointerMoved.destroy(), this._released.destroy(), this._unSubscribers.forEach((e) => {
			e();
		}), this._unSubscribers = [];
	}
	clicked() {
		return this._clicked;
	}
	mouseMoved() {
		return this._mouseMoved;
	}
	_addMouseEventListener(e, t, n) {
		let r = n.bind(this);
		e.addEventListener(t, r), this._unSubscribers.push(() => {
			e.removeEventListener(t, r);
		});
	}
	_mouseLeave() {
		this._mouseMoved.fire(null);
	}
	_mouseMove(e) {
		this._mouseMoved.fire(this._determineMousePosition(e));
	}
	_mouseClick(e) {
		s(e) || this._clicked.fire(this._determineMousePosition(e));
	}
	_determineMousePosition(e) {
		if (!this._chart || !this._series) return null;
		let t = this._chart.chartElement(), n = t.getBoundingClientRect(), r = this._series.priceScale().width(), i = this._chart.timeScale().height(), a = e.clientX - n.x, o = e.clientY - n.y, s = o > t.clientHeight - i, c = t.clientWidth - r - a;
		return {
			x: a,
			y: o,
			xPositionRelativeToPriceScale: c,
			overPriceScale: c < 0,
			overTimeScale: s
		};
	}
}, l = class {
	_data = null;
	update(e) {
		this._data = e;
	}
};
// node_modules/@tradingview/lwc-toolkit/dist/dimensions/positions.js
function u(e) {
	return Math.floor(e * .5);
}
function d(e, t, n = 1, r) {
	let i = Math.round(t * e), a = r ? n : Math.round(n * t);
	return {
		position: i - u(a),
		length: a
	};
}
// src/alerts/plugin/pane-renderer.ts
var f = class extends l {
	draw(e) {
		e.useBitmapCoordinateSpace((e) => {
			this._data && (this._drawAlertLines(e), this._data.alerts.some((e) => e.showHover && e.hoverRemove) || this._drawCrosshairLabelButton(e), this._drawAlertLabel(e));
		});
	}
	_drawHorizontalLine(e, t) {
		let n = e.context;
		try {
			let r = d(t.y, e.verticalPixelRatio, t.lineWidth), i = r.position + r.length / 2;
			n.save(), n.beginPath(), n.lineWidth = Math.max(1, Math.round(t.lineWidth * e.verticalPixelRatio)), n.strokeStyle = t.color, n.lineCap = "butt", n.setLineDash((t.dash ?? [4, 4]).map((t) => t * e.horizontalPixelRatio)), n.moveTo(0, i), n.lineTo(t.width * e.horizontalPixelRatio, i), n.stroke();
		} finally {
			n.restore();
		}
	}
	_drawAlertLines(e) {
		if (!this._data?.alerts || !this._data.linesVisible) return;
		let t = this._data.color;
		this._data.alerts.forEach((n) => {
			this._drawHorizontalLine(e, {
				width: e.mediaSize.width,
				lineWidth: (this._data?.lineWidth ?? 1) + +!!n.selected,
				color: t,
				y: n.y,
				dash: this._data?.dash
			});
		});
	}
	_calculateLabelWidth(t) {
		return 44 + t * e;
	}
	_drawAlertLabel(e) {
		if (!this._data?.alerts) return;
		let t = e.context, n = this._data.alerts.find((e) => e.showHover);
		if (!n || !n.showHover) return;
		let r = this._calculateLabelWidth(n.text.length), i = d(e.mediaSize.width / 2, e.horizontalPixelRatio, r), o = d(n.y, e.verticalPixelRatio, 20);
		t.save();
		try {
			let r = 4 * e.horizontalPixelRatio;
			t.beginPath(), t.roundRect(i.position, o.position, i.length, o.length, r), t.fillStyle = this._data.colors.labelBackground, t.fill();
			let s = i.position + i.length - 26 * e.horizontalPixelRatio;
			n.hoverRemove && (t.beginPath(), t.roundRect(s, o.position, 26 * e.horizontalPixelRatio, o.length, [
				0,
				r,
				r,
				0
			]), t.fillStyle = this._data.colors.removeHover, t.fill()), t.beginPath();
			let c = d(s / e.horizontalPixelRatio, e.horizontalPixelRatio, 1);
			t.fillStyle = this._data.colors.divider, t.fillRect(c.position, o.position, c.length, o.length), t.beginPath(), t.roundRect(i.position, o.position, i.length, o.length, r), t.strokeStyle = this._data.colors.labelText, t.lineWidth = +e.horizontalPixelRatio, t.stroke(), t.beginPath(), t.fillStyle = this._data.colors.labelText, t.textBaseline = "middle", t.font = `${Math.round(12 * e.verticalPixelRatio)}px sans-serif`, t.fillText(n.text, i.position + 9 * e.horizontalPixelRatio, n.y * e.verticalPixelRatio), t.beginPath(), t.translate(s + e.horizontalPixelRatio * 17 / 2, (n.y - 5) * e.verticalPixelRatio);
			let l = .9 * e.horizontalPixelRatio;
			t.scale(l, l), t.fillStyle = this._data.colors.labelText, t.fill(a(), "evenodd");
		} finally {
			t.restore();
		}
	}
	_drawCrosshairLabelButton(e) {
		this._data?.button && this._data?.crosshair && this._drawLabel(e, {
			width: e.mediaSize.width,
			labelHeight: 21,
			y: this._data.crosshair.y,
			roundedCorners: [
				2,
				0,
				0,
				2
			],
			icon: this._data.button.crosshairLabelIcon,
			iconScaling: 1,
			padding: {
				left: 4,
				top: 4
			},
			color: this._data.button.hovering ? this._data.colors.buttonHover : this._data.colors.button
		});
	}
	_drawLabel(e, t) {
		let n = e.context;
		try {
			n.save(), n.beginPath();
			let r = d(t.y, e.verticalPixelRatio, t.labelHeight), i = (t.width - 22) * e.horizontalPixelRatio;
			n.roundRect(i, r.position, 21 * e.horizontalPixelRatio, r.length, p(t.roundedCorners, e.horizontalPixelRatio)), n.fillStyle = t.color, n.fill(), n.beginPath(), n.translate(i + t.padding.left * e.horizontalPixelRatio, r.position + t.padding.top * e.verticalPixelRatio), n.scale(t.iconScaling * e.horizontalPixelRatio, t.iconScaling * e.verticalPixelRatio), n.fillStyle = this._data?.colors.onMain ?? "#FFFFFF", t.icon.forEach((e) => {
				n.beginPath(), n.fill(e, "evenodd");
			});
		} finally {
			n.restore();
		}
	}
};
function p(e, t) {
	return typeof e == "number" ? e * t : e.map((e) => e * t);
}
// src/alerts/plugin/price-scale-pane-renderer.ts
var m = class extends l {
	draw(e) {
		e.useBitmapCoordinateSpace((e) => {
			this._data && this._drawAlertMarkers(e);
		});
	}
	_drawAlertMarkers(e) {
		if (!this._data?.alerts) return;
		let t = e.context, n = e.horizontalPixelRatio, r = e.verticalPixelRatio;
		t.save();
		try {
			t.fillStyle = this._data.colors.marker, this._data.alerts.forEach((e) => {
				t.beginPath(), t.moveTo(+n, (e.y - 5) * r), t.lineTo(9 * n, e.y * r), t.lineTo(+n, (e.y + 5) * r), t.closePath(), t.fill();
			});
		} finally {
			t.restore();
		}
	}
}, h = class {
	_renderer;
	constructor(e) {
		this._isPriceScale = e, this._renderer = e ? new m() : new f();
	}
	_isPriceScale;
	zOrder() {
		return this._isPriceScale ? "normal" : "top";
	}
	renderer() {
		return this._renderer;
	}
	update(e) {
		this._renderer.update(e);
	}
}, g = {
	main: "#131722",
	hover: "#50535E",
	onMain: "#FFFFFF",
	labelBackground: "#FFFFFF",
	labelText: "#131722",
	removeHover: "#F0F3FA",
	divider: "#F1F3FB",
	marker: "#131722",
	button: "#131722",
	buttonHover: "#50535E"
}, _ = 5, v = 2, y = 4, b = class {
	_chart = void 0;
	_series = void 0;
	_mouseHandlers;
	_paneViews = [];
	_pricePaneViews = [];
	_lastMouseUpdate = null;
	_currentCursor = null;
	_alerts = [];
	_options;
	_colors = g;
	_requestUpdate = null;
	_drag = null;
	_suppressClick = !1;
	_inputEnabled = !0;
	_pressOwned = !0;
	constructor(e) {
		this._options = e, this._mouseHandlers = new c();
	}
	setAlerts(e) {
		this._alerts = [...e].sort((e, t) => t.price - e.price), this._requestUpdate?.();
	}
	setColors(e) {
		this._colors = e, this._requestUpdate?.();
	}
	_lineWidth = 1;
	_dash = [4, 4];
	setLineStyle(e, t) {
		this._lineWidth = e, this._dash = t, this._requestUpdate?.();
	}
	setInputEnabled(e) {
		if (e === this._inputEnabled) return;
		this._inputEnabled = e, this._suppressClick = !1;
		let t = this._drag;
		!e && t && (this._drag = null, this._releaseDrag(t)), this._requestUpdate?.();
	}
	_linesVisible = !0;
	setLinesVisible(e) {
		this._linesVisible = e, this._requestUpdate?.();
	}
	alerts() {
		return this._alerts;
	}
	attached({ chart: e, series: t, requestUpdate: n }) {
		this._chart = e, this._series = t, this._requestUpdate = n, this._paneViews = [new h(!1)], this._pricePaneViews = [new h(!0)], this._mouseHandlers.attached(e, t), this._mouseHandlers.mouseMoved().subscribe((e) => {
			this._lastMouseUpdate = e, n();
		}, this), this._mouseHandlers.pressed().subscribe((e) => this._startDrag(e), this), this._mouseHandlers.pointerMoved().subscribe((e) => {
			this._drag && (Math.abs(e.y - this._drag.startY) > v && (this._drag.moved = !0), this._lastMouseUpdate = {
				...e,
				y: this._clampToMainPane(e.y)
			}, n());
		}, this), this._mouseHandlers.released().subscribe((e) => this._endDrag(e), this), this._mouseHandlers.clicked().subscribe((e) => {
			if (this._suppressClick) this._suppressClick = !1;
			else if (this._inputEnabled && this._pressOwned && e && this._series) {
				if (this._isHovering(e) && this._pointerInMainPane(e.y)) {
					let t = this._series.coordinateToPrice(e.y);
					t && this._options.onAdd(t, {
						x: e.x,
						y: e.y
					});
				}
				this._hoveringID ? this._options.onRemove(this._hoveringID) : this._isHovering(e) || this._options.onSelect(null);
			}
		}, this);
	}
	_startDrag({ position: e, event: t }) {
		if (this._suppressClick = !1, this._pressOwned = this._inputEnabled && !s(t), !this._pressOwned || t.button !== 0 || !this._chart || this._hoveringID) return;
		let n = this._alertIdAt(e.y);
		if (!n) return;
		t.stopPropagation(), t.preventDefault();
		let r = this._chart.options();
		this._drag = {
			id: n,
			startY: e.y,
			moved: !1,
			pointerId: t.pointerId,
			restore: {
				handleScroll: r.handleScroll,
				handleScale: r.handleScale
			}
		}, this._chart.applyOptions({
			handleScroll: !1,
			handleScale: !1
		}), this._chart.chartElement().setPointerCapture(t.pointerId), this._suppressClick = !0;
	}
	_endDrag({ position: e, event: t }) {
		let n = this._drag;
		if (!n || t.pointerId !== n.pointerId) return;
		this._drag = null, this._releaseDrag(n);
		let r = n.moved ? this._series?.coordinateToPrice(this._clampToMainPane(e.y)) ?? null : null;
		n.moved || this._options.onSelect(n.id), t.type === "pointerup" && r !== null && this._options.onMove(n.id, r);
	}
	_releaseDrag(e) {
		let t = this._chart?.chartElement();
		t?.hasPointerCapture(e.pointerId) && t.releasePointerCapture(e.pointerId);
		let n = this._chart?.options();
		n?.handleScroll === !1 && n.handleScale === !1 && this._chart?.applyOptions(e.restore), this._requestUpdate?.();
	}
	setSelected(e) {
		this._selectedId = e, this._requestUpdate?.();
	}
	_selectedId = null;
	grabbableAt(e) {
		return this._inputEnabled ? this._hoveringID ? null : this._alertIdAt(e) : null;
	}
	hitsControl(e, t) {
		let n = this._chart?.chartElement(), r = this._series;
		if (!this._inputEnabled || !n || !r || !this._chart) return !1;
		let i = {
			x: e,
			y: t,
			xPositionRelativeToPriceScale: n.clientWidth - r.priceScale().width() - e,
			overPriceScale: !1,
			overTimeScale: t > n.clientHeight - this._chart.timeScale().height()
		};
		return i.overPriceScale = i.xPositionRelativeToPriceScale < 0, this._pointerInMainPane(t) ? this._isHovering(i) || this._onRemoveButton(i) : !1;
	}
	_onRemoveButton(e) {
		let t = this._series, n = this._alerts.find(({ id: e }) => e === this._labelID);
		if (!t || !this._chart || !n) return !1;
		let r = t.priceToCoordinate(n.price);
		return r !== null && this._isHoveringRemoveButton(e, this._chart.timeScale().width(), r, this._options.labelText(n).length);
	}
	alertIdAt(e) {
		return this._alertIdAt(e);
	}
	_inMainPane(e) {
		let t = this._chart;
		return t ? e >= 0 && e < t.paneSize(0).height : !1;
	}
	_pointerInMainPane(e) {
		let t = this._chart;
		if (!t) return !1;
		let n = t.panes().length > 1 ? y : 0;
		return e >= 0 && e < t.paneSize(0).height - n;
	}
	_clampToMainPane(e) {
		let t = this._chart?.paneSize(0).height ?? 0;
		return Math.min(Math.max(e, 0), Math.max(t - 1, 0));
	}
	_alertIdAt(e) {
		let t = this._series;
		if (!this._linesVisible || !t || !this._pointerInMainPane(e)) return null;
		let n = null;
		for (let r of this._alerts) {
			let i = t.priceToCoordinate(r.price);
			if (i === null || !this._inMainPane(i)) continue;
			let a = Math.abs(i - e);
			a > _ || (!n || a < n.distance) && (n = {
				id: r.id,
				distance: a
			});
		}
		return n?.id ?? null;
	}
	detached() {
		this._mouseHandlers.pressed().unsubscribeAll(this), this._mouseHandlers.pointerMoved().unsubscribeAll(this), this._mouseHandlers.released().unsubscribeAll(this), this._mouseHandlers.mouseMoved().unsubscribeAll(this), this._mouseHandlers.clicked().unsubscribeAll(this), this._mouseHandlers.detached(), this._series = void 0, this._requestUpdate = null;
	}
	paneViews() {
		return this._paneViews;
	}
	priceAxisPaneViews() {
		return this._pricePaneViews;
	}
	updateAllViews() {
		let e = this.alerts(), t = this._calculateRendererData(e, this._lastMouseUpdate);
		this._currentCursor = null;
		let n = this._lastMouseUpdate, r = t?.alerts.some((e) => e.showHover && e.hoverRemove);
		this._inputEnabled ? this._drag || !r && n && !n.overPriceScale && this._alertIdAt(n.y) !== null ? this._currentCursor = "ns-resize" : (t?.button?.hovering || r) && (this._currentCursor = "pointer") : this._currentCursor = null, this._paneViews.forEach((e) => e.update(t)), this._pricePaneViews.forEach((e) => e.update(t));
	}
	hitTest() {
		return this._currentCursor ? {
			cursorStyle: this._currentCursor,
			externalId: "user-alerts-primitive",
			zOrder: "top"
		} : null;
	}
	_isHovering(e) {
		return !!(e && e.xPositionRelativeToPriceScale >= 1 && e.xPositionRelativeToPriceScale < 21);
	}
	_isHoveringRemoveButton(t, n, r, i) {
		if (!t || !n || Math.abs(t.y - r) > 10) return !1;
		let a = (n + (44 + i * e) - 26) * .5;
		return Math.abs(t.x - a) <= 13;
	}
	_hoveringID = "";
	_labelID = "";
	_calculateRendererData(e, t) {
		let n = this._series;
		if (!n) return null;
		let i = n.priceFormatter(), a = t && !t.overTimeScale && !t.overPriceScale && this._pointerInMainPane(t.y), o = a && this._inputEnabled, s = t && n.coordinateToPrice(t.y), c = i.format(s ?? -100), l = 1e400, u = -1, d = e.map((e, r) => {
			let i = this._drag?.id === e.id && this._drag.moved && t ? this._clampToMainPane(t.y) : n.priceToCoordinate(e.price) ?? -100;
			if (t?.y && this._inMainPane(i) && this._pointerInMainPane(t.y)) {
				let e = Math.abs(t.y - i);
				e < l && (u = r, l = e);
			}
			return {
				y: i,
				showHover: !1,
				selected: e.id === this._selectedId,
				price: e.price,
				id: e.id
			};
		});
		this._hoveringID = "";
		let f = u >= 0 ? d[u] : void 0, p = f !== void 0 && f.id === this._labelID && l <= 10, m = this._linesVisible && this._inputEnabled && !this._drag && f !== void 0 && (l < 5 || p);
		if (this._labelID = m && f ? f.id : "", m && f !== void 0) {
			let e = this._chart?.timeScale().width() ?? 0, n = this._options.labelText(f), r = this._isHoveringRemoveButton(t, e, f.y, n.length);
			d[u] = {
				...f,
				showHover: !0,
				text: n,
				hoverRemove: r
			}, r && (this._hoveringID = f.id);
		}
		return {
			alerts: d,
			button: o ? {
				hovering: this._isHovering(t),
				hoverColor: this._colors.hover,
				crosshairLabelIcon: r()
			} : null,
			color: this._colors.main,
			linesVisible: this._linesVisible,
			lineWidth: this._lineWidth,
			dash: this._dash,
			colors: this._colors,
			crosshair: a ? {
				y: t.y,
				text: c
			} : null
		};
	}
}, x = {
	main: "#636976",
	hover: "#7d8390",
	onMain: "#ffffff",
	labelBackground: "#1c1f24",
	labelText: "#eceef2",
	removeHover: "#2e3239",
	divider: "#2e3239",
	marker: "#636976",
	button: "#636976",
	buttonHover: "#7d8390"
};
export { s as i, g as n, b as r, x as t };
