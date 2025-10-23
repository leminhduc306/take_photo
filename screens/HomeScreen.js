import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@photo_gallery';

export default function HomeScreen({ navigation }) {
  const [photos, setPhotos] = useState([]);

  useEffect(() => {
    loadPhotos();
    
    // Reload photos when screen is focused
    const unsubscribe = navigation.addListener('focus', () => {
      loadPhotos();
    });

    return unsubscribe;
  }, [navigation]);

  const loadPhotos = async () => {
    try {
      const storedPhotos = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedPhotos) {
        setPhotos(JSON.parse(storedPhotos));
      }
    } catch (error) {
      console.error('Error loading photos:', error);
    }
  };

  const deletePhoto = async (photoId) => {
    Alert.alert(
      'Xoá ảnh',
      'Bạn có chắc chắn muốn xoá ảnh này?',
      [
        { text: 'Huỷ', style: 'cancel' },
        {
          text: 'Xoá',
          style: 'destructive',
          onPress: async () => {
            try {
              const updatedPhotos = photos.filter((p) => p.id !== photoId);
              await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPhotos));
              setPhotos(updatedPhotos);
            } catch (error) {
              console.error('Error deleting photo:', error);
            }
          },
        },
      ]
    );
  };

  const renderPhoto = ({ item }) => (
    <TouchableOpacity
      style={styles.photoCard}
      onPress={() => navigation.navigate('PhotoDetail', { photo: item })}>
      <Image source={{ uri: item.uri }} style={styles.photoImage} />
      <View style={styles.photoInfo}>
        <Text style={styles.photoDate} numberOfLines={1}>
          {new Date(item.timestamp).toLocaleString('vi-VN')}
        </Text>
        {item.description && (
          <Text style={styles.photoDescription} numberOfLines={2}>
            {item.description}
          </Text>
        )}
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => deletePhoto(item.id)}>
        <Ionicons name="trash-outline" size={24} color="#ff4444" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Photo Gallery</Text>
        <Text style={styles.photoCount}>{photos.length} ảnh</Text>
      </View>

      {photos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="camera-outline" size={80} color="#ccc" />
          <Text style={styles.emptyText}>Chưa có ảnh nào</Text>
          <Text style={styles.emptySubText}>
            Nhấn nút camera bên dưới để chụp ảnh
          </Text>
        </View>
      ) : (
        <FlatList
          data={photos}
          renderItem={renderPhoto}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
        />
      )}

      <TouchableOpacity
        style={styles.cameraButton}
        onPress={() => navigation.navigate('Camera')}>
        <Ionicons name="camera" size={32} color="white" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#6200ee',
    padding: 20,
    paddingTop: 50,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
  },
  photoCount: {
    fontSize: 14,
    color: '#e0e0e0',
    marginTop: 4,
  },
  listContainer: {
    padding: 10,
  },
  photoCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    flexDirection: 'row',
    padding: 10,
  },
  photoImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  photoInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  photoDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  photoDescription: {
    fontSize: 13,
    color: '#333',
  },
  deleteButton: {
    padding: 8,
    justifyContent: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 20,
    color: '#999',
    marginTop: 20,
  },
  emptySubText: {
    fontSize: 14,
    color: '#bbb',
    marginTop: 8,
  },
  cameraButton: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    backgroundColor: '#6200ee',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
});

