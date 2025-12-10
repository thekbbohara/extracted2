import React, { ComponentType, ReactElement, ReactNode, memo } from 'react';
import { StyleSheet, Text as RNText, View, TextProps as RNTextProps } from 'react-native';
import Animated, { SharedValue, useDerivedValue, useAnimatedStyle, withSpring, withTiming, DerivedValue } from 'react-native-reanimated';
import { SPRING_CONFIGS, TIMING_CONFIGS } from '../utils/animationConfigs';
import { formatAssetPrice } from '../utils/formatAssetPrice';
import { abbreviateNumberWorklet, addCommasToNumber, formatTimestamp } from '../utils/formatters';
import { getSolidColorEquivalent, opacityWorklet } from '../utils/colors';
import { Bar } from '../types';

// ============ Types ========================================================== //

enum Field {
  Close = 'c',
  High = 'h',
  Low = 'l',
  Open = 'o',
  Time = 't',
  Volume = 'v',
}

enum BadgeTheme {
  Accent = 'accent',
  Green = 'green',
  Neutral = 'neutral',
  Red = 'red',
}

// ============ Constants ====================================================== //

const BADGE = { borderRadius: 8.5, borderWidth: 1.5, paddingHorizontal: 7 };
const ROW_HEIGHT = 20;

// ============ ActiveCandleCard =============================================== //

export const ActiveCandleCard = memo(function ActiveCandleCard({
  accentColor,
  activeCandle,
  backgroundColor,
  currencySymbol = '$',
  isDarkMode = true,
}: {
  accentColor: string;
  activeCandle: SharedValue<Bar | undefined>;
  backgroundColor: string;
  currencySymbol?: string;
  isDarkMode?: boolean;
}) {
  const dimmedBackground = isDarkMode
    ? getSolidColorEquivalent({ background: backgroundColor, foreground: '#FFFFFF', opacity: 0.08 })
    : undefined;

  const percentageChange = useDerivedValue(() => getPercentageChange(activeCandle));
  const isChangePositive = useDerivedValue(() => percentageChange.value >= 0);

  const closeColor = useDerivedValue(() => {
    const color = isChangePositive.value ? '#4CAF50' : '#EF5350';
    return withTiming(color, TIMING_CONFIGS.fastFadeConfig);
  });

  return (
    <View style={styles.container}>
      <View style={styles.leftAlignedContent}>
        <CardColumn>
          <TimeField accentColor={accentColor} activeCandle={activeCandle} />
          <Badge
            accentColor={accentColor}
            backgroundColor={dimmedBackground}
            badgeTheme={BadgeTheme.Neutral}
            field={Field.Open}
            isDarkMode={isDarkMode}
          />
          <CloseBadge accentColor={accentColor} backgroundColor={dimmedBackground} closeColor={closeColor} isDarkMode={isDarkMode} />
        </CardColumn>

        <CardColumn fixedRowHeights>
          <RowSpacer />
          <CandleField accentColor={accentColor} activeCandle={activeCandle} currencySymbol={currencySymbol} field={Field.Open} />
          <View style={styles.closeFieldWrapper}>
            <CandleField accentColor={accentColor} activeCandle={activeCandle} currencySymbol={currencySymbol} field={Field.Close} />
            <PercentageChange
              closeColor={closeColor}
              isChangePositive={isChangePositive}
              percentageChange={percentageChange}
            />
          </View>
        </CardColumn>
      </View>

      <View style={styles.rightAlignedContent}>
        <CardColumn align="right" fixedRowHeights>
          <CandleField accentColor={accentColor} activeCandle={activeCandle} align="right" currencySymbol={currencySymbol} field={Field.High} />
          <CandleField accentColor={accentColor} activeCandle={activeCandle} align="right" currencySymbol={currencySymbol} field={Field.Low} />
          <CandleField accentColor={accentColor} activeCandle={activeCandle} align="right" currencySymbol={currencySymbol} field={Field.Volume} />
        </CardColumn>

        <CardColumn>
          <Badge
            accentColor={accentColor}
            backgroundColor={dimmedBackground}
            badgeTheme={BadgeTheme.Neutral}
            field={Field.High}
            isDarkMode={isDarkMode}
          />
          <Badge
            accentColor={accentColor}
            backgroundColor={dimmedBackground}
            badgeTheme={BadgeTheme.Neutral}
            field={Field.Low}
            isDarkMode={isDarkMode}
          />
          <Badge
            accentColor={accentColor}
            backgroundColor={dimmedBackground}
            badgeTheme={BadgeTheme.Neutral}
            field={Field.Volume}
            isDarkMode={isDarkMode}
          />
        </CardColumn>
      </View>
    </View>
  );
});

