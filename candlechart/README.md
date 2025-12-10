# Candlestick Chart

A high-performance, interactive candlestick chart component for React Native, built with [React Native Skia](https://shopify.github.io/react-native-skia/) and [Reanimated](https://docs.swmansion.com/react-native-reanimated/).

## Installation

This component requires the following native libraries:

1.  **React Native Reanimated**
2.  **React Native Gesture Handler**
3.  **React Native Skia**
4.  **React Native SVG** (Optional, depending on icon usage)

```bash
yarn add react-native-reanimated react-native-gesture-handler @shopify/react-native-skia
# or
npm install react-native-reanimated react-native-gesture-handler @shopify/react-native-skia
```

Make sure to add the Reanimated plugin to your `babel.config.js`:

```js
module.exports = {
  // ...
  plugins: [
    'react-native-reanimated/plugin',
  ],
};
```

## Usage

```tsx
import React from 'react';
import { View } from 'react-native';
import { CandlestickChart } from './extracted/candlechart';
import { FAKE_CANDLES } from './extracted/candlechart/data/fakedata';

export default function App() {
  return (
    <View style={{ flex: 1, backgroundColor: 'black', justifyContent: 'center' }}>
      <CandlestickChart 
        candles={FAKE_CANDLES} 
        width={350} 
        height={400} 
        currencySymbol="$"
      />
    </View>
  );
}
```

## Data Format

The chart expects data in the `Bar` format:

```ts
type Bar = {
  t: number; // Timestamp (seconds)
  o: number; // Open
  h: number; // High
  l: number; // Low
  c: number; // Close
  v: number; // Volume
};
```

## Props

| Prop | Type | Default | Description |
|Data| --- | --- | --- |
| `candles` | `Bar[]` | (`FAKE_CANDLES`) | Array of OHLCV data points. |
| `width` | `number` | `Dimensions.get('window').width` | Width of the chart. |
| `height` | `number` | `400` | Height of the chart. |
| `isLoading` | `boolean` | `false` | Shows a loading spinner if true. |
| `currencySymbol` | `string` | `$` | Symbol to display for prices. |
| `isDarkMode` | `boolean` | `true` | Toggle dark/light mode styles. |
| `accentColor` | `string` | `#0A84FF` | Primary accent color for UI elements. |
| `backgroundColor` | `string` | `#000000` | Background color of the chart. |

## Features

*   **High Performance**: Uses Skia's `PictureRecorder` and Reanimated worklets for 60fps rendering.
*   **Gestures**: Pan to scroll, Pinch to zoom, Long press for crosshair.
*   **Active Card**: Shows detailed OHLCV data for the selected candle.
*   **Dynamic Scaling**: Y-axis automatically scales to fit the visible candle range.

## File Structure

*   `components/`: React components (`CandlestickChart`, `ActiveCandleCard`).
*   `classes/`: Logic for animations and formatters (`Animator`, `TimeFormatter`).
*   `utils/`: Helper functions and math.
*   `types/`: TypeScript definitions.
