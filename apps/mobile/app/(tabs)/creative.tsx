import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';

const { width } = Dimensions.get('window');

export default function CreativeScreen() {
  const [prompt, setPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const { data: recentMemes } = useQuery({
    queryKey: ['/api/creative/memes'],
    queryFn: async () => {
      // In production, this would fetch from API
      return [];
    },
  });

  const generateMemeMutation = useMutation({
    mutationFn: async (data: { prompt: string }) => {
      const response = await fetch('http://localhost:3000/api/creative/meme', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to generate meme');
      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedImage(data.imageUrl);
    },
    onError: () => {
      Alert.alert('Error', 'Failed to generate meme. Please try again.');
    },
  });

  const handleGenerate = () => {
    if (prompt.trim()) {
      generateMemeMutation.mutate({ prompt: prompt.trim() });
    } else {
      Alert.alert('Error', 'Please enter a meme prompt');
    }
  };

  const handleShare = async () => {
    if (!generatedImage) return;

    try {
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(generatedImage, {
          mimeType: 'image/png',
          dialogTitle: 'Share TheCueRoom Meme',
        });
      } else {
        Alert.alert('Info', 'Sharing is not available on this device');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to share meme');
    }
  };

  const handleDownload = async () => {
    if (!generatedImage) return;

    try {
      const fileUri = FileSystem.documentDirectory + 'thecueroom-meme.png';
      const downloadResult = await FileSystem.downloadAsync(generatedImage, fileUri);
      
      if (downloadResult.status === 200) {
        Alert.alert('Success', 'Meme saved to device!');
      } else {
        throw new Error('Download failed');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to download meme');
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Ionicons name="sparkles" size={24} color="#D1E231" />
        <Text style={styles.headerTitle}>AI Meme Creator</Text>
      </View>

      {/* Generation Interface */}
      <View style={styles.generationCard}>
        <Text style={styles.sectionTitle}>Create Underground Memes</Text>
        
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Meme Prompt</Text>
          <TextInput
            style={styles.textInput}
            value={prompt}
            onChangeText={setPrompt}
            placeholder="Describe your underground music meme..."
            placeholderTextColor="#666666"
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        <TouchableOpacity
          style={[
            styles.generateButton,
            (!prompt.trim() || generateMemeMutation.isPending) && styles.generateButtonDisabled,
          ]}
          onPress={handleGenerate}
          disabled={!prompt.trim() || generateMemeMutation.isPending}
        >
          {generateMemeMutation.isPending ? (
            <ActivityIndicator size="small" color="#0A0A0A" />
          ) : (
            <Text style={styles.generateButtonText}>Generate Meme</Text>
          )}
        </TouchableOpacity>

        {generateMemeMutation.error && (
          <Text style={styles.errorText}>
            Failed to generate meme. Please try again.
          </Text>
        )}
      </View>

      {/* Generated Meme Display */}
      {generatedImage && (
        <View style={styles.generatedCard}>
          <View style={styles.generatedHeader}>
            <Text style={styles.sectionTitle}>Generated Meme</Text>
            <View style={styles.actionButtons}>
              <TouchableOpacity style={styles.actionButton} onPress={handleDownload}>
                <Ionicons name="download-outline" size={20} color="#D1E231" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
                <Ionicons name="share-outline" size={20} color="#D1E231" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.imageContainer}>
            <Image source={{ uri: generatedImage }} style={styles.generatedImage} />
          </View>

          <View style={styles.promptDisplay}>
            <Text style={styles.promptLabel}>Prompt:</Text>
            <Text style={styles.promptText}>{prompt}</Text>
          </View>
        </View>
      )}

      {/* Recent Memes Gallery */}
      <View style={styles.galleryCard}>
        <Text style={styles.sectionTitle}>Community Memes</Text>
        
        {recentMemes?.length === 0 ? (
          <View style={styles.emptyGallery}>
            <Ionicons name="image-outline" size={48} color="#666666" />
            <Text style={styles.emptyText}>No community memes yet</Text>
            <Text style={styles.emptySubtext}>Be the first to create one!</Text>
          </View>
        ) : (
          <View style={styles.galleryGrid}>
            {Array.from({ length: 6 }).map((_, index) => (
              <View key={index} style={styles.galleryPlaceholder}>
                <Text style={styles.placeholderText}>Create memes!</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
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
  generationCard: {
    backgroundColor: '#1A1A1A',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#2A2A2A',
    borderWidth: 1,
    borderColor: '#2A2A2A',
    borderRadius: 8,
    padding: 12,
    color: '#FFFFFF',
    fontSize: 16,
    minHeight: 80,
  },
  generateButton: {
    backgroundColor: '#D1E231',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  generateButtonDisabled: {
    backgroundColor: '#666666',
  },
  generateButtonText: {
    color: '#0A0A0A',
    fontSize: 16,
    fontWeight: '600',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  generatedCard: {
    backgroundColor: '#1A1A1A',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  generatedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  generatedImage: {
    width: width - 64,
    height: width - 64,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  promptDisplay: {
    borderTopWidth: 1,
    borderTopColor: '#2A2A2A',
    paddingTop: 12,
  },
  promptLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  promptText: {
    fontSize: 14,
    color: '#A3A3A3',
  },
  galleryCard: {
    backgroundColor: '#1A1A1A',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  emptyGallery: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: '#666666',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 4,
  },
  emptySubtext: {
    color: '#666666',
    fontSize: 14,
  },
  galleryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  galleryPlaceholder: {
    width: (width - 64 - 16) / 3,
    height: (width - 64 - 16) / 3,
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: '#666666',
    fontSize: 10,
    textAlign: 'center',
  },
});
