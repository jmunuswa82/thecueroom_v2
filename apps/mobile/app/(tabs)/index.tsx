import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';

import PostCard from '../../components/PostCard';
import { formatRelativeTime } from '@thecueroom/utils';

export default function FeedScreen() {
  const [refreshing, setRefreshing] = useState(false);

  const { data: posts, isLoading, error, refetch } = useQuery({
    queryKey: ['/api/posts'],
    queryFn: async () => {
      // Mock data for now - in production this would fetch from API
      return [
        {
          id: '1',
          body: "Just dropped a new 128 BPM beast at High Ultra Lounge last night. The crowd went absolutely mental during the acid breakdown. Bangalore's underground scene is on fire! 🔥",
          createdAt: new Date().toISOString(),
          author: {
            handle: 'basslineBangalore',
            avatar: null,
          },
          _count: {
            reactions: 24,
            comments: 8,
          },
        },
        {
          id: '2',
          body: "New track 'Midnight Resonance' coming out on Underground Records next week. Been working on this minimal techno piece for months. Preview link in bio.",
          createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
          author: {
            handle: 'synthmistress',
            avatar: null,
          },
          _count: {
            reactions: 42,
            comments: 15,
          },
        },
      ];
    },
  });

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleCreatePost = () => {
    Alert.alert(
      'Create Post',
      'Post creation functionality coming soon!',
      [{ text: 'OK', style: 'default' }]
    );
  };

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
        <Text style={styles.errorText}>Failed to load feed</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Community Feed</Text>
        <TouchableOpacity style={styles.createButton} onPress={handleCreatePost}>
          <Ionicons name="add" size={24} color="#0A0A0A" />
        </TouchableOpacity>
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
            <Text style={styles.loadingText}>Loading feed...</Text>
          </View>
        ) : posts?.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="musical-notes-outline" size={48} color="#666666" />
            <Text style={styles.emptyText}>No posts yet</Text>
            <Text style={styles.emptySubtext}>
              Be the first to share something from the underground!
            </Text>
            <TouchableOpacity style={styles.firstPostButton} onPress={handleCreatePost}>
              <Text style={styles.firstPostText}>Create First Post</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.postsContainer}>
            {posts?.map((post: any) => (
              <PostCard key={post.id} post={post} />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  },
  createButton: {
    backgroundColor: '#D1E231',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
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
    marginBottom: 24,
  },
  firstPostButton: {
    backgroundColor: '#D1E231',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  firstPostText: {
    color: '#0A0A0A',
    fontWeight: '600',
  },
  postsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
});