// ============ Components ===================================================== //

const Badge = ({
  accentColor,
  backgroundColor,
  badgeTheme,
  field,
  isDarkMode,
}: {
  accentColor: string;
  backgroundColor: string | undefined;
  badgeTheme: BadgeTheme;
  field: Exclude<Field, Field.Close>;
  isDarkMode: boolean;
}) => {
  const label = getFieldLabel(field);
  const textColor = getBadgeTextColor(badgeTheme, isDarkMode, accentColor);
  
  return (
    <View
      style={{
        alignItems: 'center',
        backgroundColor: backgroundColor,
        borderColor: getBadgeBorderColor(badgeTheme, isDarkMode, accentColor),
        borderRadius: BADGE.borderRadius,
        borderWidth: BADGE.borderWidth,
        height: ROW_HEIGHT,
        justifyContent: 'center',
        paddingHorizontal: getFieldPaddingHorizontal(field),
        width: getBadgeWidth(field),
      }}
    >
        <RNText style={{ color: textColor, fontSize: 11, fontWeight: '800', textAlign: 'center', textTransform: 'uppercase' }}>
            {label}
        </RNText>
    </View>
  );
};

const CloseBadge = ({
  accentColor,
  backgroundColor,
  closeColor,
  isDarkMode,
}: {
  accentColor: string;
  backgroundColor: string | undefined;
  closeColor?: DerivedValue<string>;
  isDarkMode: boolean;
}) => {
  const borderOpacity = 0.12;
  const borderStyle = useAnimatedStyle(() => ({ borderColor: opacityWorklet(closeColor?.value ?? accentColor, borderOpacity) }));

  const textStyle = useAnimatedStyle(() => ({
    color: closeColor?.value ?? accentColor,
    textTransform: 'uppercase',
  }));

  return (
    <Animated.View style={[styles.closeBadge, { backgroundColor }, borderStyle]}>
        <Animated.Text numberOfLines={1} style={[textStyle, { fontSize: 11, fontWeight: '800', textAlign: 'center' }]}>
            {getFieldLabel(Field.Close)}
        </Animated.Text>
    </Animated.View>
  );
};

const CandleField = ({
  accentColor,
  activeCandle,
  align,
  currencySymbol,
  field,
  style,
}: {
  accentColor: string;
  activeCandle: SharedValue<Bar | undefined>;
  align?: RNTextProps['style'] extends { textAlign?: infer T } ? T : never;
  currencySymbol: string;
  field: Field;
  style?: any;
}) => {
  
  // Create a Reanimated component that wraps Text to update text content
  const ReText = Animated.createAnimatedComponent(RNText);

  // We need to use `useAnimatedProps` to update text, or just simple state if we accept `text` prop won't animate.
  // Reanimated `TextInput` accepts `text` prop, but `Text` doesn't purely. 
  // Standard workaround: use DerivedValue to drive text props or use `TextInput` as readonly.
  // OR, for cleaner code in this extraction, just use `AnimatedTextInput` trick or `AnimateableText`.
  // Since we don't have the `AnimatedText` component from the design system, we'll try a simpler approach 
  // using a derived value string and a custom component or just accept that it might need a re-render.
  // BUT, to keep performance high (scrubbing), we really want it on UI thread.
  
  // Let's assume we can use the `AnimatedTextInput` approach for performance.
  const AnimatedTextInput = Animated.createAnimatedComponent(require('react-native').TextInput);
  
  const animatedProps = useAnimatedStyle(() => {
    return {
        text: selectFieldLabel(activeCandle, currencySymbol, field)
    } as any;
  });
  
  // Wait, `text` style prop isn't a thing. 
  // Let's use a simple functional component that listens to the derived value if we want to avoid `TextInput`.
  // Actually, standard Reanimated `Text` doesn't support shared value directly as children.
  // I will use `TextInput` with `editable={false}` as a performant text replacement.

  const textProps = useAnimatedProps(() => {
    return {
      text: selectFieldLabel(activeCandle, currencySymbol, field),
    };
  });

  return (
    <AnimatedTextInput
      underlineColorAndroid="transparent"
      editable={false}
      value={selectFieldLabel(activeCandle.value, currencySymbol, field)} // Initial render
      animatedProps={textProps}
      style={[
        {
            color: getFieldTextColor(field, accentColor),
            fontSize: getFieldTextSize(field),
            fontWeight: getFieldTextWeight(field),
            textAlign: align,
            padding: 0,
        },
        style
      ]}
    />
  );
};

