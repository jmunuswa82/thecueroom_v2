import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatRelativeTime } from '@thecueroom/utils';

interface PostCardProps {
  post: {
    id: string;
    body: string;
    mediaUrl?: string;
    createdAt: string;
    author: {
      handle: string;
      avatar?: string;
    };
    _count?: {
      reactions: number;
      comments: number;
    };
  };
}

export default function PostCard({ post }: PostCardProps) {
  const [liked, setLiked] = useState(false);

  const handleLike = () => {
    setLiked(!liked);
    // TODO: Implement like functionality with API call
  };

  const handleComment = () => {
    Alert.alert(
      'Comments',
      'Comments functionality coming soon!',
      [{ text: 'OK', style: 'default' }]
    );
  };

  const handleShare = () => {
    Alert.alert(
      'Share',
      'Share functionality coming soon!',
      [{ text: 'OK', style: 'default' }]
    );
  };

  const handleReport = () => {
    Alert.alert(
      'Report Post',
      'Are you sure you want to report this post?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Report', 
          style: 'destructive', 
          onPress: () => Alert.alert('Reported', 'Post has been reported for review.')
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Author Header */}
      <View style={styles.header}>
        <View style={styles.authorInfo}>
          <View style={styles.avatar}>
            {post.author.avatar ? (
              <Image source={{ uri: post.author.avatar }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarText}>
                {post.author.handle.slice(0, 2).toUpperCase()}
              </Text>
            )}
          </View>
          
          <View style={styles.authorDetails}>
            <Text style={styles.authorHandle}>@{post.author.handle}</Text>
            <Text style={styles.timestamp}>
              {formatRelativeTime(new Date(post.createdAt))}
            </Text>
          </View>
        </View>
      </View>

      {/* Post Content */}
      <View style={styles.content}>
        <Text style={styles.postBody}>{post.body}</Text>
        
        {post.mediaUrl && (
          <Image source={{ uri: post.mediaUrl }} style={styles.mediaImage} />
        )}
      </View>

      {/* Actions Footer */}
      <View style={styles.footer}>
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleLike}
            activeOpacity={0.7}
          >
            <Ionicons
              name={liked ? "heart" : "heart-outline"}
              size={20}
              color={liked ? "#D1E231" : "#A3A3A3"}
            />
            <Text style={[styles.actionText, liked && styles.likedText]}>
              {post._count?.reactions || 0}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleComment}
            activeOpacity={0.7}
          >
            <Ionicons
              name="chatbubble-outline"
              size={20}
              color="#A3A3A3"
            />
            <Text style={styles.actionText}>
              {post._count?.comments || 0}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleShare}
            activeOpacity={0.7}
          >
            <Ionicons
              name="share-outline"
              size={20}
              color="#A3A3A3"
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.reportButton}
          onPress={handleReport}
          activeOpacity={0.7}
        >
          <Ionicons
            name="flag-outline"
            size={16}
            color="#A3A3A3"
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    padding: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2A2A2A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  authorDetails: {
    flex: 1,
  },
  authorHandle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  timestamp: {
    fontSize: 14,
    color: '#A3A3A3',
  },
  content: {
    marginBottom: 12,
  },
  postBody: {
    fontSize: 16,
    color: '#FFFFFF',
    lineHeight: 22,
    marginBottom: 8,
  },
  mediaImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    backgroundColor: '#2A2A2A',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#2A2A2A',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  actionText: {
    fontSize: 14,
    color: '#A3A3A3',
    marginLeft: 6,
    fontWeight: '500',
  },
  likedText: {
    color: '#D1E231',
  },
  reportButton: {
    padding: 4,
  },
});
