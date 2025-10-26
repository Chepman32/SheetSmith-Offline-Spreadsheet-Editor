/**
 * Chart Renderer using React Native Skia
 * Supports Line, Bar, Pie, and Scatter charts
 */

import React from 'react';
import { Canvas, Path, Circle, Rect, Text, useFont, Skia } from '@shopify/react-native-skia';
import { useColorScheme } from 'react-native';
import { colors } from '@/theme';
import type { Chart as ChartType, ChartOptions } from '@/types';

interface ChartProps {
  chart: ChartType;
  data: number[][];
  labels?: string[];
  width: number;
  height: number;
}

export function ChartRenderer({ chart, data, labels = [], width, height }: ChartProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? colors.dark : colors.light;

  const padding = 40;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  const chartColors = chart.options.colors || [
    theme.primary,
    theme.secondary,
    theme.success,
    theme.warning,
    theme.error,
    theme.info,
  ];

  const renderLineChart = () => {
    if (data.length === 0 || data[0].length === 0) return null;

    const maxValue = Math.max(...data.flat());
    const minValue = Math.min(...data.flat());
    const valueRange = maxValue - minValue;

    const xStep = chartWidth / (data[0].length - 1);
    const yScale = chartHeight / valueRange;

    return (
      <>
        {/* Grid lines */}
        {chart.options.showGridLines &&
          [0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
            const y = padding + chartHeight * (1 - ratio);
            const path = Skia.Path.Make();
            path.moveTo(padding, y);
            path.lineTo(padding + chartWidth, y);
            return (
              <Path
                key={i}
                path={path}
                color={theme.borderLight}
                style="stroke"
                strokeWidth={1}
                opacity={0.3}
              />
            );
          })}

        {/* Data lines */}
        {data.map((series, seriesIndex) => {
          const path = Skia.Path.Make();
          series.forEach((value, index) => {
            const x = padding + index * xStep;
            const y = padding + chartHeight - (value - minValue) * yScale;

            if (index === 0) {
              path.moveTo(x, y);
            } else {
              if (chart.options.smooth) {
                const prevX = padding + (index - 1) * xStep;
                const prevY = padding + chartHeight - (series[index - 1] - minValue) * yScale;
                const cp1x = prevX + xStep / 3;
                const cp2x = x - xStep / 3;
                path.cubicTo(cp1x, prevY, cp2x, y, x, y);
              } else {
                path.lineTo(x, y);
              }
            }
          });

          return (
            <React.Fragment key={seriesIndex}>
              <Path
                path={path}
                color={chartColors[seriesIndex % chartColors.length]}
                style="stroke"
                strokeWidth={2}
              />
              {/* Data points */}
              {series.map((value, index) => {
                const x = padding + index * xStep;
                const y = padding + chartHeight - (value - minValue) * yScale;
                return (
                  <Circle
                    key={index}
                    cx={x}
                    cy={y}
                    r={4}
                    color={chartColors[seriesIndex % chartColors.length]}
                  />
                );
              })}
            </React.Fragment>
          );
        })}
      </>
    );
  };

  const renderBarChart = () => {
    if (data.length === 0 || data[0].length === 0) return null;

    const maxValue = Math.max(...data.flat());
    const barWidth = chartWidth / data[0].length / data.length - 4;
    const groupWidth = chartWidth / data[0].length;

    return (
      <>
        {data.map((series, seriesIndex) =>
          series.map((value, index) => {
            const x = padding + index * groupWidth + seriesIndex * (barWidth + 2);
            const barHeight = (value / maxValue) * chartHeight;
            const y = padding + chartHeight - barHeight;

            return (
              <Rect
                key={`${seriesIndex}-${index}`}
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                color={chartColors[seriesIndex % chartColors.length]}
              />
            );
          })
        )}
      </>
    );
  };

  const renderPieChart = () => {
    if (data.length === 0 || data[0].length === 0) return null;

    const values = data[0];
    const total = values.reduce((sum, val) => sum + val, 0);
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(chartWidth, chartHeight) / 2 - 20;

    let startAngle = -Math.PI / 2; // Start from top

    return (
      <>
        {values.map((value, index) => {
          const sweepAngle = (value / total) * 2 * Math.PI;
          const endAngle = startAngle + sweepAngle;

          // Create pie slice path
          const path = Skia.Path.Make();
          path.moveTo(centerX, centerY);
          path.lineTo(
            centerX + radius * Math.cos(startAngle),
            centerY + radius * Math.sin(startAngle)
          );
          path.arcToTangent(
            centerX + radius * Math.cos((startAngle + endAngle) / 2) * 1.2,
            centerY + radius * Math.sin((startAngle + endAngle) / 2) * 1.2,
            centerX + radius * Math.cos(endAngle),
            centerY + radius * Math.sin(endAngle),
            radius
          );
          path.lineTo(centerX, centerY);
          path.close();

          const slice = (
            <Path
              key={index}
              path={path}
              color={chartColors[index % chartColors.length]}
              style="fill"
            />
          );

          startAngle = endAngle;
          return slice;
        })}
      </>
    );
  };

  const renderScatterChart = () => {
    if (data.length === 0 || data[0].length < 2) return null;

    const xValues = data.map((point) => point[0]);
    const yValues = data.map((point) => point[1]);

    const maxX = Math.max(...xValues);
    const minX = Math.min(...xValues);
    const maxY = Math.max(...yValues);
    const minY = Math.min(...yValues);

    const xRange = maxX - minX;
    const yRange = maxY - minY;

    return (
      <>
        {data.map((point, index) => {
          const x = padding + ((point[0] - minX) / xRange) * chartWidth;
          const y = padding + chartHeight - ((point[1] - minY) / yRange) * chartHeight;

          return (
            <Circle
              key={index}
              cx={x}
              cy={y}
              r={6}
              color={chartColors[0]}
              opacity={0.7}
            />
          );
        })}
      </>
    );
  };

  const renderChart = () => {
    switch (chart.type) {
      case 'line':
        return renderLineChart();
      case 'bar':
      case 'column':
        return renderBarChart();
      case 'pie':
        return renderPieChart();
      case 'scatter':
        return renderScatterChart();
      default:
        return null;
    }
  };

  return (
    <Canvas style={{ width, height }}>
      {/* Background */}
      <Rect x={0} y={0} width={width} height={height} color={theme.surface} />

      {/* Chart */}
      {renderChart()}

      {/* Title */}
      {chart.title && (
        <Text
          x={width / 2}
          y={20}
          text={chart.title}
          color={theme.text}
          // font={font}
        />
      )}
    </Canvas>
  );
}
