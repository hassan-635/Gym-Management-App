/**
 * screens/StatsScreen.tsx — Statistics & analytics dashboard
 *
 * Three focused charts:
 * - Activity Heatmap (last 10 weeks)
 * - Volume Trend line chart (monthly)
 * - Muscle Distribution pie/donut chart
 */
import React, { useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LineChart, PieChart } from 'react-native-gifted-charts';
import { colors, spacing, borderRadius, typography } from '../theme';
import { useStatsStore } from '../store/useStatsStore';
import { useDataStore } from '../store/useDataStore';
import { StatBlock } from '../components/stats/StatBlock';
import { ChartCard } from '../components/stats/ChartCard';
import { EmptyState } from '../components/common/EmptyState';
import { getConsistencyGrade } from '../services/statsCalculator';
import { formatLargeNumber } from '../utils/helpers';
import dayjs from 'dayjs';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - spacing.xl * 4;

// ── Heatmap helpers ──────────────────────────────────────────────
const HEATMAP_WEEKS = 10;
const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function buildHeatmapGrid(completedDates: Set<string>, restDays: number[]) {
  const today = dayjs();
  const totalDays = HEATMAP_WEEKS * 7;
  const days: Array<{ date: string; active: boolean; isRest: boolean }> = [];
  for (let i = totalDays - 1; i >= 0; i--) {
    const d = today.subtract(i, 'day');
    const dateStr = d.format('YYYY-MM-DD');
    days.push({
      date: dateStr,
      active: completedDates.has(dateStr),
      isRest: restDays.includes(d.day()),
    });
  }
  return days;
}

