import React from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useTheme } from "../context/ThemeContext";

export interface Category {
  id: string;
  name: string;
  icon: string;
}

const categories: Category[] = [
  { id: "all", name: "Todos", icon: "apps" },
  { id: "music", name: "Música", icon: "music-note" },
  { id: "sports", name: "Deportes", icon: "sports-soccer" },
  { id: "arts", name: "Arte", icon: "palette" },
  { id: "food", name: "Gastronomía", icon: "restaurant" },
  { id: "cultural", name: "Cultural", icon: "account-balance" },
];

interface CategoryFilterProps {
  selectedCategory: string;
  onCategorySelect: (categoryId: string) => void;
}

const CategoryFilter: React.FC<CategoryFilterProps> = ({ 
  selectedCategory, 
  onCategorySelect 
}) => {
  const { colors } = useTheme();

  return (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {categories.map((category) => (
        <TouchableOpacity
          key={category.id}
          style={[
            styles.categoryItem,
            {
              backgroundColor: selectedCategory === category.id ? colors.accent : 'transparent',
              borderColor: selectedCategory === category.id ? colors.accent : colors.border,
            },
          ]}
          onPress={() => onCategorySelect(category.id)}
        >
          <Icon 
            name={category.icon as any} 
            size={18} 
            color={selectedCategory === category.id ? colors.background : colors.text} 
          />
          <Text 
            style={[
              styles.categoryText,
              {
                color: selectedCategory === category.id ? colors.background : colors.text,
              },
            ]}
          >
            {category.name}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  categoryItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    gap: 6,
    marginRight: 8,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: "600",
  },
});

export default CategoryFilter;