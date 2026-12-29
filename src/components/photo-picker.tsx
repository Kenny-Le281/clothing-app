import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Photo } from '@/lib/clothing';

type PhotoPickerProps = {
  photo: Photo | null;
  onChange: (photo: Photo) => void;
};

/** A photo preview with buttons to take a new photo or choose an existing one. */
export function PhotoPicker({ photo, onChange }: PhotoPickerProps) {
  const theme = useTheme();
  const [error, setError] = useState('');

  async function pick(source: 'camera' | 'library') {
    setError('');
    try {
      if (source === 'camera') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          setError('Allow camera access in your settings to take photos.');
          return;
        }
      }

      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'] })
          : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });

      if (!result.canceled) {
        onChange({ uri: result.assets[0].uri, width: result.assets[0].width });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not get that photo. Try another one.');
    }
  }

  return (
    <View style={styles.container}>
      <View style={[styles.preview, { backgroundColor: theme.backgroundElement }]}>
        {photo ? (
          <Image
            source={{ uri: photo.uri }}
            style={styles.image}
            contentFit="contain"
            accessibilityLabel="Your clothing photo"
          />
        ) : (
          <ThemedText themeColor="textSecondary">Add a photo of your item</ThemedText>
        )}
      </View>

      <View style={styles.actions}>
        <PhotoButton title="Take photo" onPress={() => pick('camera')} />
        <PhotoButton title="Choose photo" onPress={() => pick('library')} />
      </View>

      {error !== '' && (
        <ThemedText type="small" themeColor="danger" accessibilityLiveRegion="polite">
          {error}
        </ThemedText>
      )}
    </View>
  );
}

function PhotoButton({ title, onPress }: { title: string; onPress: () => void }) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        { backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement },
      ]}>
      <ThemedText type="smallBold">{title}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
  },
  preview: {
    height: 300,
    borderRadius: 14,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  action: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