// ── Component ────────────────────────────────────────────────────
export const StatsScreen: React.FC = () => {
  const { stats, monthlyVolume, muscleDistribution, loadStats } = useStatsStore();
  const workouts = useDataStore((s) => s.workouts);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  const consistencyGrade = getConsistencyGrade(stats.consistencyPercentage);

  const completedDatesSet = new Set(
    workouts.filter((w) => w.isCompleted).map((w) => w.date)
  );
  const heatmapDays = buildHeatmapGrid(completedDatesSet, [5]);

  if (stats.totalWorkouts === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.title}>Statistics</Text>
        </View>
        <EmptyState
          icon="stats-chart-outline"
          title="No Stats Yet"
          message="Complete your first workout to start seeing your statistics and progress."
        />
      </SafeAreaView>
    );
  }

  // Line chart: monthly volume
  const lineChartData = monthlyVolume.length > 1
    ? monthlyVolume.map((d) => ({
        value: d.value,
        label: d.label,
        dataPointColor: colors.accent.warning,
      }))
    : null;

  // Pie chart data
  const pieData = muscleDistribution.map((d) => ({
    value: d.count,
    color: d.color,
    text: `${d.percentage}%`,
    textColor: colors.text.primary,
    textSize: 10,
  }));

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Header ── */}
        <View style={styles.header}>
          <Text style={styles.title}>Statistics</Text>
          <View style={styles.gradeBadge}>
            <Text style={styles.gradeEmoji}>{consistencyGrade.emoji}</Text>
            <Text style={styles.gradeText}>{consistencyGrade.grade}</Text>
          </View>
        </View>

        {/* ── Stat Blocks ── */}
        <View style={styles.statsGrid}>
          <View style={styles.statsRow}>
            <StatBlock icon="barbell" label="Total Workouts" value={stats.totalWorkouts} color={colors.primary.default} />
            <StatBlock icon="checkmark-circle" label="Completed" value={stats.completedWorkouts} color={colors.accent.success} />
          </View>
          <View style={styles.statsRow}>
            <StatBlock icon="flame" label="Current Streak" value={stats.currentStreak} suffix=" days" color={colors.accent.warning} />
            <StatBlock icon="trophy" label="Longest Streak" value={stats.longestStreak} suffix=" days" color={colors.accent.warningMuted} />
          </View>
          <View style={styles.statsRow}>
            <StatBlock icon="speedometer" label="Consistency" value={stats.consistencyPercentage} suffix="%" color={colors.accent.info} />
            <StatBlock icon="time" label="Avg Duration" value={stats.averageDurationMinutes} suffix=" min" color={colors.primary.light} />
          </View>
          <View style={styles.statsRow}>
            <StatBlock icon="body" label="Most Trained" value={0} formatter={() => stats.mostTrainedMuscle} color={colors.muscleGroups[stats.mostTrainedMuscle] ?? colors.primary.default} />
            <StatBlock icon="trending-up" label="Volume Lifted" value={stats.totalVolumeLiftedKg} formatter={(v) => `${formatLargeNumber(v)} kg`} color={colors.primary.light} />
          </View>
        </View>

        {/* ── Heatmap ── */}
        <View style={styles.chartSection}>
          <ChartCard title="Activity Heatmap" subtitle={`Last ${HEATMAP_WEEKS} weeks`}>
            <View style={styles.heatmapContainer}>
              <View style={styles.heatmapDayLabels}>
                {DAYS.map((d, i) => (
                  <Text key={i} style={styles.heatmapDayLabel}>{d}</Text>
                ))}
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.heatmapGrid}>
                  {Array.from({ length: HEATMAP_WEEKS }).map((_, weekIdx) => (
                    <View key={weekIdx} style={styles.heatmapCol}>
                      {Array.from({ length: 7 }).map((_, dayIdx) => {
                        const cell = heatmapDays[weekIdx * 7 + dayIdx];
                        const bg = !cell
                          ? colors.background.tertiary
                          : cell.isRest
                          ? colors.background.secondary
                          : cell.active
                          ? colors.primary.default
                          : colors.background.tertiary;
                        return (
                          <View
                            key={dayIdx}
                            style={[styles.heatmapCell, { backgroundColor: bg }]}
                          />
                        );
                      })}
                    </View>
                  ))}
                </View>
              </ScrollView>
            </View>
            <View style={styles.heatmapLegend}>
              <View style={[styles.heatmapCell, { backgroundColor: colors.background.tertiary }]} />
              <Text style={styles.legendLabel}>Missed</Text>
              <View style={[styles.heatmapCell, { backgroundColor: colors.background.secondary, borderWidth: 1, borderColor: colors.border.default }]} />
              <Text style={styles.legendLabel}>Rest</Text>
              <View style={[styles.heatmapCell, { backgroundColor: colors.primary.default }]} />
              <Text style={styles.legendLabel}>Done ✓</Text>
            </View>
          </ChartCard>
        </View>

        {/* ── Line Chart: Monthly Volume ── */}
        {lineChartData && (
          <View style={styles.chartSection}>
            <ChartCard title="Volume Trend" subtitle="Total kg lifted per month">
              <LineChart
                data={lineChartData}
                width={CHART_WIDTH}
                height={150}
                color={colors.accent.warning}
                thickness={2}
                dataPointsColor={colors.accent.warning}
                dataPointsRadius={4}
                startFillColor={colors.accent.warningMuted}
                endFillColor="transparent"
                areaChart
                noOfSections={4}
                hideRules={false}
                rulesColor={colors.border.default}
                rulesType="dashed"
                yAxisColor="transparent"
                xAxisColor={colors.border.default}
                yAxisTextStyle={{ color: colors.text.muted, fontSize: 10 }}
                xAxisLabelTextStyle={{ color: colors.text.muted, fontSize: 10 }}
                backgroundColor="transparent"
                isAnimated
                animationDuration={800}
              />
            </ChartCard>
          </View>
        )}

        {/* ── Pie Chart: Muscle Distribution ── */}
        {pieData.length > 0 && (
          <View style={styles.chartSection}>
            <ChartCard title="Muscle Distribution" subtitle="Training focus breakdown">
              <View style={styles.pieContainer}>
                <PieChart
                  data={pieData}
                  donut
                  radius={80}
                  innerRadius={50}
                  innerCircleColor={colors.background.secondary}
                  centerLabelComponent={() => (
                    <View style={styles.pieCenter}>
                      <Text style={styles.pieCenterValue}>{muscleDistribution.length}</Text>
                      <Text style={styles.pieCenterLabel}>Groups</Text>
                    </View>
                  )}
                />
                <View style={styles.legend}>
                  {muscleDistribution.map((d) => (
                    <View key={d.name} style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: d.color }]} />
                      <Text style={styles.legendText}>{d.name}</Text>
                      <Text style={styles.legendValue}>{d.percentage}%</Text>
                    </View>
                  ))}
                </View>
              </View>
            </ChartCard>
          </View>
        )}

        <View style={{ height: spacing.huge * 2 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background.primary },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: { ...typography.h1, color: colors.text.primary },
  gradeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary.muted,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    gap: spacing.xs,
  },
  gradeEmoji: { fontSize: 16 },
  gradeText: { ...typography.bodyMedium, color: colors.primary.default, fontWeight: '700' },
  statsGrid: { paddingHorizontal: spacing.xl, gap: spacing.md },
  statsRow: { flexDirection: 'row', gap: spacing.md },
  chartSection: { paddingHorizontal: spacing.xl, marginTop: spacing.xl },

  // Heatmap
  heatmapContainer: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  heatmapDayLabels: { gap: 4, paddingTop: 2 },
  heatmapDayLabel: { fontSize: 9, color: colors.text.muted, height: 18, textAlignVertical: 'center' },
  heatmapGrid: { flexDirection: 'row', gap: 4 },
  heatmapCol: { gap: 4 },
  heatmapCell: { width: 16, height: 16, borderRadius: 3, backgroundColor: colors.background.tertiary },
  heatmapLegend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  legendLabel: { ...typography.micro, color: colors.text.muted, marginRight: spacing.sm },

  // Pie
  pieContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
  },
  pieCenter: { alignItems: 'center' },
  pieCenterValue: { ...typography.h3, color: colors.text.primary },
  pieCenterLabel: { ...typography.micro, color: colors.text.muted },
  legend: { gap: spacing.sm },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { ...typography.caption, color: colors.text.secondary, flex: 1, minWidth: 60 },
  legendValue: { ...typography.captionMedium, color: colors.text.primary },
});
