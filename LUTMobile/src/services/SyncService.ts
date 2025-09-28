import NetInfo from "@react-native-community/netinfo";
import axios from "axios";
import realm from "../realm/schemas";

const API_BASE_URL = "https://your-backend.api"; // Replace with your real backend URL

async function uploadFile(fileUri: string, uploadUrl: string): Promise<void> {
  const response = await fetch(fileUri);
  const blob = await response.blob();

  await axios.put(uploadUrl, blob, {
    headers: { "Content-Type": blob.type },
  });
}

export async function processSyncQueue() {
  const submissions = realm.objects("Submission").filtered('syncStatus != "SYNCED"');

  for (const sub of submissions) {
    try {
      // Prepare metadata for server
      const meta = {
        idempotencyKey: sub._id.toHexString(),
        timestamp: sub.timestamp.toISOString(),
        latitude: sub.latitude,
        longitude: sub.longitude,
        media: sub.media.map((m: any) => ({
          fileName: m.uri.split("/").pop(),
          type: m.type,
        })),
      };

      // Request presigned URLs from backend
      const prepResponse = await axios.post(`${API_BASE_URL}/sync/prep`, meta);
      const { submissionId, uploadUrls } = prepResponse.data;

      // Upload each media file
      for (let i = 0; i < sub.media.length; i++) {
        await uploadFile(sub.media[i].uri, uploadUrls[i]);
      }

      // Notify backend that upload is complete
      await axios.post(`${API_BASE_URL}/submissions/${submissionId}/complete`);

      // Mark as synced locally
      realm.write(() => {
        sub.syncStatus = "SYNCED";
      });
    } catch (error) {
      console.warn("Sync error for submission", sub._id.toHexString(), error);
      // Keep submission for retry
    }
  }
}

export function startSyncLoop() {
  // Listen for network status changes
  NetInfo.addEventListener(state => {
    if (state.isConnected) {
      processSyncQueue();
    }
  });

  // Periodic sync every 5 minutes when app is active
  setInterval(() => {
    NetInfo.fetch().then(state => {
      if (state.isConnected) {
        processSyncQueue();
      }
    });
  }, 5 * 60 * 1000);
}
