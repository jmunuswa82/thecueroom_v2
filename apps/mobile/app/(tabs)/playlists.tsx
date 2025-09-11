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
import { formatDate } from '@thecueroom/utils';

interface Playlist {
  id: string;
  title: string;
  platform: string;
  url: string;
  weekOf: string;
}

export default function PlaylistsScreen() {
  const [refreshing, setRefreshing] = useState(false);

  const { data: playlists, isLoading, error, refetch } = useQuery({
    queryKey: ['/api/playlists'],
    queryFn: async () => {
      // Mock data for demonstration - in production this would fetch from API
      const mockPlaylists: Playlist[] = [
        {
          id: '1',
          title: "Underground Bangalore Dec'24",
          platform: 'spotify',
          url: 'https://open.spotify.com/playlist/underground-bangalore-dec24',
          weekOf: new Date('2024-12-09').toISOString(),
        },
        {
          id: '2',
          title: 'Minimal Monday Mix',
          platform: 'spotify',
          url: 'https://open.spotify.com/playlist/minimal-monday-mix',
          weekOf: new Date('2024-12-02').toISOString(),
        },
        {
          id: '3',
          title: 'Acid House Sessions',
          platform: 'spotify',
          url: 'https://open.spotify.com/playlist/acid-house-sessions',
          weekOf: new Date('2024-11-25').toISOString(),
        },
        {
          id: '4',
          title: 'Techno Tuesday',
          platform: 'spotify',
          url: 'https://open.spotify.com/playlist/techno-tuesday',
          weekOf: new Date('2024-11-18').toISOString(),
        },
      ];
      return mockPlaylists;
    },
  });

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleOpenPlaylist = async (url: string, platform: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', `Cannot open ${platform} playlist`);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open playlist');
    }
  };

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
        <Text style={styles.errorText}>Failed to load playlists</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="musical-notes" size={24} color="#D1E231" />
        <Text style={styles.headerTitle}>Weekly Playlists</Text>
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
            <Text style={styles.loadingText}>Loading playlists...</Text>
          </View>
        ) : playlists?.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="musical-notes-outline" size={48} color="#666666" />
            <Text style={styles.emptyText}>No playlists available</Text>
            <Text style={styles.emptySubtext}>
              Check back for curated underground selections!
            </Text>
          </View>
        ) : (
          <View style={styles.playlistsContainer}>
            {playlists?.map((playlist) => (
              <PlaylistCard
                key={playlist.id}
                playlist={playlist}
                onOpenPlaylist={handleOpenPlaylist}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function PlaylistCard({
  playlist,
  onOpenPlaylist,
}: {
  playlist: Playlist;
  onOpenPlaylist: (url: string, platform: string) => void;
}) {
  return (
    <TouchableOpacity
      style={styles.playlistCard}
      onPress={() => onOpenPlaylist(playlist.url, playlist.platform)}
      activeOpacity={0.7}
    >
      <View style={styles.playlistHeader}>
        <View style={styles.playlistIcon}>
          <Ionicons name="musical-notes" size={32} color="#A3A3A3" />
        </View>

        <View style={styles.playlistInfo}>
          <Text style={styles.playlistTitle}>{playlist.title}</Text>
          
          <View style={styles.playlistMeta}>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={14} color="#A3A3A3" />
              <Text style={styles.metaText}>
                Week of {formatDate(new Date(playlist.weekOf))}
              </Text>
            </View>

            <View style={styles.metaItem}>
              <View style={styles.platformDot} />
              <Text style={styles.metaText}>
                {playlist.platform.charAt(0).toUpperCase() + playlist.platform.slice(1)}
              </Text>
            </View>
          </View>

          <View style={styles.playlistAction}>
            <Text style={styles.actionText}>Listen on Spotify</Text>
            <Ionicons name="open-outline" size={16} color="#D1E231" />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A2A',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 8,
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
  playlistsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  playlistCard: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    padding: 16,
    marginBottom: 12,
  },
  playlistHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  playlistIcon: {
    width: 60,
    height: 60,
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  playlistInfo: {
    flex: 1,
  },
  playlistTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  playlistMeta: {
    gap: 6,
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 14,
    color: '#A3A3A3',
    marginLeft: 6,
  },
  platformDot: {
    width: 8,
    height: 8,
    backgroundColor: '#D1E231',
    borderRadius: 4,
  },
  playlistAction: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(209, 226, 49, 0.1)',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(209, 226, 49, 0.2)',
  },
  actionText: {
    fontSize: 14,
    color: '#D1E231',
    fontWeight: '500',
    flex: 1,
  },
});
