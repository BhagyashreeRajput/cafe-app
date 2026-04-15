import { Drawer } from "expo-router/drawer";

export default function Layout() {
  return (
    <Drawer screenOptions={{ headerShown: false }}>
      <Drawer.Screen name="home" options={{ title: "Home" }} />
    </Drawer>
  );
}