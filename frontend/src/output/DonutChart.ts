import * as d3 from "d3";
import type { Output } from "../Overview";
import type { ChartDatum } from "../types";
import { createSvg } from "./chartUtils";

type ArcDatum = d3.PieArcDatum<ChartDatum>;

interface ArcPath extends SVGPathElement {
  _current?: ArcDatum | { startAngle: number; endAngle: number };
}

export class DonutChart implements Output<ChartDatum[][]> {
  activeIndex = 0;
  configs: ChartDatum[][] = [];

  private donutGroup!: d3.Selection<SVGGElement, unknown, HTMLElement, any>;
  private donutTitle!: d3.Selection<SVGTextElement, unknown, HTMLElement, any>;
  private donutLegend!: d3.Selection<SVGGElement, unknown, HTMLElement, any>;
  private pie = d3
    .pie<ChartDatum>()
    .sort(null)
    .value((d) => d.value);
  private arc!: d3.Arc<unknown, ArcDatum | { startAngle: number; endAngle: number }>;

  constructor(
    public elementId: string,
    public titles: string[],
  ) {}

  private init(): void {
    const width = 190;
    const height = 180;
    const { svg } = createSvg(this.elementId, {
      width,
      height,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
      boundedWidth: width,
      boundedHeight: height,
    });

    const radius = 50;
    const centerX = 60;
    const centerY = 72;

    this.arc = d3
      .arc<ArcDatum | { startAngle: number; endAngle: number }>()
      .innerRadius(radius * 0.5)
      .outerRadius(radius);

    this.donutGroup = svg
      .append("g")
      .attr("transform", `translate(${centerX}, ${centerY})`);

    this.donutTitle = this.donutGroup
      .append("text")
      .attr("text-anchor", "middle")
      .attr("y", -radius - 10)
      .style("font-size", "12px")
      .style("font-weight", "bold");

    this.donutLegend = svg
      .append("g")
      .attr("transform", `translate(${centerX - radius}, ${centerY + radius + 12})`);

    const switchButton = svg
      .append("g")
      .attr("transform", `translate(${centerX + radius + 24}, ${centerY})`)
      .style("cursor", "pointer")
      .style("pointer-events", "all");
    switchButton
      .append("circle")
      .attr("r", 14)
      .attr("fill", "#ffffff")
      .style("stroke", "var(--grey)")
      .attr("stroke-width", 1.5);
    switchButton
      .append("text")
      .attr("text-anchor", "middle")
      .attr("dy", "0.35em")
      .style("font-size", "14px")
      .style("font-weight", "bold")
      .style("fill", "var(--grey)")
      .text(">")
      .style("user-select", "none");
    switchButton.on("click", () => {
      this.updateDonut((this.activeIndex + 1) % this.configs.length);
    });
  }

  print(report: ChartDatum[][]): void {
    const isInitial = !this.donutGroup;
    if (isInitial) this.init();
    this.configs = report;
    this.updateDonut(this.activeIndex, isInitial);
  }

  private updateDonut(index: number, isInitial: boolean = false): void {
    const data = this.configs[index];
    const total = d3.sum(data, (d) => d.value);
    const pieData = this.pie(data);
    const arc = this.arc;

    this.donutTitle.text(this.titles[index]);

    this.donutGroup
      .selectAll<ArcPath, ArcDatum>("path")
      .data(pieData)
      .join(
        (enter) =>
          enter
            .append<ArcPath>("path")
            .style("fill", (d) => d.data.color ?? "var(--liiga-blue)")
            .attr("stroke", "#ffffff")
            .attr("stroke-width", 2)
            .each(function (d) {
              const angle = isInitial ? d.startAngle : d.endAngle;
              this._current = { startAngle: angle, endAngle: angle };
            })
            .call((enterSel) =>
              enterSel
                .transition()
                .duration(1350)
                .delay((_, i) => i * 130)
                .ease(d3.easeCubic)
                .attrTween("d", function (d) {
                  const interpolate = d3.interpolate(this._current!, d);
                  this._current = interpolate(1);
                  return (t) => arc(interpolate(t)) ?? "";
                }),
            ),
        (update) =>
          update
            .style("fill", (d) => d.data.color ?? "var(--liiga-blue)")
            .call((updateSel) =>
              updateSel
                .transition()
                .duration(1350)
                .ease(isInitial ? d3.easeCubic : d3.easeElastic)
                .attrTween("d", function (d) {
                  const interpolate = d3.interpolate(this._current!, d);
                  this._current = interpolate(1);
                  return (t) => arc(interpolate(t)) ?? "";
                }),
            ),
        (exit) =>
          exit.call((exitSel) =>
            exitSel
              .transition()
              .duration(1350)
              .attrTween("d", function (d) {
                const collapsed = { startAngle: d.endAngle, endAngle: d.endAngle };
                const interpolate = d3.interpolate(this._current ?? d, collapsed);
                return (t) => arc(interpolate(t)) ?? "";
              })
              .remove(),
          ),
      );

    this.donutLegend
      .selectAll("rect")
      .data(data)
      .join("rect")
      .attr("x", 0)
      .attr("y", (_, i) => i * 16)
      .attr("width", 9)
      .attr("height", 9)
      .style("fill", (d) => d.color ?? "var(--liiga-blue)")
      .attr("opacity", 0)
      .transition()
      .delay(isInitial ? 750 : 200)
      .duration(400)
      .ease(d3.easeCubicOut)
      .attr("opacity", 1);

    this.donutLegend
      .selectAll("text")
      .data(data)
      .join("text")
      .attr("x", 14)
      .attr("y", (_, i) => i * 16 + 8)
      .style("font-size", "10px")
      .text(
        (d) =>
          `${d.label}: ${d.value} (${total > 0 ? ((d.value / total) * 100).toFixed(1) : 0} %)`,
      )
      .attr("opacity", 0)
      .transition()
      .delay(isInitial ? 750 : 200)
      .duration(400)
      .ease(d3.easeCubicOut)
      .attr("opacity", 1);

    this.activeIndex = index;
  }
}
