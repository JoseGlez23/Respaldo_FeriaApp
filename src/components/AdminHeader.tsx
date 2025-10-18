import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from '../context/ThemeContext';

type Props = {
  title?: string;
  leftIconName?: string;
  onLeftPress?: () => void;
};

export default function AdminHeader({ title, leftIconName = 'arrow-back', onLeftPress }: Props) {
  const { colors } = useTheme();

  return (
    <View style={[styles.header, { backgroundColor: colors.header || '#fff' }]}>
      <TouchableOpacity onPress={onLeftPress} style={styles.leftButton}>
        <Icon name={leftIconName as any} size={26} color={colors.text} />
      </TouchableOpacity>

      <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
        {title || 'Admin'}
      </Text>

      <View style={styles.rightPlaceholder} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderColor: '#e6e6e6',
  },
  leftButton: {
    width: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  title: { fontSize: 18, fontWeight: 'bold' },
  rightPlaceholder: { width: 40 },
});
