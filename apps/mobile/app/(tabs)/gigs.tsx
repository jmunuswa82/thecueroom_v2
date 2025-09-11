import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { formatDate, formatDateTime } from '@thecueroom/utils';

interface Gig {
  id: string;
  title: string;
  venue: string;
  city: string;
  date: string;
  url?: string;
  artist: {
    id: string;
    handle: string;
  };
}

export default function GigsScreen() {
  const [refreshing, setRefreshing] = useState(false);

  const { data: gigs, isLoading, error, refetch } = useQuery({
    queryKey: ['/api/gigs'],
    queryFn: async () => {
      // Mock data for demonstration - in production this would fetch from API
      const mockGigs: Gig[] = [
        {
          id: '1',
          title: 'Warehouse Sessions Vol. 12',
          venue: 'High Ultra Lounge',
          city: 'Bangalore',
          date: new Date('2024-12-15T22:00:00Z').toISOString(),
          url: 'https://example.com/event/1',
          artist: {
            id: '1',
            handle: 'basslineBangalore',
          },
        },
        {
          id: '2',
          title: 'Minimal Techno Night',
          venue: 'Underground Club',
          city: 'Bangalore',
          date: new Date('2024-12-18T21:00:00Z').toISOString(),
          artist: {
            id: '2',
            handle: 'synthmistress',
          },
        },
        {
          id: '3',
          title: 'Acid House Revival',
          venue: 'Phoenix Marketcity',
          city: 'Bangalore',
          date: new Date('2024-12-22T20:00:00Z').toISOString(),
          artist: {
            id: '3',
            handle: 'acidbassline',
          },
        },
        {
          id: '4',
          title: 'New Year Underground',
          venue: 'Secret Location',
          city: 'Bangalore',
          date: new Date('2024-12-31T23:00:00Z').toISOString(),
          artist: {
            id: '2',
            handle: 'synthmistress',
          },
        },
      ];
      return mockGigs;
    },
  });

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleOpenUrl = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Cannot open this URL');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open URL');
    }
  };

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
        <Text style={styles.errorText}>Failed to load gigs</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Ionicons name="calendar" size={24} color="#D1E231" />
          <Text style={styles.headerTitle}>Gig Radar</Text>
        </View>
        <View style={styles.locationBadge}>
          <Ionicons name="location" size={16} color="#D1E231" />
          <Text style={styles.locationText}>Bangalore Only</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#D1E231"
            colors={['#D1E231']}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading gigs...</Text>
          </View>
        ) : gigs?.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={48} color="#666666" />
            <Text style={styles.emptyText}>No upcoming gigs</Text>
            <Text style={styles.emptySubtext}>
              Check back soon for underground events!
            </Text>
          </View>
        ) : (
          <View style={styles.gigsContainer}>
            {gigs?.map((gig) => (
              <GigCard key={gig.id} gig={gig} onOpenUrl={handleOpenUrl} />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function GigCard({ gig, onOpenUrl }: { gig: Gig; onOpenUrl: (url: string) => void }) {
  const gigDate = new Date(gig.date);
  const isUpcoming = gigDate > new Date();

  return (
    <View style={[styles.gigCard, !isUpcoming && styles.pastGigCard]}>
      <View style={styles.gigHeader}>
        <View style={styles.gigInfo}>
          <View style={styles.gigTitleRow}>
            <Text style={styles.gigTitle}>{gig.title}</Text>
            {!isUpcoming && (
              <View style={styles.pastBadge}>
                <Text style={styles.pastBadgeText}>Past Event</Text>
              </View>
            )}
          </View>

          <View style={styles.gigDetails}>
            <View style={styles.gigDetailRow}>
              <Ionicons name="location-outline" size={16} color="#A3A3A3" />
              <Text style={styles.gigDetailText}>
                {gig.venue}, {gig.city}
              </Text>
            </View>

            <View style={styles.gigDetailRow}>
              <Ionicons name="time-outline" size={16} color="#A3A3A3" />
              <Text style={styles.gigDetailText}>
                {formatDateTime(gigDate)}
              </Text>
            </View>

            <View style={styles.gigDetailRow}>
              <Ionicons name="person-outline" size={16} color="#A3A3A3" />
              <Text style={styles.gigDetailText}>@{gig.artist.handle}</Text>
            </View>
          </View>
        </View>

        <View style={styles.gigDateDisplay}>
          <View style={styles.dateCard}>
            <Text style={styles.dateNumber}>{gigDate.getDate()}</Text>
            <Text style={styles.dateMonth}>
              {gigDate.toLocaleString('default', { month: 'short' }).toUpperCase()}
            </Text>
          </View>

          {gig.url && (
            <TouchableOpacity
              style={styles.urlButton}
              onPress={() => onOpenUrl(gig.url!)}
            >
              <Ionicons name="link-outline" size={20} color="#D1E231" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {isUpcoming && (
        <View style={styles.gigFooter}>
          <Text style={styles.upcomingLabel}>Upcoming Event</Text>
          <TouchableOpacity style={styles.artistProfileButton}>
            <Text style={styles.artistProfileText}>View Artist Profile →</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A2A',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  locationText: {
    fontSize: 14,
    color: '#A3A3A3',
    marginLeft: 4,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    color: '#666666',
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0A0A0A',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 18,
    marginVertical: 16,
  },
  retryButton: {
    backgroundColor: '#D1E231',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: '#0A0A0A',
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyText: {
    color: '#666666',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    color: '#666666',
    fontSize: 14,
    textAlign: 'center',
  },
  gigsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  gigCard: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    padding: 16,
    marginBottom: 12,
  },
  pastGigCard: {
    opacity: 0.7,
  },
  gigHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  gigInfo: {
    flex: 1,
    marginRight: 16,
  },
  gigTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  gigTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    flex: 1,
  },
  pastBadge: {
    backgroundColor: '#2A2A2A',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  pastBadgeText: {
    fontSize: 10,
    color: '#A3A3A3',
    fontWeight: '500',
  },
  gigDetails: {
    gap: 8,
  },
  gigDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gigDetailText: {
    fontSize: 14,
    color: '#A3A3A3',
    marginLeft: 8,
  },
  gigDateDisplay: {
    alignItems: 'center',
    gap: 8,
  },
  dateCard: {
    backgroundColor: 'rgba(209, 226, 49, 0.2)',
    width: 60,
    height: 60,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D1E231',
  },
  dateMonth: {
    fontSize: 10,
    color: '#D1E231',
    fontWeight: '600',
  },
  urlButton: {
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  gigFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#2A2A2A',
  },
  upcomingLabel: {
    fontSize: 12,
    color: '#D1E231',
    fontWeight: '600',
  },
  artistProfileButton: {
    padding: 4,
  },
  artistProfileText: {
    fontSize: 12,
    color: '#A3A3A3',
  },
});
