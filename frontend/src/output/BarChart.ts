import * as d3 from "d3";
import type { Output } from "../Overview";
import type { TeamStats } from "../analyzers/TeamStatsAnalyzer";
import { createDimensions, createSvg, getOrCreateTooltip, moveTooltip } from "./chartUtils";
import type { Dimensions } from "./chartUtils";

export type Metric = "wins" | "avgGoals";

const METRICS: Record<Metric, { title: string; teamTitle: string; format: string }> = {
  wins: { title: "Voitot joukkueittain", teamTitle: "Voitot & häviöt", format: "d" },
  avgGoals: {
    title: "Maalit / ottelu joukkueittain",
    teamTitle: "Tehdyt & päästetyt maalit / ottelu",
    format: ".2f",
  },
};

export class BarChart implements Output<TeamStats[]> {
  metric: Metric = "wins";
  team = "";
  data: TeamStats[] = [];

  private dimensions!: Dimensions;
  private barsGroup!: d3.Selection<SVGGElement, unknown, HTMLElement, any>;
  private labelsGroup!: d3.Selection<SVGGElement, unknown, HTMLElement, any>;
  private yAxisGroup!: d3.Selection<SVGGElement, unknown, HTMLElement, any>;
  private title!: d3.Selection<SVGTextElement, unknown, HTMLElement, any>;
  private yScale!: d3.ScaleLinear<number, number>;

  constructor(public elementId: string) {}

  setMetric(metric: Metric): void {
    this.metric = metric;
    this.print(this.data);
  }

  animateIn(): void {
    this.barsGroup.selectAll(".bar").remove();
    this.print(this.data);
  }

  private init(): void {
    const container = document.getElementById(this.elementId)!;
    this.dimensions = createDimensions(container, {
      top: 50,
      right: 10,
      bottom: 75,
      left: 45,
    });
    const { svg, boundingBox } = createSvg(this.elementId, this.dimensions);

    this.yScale = d3
      .scaleLinear()
      .range([this.dimensions.boundedHeight, 0]);
    this.barsGroup = boundingBox.append("g");
    this.labelsGroup = boundingBox
      .append("g")
      .attr("transform", `translate(0, ${this.dimensions.boundedHeight})`);
    this.yAxisGroup = boundingBox.append("g");

    this.title = svg
      .append("text")
      .attr("x", this.dimensions.width / 2)
      .attr("y", 0)
      .attr("text-anchor", "middle")
      .style("font-size", "18px")
      .style("font-weight", "bold");
    this.title
      .transition()
      .duration(950)
      .ease(d3.easeCubicOut)
      .attr("y", 30);
  }

  print(report: TeamStats[]): void {
    if (!this.barsGroup) this.init();
    this.data = report;

    const { boundedHeight, boundedWidth } = this.dimensions;
    const { title, teamTitle, format } = METRICS[this.metric];
    this.title.text(this.team ? `${this.team}: ${teamTitle}` : title);
    const valueAccessor = (d: TeamStats): number => d[this.metric];
    const data = report
      .slice()
      .sort((a, b) => d3.descending(valueAccessor(a), valueAccessor(b)));

    const xScale = d3
      .scaleLinear()
      .domain([0, Math.max(1, data.length)])
      .range([0, boundedWidth]);
    const barWidth = Math.max(0, xScale(1) - xScale(0) - 6);
    const indexOf = (d: TeamStats): number =>
      data.findIndex((row) => row.team === d.team);

    this.yScale
      .domain([0, Math.max(1, d3.max(data, valueAccessor) ?? 0)])
      .nice();

    const transition = d3
      .transition()
      .duration(950)
      .ease(d3.easeCubicInOut);

    this.barsGroup
      .selectAll<SVGRectElement, TeamStats>(".bar")
      .data(data, (d) => d.team)
      .join(
        (enter) =>
          enter
            .append("rect")
            .attr("class", "bar")
            .attr("x", (d) => xScale(indexOf(d)) + 3)
            .attr("width", barWidth)
            .attr("y", boundedHeight)
            .attr("height", 0)
            .call((enterSel) =>
              enterSel
                .transition(transition)
                .delay((_, i) => i * 35)
                .attr("y", (d) => this.yScale(valueAccessor(d)))
                .attr("height", (d) => boundedHeight - this.yScale(valueAccessor(d))),
            ),
        (update) =>
          update.call((updateSel) =>
            updateSel
              .transition(transition)
              .attr("x", (d) => xScale(indexOf(d)) + 3)
              .attr("width", barWidth)
              .attr("y", (d) => this.yScale(valueAccessor(d)))
              .attr("height", (d) => boundedHeight - this.yScale(valueAccessor(d))),
          ),
        (exit) =>
          exit.call((exitSel) =>
            exitSel
              .transition(transition)
              .attr("y", boundedHeight)
              .attr("height", 0)
              .remove(),
          ),
      )
      .classed("opponent", (d) => this.team !== "" && d.team !== this.team);

    this.labelsGroup
      .selectAll<SVGTextElement, TeamStats>("text")
      .data(data, (d) => d.team)
      .join("text")
      .style("font-size", "12px")
      .style("text-anchor", "end")
      .attr("dy", "0.35em")
      .text((d) => d.team)
      .transition(transition)
      .attr(
        "transform",
        (d) => `translate(${xScale(indexOf(d)) + 3 + barWidth / 2}, 8) rotate(-90)`,
      );

    this.yAxisGroup
      .transition(transition)
      .call(d3.axisLeft(this.yScale).ticks(8).tickFormat(d3.format(format)));

    this.bindTooltip();
  }

