import React, { memo, useMemo } from 'react';
import { View } from 'react-native';
import { ExtremeLabels, LABEL_VERTICAL_EXTRA_OFFSET } from './ExtremeLabels';
import { ChartDot, ChartPath, ChartPathProvider, useChartData } from '../chart-library';
import useChartProcessing from '../hooks/useChartProcessing';
import { getSolidColorEquivalent } from '../utils/colors';
import { useDelayedMount } from '../hooks/useDelayedMount';
import { SharedValue, useAnimatedReaction } from 'react-native-reanimated';
import { AnimatedSpinner } from './AnimatedSpinner';
import { NoChartData } from './NoChartData';
import { ChartData } from '../types/chartTypes';
import { FAKE_DATA } from '../data/fakedata';

const CHART_DOT_SIZE = 10;

const longPressGestureHandlerProps = {
  minDurationMs: 60,
};

type ChartProps = {
  strokeColor: string;
  width: number;
  height: number;
  isChartGestureActive: SharedValue<boolean>;
  chartGestureUnixTimestamp: SharedValue<number>;
  price: SharedValue<number | undefined>;
  priceRelativeChange: SharedValue<number | undefined>;
  currencySymbol?: string;
  isDarkMode?: boolean;
};

const Chart = memo(function Chart({
  strokeColor,
  width,
  height,
  isChartGestureActive,
  chartGestureUnixTimestamp,
  price,
  priceRelativeChange,
  currencySymbol,
  isDarkMode = true,
}: ChartProps) {
  const { isActive, originalX, originalY, data } = useChartData();

  // Updates the price and date time label during chart scrubbing
  useAnimatedReaction(
    () => {
      return {
        originalY: originalY.value,
        originalX: originalX.value,
        points: data?.points ?? [],
      };
    },
    ({ points, originalX, originalY }) => {
      // Set the date time label to the current value of the scrubber
      chartGestureUnixTimestamp.value = Number(originalX);

      const originalYNumber = Number(originalY);

      // originalY is set to an empty string when the scrubber is not active
      if (originalY) {
        // Set the price to the current value of the scrubber
        price.value = originalYNumber;
      }

      if (points.length === 0) return;

      const firstPoint = points[0]?.y;
      const lastPoint = points[points.length - 1]?.y;
      // This is the current value of the scrubber
      const firstValue = firstPoint;
      const lastValue = !originalY ? lastPoint : originalYNumber;

      if (firstValue && lastValue) {
        priceRelativeChange.value = ((lastValue - firstValue) / firstValue) * 100;
      }
    },
    [data.points]
  );

  useAnimatedReaction(
    () => isActive.value,
    isActive => {
      isChartGestureActive.value = isActive;
    },
    []
  );

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <ExtremeLabels color={strokeColor} isCard={false} currencySymbol={currencySymbol} />
      <ChartPath
        fill="none"
        hapticsEnabled
        height={height}
        hitSlop={30}
        longPressGestureHandlerProps={longPressGestureHandlerProps}
        selectedStrokeWidth={3}
        stroke={strokeColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={3.5}
        width={width}
      />
      <ChartDot
        size={CHART_DOT_SIZE}
        color={strokeColor}
        dotStyle={{
          shadowColor: isDarkMode ? '#000000' : strokeColor,
          shadowOffset: { height: 3, width: 0 },
          shadowOpacity: 0.6,
          shadowRadius: 4.5,
        }}
      />
    </View>
  );
});

type LineChartProps = {
  strokeColor: string;
  backgroundColor: string;
  width: number;
  height: number;
  data: ChartData[];
  isLoading?: boolean;
  isChartGestureActive: SharedValue<boolean>;
  chartGestureUnixTimestamp: SharedValue<number>;
  price: SharedValue<number | undefined>;
  priceRelativeChange: SharedValue<number | undefined>;
  currencySymbol?: string;
  isDarkMode?: boolean;
  spinnerImageSrc?: any;
};

export const LineChart = memo(function LineChart({
  strokeColor,
  backgroundColor,
  width,
  height: providedHeight,
  data = FAKE_DATA,
  isLoading = false,
  isChartGestureActive,
  chartGestureUnixTimestamp,
  price,
  priceRelativeChange,
  currencySymbol,
  isDarkMode = true,
  spinnerImageSrc,
}: LineChartProps) {
  const height = providedHeight - LABEL_VERTICAL_EXTRA_OFFSET;
  
  const { throttledData, shouldShowChart } = useChartProcessing({
    points: data,
  });

  const selectedColor = useMemo(() => {
    return getSolidColorEquivalent({ foreground: strokeColor, background: backgroundColor, opacity: 0.7 });
  }, [strokeColor, backgroundColor]);

  const canShowLoadingSpinner = useDelayedMount({ delay: 500, skipDelayedMount: !isLoading });
  const shouldShowLoadingSpinner = canShowLoadingSpinner && isLoading;

  return (
    <ChartPathProvider data={throttledData} color={strokeColor} selectedColor={selectedColor} height={height} width={width} endPadding={32}>
      {shouldShowChart && (
        <Chart
          strokeColor={strokeColor}
          width={width}
          height={height}
          isChartGestureActive={isChartGestureActive}
          chartGestureUnixTimestamp={chartGestureUnixTimestamp}
          price={price}
          priceRelativeChange={priceRelativeChange}
          currencySymbol={currencySymbol}
          isDarkMode={isDarkMode}
        />
      )}
      {!shouldShowChart && !isLoading && <NoChartData height={height} />}
      {shouldShowLoadingSpinner && (
        <View style={{ alignItems: 'center', justifyContent: 'center', height: height, position: 'absolute', width: width }}>
          <AnimatedSpinner 
            color={strokeColor} 
            isLoading={true} 
            size={30} 
            imageSrc={spinnerImageSrc} 
          />
        </View>
      )}
    </ChartPathProvider>
  );
});
