import React, { useState, useEffect } from "react";
import { View, Button, Image, Text, StyleSheet, Alert } from "react-native";
import { launchCamera, CameraOptions } from "react-native-image-picker";
import Geolocation from "react-native-geolocation-service";
import realm from "../realm/schemas";
import Realm from "realm";
import { requestPermissions } from "../utils/requestPermissions";
import { useNavigation } from "@react-navigation/native";

export default function Capture() {
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  useEffect(() => {
    requestPermissions().catch((err) => {
      Alert.alert("Permissions required", err.message);
    });
  }, []);

  const navigation = useNavigation();

  const getLocation = () =>
    new Promise<{ latitude: number; longitude: number }>((resolve, reject) => {
      Geolocation.getCurrentPosition(
        (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
        (err) => {
          Alert.alert("Location error", err.message);
          reject(err);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });

  const capturePhoto = async () => {
    try {
      const loc = await getLocation();

      const options: CameraOptions = {
        mediaType: "photo",
        quality: 0.8,
        saveToPhotos: false,
      };

      const result = await launchCamera(options);

      if (result.didCancel || !result.assets?.length) {
        Alert.alert("Photo capture cancelled");
        return;
      }

      const asset = result.assets[0];
      setPhotoUri(asset.uri ?? null);
      setLocation(loc);

      // Save submission to Realm
      realm.write(() => {
        const media = realm.create(
          "Media",
          new Realm.BSON.ObjectId(),
          {
            uri: asset.uri ?? "",
            type: asset.type ?? "image/jpeg",
          }
        );
        realm.create(
          "Submission",
          new Realm.BSON.ObjectId(),
          {
            timestamp: new Date(),
            latitude: loc.latitude,
            longitude: loc.longitude,
            media: [media],
          }
        );
      });

      Alert.alert("Photo saved locally");
    } catch (error) {
      Alert.alert("Capture error", String(error));
    }
  };

  return (
    <View style={styles.container}>
      <Button title="Capture Photo" onPress={capturePhoto} />
      <Button title="View Submissions" onPress={() => navigation.navigate("SubmissionHistory")} />
      {photoUri && <Image source={{ uri: photoUri }} style={styles.image} />}
      {location && (
        <Text>
          Location: {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  image: {
    width: 300,
    height: 300,
    marginTop: 16,
    borderRadius: 8,
  },
});
