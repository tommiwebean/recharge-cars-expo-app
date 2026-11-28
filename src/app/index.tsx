import { StyleSheet, View } from 'react-native';

import { Heading } from '@/components/ui/Heading';

export default function HomeRoute() {
  return (
    <View style={styles.screen}>
      <Heading level={1} style={styles.title}>
        Recharge cars
      </Heading>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#141414',
  },
});
