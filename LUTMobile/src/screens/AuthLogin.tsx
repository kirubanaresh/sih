import React, { useState } from 'react';
import { View, TextInput, Button, Text, StyleSheet } from 'react-native';
import auth from '@react-native-firebase/auth';
import { useNavigation } from '@react-navigation/native';

export default function AuthLogin() {
  const [phone, setPhone] = useState('');
  const [confirm, setConfirm] = useState<any>(null);
  const [code, setCode] = useState('');
  const navigation = useNavigation();

  const requestOtp = async () => {
    try {
      const confirmation = await auth().signInWithPhoneNumber(phone);
      setConfirm(confirmation);
    } catch (err) {
      alert('Failed to send OTP');
      console.error(err);
    }
  };

  const confirmCode = async () => {
    try {
      if (!confirm) return;
      await confirm.confirm(code);
      navigation.navigate('Capture');
    } catch (err) {
      alert('Invalid code');
      console.error(err);
    }
  };

  if (!confirm) {
    return (
      <View style={styles.container}>
        <Text>Enter mobile number (+91...) </Text>
        <TextInput
          style={styles.input}
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
          placeholder="+919876543210"
        />
        <Button title="Send OTP" onPress={requestOtp} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text>Enter OTP</Text>
      <TextInput
        style={styles.input}
        keyboardType="number-pad"
        value={code}
        onChangeText={setCode}
        placeholder="123456"
      />
      <Button title="Confirm OTP" onPress={confirmCode} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 16 },
  input: { height: 40, borderColor: '#ccc', borderWidth: 1, marginVertical: 12, paddingHorizontal: 8 },
});
