
export enum LineChartTimePeriod {
  H1 = '1H',
  D1 = '1D',
  W1 = '1W',
  M1 = '1M',
  Y1 = '1Y',
}

export enum LineChartTimespan {
  Hour = 'hour',
  Day = 'day',
  Week = 'week',
  Month = 'month',
  Year = 'year',
}

export type ChartData = { x: number; y: number };