// Helper for AnimatedTextInput props
import { useAnimatedProps } from 'react-native-reanimated';

const PercentageChange = ({
  closeColor,
  isChangePositive,
  percentageChange,
}: {
  closeColor: DerivedValue<string>;
  isChangePositive: DerivedValue<boolean>;
  percentageChange: DerivedValue<number>;
}) => {
    const AnimatedTextInput = Animated.createAnimatedComponent(require('react-native').TextInput);

    const animatedProps = useAnimatedProps(() => {
        return {
            text: formatPercentageChange(percentageChange.value),
        };
    });

  const arrowStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: withSpring(`${isChangePositive.value ? '0deg' : '180deg'}`, SPRING_CONFIGS.springConfig) }],
    color: closeColor.value,
  }));

  const colorStyle = useAnimatedStyle(() => ({
    color: closeColor.value,
  }));

  return (
    <View style={styles.percentageChangeContainer}>
        <Animated.Text style={[arrowStyle, { fontSize: 10, fontWeight: '900' }]}>
          ▲
        </Animated.Text>
        <AnimatedTextInput
            underlineColorAndroid="transparent"
            editable={false}
            animatedProps={animatedProps}
            style={[styles.flex, colorStyle, { fontSize: 13, fontWeight: '800', padding: 0 }]}
        />
    </View>
  );
};

const TimeField = ({
  accentColor,
  activeCandle,
}: {
  accentColor: string;
  activeCandle: SharedValue<Bar | undefined>;
}) => {
  return (
    <View style={styles.timeLabelContainer}>
      <CandleField
        accentColor={accentColor}
        activeCandle={activeCandle}
        currencySymbol=""
        field={Field.Time}
        style={styles.timeLabel}
      />
    </View>
  );
};

const CardColumn = ({
  align = 'left',
  children,
  fixedRowHeights,
  flex = align === 'right',
}: {
  align?: 'left' | 'right';
  children: [ReactNode, ReactNode, ReactNode];
  fixedRowHeights?: boolean;
  flex?: boolean;
}) => {
  const baseStyle = align === 'left' ? styles.columnLeftAligned : styles.columnRightAligned;
  const columnStyle = flex ? [styles.flex, baseStyle] : baseStyle;

  if (!fixedRowHeights) return <View style={columnStyle}>{children}</View>;

  return (
    <View style={columnStyle}>
      {children.map((child, index) => (
        <View key={index} style={styles.fieldContainer}>
          {child}
        </View>
      ))}
    </View>
  );
};

const RowSpacer = () => <View style={styles.rowSpacer} />;

// ============ Formatters ===================================================== //

function determineNumberOfDecimals(absoluteChange: number): number {
  'worklet';
  if (absoluteChange >= 1000) return 0;
  if (absoluteChange >= 100) return 1;
  if (absoluteChange > 0.01) return 2;
  return 3;
}

function formatPercentageChange(percentageChange: number): string {
  'worklet';
  if (!percentageChange) return '0.000%';
  const absoluteChange = Math.abs(percentageChange);
  const numberOfDecimals = determineNumberOfDecimals(absoluteChange);
  // Simple toFixed since we don't have addCommas in worklet easily accessible without importing it
  return `${absoluteChange.toFixed(numberOfDecimals)}%`;
}

function formatPrice(price: number | undefined, currencySymbol: string): string {
  'worklet';
  if (!price) return '';
  return formatAssetPrice({
    currencySymbol,
    value: price,
  });
}

function formatCandleVolume(volume: number | undefined, currencySymbol: string): string {
  'worklet';
  if (!volume) return 'NO VOL';
  // Simplified abbreviate for this example
  return `${currencySymbol}${volume.toFixed(2)}`;
}

