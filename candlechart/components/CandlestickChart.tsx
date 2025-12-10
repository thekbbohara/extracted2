import {
  Canvas,
  PaintStyle,
  Picture,
  SkPicture,
  Skia,
  usePicture,
  SkColor,
} from '@shopify/react-native-skia';
import React, { memo, useEffect, useMemo, useRef } from 'react';
import { View, Dimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSpring,
  useDerivedValue,
  SharedValue,
} from 'react-native-reanimated';

import { ActiveCandleCard } from './ActiveCandleCard';
import { AnimatedSpinner } from './AnimatedSpinner';
import { NoChartData } from './NoChartData';
import { Bar } from '../types';
import { clamp } from '../utils/math';
import { createBlankPicture } from '../utils/skia';
import { FAKE_CANDLES } from '../data/fakedata';
import { TIMING_CONFIGS, SPRING_CONFIGS } from '../utils/animationConfigs';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Constants
const GREEN_CANDLE_COLOR = '#34C759'; // iOS Green
const RED_CANDLE_COLOR = '#FF3B30';   // iOS Red
const BG_COLOR = '#000000';

type Props = {
  candles?: Bar[];
  width?: number;
  height?: number;
  isLoading?: boolean;
  currencySymbol?: string;
  isDarkMode?: boolean;
  accentColor?: string;
  backgroundColor?: string;
};

export const CandlestickChart = memo(function CandlestickChart({
  candles = FAKE_CANDLES,
  width = SCREEN_WIDTH,
  height = 400,
  isLoading = false,
  currencySymbol = '$',
  isDarkMode = true,
  accentColor = '#0A84FF',
  backgroundColor = BG_COLOR,
}: Props) {
  // Shared Values for Interaction
  const activeCandle = useSharedValue<Bar | undefined>(undefined);
  const isChartGestureActive = useSharedValue(false);
  const offsetX = useSharedValue(0);
  const scale = useSharedValue(1);

  // Pictures
  const chartPicture = useSharedValue<SkPicture>(createBlankPicture(width, height));
  const crosshairPicture = useSharedValue<SkPicture>(createBlankPicture(width, height));

  // Manager
  const manager = useRef<ChartManager | null>(null);

  // Initialize Manager
  useEffect(() => {
    if (!manager.current) {
        manager.current = new ChartManager({
            width,
            height,
            candles,
            activeCandle,
            isChartGestureActive,
            chartPicture,
            crosshairPicture,
            offsetX,
            scale,
            backgroundColor
        });
    } else {
        manager.current.update({ candles, width, height, backgroundColor });
    }
  }, [candles, width, height, backgroundColor]);

  // Gestures
  const pan = Gesture.Pan()
    .onChange((e) => {
        if (!manager.current) return;
        offsetX.value += e.changeX;
        manager.current.draw();
    });

  const pinch = Gesture.Pinch()
    .onChange((e) => {
        if (!manager.current) return;
        // Simple zoom approximation
        const newScale = clamp(scale.value * e.scaleChange, 0.5, 5);
        scale.value = newScale;
        manager.current.draw();
    });

  const longPress = Gesture.LongPress()
    .onStart((e) => {
        isChartGestureActive.value = true;
        manager.current?.onTouch(e.x);
    })
    .onTouchesMove((e, state) => {
         manager.current?.onTouch(e.allTouches[0].x);
    })
    .onEnd(() => {
         isChartGestureActive.value = false;
         activeCandle.value = undefined;
         manager.current?.clearCrosshair();
    });

  const gesture = Gesture.Simultaneous(pan, pinch, longPress);

  // Loading State
  if (isLoading) {
    return (
        <View style={{ width, height, justifyContent: 'center', alignItems: 'center', backgroundColor }}>
            <AnimatedSpinner isLoading={true} size={40} imageSrc={require('../assets/spinner.png')} />
        </View>
    );
  }

  if (candles.length === 0) {
      return (
          <View style={{ width, height, backgroundColor }}>
            <NoChartData height={height} />
          </View>
      );
  }

  // Active Card Animation
  const cardStyle = useAnimatedStyle(() => {
    const active = isChartGestureActive.value || activeCandle.value !== undefined;
    return {
        opacity: withTiming(active ? 1 : 0, TIMING_CONFIGS.fastFadeConfig),
        zIndex: 10,
        position: 'absolute',
        top: 0,
        width: '100%'
    };
  });

  return (
    <View style={{ width, height, backgroundColor, overflow: 'hidden' }}>
        <Animated.View style={cardStyle}>
             <ActiveCandleCard 
                activeCandle={activeCandle} 
                accentColor={accentColor} 
                backgroundColor={backgroundColor} 
                currencySymbol={currencySymbol}
                isDarkMode={isDarkMode} 
             />
        </Animated.View>

        <GestureDetector gesture={gesture}>
            <Animated.View style={{ flex: 1 }}>
                <Canvas style={{ flex: 1 }}>
                    <Picture picture={chartPicture} />
                    <Picture picture={crosshairPicture} />
                </Canvas>
            </Animated.View>
        </GestureDetector>
    </View>
  );
});

// =============================================================================
// LOGIC CLASS
// =============================================================================

