import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker } from 'react-native-maps';

const { width } = Dimensions.get('window');

export default function PhotoDetailScreen({ route, navigation }) {
  const { photo } = route.params;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi tiết ảnh</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Image source={{ uri: photo.uri }} style={styles.image} />

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={24} color="#6200ee" />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Thời gian chụp</Text>
              <Text style={styles.infoValue}>
                {new Date(photo.timestamp).toLocaleString('vi-VN', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </View>
          </View>

          {photo.location && (
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={24} color="#6200ee" />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Vị trí</Text>
                <Text style={styles.infoValue}>
                  {photo.location.latitude.toFixed(6)}, {photo.location.longitude.toFixed(6)}
                </Text>
              </View>
            </View>
          )}

          {photo.description && (
            <View style={styles.infoRow}>
              <Ionicons name="document-text-outline" size={24} color="#6200ee" />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Mô tả (AI Generated)</Text>
                <Text style={styles.infoValue}>{photo.description}</Text>
              </View>
            </View>
          )}
        </View>

        {photo.location && (
          <View style={styles.mapCard}>
            <Text style={styles.mapTitle}>Bản đồ vị trí</Text>
            <MapView
              style={styles.map}
              initialRegion={{
                latitude: photo.location.latitude,
                longitude: photo.location.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}>
              <Marker
                coordinate={{
                  latitude: photo.location.latitude,
                  longitude: photo.location.longitude,
                }}
                title="Vị trí chụp ảnh"
                description={new Date(photo.timestamp).toLocaleString('vi-VN')}
              />
            </MapView>
          </View>
        )}
      </ScrollView>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  content: {
    padding: 16,
  },
  image: {
    width: '100%',
    height: 400,
    borderRadius: 12,
    backgroundColor: '#e0e0e0',
  },
  infoCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoRow: {
    flexDirection: 'row',
    marginVertical: 12,
  },
  infoTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  infoLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    color: '#333',
  },
  mapCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  mapTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  map: {
    width: '100%',
    height: 300,
    borderRadius: 8,
  },
});

