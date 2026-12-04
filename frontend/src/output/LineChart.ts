import * as d3 from "d3";
import type { Output } from "../Overview";
import type { AttendanceReport, TimeDatum } from "../types";
import { createDimensions, createSvg } from "./chartUtils";
import type { Dimensions } from "./chartUtils";

export class LineChart implements Output<AttendanceReport> {
  report: AttendanceReport = { average: [], highest: [] };
  private dimensions!: Dimensions;
  private averagePath!: d3.Selection<SVGPathElement, unknown, HTMLElement, any>;
  private highestArea!: d3.Selection<SVGPathElement, unknown, HTMLElement, any>;
  private xAxisGroup!: d3.Selection<SVGGElement, unknown, HTMLElement, any>;
  private yAxisGroup!: d3.Selection<SVGGElement, unknown, HTMLElement, any>;

  constructor(
    public elementId: string,
    public title: string,
  ) {}

  private init(): void {
    const container = document.getElementById(this.elementId)!;
    this.dimensions = createDimensions(container, {
      top: 50,
      right: 10,
      bottom: 75,
      left: 50,
    });
    const { svg, boundingBox } = createSvg(this.elementId, this.dimensions);
    const { boundedWidth, boundedHeight } = this.dimensions;

    this.highestArea = boundingBox.append("path").attr("class", "highest-area");
    this.averagePath = boundingBox.append("path").attr("class", "average-line");

    const legend = boundingBox
      .append("g")
      .attr("transform", `translate(${boundedWidth / 2 - 110}, ${boundedHeight + 62})`);
    [
      { color: "var(--liiga-blue)", text: "Keskiarvo", x: 0 },
      { color: "var(--light-blue)", text: "Suurin", x: 130 },
    ].forEach(({ color, text, x }) => {
      legend
        .append("rect")
        .attr("x", x)
        .attr("y", -5)
        .attr("width", 18)
        .attr("height", 10)
        .style("fill", color);
      legend
        .append("text")
        .attr("x", x + 24)
        .attr("dy", "0.35em")
        .style("font-size", "12px")
        .text(text);
    });

    this.xAxisGroup = boundingBox
      .append("g")
      .attr("transform", `translate(0, ${boundedHeight})`);
    this.yAxisGroup = boundingBox.append("g");

    boundingBox
      .append("text")
      .attr("x", boundedWidth / 2)
      .attr("y", boundedHeight + 40)
      .attr("fill", "black")
      .style("text-anchor", "middle")
      .text("Päivä");

    svg
      .append("text")
      .attr("x", this.dimensions.width / 2)
      .attr("y", 30)
      .attr("text-anchor", "middle")
      .style("font-size", "18px")
      .style("font-weight", "bold")
      .text(this.title);
  }

  animateIn(): void {
    this.print(this.report);
  }

  print(report: AttendanceReport): void {
    if (!this.averagePath) this.init();
    this.report = report;
    const { boundedWidth, boundedHeight } = this.dimensions;
    const { average, highest } = report;

    const [minDate, maxDate] = d3.extent(average, (d) => d.date);
    const xScale = d3
      .scaleTime()
      .domain([
        d3.timeDay.offset(minDate ?? new Date(), -1),
        d3.timeDay.offset(maxDate ?? new Date(), 1),
      ])
      .range([0, boundedWidth]);
    const yScale = d3
      .scaleLinear()
      .domain([0, d3.max(highest, (d) => d.value) ?? 1])
      .nice()
      .range([boundedHeight, 0]);

    const line = d3
      .line<TimeDatum>()
      .x((d) => xScale(d.date))
      .y((d) => yScale(d.value));
    const area = d3
      .area<TimeDatum>()
      .x((d) => xScale(d.date))
      .y0(boundedHeight)
      .y1((d) => yScale(d.value));

    const transition = d3.transition().duration(950).ease(d3.easeCubicOut);

    this.averagePath
      .attr("d", line.y(boundedHeight)(average) ?? "")
      .transition(transition)
      .attr("d", line.y((d) => yScale(d.value))(average) ?? "");
    this.highestArea
      .attr("d", area.y1(boundedHeight)(highest) ?? "")
      .transition(transition)
      .attr("d", area.y1((d) => yScale(d.value))(highest) ?? "");
    this.xAxisGroup
      .transition(transition)
      .call(d3.axisBottom(xScale).ticks(8).tickFormat(d3.timeFormat("%d.%m.") as (d: Date | d3.NumberValue) => string));
    this.yAxisGroup
      .transition(transition)
      .call(d3.axisLeft(yScale).ticks(8).tickFormat(d3.format("d")));
  }
}
