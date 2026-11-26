import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { formatINR } from "../../utils/currency";
const DONUT_PALETTE = ["#6b1426", "#c59b27", "#14234b", "#0d5c3a"];
export const D3SalesTrendsSection = ({ metrics }) => {
  const [seriesMode, setSeriesMode] = useState("combined");
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState(null);
  const [hoveredCategoryIdx, setHoveredCategoryIdx] = useState(null);
  const trendContainerRef = useRef(null);
  const trendSvgRef = useRef(null);
  const donutSvgRef = useRef(null);
  const [containerWidth, setContainerWidth] = useState(640);
  const seriesData = metrics.monthlyRevenue || [];
  const categoryData = metrics.categorySales || [];
  const fulfillmentData = metrics.orderStatusBreakdown || [
    { status: "CONFIRMED", label: "Confirmed", count: metrics.pendingOrdersCount || 0, color: "#c59b27" },
    { status: "SHIPPED", label: "In Transit", count: Math.max(1, metrics.totalOrders - metrics.pendingOrdersCount), color: "#14234b" },
    { status: "DELIVERED", label: "Delivered", count: Math.max(0, metrics.totalOrders - 1), color: "#0d5c3a" },
    { status: "CANCELLED", label: "Cancelled", count: 0, color: "#9f1239" }
  ];
  useEffect(() => {
    const el = trendContainerRef.current;
    if (!el) return;
    const updateWidth = () => {
      const next = Math.max(280, Math.floor(el.getBoundingClientRect().width));
      setContainerWidth(next);
    };
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const svgEl = trendSvgRef.current;
    if (!svgEl || seriesData.length === 0) return;
    const width = containerWidth;
    const height = width < 480 ? 250 : 290;
    const margin = {
      top: 18,
      right: seriesMode === "revenue" ? 16 : 44,
      bottom: 32,
      left: seriesMode === "orders" ? 40 : 54
    };
    const innerWidth = Math.max(180, width - margin.left - margin.right);
    const innerHeight = Math.max(140, height - margin.top - margin.bottom);
    const svg = d3.select(svgEl);
    svg.selectAll("*").remove();
    svg.attr("viewBox", `0 0 ${width} ${height}`).attr("width", width).attr("height", height);
    const defs = svg.append("defs");
    const areaGrad = defs.append("linearGradient").attr("id", "d3-revenue-area-gradient").attr("x1", "0%").attr("y1", "0%").attr("x2", "0%").attr("y2", "100%");
    areaGrad.append("stop").attr("offset", "0%").attr("stop-color", "#6b1426").attr("stop-opacity", 0.24);
    areaGrad.append("stop").attr("offset", "100%").attr("stop-color", "#6b1426").attr("stop-opacity", 0.01);
    const root = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
    const xBand = d3.scaleBand().domain(seriesData.map((d) => d.month)).range([0, innerWidth]).padding(0.32);
    const maxRevenue = d3.max(seriesData, (d) => d.revenue) || 1e5;
    const maxOrders = d3.max(seriesData, (d) => d.orders) || 10;
    const yRevenue = d3.scaleLinear().domain([0, maxRevenue * 1.16]).nice().range([innerHeight, 0]);
    const yOrders = d3.scaleLinear().domain([0, maxOrders * 1.25]).nice().range([innerHeight, 0]);
    const gridScale = seriesMode === "orders" ? yOrders : yRevenue;
    root.append("g").selectAll("line").data(gridScale.ticks(4)).join("line").attr("x1", 0).attr("x2", innerWidth).attr("y1", (d) => gridScale(d)).attr("y2", (d) => gridScale(d)).attr("stroke", "#ede9e2").attr("stroke-dasharray", "3,3");
    const xAxisGroup = root.append("g").attr("transform", `translate(0,${innerHeight})`).call(d3.axisBottom(xBand).tickSize(0).tickPadding(10));
    xAxisGroup.select(".domain").attr("stroke", "#e7e5e4");
    xAxisGroup.selectAll("text").attr("fill", "#57534e").style("font-size", "11px").style("font-weight", "600");
    if (seriesMode !== "orders") {
      const yLeftAxis = root.append("g").call(
        d3.axisLeft(yRevenue).ticks(4).tickSize(0).tickPadding(8).tickFormat((val) => {
          const num = Number(val);
          if (num === 0) return "\u20B90";
          if (num >= 1e5) return `\u20B9${(num / 1e5).toFixed(1)}L`;
          return `\u20B9${Math.round(num / 1e3)}k`;
        })
      );
      yLeftAxis.select(".domain").remove();
      yLeftAxis.selectAll("text").attr("fill", "#6b1426").style("font-size", "11px").style("font-family", "ui-monospace, SFMono-Regular, monospace");
    } else {
      const yOrdersLeftAxis = root.append("g").call(
        d3.axisLeft(yOrders).ticks(4).tickSize(0).tickPadding(8).tickFormat((val) => `${val}`)
      );
      yOrdersLeftAxis.select(".domain").remove();
      yOrdersLeftAxis.selectAll("text").attr("fill", "#9a7416").style("font-size", "11px").style("font-family", "ui-monospace, SFMono-Regular, monospace");
    }
    if (seriesMode === "combined") {
      const yRightAxis = root.append("g").attr("transform", `translate(${innerWidth},0)`).call(d3.axisRight(yOrders).ticks(4).tickSize(0).tickPadding(8).tickFormat((val) => `${val}`));
      yRightAxis.select(".domain").remove();
      yRightAxis.selectAll("text").attr("fill", "#9a7416").style("font-size", "11px").style("font-family", "ui-monospace, SFMono-Regular, monospace");
    }
    if (seriesMode === "combined" || seriesMode === "orders") {
      const barWidth = Math.min(34, xBand.bandwidth() * 0.62);
      root.selectAll(".d3-order-bar").data(seriesData).join("rect").attr("class", "d3-order-bar").attr("x", (d) => (xBand(d.month) || 0) + (xBand.bandwidth() - barWidth) / 2).attr("y", (d) => yOrders(d.orders)).attr("width", barWidth).attr("height", (d) => Math.max(0, innerHeight - yOrders(d.orders))).attr("rx", 4).attr(
        "fill",
        (_d, idx) => hoveredMonthIdx === idx ? "#c59b27" : seriesMode === "orders" ? "#c59b27" : "#e4ca7b"
      ).attr("opacity", seriesMode === "orders" ? 0.92 : 0.65);
    }
    if (seriesMode === "combined" || seriesMode === "revenue") {
      const areaGen = d3.area().x((d) => (xBand(d.month) || 0) + xBand.bandwidth() / 2).y0(innerHeight).y1((d) => yRevenue(d.revenue)).curve(d3.curveMonotoneX);
      const lineGen = d3.line().x((d) => (xBand(d.month) || 0) + xBand.bandwidth() / 2).y((d) => yRevenue(d.revenue)).curve(d3.curveMonotoneX);
      root.append("path").datum(seriesData).attr("fill", "url(#d3-revenue-area-gradient)").attr("d", areaGen);
      root.append("path").datum(seriesData).attr("fill", "none").attr("stroke", "#6b1426").attr("stroke-width", 2.5).attr("d", lineGen);
      root.selectAll(".d3-rev-dot").data(seriesData).join("circle").attr("class", "d3-rev-dot").attr("cx", (d) => (xBand(d.month) || 0) + xBand.bandwidth() / 2).attr("cy", (d) => yRevenue(d.revenue)).attr("r", (_d, idx) => hoveredMonthIdx === idx ? 6 : 4).attr("fill", (_d, idx) => hoveredMonthIdx === idx ? "#6b1426" : "#ffffff").attr("stroke", "#6b1426").attr("stroke-width", 2);
    }
    if (hoveredMonthIdx !== null && seriesData[hoveredMonthIdx]) {
      const activePoint2 = seriesData[hoveredMonthIdx];
      const cx = (xBand(activePoint2.month) || 0) + xBand.bandwidth() / 2;
      root.append("line").attr("x1", cx).attr("x2", cx).attr("y1", 0).attr("y2", innerHeight).attr("stroke", "#6b1426").attr("stroke-width", 1).attr("stroke-dasharray", "4,3").attr("opacity", 0.45);
    }
    root.selectAll(".d3-hover-band").data(seriesData).join("rect").attr("class", "d3-hover-band").attr("x", (d) => (xBand(d.month) || 0) - xBand.step() * 0.14).attr("y", 0).attr("width", xBand.step()).attr("height", innerHeight).attr("fill", "transparent").style("cursor", "pointer").on("mouseenter", (_event, d) => {
      const idx = seriesData.findIndex((item) => item.month === d.month);
      if (idx !== -1) setHoveredMonthIdx(idx);
    }).on("click", (_event, d) => {
      const idx = seriesData.findIndex((item) => item.month === d.month);
      if (idx !== -1) setHoveredMonthIdx(idx);
    });
  }, [seriesData, seriesMode, containerWidth, hoveredMonthIdx]);
  useEffect(() => {
    const svgEl = donutSvgRef.current;
    if (!svgEl || categoryData.length === 0) return;
    const size = 188;
    const outerRadius = size / 2 - 8;
    const innerRadius = outerRadius * 0.6;
    const svg = d3.select(svgEl);
    svg.selectAll("*").remove();
    svg.attr("viewBox", `0 0 ${size} ${size}`).attr("width", size).attr("height", size);
    const g = svg.append("g").attr("transform", `translate(${size / 2},${size / 2})`);
    const pie = d3.pie().sort(null).padAngle(0.03).value((d) => d.value);
    const arc = d3.arc().innerRadius(innerRadius).outerRadius(outerRadius).cornerRadius(3);
    const hoverArc = d3.arc().innerRadius(innerRadius).outerRadius(outerRadius + 5).cornerRadius(3);
    const arcs = pie(categoryData);
    g.selectAll("path").data(arcs).join("path").attr("d", (d, idx) => (hoveredCategoryIdx === idx ? hoverArc(d) : arc(d)) || "").attr("fill", (_d, idx) => DONUT_PALETTE[idx % DONUT_PALETTE.length]).style("cursor", "pointer").style("transition", "opacity 150ms ease").attr(
      "opacity",
      (_d, idx) => hoveredCategoryIdx === null || hoveredCategoryIdx === idx ? 1 : 0.45
    ).on("mouseenter", (_e, d) => setHoveredCategoryIdx(d.index)).on("mouseleave", () => setHoveredCategoryIdx(null));
  }, [categoryData, hoveredCategoryIdx]);
  const activeIdx = hoveredMonthIdx !== null ? hoveredMonthIdx : seriesData.length - 1;
  const activePoint = seriesData[activeIdx];
  const prevPoint = activeIdx > 0 ? seriesData[activeIdx - 1] : null;
  const momDelta = activePoint && prevPoint && prevPoint.revenue > 0 ? Math.round((activePoint.revenue - prevPoint.revenue) / prevPoint.revenue * 1e3) / 10 : null;
  const totalTrendRevenue = seriesData.reduce((sum, item) => sum + item.revenue, 0);
  const totalTrendOrders = seriesData.reduce((sum, item) => sum + item.orders, 0);
  const blendedAov = Math.round(totalTrendRevenue / Math.max(1, totalTrendOrders));
  const totalFulfillment = Math.max(
    1,
    fulfillmentData.reduce((sum, item) => sum + item.count, 0)
  );
  const activeCategory = hoveredCategoryIdx !== null ? categoryData[hoveredCategoryIdx] : null;
  return <section aria-label="Sales and Order Trends D3 Visualization" className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {
    /* Main D3 Sales & Order Trends Chart */
  }
        <div className="lg:col-span-2 bg-white p-5 sm:p-6 rounded-xl border border-stone-200 flex flex-col justify-between gap-4">
          {
    /* Header & Series Switcher */
  }
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-4">
            <div>
              <h2 className="font-serif font-bold text-lg text-stone-900">
                Sales &amp; Order Trends
              </h2>
              <p className="text-xs text-stone-500 tabular-nums mt-0.5">
                <span>6-Month Total {formatINR(totalTrendRevenue)}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{totalTrendOrders} Orders</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>Avg {formatINR(blendedAov)}</span>
              </p>
            </div>

            <div className="inline-flex items-center p-1 bg-stone-100 rounded-lg self-start sm:self-auto">
              {[
    { id: "combined", label: "Combined" },
    { id: "revenue", label: "Revenue" },
    { id: "orders", label: "Orders" }
  ].map((tab) => <button
    key={tab.id}
    type="button"
    onClick={() => setSeriesMode(tab.id)}
    className={`px-3 py-1.5 min-h-[36px] rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${seriesMode === tab.id ? "bg-white text-[#6b1426] shadow-2xs" : "text-stone-600 hover:text-stone-900"}`}
  >
                  {tab.label}
                </button>)}
            </div>
          </div>

          {
    /* Interactive Readout Bar */
  }
          {activePoint ? <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-lg text-xs">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono tabular-nums">
                <span className="font-sans font-bold text-stone-900">
                  {activePoint.month} 2026
                </span>
                <span className="text-[#6b1426] font-semibold">
                  Revenue: {formatINR(activePoint.revenue)}
                </span>
                <span className="text-amber-800 font-semibold">
                  Orders: {activePoint.orders}
                </span>
                <span className="text-stone-600">
                  AOV: {formatINR(activePoint.avgOrderValue || Math.round(activePoint.revenue / Math.max(1, activePoint.orders)))}
                </span>
              </div>
              {momDelta !== null && <span
    className={`font-mono tabular-nums font-semibold ${momDelta >= 0 ? "text-emerald-700" : "text-rose-700"}`}
  >
                  {momDelta >= 0 ? `+${momDelta}%` : `${momDelta}%`} vs prev mo
                </span>}
            </div> : null}

          {
    /* D3 Responsive SVG Canvas */
  }
          <div
    ref={trendContainerRef}
    onMouseLeave={() => setHoveredMonthIdx(null)}
    className="w-full min-h-[250px] flex items-center justify-center"
  >
            {seriesData.length === 0 ? <p className="text-xs text-stone-500 py-12">
                Sales and order trend metrics will appear once orders are recorded.
              </p> : <svg
    ref={trendSvgRef}
    role="img"
    aria-label="D3.js chart showing monthly saree sales revenue and order volume trends"
    className="w-full overflow-visible select-none"
  />}
          </div>

          {
    /* Chart Legend */
  }
          <div className="flex flex-wrap items-center gap-5 pt-2 border-t border-stone-100 text-[11px] text-stone-600">
            {seriesMode !== "orders" && <span className="inline-flex items-center gap-2">
                <span className="w-3 h-0.5 bg-[#6b1426] inline-block" />
                <span>Monthly Sales Revenue (INR)</span>
              </span>}
            {seriesMode !== "revenue" && <span className="inline-flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#d9b44a] inline-block" />
                <span>Order Volume</span>
              </span>}
            <span className="text-stone-400 sm:ml-auto">
              Hover or tap any month to inspect metrics
            </span>
          </div>
        </div>

        {
    /* Right Column: D3 Fabric Category Donut & Fulfillment Breakdown */
  }
        <div className="bg-white p-5 sm:p-6 rounded-xl border border-stone-200 flex flex-col justify-between gap-5">
          <div>
            <h2 className="font-serif font-bold text-lg text-stone-900">
              Fabric Mix &amp; Fulfillment
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Sales share by weave · Live order pipeline
            </p>
          </div>

          {
    /* Interactive D3 Donut */
  }
          <div className="relative flex items-center justify-center py-1">
            <svg
    ref={donutSvgRef}
    role="img"
    aria-label="D3.js donut chart of saree sales share by fabric"
    className="select-none"
  />
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-8">
              <span className="font-mono tabular-nums text-xl font-bold text-stone-900">
                {activeCategory ? `${activeCategory.value}%` : `${metrics.totalOrders}`}
              </span>
              <span className="text-[11px] text-stone-500 leading-tight mt-0.5 truncate max-w-[96px]">
                {activeCategory ? activeCategory.name : "Total Orders"}
              </span>
            </div>
          </div>

          {
    /* Category Share Breakdown List */
  }
          <div className="space-y-2 text-xs border-t border-stone-100 pt-3">
            {categoryData.map((cat, idx) => <div
    key={cat.name}
    onMouseEnter={() => setHoveredCategoryIdx(idx)}
    onMouseLeave={() => setHoveredCategoryIdx(null)}
    className="flex items-center justify-between py-0.5 cursor-pointer"
  >
                <span className="flex items-center gap-2 min-w-0">
                  <span
    className="w-2.5 h-2.5 rounded-xs shrink-0"
    style={{ backgroundColor: DONUT_PALETTE[idx % DONUT_PALETTE.length] }}
  />
                  <span className="text-stone-700 truncate">{cat.name}</span>
                </span>
                <span className="font-mono tabular-nums font-semibold text-stone-900 shrink-0">
                  {cat.value}%
                </span>
              </div>)}
          </div>

          {
    /* Fulfillment Pipeline Proportional D3-scaled Strip */
  }
          <div className="space-y-2.5 pt-3 border-t border-stone-200">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-stone-800">Order Pipeline</span>
              <span className="font-mono tabular-nums text-[11px] text-stone-500">
                {metrics.totalOrders} tracked
              </span>
            </div>
            <div className="h-2.5 w-full rounded-md bg-stone-100 overflow-hidden flex">
              {fulfillmentData.map((item) => {
    const pct = item.count / totalFulfillment * 100;
    if (pct <= 0) return null;
    return <div
      key={item.status}
      style={{ width: `${pct}%`, backgroundColor: item.color }}
      title={`${item.label}: ${item.count}`}
    />;
  })}
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
              {fulfillmentData.map((item) => <div key={item.status} className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-stone-600">
                    <span
    className="w-2 h-2 rounded-xs shrink-0"
    style={{ backgroundColor: item.color }}
  />
                    <span>{item.label}</span>
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-stone-900">
                    {item.count}
                  </span>
                </div>)}
            </div>
          </div>
        </div>
      </div>
    </section>;
};
