import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { formatDate, formatRelativeTime } from '@thecueroom/utils';

interface User {
  id: string;
  handle: string;
  email: string;
  role: 'artist' | 'admin';
  verified: boolean;
  bio?: string;
  genres?: string[];
  links?: string[];
}

interface Gig {
  id: string;
  title: string;
  venue: string;
  date: string;
}

interface Post {
  id: string;
  body: string;
  createdAt: string;
}

export default function ProfileScreen() {
  const [activeTab, setActiveTab] = useState<'posts' | 'gigs'>('posts');

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['/api/auth/login'],
    queryFn: async () => {
      // Mock current user data - in production this would fetch from API
      const mockUser: User = {
        id: '1',
        handle: 'basslineBangalore',
        email: 'bassline@underground.com',
        role: 'artist',
        verified: true,
        bio: 'Underground techno producer from Bangalore. 128 BPM is life.',
        genres: ['techno', 'acid house'],
        links: ['https://soundcloud.com/basslinebangalore'],
      };
      return { user: mockUser };
    },
  });

  const { data: userGigs } = useQuery({
    queryKey: ['/api/gigs/user', user?.user?.id],
    queryFn: async () => {
      // Mock user gigs - in production this would fetch from API
      const mockGigs: Gig[] = [
        {
          id: '1',
          title: 'Underground Sessions',
          venue: 'Secret Location',
          date: new Date('2024-12-20T22:00:00Z').toISOString(),
        },
        {
          id: '2',
          title: 'Bassline Breakdown',
          venue: 'Toit Brewpub',
          date: new Date('2025-01-05T21:30:00Z').toISOString(),
        },
      ];
      return mockGigs;
    },
    enabled: !!user?.user?.id,
  });

  const { data: userPosts } = useQuery({
    queryKey: ['/api/posts/user', user?.user?.id],
    queryFn: async () => {
      // Mock user posts - in production this would fetch from API
      const mockPosts: Post[] = [
        {
          id: '1',
          body: 'Working on some new tracks for the underground scene...',
          createdAt: new Date('2024-12-10T18:00:00Z').toISOString(),
        },
        {
          id: '2',
          body: 'Last night\'s set was incredible! The energy was unmatched.',
          createdAt: new Date('2024-12-08T12:00:00Z').toISOString(),
        },
      ];
      return mockPosts;
    },
    enabled: !!user?.user?.id,
  });

  const handleLinkPress = async (link: string) => {
    try {
      const supported = await Linking.canOpenURL(link);
      if (supported) {
        await Linking.openURL(link);
      } else {
        Alert.alert('Error', 'Cannot open this link');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open link');
    }
  };

  const handleSettings = () => {
    Alert.alert(
      'Settings',
      'Settings functionality coming soon!',
      [{ text: 'OK', style: 'default' }]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: () => {
          Alert.alert('Logged out', 'Logout functionality coming soon!');
        }},
      ]
    );
  };

  if (userLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  if (!user?.user) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="person-outline" size={48} color="#666666" />
        <Text style={styles.errorText}>Profile not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Profile Header */}
      <View style={styles.headerCard}>
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user.user.handle.slice(0, 2).toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.profileInfo}>
            <View style={styles.handleRow}>
              <Text style={styles.handle}>@{user.user.handle}</Text>
              {user.user.verified && (
                <View style={styles.verifiedBadge}>
                  <Ionicons name="checkmark" size={12} color="#0A0A0A" />
                </View>
              )}
              <View style={styles.roleBadge}>
                <Text style={styles.roleText}>{user.user.role}</Text>
              </View>
            </View>

            {user.user.bio && (
              <Text style={styles.bio}>{user.user.bio}</Text>
            )}

            {user.user.genres && user.user.genres.length > 0 && (
              <View style={styles.genresContainer}>
                {user.user.genres.map((genre, index) => (
                  <View key={index} style={styles.genreTag}>
                    <Text style={styles.genreText}>{genre}</Text>
                  </View>
                ))}
              </View>
            )}

            {user.user.links && user.user.links.length > 0 && (
              <View style={styles.linksContainer}>
                {user.user.links.map((link, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.linkButton}
                    onPress={() => handleLinkPress(link)}
                  >
                    <Ionicons name="link-outline" size={16} color="#D1E231" />
                    <Text style={styles.linkText}>Link {index + 1}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <TouchableOpacity style={styles.settingsButton} onPress={handleSettings}>
            <Ionicons name="settings-outline" size={24} color="#A3A3A3" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'posts' && styles.activeTab]}
          onPress={() => setActiveTab('posts')}
        >
          <Ionicons
            name="musical-notes-outline"
            size={20}
            color={activeTab === 'posts' ? '#D1E231' : '#A3A3A3'}
          />
          <Text style={[styles.tabText, activeTab === 'posts' && styles.activeTabText]}>
            Posts
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'gigs' && styles.activeTab]}
          onPress={() => setActiveTab('gigs')}
        >
          <Ionicons
            name="calendar-outline"
            size={20}
            color={activeTab === 'gigs' ? '#D1E231' : '#A3A3A3'}
          />
          <Text style={[styles.tabText, activeTab === 'gigs' && styles.activeTabText]}>
            Gigs
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      <View style={styles.tabContent}>
        {activeTab === 'posts' ? (
          <PostsTab posts={userPosts || []} />
        ) : (
          <GigsTab gigs={userGigs || []} />
        )}
      </View>

      {/* Logout Button */}
      <View style={styles.logoutContainer}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#EF4444" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function PostsTab({ posts }: { posts: Post[] }) {
  if (posts.length === 0) {
    return (
      <View style={styles.emptyTab}>
        <Ionicons name="musical-notes-outline" size={32} color="#666666" />
        <Text style={styles.emptyText}>No posts yet</Text>
      </View>
    );
  }

  return (
    <View style={styles.postsContainer}>
      {posts.map((post) => (
        <View key={post.id} style={styles.postCard}>
          <Text style={styles.postBody}>{post.body}</Text>
          <Text style={styles.postTime}>
            {formatRelativeTime(new Date(post.createdAt))}
          </Text>
        </View>
      ))}
    </View>
  );
}

