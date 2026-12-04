import * as d3 from "d3";

export interface Dimensions {
  width: number;
  height: number;
  margin: { top: number; right: number; bottom: number; left: number };
  boundedWidth: number;
  boundedHeight: number;
}

export const createDimensions = (
  container: HTMLElement,
  margin: Dimensions["margin"],
): Dimensions => {
  const aspectRatio = 16 / 9;
  const width = container.clientWidth;
  const height = Math.max(Math.floor(width / aspectRatio), 320);
  return {
    width,
    height,
    margin,
    boundedWidth: width - margin.left - margin.right,
    boundedHeight: height - margin.top - margin.bottom,
  };
};

export const createSvg = (elementId: string, dimensions: Dimensions) => {
  const wrapper = d3.select<HTMLElement, unknown>(`#${elementId}`);
  wrapper.selectAll("svg").remove();

  const svg = wrapper
    .append("svg")
    .attr("width", dimensions.width)
    .attr("height", dimensions.height)
    .attr("viewBox", `0 0 ${dimensions.width} ${dimensions.height}`)
    .attr("preserveAspectRatio", "xMidYMid meet");

  const boundingBox = svg
    .append("g")
    .style(
      "transform",
      `translate(${dimensions.margin.left}px, ${dimensions.margin.top}px)`,
    );

  return { svg, boundingBox };
};

export const getOrCreateTooltip = () => {
  let tooltip = d3
    .select("body")
    .select<HTMLDivElement>("#chart-tooltip");
  if (tooltip.empty()) {
    tooltip = d3
      .select("body")
      .append("div")
      .attr("id", "chart-tooltip")
      .style("position", "fixed")
      .style("visibility", "hidden")
      .style("pointer-events", "none")
      .style("background-color", "white")
      .style("border", "1px solid var(--grey)")
      .style("border-radius", "6px")
      .style("padding", "8px 10px")
      .style("font-size", "12px")
      .style("box-shadow", "0 2px 8px rgba(0,0,0,0.2)");
  }
  return tooltip;
};

export const animateNumber = (
  element: HTMLElement | null,
  start: number,
  end: number,
  duration: number,
  decimals: number,
  suffix: string,
): void => {
  if (!element) return;
  const interpolator = d3.interpolateNumber(start, end);
  d3.select(element)
    .transition()
    .duration(duration)
    .ease(d3.easeCubicOut)
    .tween("text", () => (t) => {
      element.textContent = `${interpolator(t).toFixed(decimals)}${suffix}`;
    });
};

export const moveTooltip = (
  tooltip: d3.Selection<HTMLDivElement, unknown, HTMLElement, any>,
  event: PointerEvent,
): void => {
  const width = tooltip.node()!.offsetWidth;
  tooltip
    .style("left", `${Math.min(event.clientX + 12, window.innerWidth - width - 4)}px`)
    .style("top", `${event.clientY + 12}px`);
};
