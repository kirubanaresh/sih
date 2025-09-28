import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet } from "react-native";
import realm from "../realm/schemas";

export default function SubmissionHistory({ navigation }: any) {
  const [submissions, setSubmissions] = useState<any[]>([]);

  useEffect(() => {
    // Fetch submissions from Realm, sorted by timestamp descending
    const realmSubmissions = realm.objects("Submission").sorted("timestamp", true);
    setSubmissions([...realmSubmissions]);

    // Add listener for realtime updates
    const listener = () => setSubmissions([...realmSubmissions]);
    realmSubmissions.addListener(listener);

    // Clean-up listener on unmount
    return () => {
      realmSubmissions.removeListener(listener);
    };
  }, []);

  const renderItem = ({ item }: any) => {
    const photo = item.media.length > 0 ? item.media[0].uri : null;

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate("SubmissionDetails", { submissionId: item._id.toHexString() })}
      >
        {photo ? (
          <Image source={{ uri: photo }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.imagePlaceholder]} />
        )}
        <View style={styles.info}>
          <Text style={styles.timestamp}>{new Date(item.timestamp).toLocaleString()}</Text>
          <Text>Location: {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}</Text>
          <Text>Status: {item.syncStatus}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <FlatList
      data={submissions}
      keyExtractor={item => item._id.toHexString()}
      renderItem={renderItem}
      contentContainerStyle={{ padding: 16 }}
      ListEmptyComponent={<Text style={styles.emptyText}>No submissions yet</Text>}
    />
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", marginBottom: 16, alignItems: "center" },
  image: { width: 80, height: 80, borderRadius: 8, backgroundColor: "#ccc" },
  imagePlaceholder: { justifyContent: "center", alignItems: "center" },
  info: { marginLeft: 12, flexShrink: 1 },
  timestamp: { fontWeight: "bold", marginBottom: 4 },
  emptyText: { textAlign: "center", marginTop: 32, fontSize: 16, color: "#888" },
});
