import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { t, useLanguageStore } from '../../src/i18n';

function TabBarIcon(props) {
  return <Ionicons size={props.size || 24} {...props} />;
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
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#e0e0e0',
          height: Platform.OS === 'ios' ? 85 : 60,
          paddingBottom: Platform.OS === 'ios' ? 25 : 5,
          paddingTop: 5,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          marginTop: 2,
        },
        tabBarIconStyle: {
          marginBottom: 0,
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