class ChartManager {
    private width: number;
    private height: number;
    private candles: Bar[];
    private activeCandle: SharedValue<Bar | undefined>;
    private isChartGestureActive: SharedValue<boolean>;
    private chartPicture: SharedValue<SkPicture>;
    private crosshairPicture: SharedValue<SkPicture>;
    private offsetX: SharedValue<number>;
    private scale: SharedValue<number>;
    
    private recorder = Skia.PictureRecorder();
    private paintGreen = Skia.Paint();
    private paintRed = Skia.Paint();
    private paintWick = Skia.Paint();
    private paintCrosshair = Skia.Paint();

    private candleWidthBase = 8;
    private spacingRatio = 0.4;
    
    constructor(params: any) {
        Object.assign(this, params);
        this.initPaints();
        this.draw();
    }

    update(params: any) {
        Object.assign(this, params);
        this.draw();
    }

    private initPaints() {
        this.paintGreen.setColor(Skia.Color(GREEN_CANDLE_COLOR));
        this.paintGreen.setStyle(PaintStyle.Fill);
        this.paintGreen.setAntiAlias(true);

        this.paintRed.setColor(Skia.Color(RED_CANDLE_COLOR));
        this.paintRed.setStyle(PaintStyle.Fill);
        this.paintRed.setAntiAlias(true);

        this.paintWick.setColor(Skia.Color('#FFFFFF'));
        this.paintWick.setStrokeWidth(1);
        this.paintWick.setAlphaf(0.5);
        
        this.paintCrosshair.setColor(Skia.Color('#FFFFFF'));
        this.paintCrosshair.setStrokeWidth(1);
        this.paintCrosshair.setStyle(PaintStyle.Stroke);
        this.paintCrosshair.setPathEffect(Skia.PathEffect.MakeDash([5, 5], 0));
        this.paintCrosshair.setAlphaf(0.8);
    }

    draw() {
        const recorder = this.recorder;
        const canvas = recorder.beginRecording({ width: this.width, height: this.height, x: 0, y: 0 });

        const effectiveScale = this.scale.value;
        const candleWidth = this.candleWidthBase * effectiveScale;
        const stride = candleWidth * (1 + this.spacingRatio);
        
        const currentOffset = this.offsetX.value;
        
        // Calculate Visible Range
        // x = index * stride + offset
        // 0 = index * stride + offset => index = -offset / stride
        const startIndex = Math.max(0, Math.floor(-currentOffset / stride));
        const countVisible = Math.ceil(this.width / stride) + 2;
        const endIndex = Math.min(this.candles.length - 1, startIndex + countVisible);

        // Calculate Min/Max Price for Y-Axis Scaling
        let minPrice = Infinity;
        let maxPrice = -Infinity;
        
        for (let i = startIndex; i <= endIndex; i++) {
            const { l, h } = this.candles[i];
            if (l < minPrice) minPrice = l;
            if (h > maxPrice) maxPrice = h;
        }

        if (minPrice === Infinity) { minPrice = 0; maxPrice = 100; }
        const padding = (maxPrice - minPrice) * 0.1;
        minPrice -= padding;
        maxPrice += padding;
        const priceRange = maxPrice - minPrice || 1;

        const mapY = (price: number) => {
            return this.height - ((price - minPrice) / priceRange) * this.height;
        };

        // Draw
        for (let i = startIndex; i <= endIndex; i++) {
            const c = this.candles[i];
            const x = i * stride + currentOffset;
            const yOpen = mapY(c.o);
            const yClose = mapY(c.c);
            const yHigh = mapY(c.h);
            const yLow = mapY(c.l);
            
            const isGreen = c.c >= c.o;
            
            // Wick
            canvas.drawLine(x + candleWidth/2, yHigh, x + candleWidth/2, yLow, this.paintWick);
            
            // Body
            const bodyTop = Math.min(yOpen, yClose);
            const bodyHeight = Math.max(1, Math.abs(yClose - yOpen));
            canvas.drawRect({ x, y: bodyTop, width: candleWidth, height: bodyHeight }, isGreen ? this.paintGreen : this.paintRed);
        }

        this.chartPicture.value = recorder.finishRecordingAsPicture();
    }

    onTouch(touchX: number) {
        // Find candle at X
        const effectiveScale = this.scale.value;
        const candleWidth = this.candleWidthBase * effectiveScale;
        const stride = candleWidth * (1 + this.spacingRatio);
        const currentOffset = this.offsetX.value;

        // x = i * stride + offset => i = (x - offset) / stride
        const index = Math.round((touchX - currentOffset - candleWidth/2) / stride);
        
        if (index >= 0 && index < this.candles.length) {
            const candle = this.candles[index];
            this.activeCandle.value = candle;
            
            // Draw Crosshair
            const canvas = this.recorder.beginRecording({ width: this.width, height: this.height, x: 0, y: 0 });
            const x = index * stride + currentOffset + candleWidth/2;
            
            // Calculate Y for crosshair (e.g. at Close price)
            // Need to re-calculate Y bounds or cache them
            // For simplicity, just vertical line at X
            canvas.drawLine(x, 0, x, this.height, this.paintCrosshair);
            
            this.crosshairPicture.value = this.recorder.finishRecordingAsPicture();
        }
    }
    
    clearCrosshair() {
         this.crosshairPicture.value = createBlankPicture(this.width, this.height);
    }
}