  private bindTooltip(): void {
    const tooltip = getOrCreateTooltip();
    const metric = this.metric;
    const bars = this.barsGroup.selectAll<SVGRectElement, TeamStats>(".bar");
    const hide = (): void => {
      tooltip.style("visibility", "hidden");
      bars.style("fill", null);
    };
    d3.select(document).on("pointerdown.barChart", (event: PointerEvent) => {
      if (event.pointerType === "touch" && !(event.target as Element).closest(".bar")) hide();
    });
    bars
      .on("pointerover", function (event: PointerEvent, d) {
        bars.style("fill", null);
        tooltip
          .style("visibility", "visible")
          .html(
            [
              `<b>${d.team}</b>`,
              metric === "wins"
                ? `Voitot: ${d.wins} (${((d.wins / d.games) * 100).toFixed(1)}%)`
                : `Maalit / ottelu: ${d.avgGoals.toFixed(2)}`,
            ].join("<br/>"),
          );
        moveTooltip(tooltip, event);

        if (metric !== "wins") {
          d3.select(this).style("fill", "var(--win)");
          return;
        }

        const winPct = d.games > 0 ? (d.wins / d.games) * 100 : 0;
        const gradient = getOrCreateHoverGradient(d3.select(this.ownerSVGElement!));
        const splitStops = gradient.selectAll<SVGStopElement, unknown>(".split").attr("offset", "0%");
        d3.select(this).style("fill", `url(#${HOVER_GRADIENT_ID})`);
        gradient
          .interrupt()
          .transition()
          .duration(400)
          .ease(d3.easeCubicOut)
          .tween("split", () => {
            const interpolateOffset = d3.interpolateNumber(0, winPct);
            return (t) => {
              splitStops.attr("offset", `${interpolateOffset(t)}%`);
            };
          });
      })
      .on("pointermove", (event: PointerEvent) => moveTooltip(tooltip, event))
      .on("pointerout", (event: PointerEvent) => {
        if (event.pointerType !== "touch") hide();
      });
  }
}

const HOVER_GRADIENT_ID = "bar-hover-split";

const getOrCreateHoverGradient = (
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
) => {
  let gradient = svg.select<SVGLinearGradientElement>(`#${HOVER_GRADIENT_ID}`);
  if (gradient.empty()) {
    gradient = svg
      .append("defs")
      .append("linearGradient")
      .attr("id", HOVER_GRADIENT_ID)
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "0%")
      .attr("y2", "100%");
    gradient.append("stop").attr("offset", "0%").style("stop-color", "var(--win)");
    gradient.append("stop").attr("class", "split").style("stop-color", "var(--win)");
    gradient.append("stop").attr("class", "split").style("stop-color", "var(--loss)");
    gradient.append("stop").attr("offset", "100%").style("stop-color", "var(--loss)");
  }
  return gradient;
};
