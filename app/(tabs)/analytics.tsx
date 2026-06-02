import { supabase } from "@/lib/supabase";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Path, Rect, Text as SvgText } from "react-native-svg";

const CHART_COLORS = ["#2563EB", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899", "#14B8A6", "#06B6D4", "#84CC16", "#F97316"];

interface Filters {
  dateFrom: string;
  dateTo: string;
  location: string;
  campaignStatus: string;
  donationStatus: string;
}

interface RegionData {
  region: string;
  donorCount: number;
  recipientCount: number;
  campaignCount: number;
  donationCount: number;
}

const defaultFilters: Filters = {
  dateFrom: "",
  dateTo: "",
  location: "",
  campaignStatus: "",
  donationStatus: "",
};

export default function AnalyticsScreen() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [showFilters, setShowFilters] = useState(false);
  const [allLocations, setAllLocations] = useState<string[]>([]);

  const buildFilterQuery = useCallback((table: string, dateField = "created_at") => {
    let query: any = supabase.from(table).select("*", { count: "exact", head: true });
    if (filters.dateFrom) query = query.gte(dateField, filters.dateFrom);
    if (filters.dateTo) query = query.lte(dateField, filters.dateTo + "T23:59:59");
    if (filters.location && (table === "profiles" || table === "campaigns" || table === "donations")) {
      query = query.eq("location", filters.location);
    }
    if (filters.campaignStatus && table === "campaigns") query = query.eq("status", filters.campaignStatus);
    if (filters.donationStatus && table === "donations") query = query.eq("status", filters.donationStatus);
    return query;
  }, [filters]);

  const buildSelectQuery = useCallback((table: string, columns: string, dateField = "created_at") => {
    let query: any = supabase.from(table).select(columns);
    if (filters.dateFrom) query = query.gte(dateField, filters.dateFrom);
    if (filters.dateTo) query = query.lte(dateField, filters.dateTo + "T23:59:59");
    if (filters.location && (table === "profiles" || table === "campaigns" || table === "donations")) {
      query = query.eq("location", filters.location);
    }
    if (filters.campaignStatus && table === "campaigns") query = query.eq("status", filters.campaignStatus);
    if (filters.donationStatus && table === "donations") query = query.eq("status", filters.donationStatus);
    return query;
  }, [filters]);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const [
        { count: totalUsers },
        { count: totalDonors },
        { count: totalRecipients },
        { count: totalCampaigns },
        { count: totalDonations },
        { count: totalRequests },
        { count: totalRatings },
        campaignsRes,
        donationsRes,
        requestsRes,
        ratingsRes,
        regionProfilesRes,
        regionCampaignsRes,
        regionDonationsRes,
        locationsRes,
      ] = await Promise.all([
        buildFilterQuery("profiles"),
        buildFilterQuery("profiles").eq("role", "donor"),
        buildFilterQuery("profiles").eq("role", "recipient"),
        buildFilterQuery("campaigns"),
        buildFilterQuery("donations"),
        buildFilterQuery("requests"),
        buildFilterQuery("ratings"),
        buildSelectQuery("campaigns", "status, goal_amount, collected_amount, location"),
        buildSelectQuery("donations", "status, location"),
        buildSelectQuery("requests", "status"),
        buildSelectQuery("ratings", "rating"),
        supabase.from("profiles").select("location, role"),
        supabase.from("campaigns").select("location, goal_amount, collected_amount"),
        supabase.from("donations").select("location"),
        supabase.from("profiles").select("location"),
      ]);

      const allCampaigns = campaignsRes.data || [];
      const allDonations = donationsRes.data || [];
      const allRequests = requestsRes.data || [];
      const allRatings = ratingsRes.data || [];

      const uniqueLocations = [...new Set(
        (locationsRes.data || []).map((p: any) => p.location).filter(Boolean)
      )].sort() as string[];
      setAllLocations(uniqueLocations);

      const statusCount = (items: any[], field: string) => {
        const map: Record<string, number> = {};
        items.forEach((i: any) => { const v = i[field]; map[v] = (map[v] || 0) + 1; });
        return map;
      };

      const ratingDist: Record<string, number> = {};
      allRatings.forEach((r: any) => {
        const key = `${r.rating}-star`;
        ratingDist[key] = (ratingDist[key] || 0) + 1;
      });

      const totalGoal = allCampaigns.reduce((s: number, c: any) => s + (c.goal_amount || 0), 0);
      const totalCollected = allCampaigns.reduce((s: number, c: any) => s + (c.collected_amount || 0), 0);
      const avgRating = allRatings.length > 0
        ? Math.round((allRatings.reduce((s: number, r: any) => s + r.rating, 0) / allRatings.length) * 10) / 10
        : 0;

      // ── Region Data ──
      const regionProfiles = (regionProfilesRes.data || []) as { location: string | null; role: string }[];
      const regionCampaigns = (regionCampaignsRes.data || []) as { location: string }[];
      const regionDonations = (regionDonationsRes.data || []) as { location: string }[];

      const regionMap = new Map<string, RegionData>();
      const addOrInit = (loc: string) => {
        if (!loc || regionMap.has(loc)) return;
        regionMap.set(loc, { region: loc, donorCount: 0, recipientCount: 0, campaignCount: 0, donationCount: 0 });
      };

      regionProfiles.forEach((p) => {
        if (!p.location) return;
        addOrInit(p.location);
        const r = regionMap.get(p.location)!;
        if (p.role === "donor") r.donorCount += 1;
        else if (p.role === "recipient") r.recipientCount += 1;
      });

      regionCampaigns.forEach((c) => {
        if (!c.location) return;
        addOrInit(c.location);
        regionMap.get(c.location)!.campaignCount += 1;
      });

      regionDonations.forEach((d) => {
        if (!d.location) return;
        addOrInit(d.location);
        regionMap.get(d.location)!.donationCount += 1;
      });

      const regionData = Array.from(regionMap.values())
        .sort((a, b) => (b.donorCount + b.recipientCount) - (a.donorCount + a.recipientCount));

      const completedCampaigns = allCampaigns.filter((c: any) => c.status === "completed").length;
      const activeCampaigns = allCampaigns.filter((c: any) => c.status === "active").length;

      setAnalytics({
        totalUsers: totalUsers || 0,
        totalDonors: totalDonors || 0,
        totalRecipients: totalRecipients || 0,
        totalCampaigns: totalCampaigns || 0,
        totalDonations: totalDonations || 0,
        totalRequests: totalRequests || 0,
        totalRatings: totalRatings || 0,
        campaignStatuses: statusCount(allCampaigns, "status"),
        donationStatuses: statusCount(allDonations, "status"),
        requestStatuses: statusCount(allRequests, "status"),
        totalGoalAmount: totalGoal,
        totalCollectedAmount: totalCollected,
        averageRating: avgRating,
        ratingDistribution: ratingDist,
        regionData,
        campaignSuccessRate: (activeCampaigns + completedCampaigns) > 0
          ? Math.round((completedCampaigns / (activeCampaigns + completedCampaigns)) * 100)
          : 0,
      });
    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  }, [buildFilterQuery, buildSelectQuery]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const resetFilters = () => setFilters(defaultFilters);
  const hasFilters = Object.values(filters).some((v) => v !== "");

  const toEntries = (map: Record<string, number>) =>
    Object.entries(map).map(([k, v]) => ({ label: k, value: v }));

  const statCard = (label: string, value: string | number, color: string) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  );

  const SimpleBarChart = ({ data, title }: { data: { label: string; value: number }[]; title: string }) => {
    const screenWidth = Dimensions.get("window").width - 64;
    const barHeight = 24;
    const gap = 8;
    const maxVal = Math.max(...data.map(d => d.value), 1);
    const chartH = data.length * (barHeight + gap) + 40;

    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>{title}</Text>
        <Svg width={screenWidth} height={chartH}>
          {data.map((d, i) => {
            const barW = maxVal > 0 ? (d.value / maxVal) * (screenWidth - 100) : 0;
            const y = i * (barHeight + gap) + 20;
            return (
              <React.Fragment key={d.label}>
                <SvgText x={0} y={y + 16} fontSize={12} fill="#4B5563">
                  {d.label}
                </SvgText>
                <Rect
                  x={90} y={y} width={Math.max(barW, 4)}
                  height={barHeight} rx={4}
                  fill={CHART_COLORS[i % CHART_COLORS.length]}
                  opacity={0.85}
                />
                <SvgText x={90 + barW + 4} y={y + 16} fontSize={12} fill="#1F2937" fontWeight="600">
                  {d.value}
                </SvgText>
              </React.Fragment>
            );
          })}
        </Svg>
      </View>
    );
  };

  const DonutChart = ({ data, size = 160 }: { data: { label: string; value: number }[]; size?: number }) => {
    const total = data.reduce((s, d) => s + d.value, 0);
    if (total === 0) return null;
    const radius = size / 2 - 10;
    const thickness = 28;
    const center = size / 2;
    const innerR = radius - thickness / 2;

    let cumulative = 0;
    const arcs = data.map((d, i) => {
      const startAngle = (cumulative / total) * 360;
      cumulative += d.value;
      const endAngle = (cumulative / total) * 360;
      return { ...d, startAngle, endAngle, color: CHART_COLORS[i % CHART_COLORS.length] };
    });

    const polarToCartesian = (angle: number) => {
      const rad = ((angle - 90) * Math.PI) / 180;
      return { x: center + radius * Math.cos(rad), y: center + radius * Math.sin(rad) };
    };

    const describeArc = (startAng: number, endAng: number) => {
      if (endAng - startAng >= 360) {
        const p1 = polarToCartesian(0);
        const p2 = polarToCartesian(180);
        return `M ${p1.x} ${p1.y} A ${radius} ${radius} 0 1 1 ${p2.x} ${p2.y} A ${radius} ${radius} 0 1 1 ${p1.x} ${p1.y}`;
      }
      const start = polarToCartesian(startAng);
      const end = polarToCartesian(endAng);
      const largeArc = endAng - startAng > 180 ? 1 : 0;
      return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`;
    };

    return (
      <View style={styles.chartContainer}>
        <Svg width={size} height={size}>
          {arcs.map((a) => (
            <Path
              key={a.label}
              d={describeArc(a.startAngle, a.endAngle)}
              stroke={a.color}
              strokeWidth={thickness}
              strokeLinecap="butt"
              fill="none"
            />
          ))}
          <Circle cx={center} cy={center} r={innerR} fill="#F9FAFB" />
          <SvgText x={center} y={center - 6} textAnchor="middle" fontSize={20} fontWeight="700" fill="#1F2937">
            {total}
          </SvgText>
          <SvgText x={center} y={center + 12} textAnchor="middle" fontSize={11} fill="#6B7280">
            Total
          </SvgText>
        </Svg>
        <View style={styles.legendRow}>
          {data.map((d, i) => (
            <View key={d.label} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }]} />
              <Text style={styles.legendText}>{d.label} ({d.value})</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const ProgressBar = ({ current, goal, label }: { current: number; goal: number; label: string }) => {
    const screenWidth = Dimensions.get("window").width - 64;
    const pct = goal > 0 ? Math.min(current / goal, 1) : 0;
    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>{label}</Text>
        <Svg width={screenWidth} height={40}>
          <Rect x={0} y={12} width={screenWidth} height={18} rx={9} fill="#E5E7EB" />
          <Rect x={0} y={12} width={screenWidth * pct} height={18} rx={9} fill="#10B981" />
          <SvgText x={screenWidth - 4} y={26} textAnchor="end" fontSize={12} fontWeight="600" fill="#1F2937">
            ${current.toLocaleString()} / ${goal.toLocaleString()}
          </SvgText>
        </Svg>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#2563EB" style={{ marginTop: 50 }} />
      </SafeAreaView>
    );
  }

  if (!analytics) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.emptyText}>Failed to load analytics</Text>
      </SafeAreaView>
    );
  }

  const campaignEntries = toEntries(analytics.campaignStatuses);
  const donationEntries = toEntries(analytics.donationStatuses);
  const requestEntries = toEntries(analytics.requestStatuses);
  const regionData: RegionData[] = analytics.regionData || [];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Analytics</Text>
          <TouchableOpacity
            style={[styles.filterBtn, hasFilters && styles.filterBtnActive]}
            onPress={() => setShowFilters(true)}
          >
            <Text style={[styles.filterBtnText, hasFilters && styles.filterBtnTextActive]}>
              Filter{hasFilters ? ` (${Object.values(filters).filter((v) => v !== "").length})` : ""}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content}>
        {/* Filter Status */}
        {hasFilters && (
          <View style={styles.filterStatus}>
            <TouchableOpacity onPress={resetFilters}>
              <Text style={styles.filterStatusReset}>✕ Reset</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Overview */}
        <Text style={styles.sectionTitle}>Platform Overview</Text>
        <View style={styles.statGrid}>
          {statCard("Total Users", analytics.totalUsers, "#2563EB")}
          {statCard("Donors", analytics.totalDonors, "#8B5CF6")}
          {statCard("Recipients", analytics.totalRecipients, "#F59E0B")}
          {statCard("Campaigns", analytics.totalCampaigns, "#EF4444")}
          {statCard("Donations", analytics.totalDonations, "#10B981")}
          {statCard("Requests", analytics.totalRequests, "#3B82F6")}
          {statCard("Ratings", analytics.totalRatings, "#F59E0B")}
          {statCard("Success Rate", `${analytics.campaignSuccessRate}%`, "#059669")}
        </View>

        {/* User Roles */}
        <Text style={styles.sectionTitle}>User Roles</Text>
        <DonutChart data={[
          { label: "Donors", value: analytics.totalDonors },
          { label: "Recipients", value: analytics.totalRecipients },
        ]} />

        {/* Financial Summary */}
        <Text style={styles.sectionTitle}>Financial Summary</Text>
        <View style={styles.statGrid}>
          {statCard("Total Goals", `$${analytics.totalGoalAmount.toLocaleString()}`, "#059669")}
          {statCard("Total Collected", `$${analytics.totalCollectedAmount.toLocaleString()}`, "#D97706")}
          {statCard("Avg Rating", analytics.averageRating, "#D97706")}
          {statCard("Avg Goal", `$${analytics.totalCampaigns > 0 ? Math.round(analytics.totalGoalAmount / analytics.totalCampaigns).toLocaleString() : 0}`, "#6366F1")}
          {statCard("Avg Collected", `$${analytics.totalCampaigns > 0 ? Math.round(analytics.totalCollectedAmount / analytics.totalCampaigns).toLocaleString() : 0}`, "#06B6D4")}
          {statCard("Donor/Recip Ratio", analytics.totalRecipients > 0 ? (analytics.totalDonors / analytics.totalRecipients).toFixed(2) : "—", "#8B5CF6")}
        </View>

        <ProgressBar current={analytics.totalCollectedAmount} goal={analytics.totalGoalAmount} label="Fundraising Progress" />

        {/* Region Analysis */}
        {regionData.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Regional / Location Analysis</Text>
            <View style={styles.statGrid}>
              {statCard("Total Regions", regionData.length, "#2563EB")}
              {statCard("Top Region", regionData[0]?.region || "—", "#10B981")}
              {statCard("Top Donor Region",
                [...regionData].sort((a, b) => b.donorCount - a.donorCount)[0]?.region || "—",
                "#8B5CF6"
              )}
              {statCard("Top Recip Region",
                [...regionData].sort((a, b) => b.recipientCount - a.recipientCount)[0]?.region || "—",
                "#F59E0B"
              )}
            </View>

            <View style={styles.chartContainer}>
              <Text style={styles.chartTitle}>Region User Breakdown</Text>
              {regionData.slice(0, 8).map((r, i) => {
                const total = r.donorCount + r.recipientCount;
                const totalAll = regionData.reduce((s, r) => s + r.donorCount + r.recipientCount, 0);
                const barW = totalAll > 0 ? (total / totalAll) * (Dimensions.get("window").width - 100) : 0;
                return (
                  <View key={r.region} style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
                    <Text style={{ width: 80, fontSize: 11, color: "#4B5563" }} numberOfLines={1}>
                      {r.region}
                    </Text>
                    <View style={{ flex: 1, height: 20, backgroundColor: "#E5E7EB", borderRadius: 4, overflow: "hidden" }}>
                      <View style={{ width: Math.max(barW, 4), height: 20, backgroundColor: CHART_COLORS[i % CHART_COLORS.length], borderRadius: 4, opacity: 0.85 }} />
                    </View>
                    <Text style={{ width: 50, textAlign: "right", fontSize: 11, fontWeight: "600", color: "#1F2937" }}>
                      {total}
                    </Text>
                  </View>
                );
              })}
            </View>

            <View style={styles.chartContainer}>
              <Text style={styles.chartTitle}>Donors per Region</Text>
              {[...regionData].sort((a, b) => b.donorCount - a.donorCount).slice(0, 5).map((r, i) => {
                const maxD = Math.max(...regionData.map((x) => x.donorCount), 1);
                const barW = (r.donorCount / maxD) * (Dimensions.get("window").width - 120);
                return (
                  <View key={r.region} style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
                    <Text style={{ width: 90, fontSize: 11, color: "#4B5563" }} numberOfLines={1}>{r.region}</Text>
                    <View style={{ flex: 1, height: 18, backgroundColor: "#E5E7EB", borderRadius: 4, overflow: "hidden" }}>
                      <View style={{ width: Math.max(barW, 4), height: 18, backgroundColor: "#8B5CF6", borderRadius: 4, opacity: 0.85 }} />
                    </View>
                    <Text style={{ width: 30, textAlign: "right", fontSize: 11, fontWeight: "600", color: "#1F2937" }}>
                      {r.donorCount}
                    </Text>
                  </View>
                );
              })}
            </View>

            <View style={styles.chartContainer}>
              <Text style={styles.chartTitle}>Recipients per Region</Text>
              {[...regionData].sort((a, b) => b.recipientCount - a.recipientCount).slice(0, 5).map((r, i) => {
                const maxR = Math.max(...regionData.map((x) => x.recipientCount), 1);
                const barW = (r.recipientCount / maxR) * (Dimensions.get("window").width - 120);
                return (
                  <View key={r.region} style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
                    <Text style={{ width: 90, fontSize: 11, color: "#4B5563" }} numberOfLines={1}>{r.region}</Text>
                    <View style={{ flex: 1, height: 18, backgroundColor: "#E5E7EB", borderRadius: 4, overflow: "hidden" }}>
                      <View style={{ width: Math.max(barW, 4), height: 18, backgroundColor: "#F59E0B", borderRadius: 4, opacity: 0.85 }} />
                    </View>
                    <Text style={{ width: 30, textAlign: "right", fontSize: 11, fontWeight: "600", color: "#1F2937" }}>
                      {r.recipientCount}
                    </Text>
                  </View>
                );
              })}
            </View>
          </>
        )}

        {/* Status Charts */}
        {campaignEntries.length > 0 && (
          <SimpleBarChart data={campaignEntries} title="Campaign Statuses" />
        )}
        {donationEntries.length > 0 && (
          <SimpleBarChart data={donationEntries} title="Donation Statuses" />
        )}
        {requestEntries.length > 0 && (
          <SimpleBarChart data={requestEntries} title="Request Statuses" />
        )}

        {/* Rating Distribution */}
        <Text style={styles.sectionTitle}>Rating Distribution</Text>
        <SimpleBarChart data={toEntries(analytics.ratingDistribution)} title="" />

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Filter Modal */}
      <Modal visible={showFilters} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Analytics</Text>
              <TouchableOpacity onPress={() => setShowFilters(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.filterLabel}>Date From</Text>
              <Text
                style={styles.filterInput}
                onPress={() => {}}
              >
                {filters.dateFrom || "Tap to set date..."}
              </Text>

              <Text style={styles.filterLabel}>Date To</Text>
              <Text
                style={styles.filterInput}
                onPress={() => {}}
              >
                {filters.dateTo || "Tap to set date..."}
              </Text>

              <Text style={styles.filterLabel}>Location / Region</Text>
              <ScrollView horizontal style={styles.filterChips}>
                <TouchableOpacity
                  style={[styles.chip, filters.location === "" && styles.chipActive]}
                  onPress={() => setFilters({ ...filters, location: "" })}
                >
                  <Text style={[styles.chipText, filters.location === "" && styles.chipTextActive]}>All</Text>
                </TouchableOpacity>
                {allLocations.slice(0, 20).map((loc) => (
                  <TouchableOpacity
                    key={loc}
                    style={[styles.chip, filters.location === loc && styles.chipActive]}
                    onPress={() => setFilters({ ...filters, location: loc })}
                  >
                    <Text style={[styles.chipText, filters.location === loc && styles.chipTextActive]}>{loc}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.filterLabel}>Campaign Status</Text>
              <ScrollView horizontal style={styles.filterChips}>
                {["", "active", "pending", "completed", "paused", "rejected"].map((s) => (
                  <TouchableOpacity
                    key={s}
                    style={[styles.chip, filters.campaignStatus === s && styles.chipActive]}
                    onPress={() => setFilters({ ...filters, campaignStatus: s })}
                  >
                    <Text style={[styles.chipText, filters.campaignStatus === s && styles.chipTextActive]}>
                      {s || "All"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.filterLabel}>Donation Status</Text>
              <ScrollView horizontal style={styles.filterChips}>
                {["", "available", "pending", "claimed", "completed", "rejected"].map((s) => (
                  <TouchableOpacity
                    key={s}
                    style={[styles.chip, filters.donationStatus === s && styles.chipActive]}
                    onPress={() => setFilters({ ...filters, donationStatus: s })}
                  >
                    <Text style={[styles.chipText, filters.donationStatus === s && styles.chipTextActive]}>
                      {s || "All"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.resetBtn} onPress={resetFilters}>
                <Text style={styles.resetBtnText}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.applyBtn}
                onPress={() => setShowFilters(false)}
              >
                <Text style={styles.applyBtnText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  header: {
    backgroundColor: "#ffffff",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1F2937",
  },
  filterBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#fff",
  },
  filterBtnActive: {
    borderColor: "#2563EB",
    backgroundColor: "#EFF6FF",
  },
  filterBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  filterBtnTextActive: {
    color: "#2563EB",
  },
  filterStatus: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 12,
  },
  filterStatusReset: {
    fontSize: 12,
    color: "#EF4444",
    fontWeight: "600",
  },
  content: {
    flex: 1,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 16,
    marginTop: 4,
  },
  emptyText: {
    textAlign: "center",
    color: "#6B7280",
    fontSize: 16,
    marginTop: 50,
  },
  statGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 14,
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  statLabel: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "500",
    marginBottom: 6,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
  },
  chartContainer: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 12,
  },
  legendRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 8,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
    color: "#6B7280",
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1F2937",
  },
  modalClose: {
    fontSize: 20,
    color: "#6B7280",
    fontWeight: "600",
  },
  modalBody: {
    padding: 20,
  },
  modalFooter: {
    flexDirection: "row",
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
    marginTop: 8,
  },
  filterInput: {
    fontSize: 14,
    color: "#6B7280",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  filterChips: {
    flexDirection: "row",
    marginBottom: 12,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    marginRight: 8,
    backgroundColor: "#fff",
  },
  chipActive: {
    borderColor: "#2563EB",
    backgroundColor: "#EFF6FF",
  },
  chipText: {
    fontSize: 13,
    color: "#374151",
    textTransform: "capitalize",
  },
  chipTextActive: {
    color: "#2563EB",
    fontWeight: "600",
  },
  resetBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    alignItems: "center",
  },
  resetBtnText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#374151",
  },
  applyBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: "#2563EB",
    alignItems: "center",
  },
  applyBtnText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#fff",
  },
});
