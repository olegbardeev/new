import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { t, useLanguageStore } from '../../src/i18n';

function TabBarIcon(props) {
  return <Ionicons size={props.size || 22} {...props} />;
}

export default function TabLayout() {
  var { locale } = useLanguageStore();
  
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#1976D2',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          backgroundColor: 'rgba(255,255,255,0.97)',
          borderTopWidth: 0.5,
          borderTopColor: 'rgba(25, 118, 210, 0.12)',
          ...Platform.select({
            ios: { height: 88, paddingBottom: 28 },
            android: { height: 64, paddingBottom: 8 },
            web: { height: 56, paddingBottom: 2, paddingTop: 2 },
          }),
          paddingTop: 4,
          shadowColor: '#1976D2',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
          elevation: 8,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          ...Platform.select({
            ios: { marginBottom: 0 },
            android: { marginBottom: 2 },
            web: { marginBottom: 0, marginTop: -2, lineHeight: 12 },
          }),
        },
        tabBarIconStyle: {
          marginTop: 2,
          marginBottom: 0,
          ...Platform.select({
            web: { marginBottom: -4 },
          }),
        },
        tabBarItemStyle: {
          paddingVertical: 2,
          ...Platform.select({
            web: { paddingTop: 4, paddingBottom: 4 },
          }),
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('home'),
          tabBarIcon: function(iconProps) {
            return <TabBarIcon name="home" color={iconProps.color} size={iconProps.size} />;
          },
        }}
      />
      <Tabs.Screen
        name="flights"
        options={{
          title: t('flights'),
          tabBarIcon: function(iconProps) {
            return <TabBarIcon name="airplane" color={iconProps.color} size={iconProps.size} />;
          },
        }}
      />
      <Tabs.Screen
        name="hotels"
        options={{
          title: t('hotels'),
          tabBarIcon: function(iconProps) {
            return <TabBarIcon name="bed" color={iconProps.color} size={iconProps.size} />;
          },
        }}
      />
      <Tabs.Screen
        name="deals"
        options={{
          title: t('deals'),
          tabBarIcon: function(iconProps) {
            return <TabBarIcon name="pricetag" color={iconProps.color} size={iconProps.size} />;
          },
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: t('more'),
          tabBarIcon: function(iconProps) {
            return <TabBarIcon name="ellipsis-horizontal" color={iconProps.color} size={iconProps.size} />;
          },
        }}
      />
    </Tabs>
  );
}
