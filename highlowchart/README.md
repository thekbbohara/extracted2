# HighLow Chart Component

A performant, animated line chart component for React Native, extracted from Rainbow Wallet. It supports interactive scrubbing, high/low price labels, and smooth animations.

## Features

- **Interactive Scrubbing:** Touch and drag to see price at specific timestamps.
- **High/Low Labels:** Automatically calculates and displays the highest and lowest points in the visible range.
- **Smooth Animations:** Built with `react-native-reanimated` for 60fps animations.
- **Customizable:** easily change colors, dimensions, and data.
- **Standalone:** Decoupled from generic app state, ready to drop into any React Native project.

## Installation

This component relies on a few native libraries. Ensure you have them installed in your project:

```bash
npm install react-native-reanimated react-native-gesture-handler @shopify/react-native-skia lodash
# or
yarn add react-native-reanimated react-native-gesture-handler @shopify/react-native-skia lodash
```

### iOS
Don't forget to install pods:
```bash
cd ios && pod install
```

### Android
No additional steps usually required for modern React Native versions.

### Babel Configuration
Ensure `react-native-reanimated/plugin` is added to your `babel.config.js`:

```javascript
module.exports = {
  presets: ['module:metro-react-native-babel-preset'],
  plugins: [
    'react-native-reanimated/plugin',
  ],
};
```

## Usage

1. **Copy the folder:** Copy the entire `highlowchart` directory into your project's `src` or `components` folder.

2. **Import and use:**

```tsx
import React from 'react';
import { View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { LineChart } from './path/to/highlowchart'; // Import from the index file

export default function MyChartScreen() {
  // Shared values for interactivity state (optional, if you want to track state outside)
  const isChartGestureActive = useSharedValue(false);
  const chartGestureUnixTimestamp = useSharedValue(0);
  const price = useSharedValue(0);
  const priceRelativeChange = useSharedValue(0);

  return (
    <View style={{ flex: 1, backgroundColor: 'black', justifyContent: 'center' }}>
      <LineChart
        // Dimensions
        width={375}
        height={250}
        
        // Customization
        strokeColor="#00D2FF"
        backgroundColor="#000000"
        currencySymbol="$"
        
        // State Management
        isChartGestureActive={isChartGestureActive}
        chartGestureUnixTimestamp={chartGestureUnixTimestamp}
        price={price}
        priceRelativeChange={priceRelativeChange}

        // Data (Optional - defaults to fake data if omitted)
        // data={[{ x: 1600000000, y: 100 }, { x: 1600003600, y: 105 }]}
        isLoading={false}
      />
    </View>
  );
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `width` | `number` | **Required** | Width of the chart in pixels. |
| `height` | `number` | **Required** | Height of the chart in pixels. |
| `strokeColor` | `string` | **Required** | Color of the chart line. |
| `backgroundColor` | `string` | **Required** | Background color (used for calculating selection color overlay). |
| `data` | `ChartData[]` | `FAKE_DATA` | Array of points `{ x: number, y: number }`. `x` is unix timestamp. |
| `isLoading` | `boolean` | `false` | Shows a loading spinner if true. |
| `currencySymbol` | `string` | `undefined` | Currency symbol to display in high/low labels (e.g., "$"). |
| `isDarkMode` | `boolean` | `true` | Adjusts shadow styling for dark/light mode. |
| `isChartGestureActive` | `SharedValue<boolean>` | **Required** | Reanimated shared value tracking touch state. |
| `price` | `SharedValue<number>` | **Required** | Reanimated shared value updated with current scrubbed price. |
| `chartGestureUnixTimestamp` | `SharedValue<number>` | **Required** | Reanimated shared value updated with current scrubbed timestamp. |
| `priceRelativeChange` | `SharedValue<number>` | **Required** | Reanimated shared value updated with relative change %. |

## File Structure

```
highlowchart/
├── components/         # React Native Components (LineChart, labels, spinner)
├── chart-library/      # Core animated chart logic (paths, interpolation)
├── hooks/              # Custom hooks (dimensions, processing, simplified utils)
├── utils/              # Math, formatting, and color utilities
├── types/              # TypeScript definitions
├── data/               # Fake data for testing
└── index.ts            # Public API exports
```