function GigsTab({ gigs }: { gigs: Gig[] }) {
  if (gigs.length === 0) {
    return (
      <View style={styles.emptyTab}>
        <Ionicons name="calendar-outline" size={32} color="#666666" />
        <Text style={styles.emptyText}>No upcoming gigs</Text>
      </View>
    );
  }

  return (
    <View style={styles.gigsContainer}>
      {gigs.map((gig) => (
        <View key={gig.id} style={styles.gigCard}>
          <Text style={styles.gigTitle}>{gig.title}</Text>
          <View style={styles.gigDetails}>
            <View style={styles.gigDetailRow}>
              <Ionicons name="location-outline" size={14} color="#A3A3A3" />
              <Text style={styles.gigDetailText}>{gig.venue}</Text>
            </View>
            <Text style={styles.gigDate}>
              {formatDate(new Date(gig.date))}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0A0A0A',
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
    color: '#666666',
    fontSize: 16,
    marginTop: 12,
  },
  headerCard: {
    backgroundColor: '#1A1A1A',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  avatarContainer: {
    marginRight: 16,
  },
  avatar: {
    width: 60,
    height: 60,
    backgroundColor: '#2A2A2A',
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  profileInfo: {
    flex: 1,
  },
  handleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  handle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginRight: 8,
  },
  verifiedBadge: {
    width: 20,
    height: 20,
    backgroundColor: '#D1E231',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  roleBadge: {
    backgroundColor: '#2A2A2A',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  roleText: {
    fontSize: 12,
    color: '#A3A3A3',
    fontWeight: '500',
  },
  bio: {
    fontSize: 14,
    color: '#A3A3A3',
    marginBottom: 12,
    lineHeight: 20,
  },
  genresContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  genreTag: {
    backgroundColor: 'rgba(209, 226, 49, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  genreText: {
    fontSize: 12,
    color: '#D1E231',
    fontWeight: '500',
  },
  linksContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A2A2A',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  linkText: {
    fontSize: 12,
    color: '#D1E231',
    marginLeft: 6,
    fontWeight: '500',
  },
  settingsButton: {
    padding: 4,
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    backgroundColor: '#1A1A1A',
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 6,
  },
  activeTab: {
    backgroundColor: '#2A2A2A',
  },
  tabText: {
    fontSize: 14,
    color: '#A3A3A3',
    marginLeft: 6,
    fontWeight: '500',
  },
  activeTabText: {
    color: '#D1E231',
  },
  tabContent: {
    margin: 16,
  },
  emptyTab: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: '#666666',
    fontSize: 16,
    marginTop: 12,
  },
  postsContainer: {
    gap: 12,
  },
  postCard: {
    backgroundColor: '#1A1A1A',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  postBody: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  postTime: {
    color: '#A3A3A3',
    fontSize: 12,
  },
  gigsContainer: {
    gap: 12,
  },
  gigCard: {
    backgroundColor: '#1A1A1A',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  gigTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  gigDetails: {
    gap: 4,
  },
  gigDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gigDetailText: {
    color: '#A3A3A3',
    fontSize: 14,
    marginLeft: 6,
  },
  gigDate: {
    color: '#D1E231',
    fontSize: 12,
    fontWeight: '500',
  },
  logoutContainer: {
    margin: 16,
    marginTop: 8,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1A1A1A',
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
});
