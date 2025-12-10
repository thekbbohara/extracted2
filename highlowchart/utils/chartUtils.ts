import { LineChartTimePeriod, LineChartTimespan } from '../types/chartTypes';

export const LINE_CHART_TIME_PERIODS: Record<
  LineChartTimePeriod,
  { index: number; label: string; suffix: string; timePeriod: LineChartTimePeriod; timespan: LineChartTimespan }
> = {
  [LineChartTimePeriod.H1]: { index: 0, label: '1H', suffix: 'Hour', timePeriod: LineChartTimePeriod.H1, timespan: LineChartTimespan.Hour },
  [LineChartTimePeriod.D1]: { index: 1, label: '1D', suffix: 'Day', timePeriod: LineChartTimePeriod.D1, timespan: LineChartTimespan.Day },
  [LineChartTimePeriod.W1]: { index: 2, label: '1W', suffix: 'Week', timePeriod: LineChartTimePeriod.W1, timespan: LineChartTimespan.Week },
  [LineChartTimePeriod.M1]: {
    index: 3,
    label: '1M',
    suffix: 'Month',
    timePeriod: LineChartTimePeriod.M1,
    timespan: LineChartTimespan.Month,
  },
  [LineChartTimePeriod.Y1]: { index: 4, label: '1Y', suffix: 'Year', timePeriod: LineChartTimePeriod.Y1, timespan: LineChartTimespan.Year },
};

export function toLineChartTimespan(lineChartTimePeriod: LineChartTimePeriod): LineChartTimespan {
  return LINE_CHART_TIME_PERIODS[lineChartTimePeriod].timespan;
}
