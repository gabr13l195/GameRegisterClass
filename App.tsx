import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

import { GestureHandlerRootView } from 'react-native-gesture-handler';
import NavegadorStack from './navigation/Navigation';

export default function App() {
  return (
    <GestureHandlerRootView style={styles.container}>
      <NavegadorStack />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