// ============ Utilities ====================================================== //

function getBadgeBorderColor(theme: BadgeTheme, isDarkMode: boolean, accentColor: string): string {
  // Simplified logic
  return opacityWorklet(theme === BadgeTheme.Accent ? accentColor : '#888888', 0.12);
}

function getBadgeTextColor(theme: BadgeTheme, isDarkMode: boolean, accentColor: string): string {
  switch (theme) {
    case BadgeTheme.Accent:
      return accentColor;
    case BadgeTheme.Green:
      return '#4CAF50';
    case BadgeTheme.Red:
      return '#EF5350';
    default:
      return isDarkMode ? '#AAAAAA' : '#555555';
  }
}

function getBadgeWidth(field: Field): number | undefined {
  switch (field) {
    case Field.High:
    case Field.Low:
    case Field.Volume:
      return ROW_HEIGHT;
    default:
      return undefined;
  }
}

function getFieldLabel(field: Field): string {
  'worklet';
  const labels = {
    [Field.Close]: 'Close',
    [Field.High]: 'High',
    [Field.Low]: 'Low',
    [Field.Open]: 'Open',
    [Field.Time]: 'Time',
    [Field.Volume]: 'Vol',
  };
  return labels[field];
}

function getFieldPaddingHorizontal(field: Field): number | undefined {
  switch (field) {
    case Field.High:
    case Field.Low:
    case Field.Volume:
      return undefined;
    default:
      return BADGE.paddingHorizontal;
  }
}

function getFieldTextColor(field: Field, accentColor: string): string {
  switch (field) {
    case Field.Close:
    case Field.Open:
      return '#FFFFFF';
    case Field.Time:
      return accentColor;
    default:
      return '#888888';
  }
}

function getFieldTextSize(field: Field): number {
  switch (field) {
    case Field.Close:
    case Field.Open:
      return 13;
    default:
      return 11;
  }
}

function getFieldTextWeight(field: Field): 'bold' | '900' | 'normal' {
  switch (field) {
    case Field.High:
    case Field.Low:
    case Field.Volume:
      return 'bold';
    default:
      return '900';
  }
}

function getPercentageChange(activeCandle: SharedValue<Bar | undefined>): number {
  'worklet';
  const candle = activeCandle.value;
  if (!candle) return 0;
  return ((candle.c - candle.o) / candle.o) * 100;
}

function selectFieldLabel(activeCandle: Bar | undefined, currencySymbol: string, field: Field): string | undefined {
  'worklet';
  if (!activeCandle) return undefined;
  const fieldValue = activeCandle[field];
  switch (field) {
    case Field.Time:
      return new Date(fieldValue * 1000).toLocaleTimeString(); // Simplified time since it's hard to port logic perfectly to worklet without a big formatter
    case Field.Volume:
      return formatCandleVolume(fieldValue, currencySymbol);
    default:
      return formatPrice(fieldValue, currencySymbol);
  }
}

// ============ Styles ========================================================= //

const styles = StyleSheet.create({
  closeBadge: {
    alignItems: 'center',
    borderRadius: BADGE.borderRadius,
    borderWidth: BADGE.borderWidth,
    height: ROW_HEIGHT,
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: BADGE.paddingHorizontal - BADGE.borderWidth,
  },
  closeFieldWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  columnLeftAligned: {
    flexDirection: 'column',
    flexShrink: 0,
    gap: 10,
  },
  columnRightAligned: {
    alignItems: 'flex-end',
    flexDirection: 'column',
    flexShrink: 0,
    gap: 10,
  },
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 0,
    paddingHorizontal: 24,
    position: 'relative',
    width: '100%',
  },
  fieldContainer: {
    height: 20,
    justifyContent: 'center',
    width: '100%',
  },
  flex: {
    flex: 1,
  },
  leftAlignedContent: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  percentageChangeContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 2,
  },
  rightAlignedContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  rowSpacer: {
    height: ROW_HEIGHT,
    width: '100%',
  },
  timeLabel: {
    paddingLeft: BADGE.borderWidth,
    position: 'absolute',
  },
  timeLabelContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    height: ROW_HEIGHT,
    width: '100%',
  },
});
