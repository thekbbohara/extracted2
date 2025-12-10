import { debounce } from 'lodash';
import { useEffect, useMemo, useRef, useState } from 'react';
import { monotoneCubicInterpolation } from '../chart-library';
import { ChartData } from '../types/chartTypes';

const traverseData = (prev: { nativePoints: ChartData[]; points: ChartData[] }, data: ChartData[]) => {
  if (!data || data.length === 0) {
    return prev;
  }
  // Simplified filter to ensure y exists (assuming valid data structure)
  const filtered = data.filter((p) => p.y !== undefined && p.y !== null);
  
  if (filtered.length === 0) return prev;

  if (filtered[0]?.y === prev?.nativePoints[0]?.y && filtered[0]?.x === prev?.nativePoints[0]?.x && filtered.length === prev.nativePoints.length) {
    return prev;
  }
  const points = monotoneCubicInterpolation({
    data: filtered,
    includeExtremes: true,
    range: 100,
  });
  return {
    nativePoints: filtered,
    points,
  };
};

export default function useChartProcessing({
  points: chart = [],
}: {
  points: ChartData[];
}) {
  const fetchingCharts = false; // We assume data is passed in, so 'fetching' state isn't managed here unless we add a prop

  const [throttledPoints, setThrottledPoints] = useState(() => traverseData({ nativePoints: [], points: [] }, chart));

  useEffect(() => {
    setThrottledPoints(prev => traverseData(prev, chart));
  }, [chart]);

  // Only show the chart if we have chart data
  const shouldShowChart = useMemo(() => {
    const hasMinimumChartPoints = throttledPoints?.points.length > 5;
    return hasMinimumChartPoints || !!chart.length;
  }, [chart.length, throttledPoints?.points.length]);

  const [throttledData, setThrottledData] = useState({
    nativePoints: throttledPoints.nativePoints,
    points: throttledPoints.points,
    smoothingStrategy: 'bezier',
  });

  const debouncedSetThrottledData = useRef(debounce(setThrottledData, 30)).current;

  useEffect(() => {
    if (throttledPoints.points) {
      debouncedSetThrottledData({
        nativePoints: throttledPoints.nativePoints,
        points: throttledPoints.points,
        smoothingStrategy: 'bezier',
      });
    }
  }, [throttledPoints, debouncedSetThrottledData]);

  return {
    chart,
    fetchingCharts,
    shouldShowChart,
    throttledData,
  };
}
