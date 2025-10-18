import React, { useRef, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  StatusBar,
  SafeAreaView,
  Animated,
  Easing,
  Dimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useFavorites } from "../context/FavoritesContext";
import { useTheme } from "../context/ThemeContext";
import { Event } from "../types/events";

const { width } = Dimensions.get("window");

export default function FavoritesScreen() {
  const navigation = useNavigation();
  const { favorites, toggleFavorite } = useFavorites();
  const { colors, isDark } = useTheme();

  const [viewMode, setViewMode] = useState(0);
  const [listKey, setListKey] = useState(0);

  const headerAnim = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(0)).current;
  const itemsAnim = useRef(new Animated.Value(0)).current;
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleChangeView = () => {
    const next = (viewMode + 1) % 3;
    setViewMode(next);
    setListKey(prev => prev + 1);
  };

  const handleEventPress = (event: Event) => {
    navigation.navigate("EventDetail", { event });
  };

  const handleRemoveFavorite = (event: Event) => {
    toggleFavorite(event);
  };

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.timing(contentAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.timing(itemsAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
    ]).start();
  }, []);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scrollX, {
          toValue: -50,
          duration: 5000,
          useNativeDriver: true,
        }),
        Animated.timing(scrollX, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [scrollX]);

  const getCardStyle = () => {
    switch (viewMode) {
      case 0:
        return { width: "100%", height: width * 0.35, flexDirection: "row" };
      case 1:
        return { width: "100%", height: width * 0.65, flexDirection: "column" };
      case 2:
        return { width: width / 2 - 20, height: width * 0.8, flexDirection: "column" };
      default:
        return {};
    }
  };

  const renderFavoriteItem = ({ item }: { item: Event }) => (
    <Animated.View
      style={[
        styles.cardContainer,
        {
          opacity: itemsAnim,
          transform: [
            {
              translateY: itemsAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [50, 0],
              }),
            },
          ],
        },
      ]}
    >
      <TouchableOpacity
        style={[styles.card, getCardStyle(), { backgroundColor: colors.card }]}
        onPress={() => handleEventPress(item)}
        activeOpacity={0.9}
      >
        <Image
          source={{ uri: item.imagen_url || item.imagen }}
          style={[
            styles.image,
            viewMode === 0
              ? styles.imageList
              : viewMode === 1
              ? styles.imageSingle
              : styles.imageGrid,
          ]}
          resizeMode="cover"
        />
        <TouchableOpacity
          onPress={() => handleRemoveFavorite(item)}
          style={styles.favoriteBtn}
        >
          <Icon name="favorite" size={24} color="#e63946" />
        </TouchableOpacity>

        <View style={styles.info}>
          <Animated.Text
            style={[
              styles.title,
              { color: colors.text, transform: [{ translateX: scrollX }] },
            ]}
            numberOfLines={1}
          >
            {item.titulo}
          </Animated.Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {item.lugar}
          </Text>
          <Text style={[styles.date, { color: colors.textSecondary }]}>
            {item.fecha}
          </Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={colors.background}
      />

      <Animated.View
        style={[
          styles.header,
          {
            opacity: headerAnim,
            transform: [
              {
                translateY: headerAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-100, 0],
                }),
              },
            ],
          },
        ]}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={26} color={colors.text} />
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Favoritos
        </Text>

        <TouchableOpacity onPress={handleChangeView} style={styles.viewBtn}>
          <Icon
            name={
              viewMode === 0
                ? "view-agenda"
                : viewMode === 1
                ? "view-day"
                : "view-module"
            }
            size={28}
            color={colors.text}
          />
        </TouchableOpacity>
      </Animated.View>

      {favorites.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Icon name="favorite-border" size={70} color={colors.textSecondary} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            No tienes eventos favoritos
          </Text>
        </View>
      ) : (
        <Animated.View
          style={[
            {
              opacity: contentAnim,
              transform: [
                {
                  translateY: contentAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [30, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <FlatList
            key={listKey}
            data={favorites}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
            renderItem={renderFavoriteItem}
            numColumns={viewMode === 2 ? 2 : 1}
          />
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: StatusBar.currentHeight || 0 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.2)",
    zIndex: 100,
    backgroundColor: "transparent",
  },
  headerTitle: { fontSize: 22, fontWeight: "bold" },
  viewBtn: { padding: 6, zIndex: 200 },
  listContainer: { paddingHorizontal: 15, paddingVertical: 20 },
  cardContainer: { marginBottom: 16, alignItems: "center" },
  card: {
    borderRadius: 16,
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    marginHorizontal: 5,
  },
  image: { width: "100%", borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  imageList: { height: "100%", width: width * 0.35 },
  imageSingle: { height: width * 0.5 },
  imageGrid: { height: width * 0.4 },
  info: { padding: 12 },
  title: { fontSize: 16, fontWeight: "bold", marginBottom: 4 },
  subtitle: { fontSize: 14, marginBottom: 2 },
  date: { fontSize: 13, fontStyle: "italic" },
  favoriteBtn: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "rgba(255,255,255,0.9)",
    padding: 6,
    borderRadius: 30,
    zIndex: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: { fontSize: 18, fontWeight: "600", marginTop: 10 },
});