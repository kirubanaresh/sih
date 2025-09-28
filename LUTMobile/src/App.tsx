import React, { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import AuthLogin from "./screens/AuthLogin";
import Capture from "./screens/Capture";
import { startSyncLoop } from "./services/SyncService";
import SubmissionHistory from "./screens/SubmissionHistory";
import SubmissionDetails from "./screens/SubmissionDetails";

const Stack = createNativeStackNavigator();

export default function App() {
  useEffect(() => {
    startSyncLoop();
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="AuthLogin" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="AuthLogin" component={AuthLogin} />
        <Stack.Screen name="Capture" component={Capture} />
        <Stack.Screen name="SubmissionHistory" component={SubmissionHistory} />
        <Stack.Screen name="SubmissionDetails" component={SubmissionDetails} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
