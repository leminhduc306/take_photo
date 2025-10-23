import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const STORAGE_KEY = '@photo_gallery';
const GEMINI_API_KEY = 'AIzaSyBd0cv_c0UP6WWJaL0Amr_mhOZTnxKjg3I';

export default function CameraScreen({ navigation }) {
  const [selectedImage, setSelectedImage] = useState(null);
  const [location, setLocation] = useState(null);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatingDescription, setGeneratingDescription] = useState(false);

  useEffect(() => {
    (async () => {
      const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
      const { status: locationStatus } = await Location.requestForegroundPermissionsAsync();
      
      if (cameraStatus !== 'granted' || locationStatus !== 'granted') {
        Alert.alert('Cần cấp quyền', 'Ứng dụng cần quyền truy cập camera và vị trí');
      }
    })();
  }, []);

  const takePicture = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        setSelectedImage(result.assets[0]);
        await getCurrentLocation();
        await generateDescription(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể chụp ảnh: ' + error.message);
    }
  };

  const pickFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        setSelectedImage(result.assets[0]);
        await getCurrentLocation();
        await generateDescription(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể chọn ảnh: ' + error.message);
    }
  };

  const getCurrentLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const convertImageToBase64 = async (uri) => {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64data = reader.result.split(',')[1];
          resolve(base64data);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      throw new Error('Không thể chuyển đổi ảnh: ' + error.message);
    }
  };

  const generateDescription = async (imageUri) => {
    setGeneratingDescription(true);
    try {
      // Convert image sang base64
      console.log('Converting image to base64...');
      const base64Image = await convertImageToBase64(imageUri);
      
      console.log('Calling Gemini API...');
      // Call Gemini API - sử dụng gemini-2.5-flash cho xử lý ảnh (multimodal)
      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          contents: [{
            parts: [
              { text: "Hãy mô tả bức ảnh này bằng tiếng Việt trong 1-2 câu ngắn gọn, tập trung vào nội dung chính và cảm xúc của bức ảnh." },
              { 
                inline_data: { 
                  mime_type: "image/jpeg", 
                  data: base64Image 
                } 
              }
            ]
          }]
        },
        {
          timeout: 30000, // 30 seconds timeout
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );
      
      console.log('API Response received');
      
      // Extract description từ response
      if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
        const generatedText = response.data.candidates[0].content.parts[0].text;
        setDescription(generatedText);
        console.log('Generated description:', generatedText);
      } else {
        console.warn('Unexpected API response format:', response.data);
        setDescription('Không nhận được mô tả từ AI');
      }
    } catch (error) {
      console.error('Error generating description:', error);
      
      // Xử lý các loại lỗi khác nhau
      if (error.response) {
        const status = error.response.status;
        console.error('API Error Status:', status);
        console.error('API Error Data:', error.response.data);
        
        if (status === 400) {
          setDescription('❌ Lỗi: Yêu cầu không hợp lệ');
        } else if (status === 403) {
          setDescription('❌ Lỗi: API key không hợp lệ');
        } else if (status === 429) {
          setDescription('❌ Vượt quá giới hạn API. Vui lòng thử lại sau.');
        } else {
          setDescription(`❌ Lỗi API: ${status}`);
        }
      } else if (error.request) {
        console.error('No response received');
        setDescription('❌ Không thể kết nối API. Kiểm tra internet.');
      } else {
        setDescription('❌ Lỗi: ' + error.message);
      }
    } finally {
      setGeneratingDescription(false);
    }
  };

  const savePhoto = async () => {
    if (!selectedImage) {
      Alert.alert('Lỗi', 'Vui lòng chụp hoặc chọn một ảnh');
      return;
    }

    setLoading(true);
    try {
      const newPhoto = {
        id: Date.now().toString(),
        uri: selectedImage.uri,
        timestamp: Date.now(),
        location: location,
        description: description,
      };

      const storedPhotos = await AsyncStorage.getItem(STORAGE_KEY);
      const photos = storedPhotos ? JSON.parse(storedPhotos) : [];
      photos.unshift(newPhoto);
      
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
      
      Alert.alert('Thành công', 'Đã lưu ảnh!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể lưu ảnh: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chụp ảnh mới</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {selectedImage ? (
          <View style={styles.previewContainer}>
            <Image source={{ uri: selectedImage.uri }} style={styles.previewImage} />
            
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <Ionicons name="location" size={20} color="#6200ee" />
                <Text style={styles.infoText}>
                  {location
                    ? `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`
                    : 'Đang lấy vị trí...'}
                </Text>
              </View>
              
              <View style={styles.infoRow}>
                <Ionicons name="sparkles" size={20} color="#6200ee" />
                {generatingDescription ? (
                  <ActivityIndicator size="small" color="#6200ee" />
                ) : (
                  <Text style={styles.infoText}>{description}</Text>
                )}
              </View>
            </View>

            <TouchableOpacity
              style={styles.saveButton}
              onPress={savePhoto}
              disabled={loading}>
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Ionicons name="checkmark" size={24} color="white" />
                  <Text style={styles.saveButtonText}>Lưu ảnh</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.retakeButton}
              onPress={() => {
                setSelectedImage(null);
                setLocation(null);
                setDescription('');
              }}>
              <Text style={styles.retakeButtonText}>Chụp lại</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.actionsContainer}>
            <TouchableOpacity style={styles.actionButton} onPress={takePicture}>
              <Ionicons name="camera" size={60} color="#6200ee" />
              <Text style={styles.actionText}>Chụp ảnh</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={pickFromGallery}>
              <Ionicons name="images" size={60} color="#6200ee" />
              <Text style={styles.actionText}>Chọn từ thư viện</Text>
            </TouchableOpacity>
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
    flexGrow: 1,
    padding: 20,
  },
  actionsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 40,
  },
  actionButton: {
    backgroundColor: 'white',
    padding: 40,
    borderRadius: 20,
    alignItems: 'center',
    width: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  actionText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  previewContainer: {
    alignItems: 'center',
  },
  previewImage: {
    width: '100%',
    height: 400,
    borderRadius: 12,
  },
  infoCard: {
    backgroundColor: 'white',
    width: '100%',
    padding: 16,
    borderRadius: 12,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  infoText: {
    marginLeft: 10,
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  saveButton: {
    backgroundColor: '#6200ee',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
    width: '100%',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  retakeButton: {
    padding: 12,
    marginTop: 12,
  },
  retakeButtonText: {
    color: '#6200ee',
    fontSize: 16,
  },
});

