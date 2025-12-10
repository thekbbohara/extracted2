import React, { memo } from 'react';
import { View, Text, ViewStyle } from 'react-native';

export const NoChartData = memo(function NoChartData({ height }: { height: number | string }) {
  return (
    <View style={{ height: typeof height === 'number' ? height : undefined, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, width: '100%' }}>
      <Text style={{ textAlign: 'center', color: '#888', fontSize: 17, fontWeight: 'bold' }}>
        (?) No chart data available
      </Text>
    </View>
  );
});
