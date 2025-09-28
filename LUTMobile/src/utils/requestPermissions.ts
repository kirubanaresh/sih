import { Platform } from "react-native";
import {
  PERMISSIONS,
  requestMultiple,
  RESULTS,
} from "react-native-permissions";

export async function requestPermissions() {
  if (Platform.OS === "android") {
    const statuses = await requestMultiple([PERMISSIONS.ANDROID.CAMERA, PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION]);

    const grantedCamera = statuses[PERMISSIONS.ANDROID.CAMERA] === RESULTS.GRANTED;
    const grantedLocation = statuses[PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION] === RESULTS.GRANTED;

    if (!grantedCamera || !grantedLocation) {
      throw new Error("Camera and Location permissions are required.");
    }
  }
  // Add iOS permissions if needed
}
